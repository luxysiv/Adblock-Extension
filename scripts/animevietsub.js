// List of selectors to be removed 
const selectors = [
  '[href*="javascript:hide_catfish()"]',
  '[href*="utm_medium=topbanner"]',
  '[class*="mb_catfix_adv"]',
  '[class*="mobile-catfixx"]',
  '[id*="hide_catfix"]',
  '[class*="mobile-catfish-top"]',
  '[class*="header-ads-mobile"]',
  '[class*="Ads home_ads"]',
  '[class*="ads-300"]'
]

// The function removes elements by selector 
function removeElements() {
  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => el.remove());
  });
}

// DOM monitoring initialization function 
function observeDOM() {
  const observer = new MutationObserver(() => {
    removeElements();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Set up continuous inspection with setInterval 
function startIntervalCleaner() {
  setInterval(() => {
    removeElements();
  }, 500); // Run every 500ms 
}

// Make sure the script runs smoothly across all states 
function initCleaner() {
  removeElements();  // Immediately remove the elements that already exist 
  observeDOM();      // DOM change tracking 
  startIntervalCleaner(); // Ensure continuous removal 
}

// Launch of script 
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCleaner);
} else {
  initCleaner();
}
