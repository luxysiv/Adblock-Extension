// Inject CSS to hide ad elements
const css = `
    .box-raovat,
    .detail-ggfl,
    #admbackground,
    .detail__flex > .detail__qc,
    .overlay-ad,
    #LeaderBoardTop,
    .footer__register,
    .footer__m-right,
    .detail__cmain .detail-follow-gg {
        display: none !important;
    }
`;

// Add the defined CSS to the document
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);

// The element removal function is based on the keyword "Snoop" 
function removeRaoVat() {
    document.querySelectorAll('div.boxraovat_catedetail.mt-20').forEach(function(element) {
        if (element.textContent.includes('Rao vặt')) {
            element.remove();
        }
    });
}

// Call the function for the first time to delete the current elements 
removeRaoVat();

// Observing changes in DOM 
const observer = new MutationObserver(() => {
    removeRaoVat(); // Delete if new element is detected 
});

// Start observing the whole body 
observer.observe(document.body, { childList: true, subtree: true });
