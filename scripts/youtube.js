(function () {
    'use strict';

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
                } else if (
                    video.src &&
                    isFinite(video.duration) &&
                    video.duration < 60
                ) {
                    video.currentTime = video.duration - 0.1;
                }
            }

            video.removeEventListener('pause', handlePause);
            video.addEventListener('pause', handlePause);
            video.addEventListener('mouseup', allowPause);
            video.addEventListener('timeupdate', updateTime);
        }

        // Remove common overlays and ad warnings
        [
            '.ytp-ad-timed-pie-countdown-container',
            '.ytp-ad-player-overlay',
            '.ytp-ad-overlay-container',
            '.ytp-ad-image-overlay',
            '.ytp-spinner',
            '.ytp-ad-module',
            'tp-yt-paper-dialog:has(#feedback.ytd-enforcement-message-view-model)'
        ].forEach(sel => document.querySelector(sel)?.remove());

        const adBlockerWarning = document.querySelector('.yt-playability-error-supported-renderers:has(.ytd-enforcement-message-view-model)');
        if (adBlockerWarning) replaceCurrentVideo();

        document.querySelectorAll('ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)')
            .forEach(el => el.remove());
    }

    function init() {
        setInterval(checkAds, 500);
        checkAds();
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
