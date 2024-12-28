// Create a <style> tag to insert CSS into the <head>
const style = document.createElement("style");
style.textContent = `
  /* Hide static and dynamic elements */
  [class^="advertisement-text"],
  [id="bottom-slider"],
  [id^="ai_widget-"] {
    display: none !important;
  }
`;

// Add <style> tag to <head> of page
document.head.appendChild(style);
