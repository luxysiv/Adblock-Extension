// Inject CSS to hide ad elements
const css = `
    #hide_catfish > a,
    #catfish_content,
    .header > div > center {
        display: none !important;
    }
`;
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);

(function () {
    const popupTimeKey = "popupOpenedTime";
    const deviceType = /android|iphone|ipad|ipod/i.test(navigator.userAgent) ? "mobile" : "desktop";
    const popupIndexKey = "popupIndex_" + deviceType;

    // Giả lập thời gian mở popup để luôn bị chặn
    localStorage.setItem(popupTimeKey, Date.now().toString());
    localStorage.setItem(popupIndexKey, "0"); // hoặc giữ nguyên nếu muốn chặn chỉ theo thời gian

    // Ghi đè setItem để ngăn ghi đè các key liên quan
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function (key, value) {
        if (key === popupTimeKey || key === popupIndexKey) {
            console.log(`Chặn ghi đè ${key}`);
            return;
        }
        return originalSetItem.apply(this, arguments);
    };

    console.log("Đã chặn popup bằng cách ngăn ghi localStorage.");
})();
