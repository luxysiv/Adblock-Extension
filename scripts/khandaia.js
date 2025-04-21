setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = ` 
    [class^="MuiStack-root css"],
    [src*="cloud.anycastapnic.com/"][src$=".gif"],
    [class^="css-"].MuiBox-root > [href*="https://www"]
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
