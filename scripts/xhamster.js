const style = document.createElement("style");
style.textContent = `
  .advert_home,
  .advert-inline,
  .advert-banner,
  [class*="banner-ad"],
  [id*="banner-top"],
  [class*="advertisement"],
  [id*="ad-header"],
  .ad-centered,
  .sponsorBox,
  [class*="ng-ad"],
  img[src*="banners" i]
  {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);
