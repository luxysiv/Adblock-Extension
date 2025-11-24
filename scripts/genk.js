// Add CSS to hide immediately
const style = document.createElement("style");
  style.textContent = `
    #adm-slot-7269,
    .top-ads.w1040.ads,
    .dont-miss.noticeable-news,
    .good-old.noticeable-news
    {
      display: none !important;
    }
  `;
(document.head || document.documentElement).appendChild(style);
