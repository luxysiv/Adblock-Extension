(function () {
    const includedKeywords = [
        'phimmoi.', 'ohaytv', 'motchill',
        'motchiill', 'vietsubtv'
        
    ];
    const currentDomain = window.location.hostname;

    if (!includedKeywords.some(keyword => currentDomain.includes(keyword))) {
        console.log('[Blocked] Skipped on', currentDomain);
        return;
    }
    
    function isPopupLikeContent(content) {
        const lower = content.toLowerCase();
        return (
            lower.includes('popup') ||
            lower.includes('popunder') ||
            lower.includes('android|webos|iphone')
        );
    }

    document.querySelectorAll('script').forEach(script => {
        const content = script.textContent || '';
        const src = script.src || '';
        if (isPopupLikeContent(content) || isPopupLikeContent(src)) {
            script.remove();
            console.log('[Blocked] Removed existing suspicious script');
        }
    });

    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeName === 'SCRIPT') {
                    const content = node.textContent || '';
                    const src = node.src || '';
                    if (isPopupLikeContent(content) || isPopupLikeContent(src)) {
                        node.remove();
                        console.log('[Blocked] Prevented new suspicious script:', src || 'inline-script');
                    }
                }
            });
        });
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    const originalEval = window.eval;
    window.eval = function (code) {
        if (isPopupLikeContent(code)) {
            console.log('[Blocked] eval() with suspicious code');
            return null;
        }
        return originalEval.apply(this, arguments);
    };

    const originalFunction = window.Function;
    window.Function = function () {
        const args = [...arguments];
        const code = args.pop()?.toString() || '';
        if (isPopupLikeContent(code)) {
            console.log('[Blocked] Function() with suspicious code');
            return function () { };
        }
        return originalFunction.apply(this, args.concat(code));
    };

    console.log('Anti-popup script injected successfully!');
})();
