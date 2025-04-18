document.querySelectorAll('*').forEach(el => {
    for (let attr of el.attributes) {
        if (attr.value.includes('/banner/')) {
            el.style.display = 'none';
            break;
        }
    }
});
