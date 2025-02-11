// Add CSS to hide immediately
function addStyle() {
  if (document.head) {
    const style = document.createElement("style");
    style.textContent = `
      [data-testid*="ad-unit"] {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  } else {
    // If document.head does not ready, try again after 10ms
    setTimeout(addStyle, 10);
  }
}

addStyle();
