(function() {
    'use strict';

    // Inject CSS sớm để ẩn quảng cáo
    const style = document.createElement('style');
    style.textContent = `
        #tads, #tadsb, #rhs,
        .ads-ad, .commercial-unit-desktop-top,
        [data-text-ad], [aria-label="Ads"] {
            display: none !important;
        }
    `;
    const observerHead = new MutationObserver(() => {
        if (document.head) {
            document.head.appendChild(style);
            observerHead.disconnect();
        }
    });
    observerHead.observe(document.documentElement, { childList: true, subtree: true });

    // Xóa các phần tử quảng cáo được tải sau
    function hideAds() {
        const selectors = [
            '#tads', '#tadsb', '#rhs',
            '.ads-ad', '.commercial-unit-desktop-top',
            '[data-text-ad]', '[aria-label="Ads"]'
        ];
        selectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => el.remove());
        });
    }

    const observer = new MutationObserver(hideAds);
    window.addEventListener('DOMContentLoaded', () => {
        hideAds();
        observer.observe(document.body, { childList: true, subtree: true });
    });
})();
