// Add CSS to hide immediately
const style = document.createElement("style");
style.textContent = `
  [class="wapclosebtn ads-banner"],
  [class="banner-adu-bottom container text-center"],
  [class="banner-adu container text-center"],
  [class="notify_block"],
  ul[style="opacity:0.07;"]>li {
    display: none !important;
  }
`;
document.head.appendChild(style);
