// Add CSS to hide immediately
const style = document.createElement("style");
  style.textContent = `
    [id^="mobile-home-native-ads"],
    #mobile-home-top-page,
    #bannerMasthead,
    #mobile-top-page,
    .article-business,
    #swiper-business,
    .sidebar,
    .poll.page-home {
      display: none !important;
    }
  `;
(document.head || document.documentElement).appendChild(style);