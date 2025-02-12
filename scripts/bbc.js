// Add CSS to hide immediately
function addStyle() {
  const style = document.createElement("style");
  style.textContent = `
    [data-testid*="ad-unit"] {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
  console.log("Style added successfully!");
}

// Using MutationObserver to monitor DOM changes
const observer = new MutationObserver((mutations, obs) => {
  if (document.head) {
    addStyle();
    obs.disconnect(); // Stop tracking after completion
  }
});

// Start tracking the entire document
observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});

// Call addStyle() immediately if document.head already exists
if (document.head) {
  addStyle();
}
