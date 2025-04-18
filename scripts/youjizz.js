const style = document.createElement("style");
style.textContent = `
  #mobileHeaderPr,
  .text-center.mobile-only.bottom_pr.clear,
  .mobile-only > .text-center,
  .text-center.mobile-only.bottom_pr,
  .video-thumb:has(.relatedThumbPr-frame) 
  {
    display: none;
  }
`;
(document.head || document.documentElement).appendChild(style);
