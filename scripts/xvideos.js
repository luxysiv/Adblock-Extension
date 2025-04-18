// Add CSS to hide immediately
const style = document.createElement("style");
  style.textContent = `
    [class="exo-ad-ins-div exo-ad-playersiderectangle"],
    [class="remove-ads"],
    [id="ad-footer"],
    [class*="video-ad video-ad-support-mobile"],
    [id="ad-header-mobile-contener"],
    [class="premium-results-line"]
    {
      display: none !important;
    }
  `;
(document.head || document.documentElement).appendChild(style);
