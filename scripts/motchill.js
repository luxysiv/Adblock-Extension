(function() {
    function blockPopupLogic() {
        const originalOpen = window.open;
        window.open = function(url) {
            if (url && url.includes('pop')) {
                console.log('[Blocked] Popup:', url);
                return null;
            }
            return originalOpen.apply(window, arguments);
        };

        document.querySelectorAll('script').forEach(script => {
            if (script.textContent.includes('popup')) {
                script.remove();
                console.log('[Blocked] Removed existing popup script');
            }
        });
    }
    
    blockPopupLogic();

    window.addEventListener('pageshow', function(event) {
        if (event.persisted) {
            console.log('[Info] Page loaded from cache');
            blockPopupLogic();
        }
    });
})();
