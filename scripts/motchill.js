(function() {
    const originalOpen = window.open;
    window.open = function(url) {
        if (url && url.includes('pop')) {
            console.log('[Blocked] Popup:', url);
            return null;
        }
        return originalOpen.apply(window, arguments);
    };

    document.querySelectorAll('script').forEach(script => {
        if (script.textContent.toLowerCase().includes('popup')) {
            script.remove();
            console.log('[Blocked] Removed existing popup script');
        }
    });

    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeName === 'SCRIPT') {
                    const scriptContent = node.textContent.toLowerCase();
                    const scriptSrc = node.src?.toLowerCase() || '';
                    
                    if (scriptContent.includes('popup') || scriptSrc.includes('popup')) {
                        node.remove();
                        console.log('[Blocked] Prevented new popup script:', node.src || 'inline-script');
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
    window.eval = function(code) {
        if (code.toLowerCase().includes('popup')) {
            console.log('[Blocked] eval() with popup code');
            return null;
        }
        return originalEval.apply(this, arguments);
    };

    const originalFunction = window.Function;
    window.Function = function() {
        const args = [...arguments];
        const code = args.pop()?.toLowerCase() || '';
        
        if (code.includes('popup')) {
            console.log('[Blocked] Function() with popup code');
            return function() {};
        }
        return originalFunction.apply(this, args.concat(code));
    };

    console.log('Anti-popup script injected successfully!');
})();
