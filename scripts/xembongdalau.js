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
  removeElements();
}

// Launch of script 
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", observeDOM);
} else {
  observeDOM();
}
