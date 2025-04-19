const style = document.createElement("style");
style.textContent = `
  #background_bg_link,
  #subRightAboveHome,
  .adv-24h-mid,
  .col:has(a[rel="nofollow"]),
  .col:has(a[rel="sponsored"]),
  .fixad300x600,
  [id^="ADS_"],
  .module3,
  section:has(.dcpd-eva-list),
  aside[class*="ttdn"]
  {
    display: none;
  }
`;
(document.head || document.documentElement).appendChild(style);
