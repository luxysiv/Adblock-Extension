// Add CSS to hide immediately
function addStyle() {
  if (document.head) {
    const style = document.createElement("style");
    style.textContent = `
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
    document.head.appendChild(style);
  } else {
    setTimeout(addStyle, 10);
  }
}

// Call the addStyle() function immediately
addStyle();

// Hide elements containing the keyword "Classifieds"
function hideRaoVat() {
    document.querySelectorAll('div.boxraovat_catedetail.mt-20').forEach((element) => {
        if (element.textContent.includes('Rao vặt')) {
            element.style.display = 'none'; // Hide element
        }
    });
}

// Call function to hide available elements
hideRaoVat();

// Observe DOM changes to hide new elements
const observer = new MutationObserver(() => {
    hideRaoVat(); // Hide if new element is added
});

// Start observing changes throughout your body.
observer.observe(document.body, { childList: true, subtree: true });
