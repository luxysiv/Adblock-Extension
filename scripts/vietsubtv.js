// Add CSS to hide elements (static and dynamic)
const style = document.createElement("style");
style.textContent = `
  [href="javascript:hide_catfish();"] {
    display: none !important;
  }
`;
document.head.appendChild(style);
