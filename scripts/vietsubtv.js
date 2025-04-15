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

// Hàm tua nhanh video quảng cáo
function skipAdVideo(video) {
    if (video && video.duration) {
        video.muted = true; // Tắt tiếng quảng cáo
        video.currentTime = video.duration; // Tua đến cuối video
        console.log("Skipped ad video.");
    }
}

// Hàm nhấn nút "Bỏ qua quảng cáo" nếu có
function clickSkipButton() {
    const skipText = document.querySelector('.jw-skiptext'); // Phần chữ "Bỏ qua quảng cáo"
    const skipButton = document.querySelector('.jw-skip-icon'); // Nút Skip (icon)

    if (skipText && skipButton && skipText.innerText.includes("Bỏ qua quảng cáo")) {
        console.log("Clicking 'Bỏ qua quảng cáo' button.");
        skipButton.click(); // Nhấn nút Skip
    }
}

// Theo dõi DOM để phát hiện quảng cáo và skip
const observer = new MutationObserver(() => {
    const adPlayer = document.querySelector('.jw-flag-ads'); // Player ở trạng thái quảng cáo
    const video = document.querySelector('.jw-video'); // Video trong JW Player

    if (adPlayer && video) {
        skipAdVideo(video); // Tua video quảng cáo
        setTimeout(clickSkipButton, 500); // Nhấn nút "Bỏ qua quảng cáo" sau 0.5s
    }
});

// Bắt đầu theo dõi toàn bộ trang web
observer.observe(document.documentElement, { childList: true, subtree: true });

(function () {
    const farFuture = new Date("9999-01-01").getTime();
    localStorage.setItem("popupOpenedTime", farFuture.toString());

    // Ngăn script khác ghi đè
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function (key, value) {
        if (key === "popupOpenedTime") {
            console.log("Chặn ghi đè popupOpenedTime");
            return;
        }
        return originalSetItem.apply(this, arguments);
    };

    // Optional: Chặn đọc lại giá trị khác
    const originalGetItem = localStorage.getItem;
    localStorage.getItem = function (key) {
        if (key === "popupOpenedTime") {
            return farFuture.toString();
        }
        return originalGetItem.apply(this, arguments);
    };

    console.log("Đã set popupOpenedTime tới năm 9999 và khoá lại.");
})();
