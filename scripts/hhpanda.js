// Inject CSS to hide ad elements
const css = `
    .overlay_content,
    #overlay,
    .btn-fanpage.btn-default.btn-block.btn,
    .blink_me,
    .underplayer_btn {
        display: none !important;
    }
`;

// Add the defined CSS to the document
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);
