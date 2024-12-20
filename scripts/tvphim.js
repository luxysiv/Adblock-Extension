// List of selectors to be removed 
const selectors = [
  '[src*="/ads/"][src$=".gif"]',
  '[id*="floating_ads_"]',
  '[class*="banner-ads"]',
  '[id*="adsmessage"]'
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

// Make sure the script runs smoothly across all states 
function initCleaner() {
  removeElements();  // Immediately remove the elements that already exist 
  observeDOM();      // DOM change tracking 
}

// Launch of script 
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCleaner);
} else {
  initCleaner();
}
