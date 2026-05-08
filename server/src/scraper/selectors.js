// CSS selectors for Google Maps scraping
// These may need updating if Google changes their DOM structure
export const MAPS_SELECTORS = {
  // Container for each business result in the sidebar
  resultItem: 'div[role="feed"] > div > div[jsaction]',
  // Business name heading
  businessName: "h3.fontHeadlineSmall, .qBF1Pd",
  // Rating text (e.g. "4.5")
  rating: "span.MW4etd",
  // Review count (e.g. "(123)")
  reviewCount: "span.UY7F9",
  // Address line
  address: "div.W4Efsd span:last-child",
  // Scrollable results panel
  scrollContainer: 'div[role="feed"]',
  // Individual result link wrapper
  resultLink: "a.hfpxzc",
};

// Selectors for the detail panel that opens when clicking a result
export const DETAIL_SELECTORS = {
  phone: 'button[data-item-id^="phone"] div.fontBodyMedium',
  website: 'a[data-item-id="authority"]',
  address: 'button[data-item-id="address"] div.fontBodyMedium',
  businessName: "h1.DUwDvf",
  rating: "div.F7nice span[aria-hidden]",
};
