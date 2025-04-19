const style = document.createElement("style");
style.textContent = `
  [id*="banner_duoi_tin_so_6"],
  [id*="div_inpage_banner"],
  [id*="banner-inpage"],
  [class*="m_banner_show"],
  [class*="footer-24h-lhqc"],
  [id*="ADS_"][id*="container"],
  [class*="module_"][class*="_ads"],
  [id*="google_ads_iframe"][id*="mobile"],
  section:has(.dcpd-eva-list),
  aside[class*="ttdn"],
  section[id^="ADS_"],
  .col:has(a[rel="nofollow"]),
  .col:has(a[rel="sponsored"]),
  aside[class="col-300"],
  article:has(a[rel="sponsored"]),
  section[id*="box_4t1_trang_trong"],
  [id="div_danh_cho_phai_dep_cot_phai"],
  section.module3:has(header a[title="eva.vn"])
  {
    display: none;
  }
`;
(document.head || document.documentElement).appendChild(style);
