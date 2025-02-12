// Add CSS to hide immediately
function addStyle() {
  if (document.head) {
    const style = document.createElement("style");
    style.textContent = `
      [id^="mobile-home-native-ads"],
      [id="mobile-home-top-page"],
      [id="bannerMasthead"],
      [id="mobile-top-page"],
      [class="article-business"],
      div[id="swiper-business"],
      div[class="sidebar"],
      div[class="poll page-home"] {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  } else {
    setTimeout(addStyle, 10);
  }
}

// Using MutationObserver to monitor DOM changes
const observer = new MutationObserver((mutations, obs) => {
  if (document.head) {
    addStyle();
    obs.disconnect(); // Stop tracking after completion
  }
});

// Start tracking the entire document
observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});

// Call the addStyle() function immediately
addStyle();
