// Add CSS to instantly hide static elements
const immediateStyle = document.createElement("style");
immediateStyle.textContent = `
  [class*="bbURL"],
  [class="bbColor"],
  [id*="partner"],
  [src*="images/dt"][src$=".gif"],
  [src*="wp-content/uploads"][src$=".gif"],
  [href^="/go"],
  [href*="mailto:ads"],
  div[class="mmo for-mobile"],
  div[class="mmo mmo-fixbot for-mobile ft-box"],
  div[class*="bg-overlay active"],
  div[class*="modal"],
  [class*="modal-"].show,
  div[class*="inner"] {
    display: none !important;
  }
`;
document.head.appendChild(immediateStyle);

// Check and add hidden CSS after loading or from cache
const hideDynamicElements = () => {
  const delayedStyle = document.createElement("style");
  delayedStyle.textContent = `
    [href^="/go"],
    div[class="mmo for-mobile"],
    div[class="mmo mmo-fixbot for-mobile ft-box"],
    div[class*="bg-overlay active"],
    div[class*="modal"],
    [class*="modal-"].show,
    div[class*="inner"] {
      display: none !important;
    }
  `;
  document.head.appendChild(delayedStyle);
};

// Callback after 0.5 seconds to hide dynamic element
setTimeout(hideDynamicElements, 500);

// Handling reloads from cache
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    hideDynamicElements();
  }
});
