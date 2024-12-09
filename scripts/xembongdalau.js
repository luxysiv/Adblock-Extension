// List of selectors to be removed 
const selectors = [
  ".modal",
  ".ft-box.for-mobile.mmo-fixbot.mmo",
  ".active.bg-overlay",
  '[id*="partner"]',
  '[src*="images/dt"][src$=".gif"]',
  '[src*="wp-content/uploads"][src$=".gif"]',
  '[href^="/go"]',
  '[href*="mailto:ads"]',
  '[class*="modal-"].show', // Add dynamic selector to modal
  'div[class*="inner"]' // Target any layer containing "inner"
];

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
