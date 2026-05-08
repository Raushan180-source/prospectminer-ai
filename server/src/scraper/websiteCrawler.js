import * as cheerio from "cheerio";
import logger from "../utils/logger.js";

/**
 * Visits a business website and extracts meaningful text content
 * for AI analysis. Uses a lightweight fetch approach first,
 * falling back gracefully on errors.
 */
const crawlWebsite = async (browser, url) => {
  let page;
  try {
    page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    );
    // Block images/fonts to speed up crawl
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      if (["image", "stylesheet", "font", "media"].includes(req.resourceType())) {
        req.abort();
      } else {
        req.continue();
      }
    });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
    const html = await page.content();

    // Use Cheerio to extract clean text from meaningful tags
    const $ = cheerio.load(html);
    $("script, style, nav, footer, header, noscript").remove();

    const text = $("body").text().replace(/\s+/g, " ").trim().slice(0, 3000); // Limit to 3000 chars for AI
    return text;
  } catch (error) {
    logger.warn(`Website crawl failed for ${url}: ${error.message}`);
    return "";
  } finally {
    if (page) await page.close();
  }
};

export default crawlWebsite;
