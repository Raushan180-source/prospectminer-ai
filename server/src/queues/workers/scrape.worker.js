import { Worker } from "bullmq";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import createRedisConnection from "../../config/redis.js";
import scrapeGoogleMaps from "../../scraper/googleMapsScraper.js";
import crawlWebsite from "../../scraper/websiteCrawler.js";
import analyzeWebsiteContent from "../../services/ai.service.js";
import { emitProgress, emitJobComplete, emitJobFailed, emitNewLead } from "../../services/scraper.service.js";
import Lead from "../../models/Lead.js";
import Job from "../../models/Job.js";
import logger from "../../utils/logger.js";

puppeteer.use(StealthPlugin());

const processScrapeJob = async (job) => {
  const { userId, jobId, searchQuery, maxResults } = job.data;

  logger.info(`Processing scrape job ${jobId} for query: "${searchQuery}"`);

  // Update job status to active
  await Job.findByIdAndUpdate(jobId, { status: "active", bullJobId: job.id });

  try {
    // Step 1: Scrape Google Maps
    emitProgress(userId, jobId, 0, maxResults, "Starting Google Maps scrape...");
    const rawLeads = await scrapeGoogleMaps(searchQuery, maxResults);

    if (!rawLeads.length) {
      await Job.findByIdAndUpdate(jobId, { status: "completed", totalLeads: 0 });
      emitJobComplete(userId, jobId, 0);
      return;
    }

    // Step 2: Save raw leads to DB
    const savedLeads = await Lead.insertMany(
      rawLeads.map((l) => ({ ...l, userId, jobId, searchQuery }))
    );

    await Job.findByIdAndUpdate(jobId, { totalLeads: savedLeads.length });
    emitProgress(userId, jobId, 0, savedLeads.length, "Enriching leads with AI...");

    // Step 3: Enrich each lead with website crawl + AI analysis
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
      });

      for (let i = 0; i < savedLeads.length; i++) {
        const lead = savedLeads[i];
        let websiteText = "";

        // Crawl website if available
        if (lead.website) {
          websiteText = await crawlWebsite(browser, lead.website);
        }

        // AI enrichment
        const aiData = await analyzeWebsiteContent(lead.businessName, websiteText);

        // Update lead with enriched data
        const updatedLead = await Lead.findByIdAndUpdate(
          lead._id,
          { ...aiData, enriched: true },
          { new: true }
        );

        emitNewLead(userId, updatedLead);
        emitProgress(userId, jobId, i + 1, savedLeads.length);
        await Job.findByIdAndUpdate(jobId, { processedLeads: i + 1 });
      }
    } finally {
      if (browser) await browser.close();
    }

    await Job.findByIdAndUpdate(jobId, { status: "completed" });
    emitJobComplete(userId, jobId, savedLeads.length);
    logger.info(`Job ${jobId} completed with ${savedLeads.length} leads`);
  } catch (error) {
    logger.error(`Job ${jobId} failed: ${error.message}`);
    await Job.findByIdAndUpdate(jobId, { status: "failed", errorMessage: error.message });
    emitJobFailed(userId, jobId, error.message);
    throw error;
  }
};

// Initialize and export the worker
const startScrapeWorker = () => {
  const worker = new Worker("scrape-jobs", processScrapeJob, {
    connection: createRedisConnection(),
    concurrency: 2, // Process 2 jobs simultaneously
  });

  worker.on("completed", (job) => logger.info(`BullMQ job ${job.id} completed`));
  worker.on("failed", (job, err) => logger.error(`BullMQ job ${job?.id} failed: ${err.message}`));

  logger.info("Scrape worker started");
  return worker;
};

export default startScrapeWorker;
