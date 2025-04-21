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
        'ad-slot-renderer',
        '.yt-playability-error-supported-renderers',
        'tp-yt-paper-dialog:has(#feedback.ytd-enforcement-message-view-model)',
        'ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)',
        '.ytp-ad-timed-pie-countdown-container'
    ];

    const skipButtonSelectors = [
        '.ytp-skip-ad-button',
        '.ytp-ad-skip-button',
        '.ytp-ad-skip-button-modern',
        '.ytp-ad-survey-answer-button',
        '.ytp-ad-skip-button-container'
    ];

    let video = null;
    let currentVideoTime = 0;
    let pausedByUser = false;
    let isTabBlurred = false;
    let allowPauseTimeout = 0;

    function injectCSS() {
        const style = document.createElement('style');
        style.textContent = cssSelectors.join(', ') + ' { display: none !important; }';
        document.documentElement.appendChild(style);
    }

    function getCurrentVideoId() {
        return new URLSearchParams(location.search).get('v');
    }

    async function replaceCurrentVideo() {
        const start = Math.floor(currentVideoTime);
        for (let i = 0; i < 8; i++) {
            await new Promise(res => setTimeout(res, 500));
            const videoId = getCurrentVideoId();
            const player = document.querySelector('#ytd-player');
            if (video && !video.src && videoId && player?.loadVideoWithPlayerVars) {
                player.loadVideoWithPlayerVars({ videoId, start });
            }
        }
    }

    function handlePause() {
        if (video && !pausedByUser && !isTabBlurred && !document.hidden) {
            video.play();
        }
    }

    function allowPause() {
        pausedByUser = true;
        clearTimeout(allowPauseTimeout);
        allowPauseTimeout = setTimeout(() => pausedByUser = false, 500);
    }

    function updateTime() {
        if (video) currentVideoTime = video.currentTime;
    }

    function checkAds() {
        if (window.location.pathname.startsWith('/shorts/')) return;

        const player = document.querySelector('.html5-video-player');
        video = document.querySelector('video');

        if (player && video) {
            const isAd = player.classList.contains('ad-showing');

            if (isAd) {
                const skipBtn = document.querySelector(skipButtonSelectors.join(', '));
                video.muted = true;

                if (skipBtn) {
                    skipBtn.click();
                    skipBtn.remove?.();
                } else if (video.src) {
                    video.currentTime = video.duration; // tua hết quảng cáo
                }
            }

            video.removeEventListener('pause', handlePause);
            video.addEventListener('pause', handlePause);
            video.addEventListener('mouseup', allowPause);
            video.addEventListener('timeupdate', updateTime);
        }

        // Cleanup quảng cáo
        document.querySelector('.ytp-ad-timed-pie-countdown-container')?.remove();
        document.querySelector('tp-yt-paper-dialog:has(#feedback.ytd-enforcement-message-view-model)')?.remove();

        const adBlockerWarning = document.querySelector('.yt-playability-error-supported-renderers:has(.ytd-enforcement-message-view-model)');
        if (adBlockerWarning) replaceCurrentVideo();

        document.querySelectorAll('ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)')
            .forEach(el => el.remove());
    }

    function init() {
        injectCSS();
        setInterval(checkAds, 500);
        checkAds();
    }

    window.addEventListener('blur', () => isTabBlurred = true);
    window.addEventListener('focus', () => isTabBlurred = false);

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        init();
    } else {
        window.addEventListener('DOMContentLoaded', init, { once: true });
        window.addEventListener('pageshow', init, { once: true }); // xử lý bfcache
    }
})();
