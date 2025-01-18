// Add CSS to hide immediately
const style = document.createElement("style");
style.textContent = `
  [class^="jw-logo"],
  [class="gnartyx-offads"],
  [class="ads_sticky_bottom"],
  [class="mobile-ads-content"] {
    display: none !important;
  }
`;
document.head.appendChild(style);
