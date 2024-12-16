// Set a cookie with the key 'cucre%20Popunder' to prevent popup ads
document.cookie = "cucre=cucre%20Popunder; path=/;";

// List of selectors to be removed 
const selectors = [
  '[class*="module_home_ads"]',
  '[id*="floating_ads_"]',
  '[class*="module_single_ads"]'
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
