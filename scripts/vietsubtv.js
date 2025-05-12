// Inject CSS to hide ad elements
const css = `
    [id="preload"],
    #hide_catfish > a,
    #catfish_content,
    .header > div > center {
        display: none !important;
    }
`;
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);
