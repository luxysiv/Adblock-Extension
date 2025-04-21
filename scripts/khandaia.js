setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `   
    [src*="cloud.anycastapnic.com/"][src$=".gif"],
    [href="https://az888.be"],
    [href="/top-nha-cai"]
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
