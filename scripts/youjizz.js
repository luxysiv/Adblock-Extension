const style = document.createElement("style");
style.textContent = `
  #mobileHeaderPr,
  .text-center.mobile-only.bottom_pr.clear,
  .mobile-only > .text-center,
  .text-center.mobile-only.bottom_pr,
  .relatedThumbPr-frame
  {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);
