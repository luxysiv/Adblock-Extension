// Add CSS to hide immediately
const style = document.createElement("style");
  style.textContent = `
    .gridmenu,
    .box-raovat,
    .detail-ggfl,
    #admbackground,
    .detail__flex > .detail__qc,
    .overlay-ad,
    #LeaderBoardTop,
    .footer__register,
    .footer__m-right,
    .detail__cmain .detail-follow-gg,
    div.item:nth-of-type(20),
    div.item:nth-of-type(24),
    div.item:nth-of-type(25),
    .boxraovat_catedetail.mt-20:has(a[href*="raovat.tuoitre.vn"])
    {
      display: none !important;
    }
  `;
(document.head || document.documentElement).appendChild(style);
