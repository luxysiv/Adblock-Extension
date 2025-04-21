setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `   
    [src*="cloud.anycastapnic.com/"][src$=".gif"],
    [href^="https://www.az888.be/"]
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
