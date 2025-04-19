const style = document.createElement("style");
style.textContent = `
  .col:has(a[rel="nofollow"]),
  .col:has(a[rel="sponsored"]),
  aside[class="col-300"],
  section[id^="ADS_"],
  section:has(.dcpd-eva-list),
  aside[class*="ttdn-24h"]
  {
    display: none;
  }
`;
(document.head || document.documentElement).appendChild(style);
