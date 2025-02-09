// Add CSS to hide immediately
const style = document.createElement("style");
style.textContent = `
  [src^="https://i.imgur.com"][src$=".gif"] {
    display: none !important;
  }
`;
document.head.appendChild(style);
