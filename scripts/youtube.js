(function () {
    document.addEventListener('DOMContentLoaded', () => {
        function skipAd() {
            let video = null;
            const fineScrubber = document.querySelector('.ytp-fine-scrubbing');

            if (window.location.pathname.startsWith('/shorts/')) return;

            const moviePlayer = document.querySelector('#movie_player');

            if (moviePlayer) {
                hasAd = moviePlayer.classList.contains('ad-showing');
                video = moviePlayer.querySelector('video.html5-main-video');

                if (hasAd) {
                    const skipButton = document.querySelector(`
                        .ytp-skip-ad-button,
                        .ytp-ad-skip-button,
                        .ytp-ad-skip-button-modern,
                        .ytp-ad-survey-answer-button
                    `);

                    if (skipButton) {
                        skipButton.click();
                        skipButton.remove();
                    } else if (video && video.src) {
                        video.currentTime = 9999;
                    }
                }

                if (video) {
                    video.addEventListener('pause', handleVideoPause);
                    video.addEventListener('mouseup', allowPauseVideo);
                    video.addEventListener('timeupdate', handleVideoTimeUpdate);
                }
            }

            const pieCountdown = document.querySelector('.ytp-ad-timed-pie-countdown-container');
            if (pieCountdown) pieCountdown.remove();

            const adBlockerWarningDialog = document.querySelector(
                'tp-yt-paper-dialog:has(#feedback.ytd-enforcement-message-view-model)'
            );
            if (adBlockerWarningDialog) adBlockerWarningDialog.remove();

            const adBlockerWarningInner = document.querySelector(
                '.yt-playability-error-supported-renderers:has(.ytd-enforcement-message-view-model)'
            );
            if (adBlockerWarningInner) replaceCurrentVideo();

            const adShortVideos = document.querySelectorAll(
                'ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)'
            );
            adShortVideos.forEach((adShortVideo) => adShortVideo.remove());
        }

        function handleVideoPause() {
            if (video && !pausedByUser && !isTabBlurred && !document.hidden) {
                video.play();
            }
        }

        function allowPauseVideo() {
            pausedByUser = true;
            clearTimeout(allowPauseVideoTimeoutId);
            allowPauseVideoTimeoutId = setTimeout(disallowPauseVideo, 500);
        }

        function disallowPauseVideo() {
            pausedByUser = false;
        }

        function handleVideoTimeUpdate() {
            if (hasAd || video === null) return;
            currentVideoTime = video.currentTime;
        }

        async function replaceCurrentVideo() {
            const start = Math.floor(currentVideoTime);
            for (let i = 0; i < 8; i++) {
                await waitFor(500);
                const videoId = getCurrentVideoId();
                const player = document.querySelector('#ytd-player');
                if (video && !video.src && videoId && player) {
                    player.loadVideoWithPlayerVars({ videoId, start });
                }
            }
        }

        function getCurrentVideoId() {
            const params = new URLSearchParams(location.search);
            return params.get('v');
        }

        function waitFor(millis) {
            return new Promise((resolve) => setTimeout(resolve, millis));
        }

        if (window.MutationObserver) {
            const observer = new MutationObserver(skipAd);
            observer.observe(document.body, {
                attributes: true,
                attributeFilter: ['class', 'src'],
                childList: true,
                subtree: true,
            });
        } else {
            setInterval(skipAd, 500);
        }

        let video = null;
        let hasAd = false;
        let currentVideoTime = 0;
        let pausedByUser = false;
        let isTabBlurred = false;
        let allowPauseVideoTimeoutId = 0;

        window.addEventListener('blur', () => (isTabBlurred = true));
        window.addEventListener('focus', () => (isTabBlurred = false));
    });
})();
