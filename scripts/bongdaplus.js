// Static CSS rules
const staticCss = `
    .clz, .relates, .tip-lst,
    .mix-tags, .mix-story, .mix-stars,
    .mix-specs, .email-box, .mix-predict,
    .tx-cen.emobar, #ADMTOP,
    #aplbshare.prescript,
    div.clz:nth-of-type(1),
    div.clx:nth-of-type(14),
    div.clx:nth-of-type(16),
    div.row:nth-of-type(15),
    div.row:nth-of-type(17),
    main:nth-child(3) > 
    section:last-child > 
    div.cont-wrap > 
    div.row:first-child > 
    div.col.pad-300:first-child > 
    div.mix-cats:nth-child(6) > 
    div.row:nth-child(12) > 
    div.col.m12.w6:last-child > 
    div.capt-cover.ex-nav:first-child {
        display: none !important;
    }
`;

// Keywords to block
const keywords = [
    "phui.bongdaplus.vn", "mansion-sports",
    "chuyen-de/phong-trao", "/tip-tu-chuyen-gia",
    "/goc-check-var", "/hau-truong-bong-da",
    "/ben-ngoai-duong-piste", "/hotgirl", "/esports",
    "/soi-keo", "/dam-me", "/tran-cau-vang",
    "/keo-xien-tags", "/phao-cuu-sinh-tags", "/bong-da-phong-trao",
    "/bet-of-the-day-tags", "/nhan-dinh-bong-da"
];

// Dynamic CSS using :has()
const dynamicSelectors = keywords.flatMap(keyword => [
    `li:has(a[href*="${keyword}"])`,
    `[class*="${keyword}"]`,
    `[id*="${keyword}"]`,
    `a[href*="${keyword}"]`,
]);

const dynamicCss = dynamicSelectors.join(', ') + ' { display: none !important; }';

// Inject all CSS into the page
const style = document.createElement('style');
style.textContent = staticCss + '\n' + dynamicCss;
document.documentElement.appendChild(style);
