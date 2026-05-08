import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { MAPS_SELECTORS, DETAIL_SELECTORS } from "./selectors.js";
import logger from "../utils/logger.js";

puppeteer.use(StealthPlugin());

/**
 * Scrapes Google Maps for businesses matching the search query.
 * Returns an array of raw lead objects.
 */
const scrapeGoogleMaps = async (searchQuery, maxResults = 20) => {
  let browser;
  const leads = [];

  try {
    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--window-size=1280,800",
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    );

    const encodedQuery = encodeURIComponent(searchQuery);
    const mapsUrl = `https://www.google.com/maps/search/${encodedQuery}`;

    logger.info(`Navigating to: ${mapsUrl}`);
    await page.goto(mapsUrl, { waitUntil: "networkidle2", timeout: 30000 });

    // Wait for results feed to load
    await page.waitForSelector(MAPS_SELECTORS.scrollContainer, { timeout: 15000 }).catch(() => {});

    // Scroll to load more results
    await autoScroll(page, MAPS_SELECTORS.scrollContainer, maxResults);

    // Extract all result links
    const resultLinks = await page.$$eval(MAPS_SELECTORS.resultLink, (links) =>
      links.map((a) => a.href).filter(Boolean)
    );

    logger.info(`Found ${resultLinks.length} result links`);

    // Visit each result and extract details
    for (let i = 0; i < Math.min(resultLinks.length, maxResults); i++) {
      try {
        const detailPage = await browser.newPage();
        await detailPage.setUserAgent(
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
        );
        await detailPage.goto(resultLinks[i], { waitUntil: "domcontentloaded", timeout: 20000 });
        await detailPage.waitForSelector(DETAIL_SELECTORS.businessName, { timeout: 8000 }).catch(() => {});

        const lead = await detailPage.evaluate((sel) => {
          const getText = (selector) => document.querySelector(selector)?.textContent?.trim() || "";
          const getAttr = (selector, attr) => document.querySelector(selector)?.getAttribute(attr) || "";

          return {
            businessName: getText(sel.businessName),
            rating: getText(sel.rating),
            phone: getText(sel.phone),
            address: getText(sel.address),
            website: getAttr(sel.website, "href") || getText(sel.website),
          };
        }, DETAIL_SELECTORS);

        if (lead.businessName) {
          leads.push(lead);
          logger.debug(`Scraped: ${lead.businessName}`);
        }

        await detailPage.close();
        // Polite delay between requests
        await delay(1500 + Math.random() * 1000);
      } catch (err) {
        logger.warn(`Failed to scrape result ${i + 1}: ${err.message}`);
      }
    }
  } catch (error) {
    logger.error(`Google Maps scraper error: ${error.message}`);
    throw error;
  } finally {
    if (browser) await browser.close();
  }

  return leads;
};

// Scrolls the results panel to trigger lazy loading
const autoScroll = async (page, containerSelector, targetCount) => {
  await page.evaluate(
    async (selector, target) => {
      const container = document.querySelector(selector);
      if (!container) return;

      await new Promise((resolve) => {
        let lastCount = 0;
        let staleCount = 0;

        const interval = setInterval(() => {
          container.scrollBy(0, 500);
          const items = container.querySelectorAll("a.hfpxzc").length;

          if (items >= target || staleCount > 5) {
            clearInterval(interval);
            resolve();
          }

          if (items === lastCount) staleCount++;
          else staleCount = 0;
          lastCount = items;
        }, 800);
      });
    },
    containerSelector,
    targetCount
  );
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default scrapeGoogleMaps;
