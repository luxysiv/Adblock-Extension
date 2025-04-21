setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `
    [src*="cloud.anycastapnic.com/"][src$=".gif"],
    [class^="css-"].MuiBox-root > [href*="https://www"],
    [class^="css-"].MuiStack-root a[href*="az888.be"]
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
