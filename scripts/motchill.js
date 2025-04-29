// Hide ads with CSS
const css = `
    .catfish-img {
        display: none !important;
    }
`;
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);

// Lock localStorage and sessionStorage values
(function () {
    const popupKey = "popupLastOpened";
    const popupValue = Date.now().toString(); // hoặc dùng "0" nếu muốn chặn vĩnh viễn
    localStorage.setItem(popupKey, popupValue);

    // Ghi đè localStorage.setItem để chặn ghi đè giá trị popupLastOpened
    const originalLocalSetItem = localStorage.setItem;
    localStorage.setItem = function (key, value) {
        if (key === popupKey) {
            console.log("Blocked overwrite of popupLastOpened");
            return;
        }
        return originalLocalSetItem.apply(this, arguments);
    };

    // Ghi đè sessionStorage.getItem để luôn trả về "true" cho popupOpened
    const originalSessionGetItem = sessionStorage.getItem;
    sessionStorage.getItem = function (key) {
        if (key === "popupOpened") return "true";
        return originalSessionGetItem.call(this, key);
    };

    // Ghi đè sessionStorage.setItem để chặn lưu popupOpened
    const originalSessionSetItem = sessionStorage.setItem;
    sessionStorage.setItem = function (key, value) {
        if (key === "popupOpened") {
            console.log("Blocked write to popupOpened");
            return;
        }
        return originalSessionSetItem.call(this, key, value);
    };
})();
