const style = document.createElement("style");
style.textContent = `
  .exo-ad-ins-div.exo-ad-playersiderectangle,
  .remove-ads,
  #ad-footer,
  .tb_full_init.thumb-nat-exo-ad.thumb-nat-ad.thumb-ad.thumb-block,
  .thumb-block.video-ad.video-ad-support-mobile.tb_full_init,
  #ad-header-mobile-contener,
  .premium-results-line {
    display: none !important;
  }
`;
document.documentElement.appendChild(style);
