// Selector to hide elements (declared once)
const selectorsToHide = '[href*="javascript:hide_catfish();"]';

// Add CSS to hide immediately
const style = document.createElement('style');
style.textContent = `
  ${selectorsToHide} {
    display: none !important;
  }
`;
document.head.appendChild(style);
