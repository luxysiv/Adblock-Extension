// Inject CSS to hide ad elements
const css = `
    #hide_catfish > a {
        display: none !important;
    }
`;
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);
