const style = document.createElement("style");
style.textContent = `
  .adsbypubpower,
  .p-body-sidebar>.block>.block-container:has([data-widget_id]),
  .p-body-sidebar>.block>.block-container:has(.adsbypubpower),
  div.message--post,
  div[style]:has(.adsbypubpower)
  {
    display: none !important;
  }
`;
(document.head || document.documentElement).appendChild(style);
