// List of selectors to be removed
const selectors = [
  '[data-testid*="ad-unit"]'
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

  console.log("MutationObserver is now observing DOM changes...");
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
