setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `
    #tads, #tadsb, #rhs,
    .ads-ad, .commercial-unit-desktop-top,
    [data-text-ad], [aria-label="Ads"]
    {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
