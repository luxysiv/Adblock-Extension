const style = document.createElement("style");
style.textContent = `
  .asd-headt,
  .detail__foru,
  .mb-40.section__qadd,
  .super-masthead,
  .top-banner,
  [class*="box-home"],
  [data-marked-zoneid="tn_detail_danhchoban"],
  [data-marked-zoneid="tn_detail_quantam"],
  [id^="dablewidget_"],
  zone
  {
    display: none;
  }
`;
(document.head || document.documentElement).appendChild(style);
