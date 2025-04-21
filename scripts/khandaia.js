setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `
    [src*="cloud.anycastapnic.com/"][src$=".gif"],
    [class^="css-"].MuiStack-root a[href*="888"]
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
