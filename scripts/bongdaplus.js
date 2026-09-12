// Bao gồm tất cả các vị trí quảng cáo SAS (SmartAdServer) trên bongdaplus:
// mọi slot đều có thuộc tính banner-adpos, VD: ADMTOP, ADFIX, ADTOP, ADBNN,
// ADHOT, ADCEN1/2/3/4, ADNAT1/2, ADINPHOME, AMINP, ADRGT2..6, ADBOT, ADFT
const staticCss = `
    [banner-adpos],
    .banner,
    .admob,
    .adweb,
    .adinpg,
    center:has([banner-adpos]),
    li:has([banner-adpos]),
    #liveHome,
    [class*="live-box"],
    [class*="emobar"]
    {
        display: none !important;
    }

    [banner-adpos] + .clz,
    [banner-adpos] + .clx,
    [banner-adpos] ~ .clz,
    [banner-adpos] ~ .clx {
        display: none !important;
    }

    .clz,
    .clx,
    .relates,
    .tip-lst,
    .mix-tags,
    .mix-story,
    .mix-stars,
    .mix-specs,
    .mix-predict,
    .mix-cats,
    .email-box
    {
        display: none !important;
    }

    .tx-cen.emobar,
    #aplbshare.prescript {
        display: none !important;
    }
`;

// Nội dung / bài viết tài trợ theo chủ đề (giữ nguyên các bộ lọc trước đó)
const keywords = [
    "phui.bongdaplus.vn", "mansion-sports",
    "chuyen-de/phong-trao", "/tip-tu-chuyen-gia",
    "/goc-check-var", "/hau-truong-bong-da",
    "/ben-ngoai-duong-piste", "/hotgirl", "/esports",
    "/soi-keo", "/dam-me", "/tran-cau-vang",
    "/keo-xien-tags", "/phao-cuu-sinh-tags", "/bong-da-phong-trao",
    "/bet-of-the-day-tags", "/nhan-dinh-bong-da"
];

const dynamicSelectors = keywords.flatMap(keyword => [
    `li:has(a[href*="${keyword}"])`,
    `[class*="${keyword}"]`,
    `[id*="${keyword}"]`,
    `a[href*="${keyword}"]`,
]);

const dynamicCss = dynamicSelectors.join(', ') + ' { display: none !important; }';

const style = document.createElement('style');
style.textContent = staticCss + '\n' + dynamicCss;
document.documentElement.appendChild(style);