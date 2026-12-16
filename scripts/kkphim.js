(function () {

if (window.__kkphimUniversalHooked) return;
window.__kkphimUniversalHooked = true;

console.log("KKPHIM universal hook loaded");

const nativeFetch = window.fetch.bind(window);

async function processPlaylist(url) {

    const res = await nativeFetch(url);
    let text = await res.text();

    // convert relative -> absolute
    text = text.replace(/^[^#].*$/gm, (line) => {

        try {
            return new URL(line.trim(), url).href;
        } catch {
            return line;
        }

    });

    // convert URI=""
    text = text.replace(/URI="([^"]+)"/g, (_, u) => {

        try {
            return `URI="${new URL(u, url).href}"`;
        } catch {
            return `URI="${u}"`;
        }

    });

    // normalize ad/movie segment URLs and clean playlist artifacts
    {
        const lines = text.replace(/\r\n/g, "\n").split("\n");
        const isAdSegment = (line) => {
            const s = line.trim();
            if (!s || s.startsWith("#")) return false;
            // Ad segments observed as orphan/odd segments (e.g. /v10/<hash>/segment_0001.ts)
            // Movie segments may use convertvN/ prefix and must be kept (prefix stripped below).
            return /(^|\/)v\d+\/[a-f0-9]{16,}\/segment_\d+\.ts(\?|$)/i.test(s) || /(^|\/)segment_\d+\.ts(\?|$)/i.test(s);
        };

        const cleaned = [];
        for (let i = 0; i < lines.length; i++) {
            let line = lines[i];
            const trimmed = line.trim();

            // drop discontinuity/key markers (user requested cleanup)
            if (trimmed === "#EXT-X-DISCONTINUITY" || /^#EXT-X-KEY:METHOD=NONE/i.test(trimmed)) {
                continue;
            }

            // skip ad segment + its preceding EXTINF (and nearby markers already handled)
            if (isAdSegment(trimmed)) {
                while (cleaned.length && /^#EXTINF:/i.test(cleaned[cleaned.length - 1].trim())) {
                    cleaned.pop();
                }
                continue;
            }

            // keep movie segments but strip convertvN/ folder
            if (trimmed && !trimmed.startsWith("#")) {
                line = line.replace(/\/convertv\d+\//gi, "/");
            }

            cleaned.push(line);
        }

        text = cleaned.join("\n");
    }

    // nếu là master playlist
    if (text.includes("#EXT-X-STREAM-INF")) {

        const lines = text.trim().split("\n");

        const sub = lines[lines.length - 1];

        try {

            const subUrl = new URL(sub, url).href;

            console.log("Sub playlist:", subUrl);

            return processPlaylist(subUrl);

        } catch {}

    }

    const blob = new Blob([text], {
        type: "application/vnd.apple.mpegurl"
    });

    return URL.createObjectURL(blob);

}


// =======================
// HLS HOOK
// =======================

function installHlsHook() {

    if (!window.Hls || window.__kkphimHooked) return;

    window.__kkphimHooked = true;

    const original = Hls.prototype.loadSource;

    Hls.prototype.loadSource = async function (url) {

        try {

            if (!url || url.startsWith("blob:")) {
                return original.call(this, url);
            }

            console.log("Original playlist:", url);

            const newUrl = await processPlaylist(url);

            console.log("Patched playlist:", newUrl);

            return original.call(this, newUrl);

        } catch (e) {

            console.error("Playlist patch failed:", e);

            return original.call(this, url);

        }

    };

    console.log("HLS hook installed");

}


// =======================
// FETCH HOOK
// =======================

const originalFetch = window.fetch;

window.fetch = async function (...args) {

    const input = args[0];
    const url =
        typeof input === "string" ? input :
        (input instanceof URL) ? input.href :
        (input && typeof input.url === "string" ? input.url : "");

    if (url.includes(".m3u8")) {

        try {

            console.log("Fetch playlist:", url);

            const newUrl = await processPlaylist(url);

            if (input instanceof Request) {
                return originalFetch.call(this, new Request(newUrl, input), args[1]);
            }

            return originalFetch.call(this, newUrl, args[1]);

        } catch (e) {
            console.error("Fetch playlist patch failed:", e);
        }

    }

    return originalFetch.apply(this, args);

};


// =======================
// XHR HOOK
// =======================

const open = XMLHttpRequest.prototype.open;

XMLHttpRequest.prototype.open = function (method, url, ...rest) {

    const u = typeof url === "string" ? url : "";
    if (u.includes(".m3u8")) {
        console.log("XHR playlist:", u);
    }

    return open.call(this, method, url, ...rest);

};


// =======================
// WAIT FOR HLS
// =======================

function waitForHls() {

    if (window.Hls) {

        installHlsHook();

    } else {

        requestAnimationFrame(waitForHls);

    }

}

waitForHls();


// =======================
// WATCH URL CHANGE
// =======================

let lastUrl = location.href;

setInterval(() => {

    if (location.href !== lastUrl) {

        console.log("URL changed:", location.href);

        lastUrl = location.href;

        window.__kkphimHooked = false;

        installHlsHook();

    }

}, 500);


// =======================
// DOM OBSERVER
// =======================

const observer = new MutationObserver(() => {

    if (!window.__kkphimHooked && window.Hls) {

        installHlsHook();

    }

});

observer.observe(document.documentElement, {
    childList: true,
    subtree: true
});

})();
