// Set a cookie with the key 'popupOpened' to prevent popup ads
document.cookie = "popupOpened=true; path=/; expires=Fri, 31 Dec 9999 23:59:59 GMT;";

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
