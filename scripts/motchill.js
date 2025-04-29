const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
            if (node.tagName === 'SCRIPT' && 
                node.textContent.includes('popupOpened')) {
                node.remove();
                console.log("Removed malicious script!");
            }
        });
    });
});

observer.observe(document.documentElement, {
    childList: true,
    subtree: true
});
