// Mapping between hostname and script paths
const scriptMap = {
  "phimmoichill": "phimmoichill.js",
  "bongdaplus.vn": "bongdaplus.js",
  "vnexpress.net": "vnexpress.js",
  "youtube.com": "youtube.js",
  "phimnhanh": "phimnhanh.js",
  "24h.com.vn": "24h.js",
  "tuoitre.vn": "tuoitre.js",
  "truyensex": "truyensex.js",
  "animevietsub" :"animevietsub.js",
  "phimmoi.": "phimmoi.js",
  "tvphim": "tvphim.js",
  "hhpanda": "hhpanda.js",
  "bbc.com": "bbc.js",
  "hhchina": "hhchina.js",
  "tv3dhay": "tv3dhay.js",
  "dantri.com.vn": "dantri.js",
  "phimnhua": "phimnhua.js",
  "apkpure": "apkpure.js",
  "apkmirror.com": "apkmirror.js",
  "uptodown.com": "uptodown.js",
  "hoathinh3d": {
    domains: ["hh3d", "phimhoathinh3d"],
    script: "hh3d.js"
  },
  "xembongdalau": {
    // Multiple domains point to the same script
    domains: ["thapcam", "vebo", "90phut", "xoilac", "banhkhuc"],
    script: "xembongdalau.js"
  }
};

// Get the current hostname
const hostname = location.hostname;

// Find the matching script for the current page
let scriptToInject = null;

Object.keys(scriptMap).forEach((key) => {
  const mapping = scriptMap[key];

  if (typeof mapping === "string") {
    // Single domain case
    if (hostname.includes(key)) {
      scriptToInject = mapping;
    }
  } else if (typeof mapping === "object" && mapping.domains) {
    // Multiple domains case
    if (mapping.domains.some((domain) => hostname.includes(domain))) {
      scriptToInject = mapping.script;
    }
  }
});

// Inject the matching script if found
if (scriptToInject) {
  const scriptPath = chrome.runtime.getURL(`scripts/${scriptToInject}`);

  // Create and inject the script
  const script = document.createElement("script");
  script.src = scriptPath;
  script.type = "text/javascript";
  script.async = false; // Ensure script runs in order
  document.documentElement.appendChild(script);
} else {
  // If there is no separate script, run cosmetic.js
  const scriptPath = chrome.runtime.getURL("scripts/cosmetic.js");
  const script = document.createElement("script");
  script.src = scriptPath;
  script.type = "text/javascript";
  script.async = false;
  document.documentElement.appendChild(script);
}
