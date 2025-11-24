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
    let allowPauseVideoTimeoutId = 0;

    function injectCSS() {
        const style = document.createElement('style');
        style.textContent = cssSelectors.join(', ') + ' { display: none !important; }';
        document.documentElement.appendChild(style);
    }

    function getCurrentVideoId() {
        const params = new URLSearchParams(location.search);
        return params.get('v');
    }

    async function replaceCurrentVideo() {
        const start = Math.floor(currentVideoTime);
        for (let i = 0; i < 8; i++) {
            await new Promise(resolve => setTimeout(resolve, 500));
            const videoId = getCurrentVideoId();
            const player = document.querySelector('#ytd-player');
            if (video && !video.src && videoId && player?.loadVideoWithPlayerVars) {
                player.loadVideoWithPlayerVars({ videoId, start });
            }
        }
    }

    function handleVideoPause() {
        if (video && !pausedByUser && !isTabBlurred && !document.hidden) {
            video.play();
        }
    }

    function allowPauseVideo() {
        pausedByUser = true;
        clearTimeout(allowPauseVideoTimeoutId);
        allowPauseVideoTimeoutId = setTimeout(() => {
            pausedByUser = false;
        }, 500);
    }

    function handleVideoTimeUpdate() {
        if (video) currentVideoTime = video.currentTime;
    }

    function checkAndHandleAds() {
        // Bỏ qua YouTube Shorts
        if (window.location.pathname.startsWith('/shorts/')) return;

        const player = document.querySelector('.html5-video-player');
        video = document.querySelector('video');

        if (player && video) {
            const isAdPlaying = player.classList.contains('ad-showing');

            if (isAdPlaying) {
                video.muted = true;
                video.currentTime = 9999;
                const skipButton = document.querySelector(skipButtonSelectors.join(', '));
                if (skipButton) {
                    skipButton.click();
                    skipButton.remove?.();
                }
            }

            // Gắn các sự kiện nếu chưa gắn
            video.removeEventListener('pause', handleVideoPause);
            video.addEventListener('pause', handleVideoPause);
            video.addEventListener('mouseup', allowPauseVideo);
            video.addEventListener('timeupdate', handleVideoTimeUpdate);
        }

        // Loại bỏ các phần tử quảng cáo/cảnh báo nếu có
        document.querySelector('.ytp-ad-timed-pie-countdown-container')?.remove();
        document.querySelector('tp-yt-paper-dialog:has(#feedback.ytd-enforcement-message-view-model)')?.remove();

        const adBlockerWarningInner = document.querySelector('.yt-playability-error-supported-renderers:has(.ytd-enforcement-message-view-model)');
        if (adBlockerWarningInner) replaceCurrentVideo();

        document.querySelectorAll('ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)')
            .forEach(el => el.remove());
    }

    function init() {
        injectCSS();
        setInterval(checkAndHandleAds, 500); // Kiểm tra định kỳ
        checkAndHandleAds(); // Chạy lần đầu
    }

    window.addEventListener('blur', () => isTabBlurred = true);
    window.addEventListener('focus', () => isTabBlurred = false);

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        init();
    } else {
        window.addEventListener('DOMContentLoaded', init, { once: true });
        window.addEventListener('pageshow', init, { once: true });
    }
})();
