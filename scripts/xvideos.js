const style = document.createElement("style");
style.textContent = `
  .exo-ad-ins-div.exo-ad-playersiderectangle,
  .remove-ads,
  #ad-footer,
  .thumb-block.video-ad.video-ad-support-mobile.tb_full_init,
  .tb_full_init.thumb-nat-exo-ad.thumb-nat-ad.thumb-ad.thumb-block,
  #ad-header-mobile-contener,
  .premium-results-line,
  .thumb-ad,
  .player-video.xv-cams-block,
  #video-sponsor-links,
  #video-right,
  img[src*="blob:" i]:not(video),
  [href*="data:"]
  {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);
