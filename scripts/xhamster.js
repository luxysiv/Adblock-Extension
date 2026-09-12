const style = document.createElement("style");
style.textContent = `
  [aria-label="Third Party Content"],
  [data-role="player-sponsor-link"],
  #player-sponsor-link,
  .video-page__layout-ad,
  [data-role="auto-generated-banner-container"],
  #master_mobile_header,
  #master_mobile_middle,
  #master_mobile_footer,
  .traffic-stars,
  [data-role^="FYjf-gW"],
  [class*="FYjf-gWcam-thumb"],
  [class*="FYjf-gWpremium-n-overlay"]
  {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);