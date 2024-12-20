// Inject CSS to hide ad elements
const css = `
    .ads,
    .closecf,
    .adsv2,
    #box_ads,
    #catfish,
    #header_ads,
    .banner-ads-cs,
    .ads_player.Ads,
    #invideo_wrapper {
        display: none !important;
    }
`;

// Add the defined CSS to the document
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);

// List of selectors to be removed
const selectors = [
  '[href*="javascript:hide_catfish()"]',
  '[href*="utm_medium=topbanner"]',
  '[class*="mb_catfix_adv"]',
  '[class*="mobile-catfixx"]',
  '[class*="pc-catfixx"]',
  '[id*="hide_catfix"]',
  '[class*="pc_catfix_adv"]',
  '[class*="mobile-catfish-top"]',
  '[class*="header-ads-mobile"]',
  '[class*="Ads home_ads"]',
  '[class*="ads-300"]',
  '[class*="Ads bellow_ads_player"]',
  '[class*="Ads ads_player"]',
  '[id*="invideo_wrapper"]',
  '[class*="Adv ad-center-header"]',
  '[class*="pc-catfixx"]'
];

// The function removes elements by selector
function removeElements() {
  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => el.remove());
  });
}

// DOM monitoring initialization function
function observeDOM() {
  const observer = new MutationObserver(() => {
    removeElements();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Make sure the script runs smoothly across all states
function initCleaner() {
  removeElements();  // Immediately remove the elements that already exist 
  observeDOM();      // DOM change tracking
}

// Launch of script
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCleaner);
} else {
  initCleaner();
}
