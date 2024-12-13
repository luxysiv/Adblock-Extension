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
    'ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)' // Handling ads in Shorts 
];

const skipButtonSelectors = [
    '.ytp-ad-skip-button', '.ytp-ad-skip-button-modern', '.ytp-ad-skip-button-container'
];

let video = null;

// Inject CSS to hide ad elements
function injectCSS() {
    const style = document.createElement('style');
    style.textContent = cssSelectors.join(', ') + ' { display: none !important; }';
    document.documentElement.appendChild(style);
}

injectCSS(); // Inject CSS immediately

// Check and handle ads on YouTube, including Shorts
function checkAndHandleAds() {
    const player = document.querySelector('.html5-video-player');
    const skipButton = document.querySelector(skipButtonSelectors.join(', '));

    if (player) {
        const isAdPlaying = player.classList.contains('ad-showing');
        video = player.querySelector('video.html5-main-video');

        if (isAdPlaying && video) {
            video.muted = true; // Mute ad audio
            video.currentTime = video.duration || 9999; // Skip ad by fast-forwarding
            if (skipButton) skipButton.click(); // Click "Skip Ad" button if present
        }
    }

    // Remove ads in Shorts
    const adShortVideos = document.querySelectorAll(
        'ytd-reel-video-renderer:has(.ytd-ad-slot-renderer)'
    );
    adShortVideos.forEach((adShort) => adShort.remove());

    // Handle adblocker warnings
    const adBlockerWarningDialog = document.querySelector(
        'tp-yt-paper-dialog:has(#feedback.ytd-enforcement-message-view-model)'
    );
    if (adBlockerWarningDialog) adBlockerWarningDialog.remove();

    const adBlockerWarningInner = document.querySelector('.yt-playability-error-supported-renderers');
    if (adBlockerWarningInner) {
        adBlockerWarningInner.remove();
    }
}

// Observe changes in the DOM to detect ads
function initObserver() {
    const observer = new MutationObserver(checkAndHandleAds);
    observer.observe(document.documentElement, { childList: true, subtree: true });
}

initObserver(); // Start observer

// Add event listeners for key controls
function handleGlobalKeyDownKeyUp(event) {
    if (document.activeElement?.matches('input, textarea, select')) return;
    // Allow pause/play via Spacebar or MediaPlayPause keys
    if (event.type === 'keydown' && ['KeyK', 'MediaPlayPause', 'Space'].includes(event.code)) {
        if (video) video.pause(); // Allow user to pause
    }
}

window.addEventListener('keydown', handleGlobalKeyDownKeyUp);
