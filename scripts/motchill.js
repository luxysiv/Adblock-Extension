(function() {
    const checkAndRemoveScripts = () => {
        document.querySelectorAll('script').forEach(script => {
            if (script.textContent.includes('pop') || 
                script.textContent.includes('pop')) {
                script.remove();
                console.log('[Blocked] Removed malicious script');
            }
        });
    };
    
    checkAndRemoveScripts();
    
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.tagName === 'SCRIPT') {
                        if (node.textContent.includes('popupOpened')) {
                            node.remove();
                            console.log('[Blocked] Removed dynamically added script');
                        }
                    }
                });
            }
        });
        checkAndRemoveScripts();
    });
    
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true
    });
})();
