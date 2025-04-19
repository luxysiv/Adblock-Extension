setTimeout(() => {
  const style = document.createElement("style");
  style.textContent = `
    .d-sm-none,
    [class="casters"],
    [class="introduce"],
    [class*="btn btn-bet"],
    [class="group-link dt d-inline-block d-sm-none"],
    [class*="bbURL"],
    [class="bbColor"],
    [id*="partner"],
    [class*="size-728x90"],
    [src*="images/dt"][src$=".gif"],
    [src*="wp-content/uploads"][src$=".gif"],
    [href^="/go"],
    [class="box box-host"],
    [class="topnhacai"],
    [href*="mailto:ads"],
    div[class="mmo for-mobile"],
    div[class="mmo mmo-fixbot for-mobile ft-box"],
    div[class*="bg-overlay active"],
    div[class*="modal"],
    [class*="modal-"].show,
    div.d-sm-none.group-link:nth-of-type(3) {
      display: none !important;
      visibility: hidden !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}, 0);
