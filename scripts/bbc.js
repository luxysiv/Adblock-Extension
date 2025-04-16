const style = document.createElement("style");
style.textContent = `
  [data-testid*="ad-unit"] {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);