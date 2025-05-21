(function () {
    const includedKeywords = ['phimmoi.', 'ohaytv', 'motchill', 'motchiill', 'vietsubtv'];
    const currentDomain = window.location.hostname;

    if (!includedKeywords.some(keyword => currentDomain.includes(keyword))) {
        return;
    }

    function isPopupLikeContent(content) {
        const lower = content.toLowerCase();
        return (
            lower.includes('popup') ||
            lower.includes('popunder') ||
            lower.includes('38 * 60 * 1000') ||
            lower.includes('window.open')
        );
    }

    // Remove suspicious scripts
    document.querySelectorAll('script').forEach(script => {
        const content = script.textContent || '';
        const src = script.src || '';
        if (isPopupLikeContent(content) || isPopupLikeContent(src)) {
            script.remove();
        }
    });

    // Observer for dynamically added scripts
    new MutationObserver(mutations => {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                if (node.nodeName === 'SCRIPT') {
                    const content = node.textContent || '';
                    const src = node.src || '';
                    if (isPopupLikeContent(content) || isPopupLikeContent(src)) {
                        node.remove();
                    }
                }
            }
        }
    }).observe(document.documentElement, { childList: true, subtree: true });

    // Override eval and Function
    const originalEval = window.eval;
    window.eval = function (code) {
        if (isPopupLikeContent(code)) return null;
        return originalEval.call(this, code);
    };

    const originalFunction = window.Function;
    window.Function = function (...args) {
        const code = args.join(' ');
        if (isPopupLikeContent(code)) return function () {};
        return originalFunction.apply(this, args);
    };

    // Block window.open
    const originalOpen = window.open;
    window.open = function(url = '', ...args) {
        if (isPopupLikeContent(url)) return null;
        return originalOpen.call(this, url, ...args);
    };

    // Prevent suspicious anchor clicks
    document.addEventListener('click', e => {
        const anchors = document.querySelectorAll('a[target="_blank"]');
        anchors.forEach(a => {
            if (isPopupLikeContent(a.href)) a.remove();
        });
    }, true);
})();
