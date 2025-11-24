const style = document.createElement("style");
style.textContent = `
  [class$="clearfix ad-tabSplit watchpageAd"],
  [class$="clearfix middleAdContainer"],
  [class$="clearfix ad-tabSplit"],
  [class="adsbytrafficjunky"]
  {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);
