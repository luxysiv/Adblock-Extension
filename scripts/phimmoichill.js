// Inject CSS to hide ad elements
const css = `
    .off-ads,
    .banner-ads,
    .hidemobile,
    #mobiads,
    #an_catfish,
    #headermbads,
    #botplayeradsmb {
        display: none !important;
    }
`;
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);
