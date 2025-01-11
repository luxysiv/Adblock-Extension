// Create a <style> tag to insert CSS into the <head>
const style = document.createElement("style");
style.textContent = `
  [id="web-login-container"],
  [id*="login-full-panel"],
  [class="douyin-login__header"],
  article[class="web-login-common-wrapper"]>div {
    display: none !important;
  }
`;

// Add <style> tag to <head> of page
document.head.appendChild(style);
