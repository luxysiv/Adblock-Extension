(function () {
'use strict';

const cssSelectors = [  
    '.video-ads.ytp-ad-module',  
    '.ytp-ad-overlay-container',  
    'ytd-ad-slot-renderer',  
    '#masthead-ad',  
    'ytd-rich-item-renderer:has(.ytd-ad-slot-renderer)',  
    'ytd-rich-section-renderer:has(.ytd-statement-banner-renderer)',  
    'tp-yt-paper-dialog:has(yt-mealbar-promo-renderer)',  
    'ytd-popup-container:has(a[href="/premium"])',  
    'yt-mealbar-promo-renderer',  
    '#related #player-ads',  
    '#related ytd-ad-slot-renderer',  
    'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"]',  
    'ytm-companion-ad-renderer',  
    'ad-slot-renderer'  
];  

const skipButtonSelectors = [  
    '.ytp-ad-skip-button', '.ytp-ad-skip-button-modern', '.ytp-ad-skip-button-container'  
];  

function injectCSS() {  
    const style = document.createElement('style');  
    style.textContent = cssSelectors.join(', ') + ' { display: none !important; }';  
    document.documentElement.appendChild(style);  
}  

function checkAndHandleAds() {  
    const player = document.querySelector('.html5-video-player');  
    const video = document.querySelector('video');  
    const skipButton = document.querySelector(skipButtonSelectors.join(', '));  

    if (player && video) {  
        const isAdPlaying = player.classList.contains('ad-showing');  

        if (isAdPlaying) {  
            video.muted = true;  
            video.currentTime = video.duration;  

            if (skipButton) skipButton.click();  
        }  
    }  
}  

function initObserver() {  
    const observer = new MutationObserver(checkAndHandleAds);  
    observer.observe(document.documentElement, { childList: true, subtree: true });  
}  

function init() {  
    injectCSS();  
    initObserver();  
    checkAndHandleAds(); // Run once initially  
}  

if (document.readyState === 'complete' || document.readyState === 'interactive') {  
    init();  
} else {  
    window.addEventListener('DOMContentLoaded', init, { once: true });  
    window.addEventListener('pageshow', init, { once: true }); // Handle bfcache restore  
}

})();

