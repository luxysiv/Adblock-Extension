// List of selectors to be removed
const selectors = [
  '[href*="javascript:hide_catfish()"]',
  '[href*="utm_medium=topbanner"]',
  '[class*="mb_catfix_adv"]',
  '[class*="mobile-catfixx"]',
  '[class*="pc-catfixx"]',
  '[id*="hide_catfix"]',
  '[class*="pc_catfix_adv"]',
  '[class*="mobile-catfish-top"]',
  '[class*="header-ads-mobile"]',
  '[class*="Ads home_ads"]',
  '[class*="ads-300"]',
  '[class*="Ads bellow_ads_player"]',
  '[class*="Ads ads_player"]',
  '[id*="invideo_wrapper"]',
  '[class*="Adv ad-center-header"]',
  '[class*="pc-catfixx"]'
];

// The function hides elements by selector
function hideElements() {
  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      el.style.display = "none"; // Hide element
    });
  });
}

// DOM monitoring initialization function
function observeDOM() {
  const observer = new MutationObserver(() => {
    hideElements();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Make sure the script runs smoothly across all states
function initCleaner() {
  hideElements();  // Immediately remove the elements that already exist 
  observeDOM();      // DOM change tracking
}

// Launch of script
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCleaner);
} else {
  initCleaner();
}
