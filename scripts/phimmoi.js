// Set a cookie with the key 'cucre%20Popunder' to prevent popup ads
document.cookie = "cucre=cucre%20Popunder; path=/;";

// List of selectors to be hidden
const selectors = [
  '[class*="module_home_ads"]',
  '[id*="floating_ads_"]',
  '[class*="module_single_ads"]'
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
    hideElements(); // Hide elements whenever the DOM changes
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Make sure the script runs smoothly across all states
function initCleaner() {
  hideElements();  // Immediately hide the elements that already exist
  observeDOM();    // Start observing DOM changes
}

// Launch of script
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCleaner);
} else {
  initCleaner();
}
