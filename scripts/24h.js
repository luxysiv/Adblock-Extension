setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `
    [id*="banner_duoi_tin_so_6"],
    [id*="div_inpage_banner"],
    [id*="banner-inpage"],
    [class*="m_banner_show"],
    [class*="footer-24h-lhqc"],
    [id^="ADS_"],
    [class*="module_"][class*="_ads"],
    [id*="google_ads_iframe"][id*="mobile"],
    section:has(.dcpd-eva-list),
    aside[class*="ttdn"],
    .col:has(a[rel="nofollow"]),
    .col:has(a[rel="sponsored"]),
    aside[class="col-300"],
    article:has(a[rel="sponsored"]),
    section[id*="box_4t1_trang_trong"],
    [id="div_danh_cho_phai_dep_cot_phai"],
    section.module3:has(header a[title="eva.vn"])
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
