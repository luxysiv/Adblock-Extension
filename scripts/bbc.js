// Selector to hide elements (declared once)
const selectorsToHide = '[data-testid*="ad-unit"]';

// Add CSS to hide immediately
const style = document.createElement('style');
style.textContent = `
  ${selectorsToHide} {
    display: none !important;
  }
`;
document.head.appendChild(style);

// MutationObserver constructor
const initObserver = () => {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1 && node.matches?.(selectorsToHide)) {
            node.style.display = 'none';
          }
        });
      }
    });
  });

  // Observe when the body is ready
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
};

// Make sure your body is ready before running
const ensureBodyReady = () => {
  if (document.body) {
    initObserver();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initObserver);
  }
};

// Handle pageshow event (when page reloads from cache)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    ensureBodyReady();
  }
});

// Run the code from the beginning
ensureBodyReady();
