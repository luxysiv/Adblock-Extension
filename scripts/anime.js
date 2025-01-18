// Add CSS to hide immediately
const style = document.createElement("style");
style.textContent = `
  [class^="jw-logo"] {
    display: none !important;
  }
`;
document.head.appendChild(style);
