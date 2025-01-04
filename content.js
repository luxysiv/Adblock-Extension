// Mapping between hostname and script
const scriptMap = {
  "phimmoichill": "phimmoichill.js",
  "bongdaplus.vn": "bongdaplus.js",
  "vnexpress.net": "vnexpress.js",
  "youtube.com": "youtube.js",
  "phimnhanh": "phimnhanh.js",
  "24h.com.vn": "24h.js",
  "tuoitre.vn": "tuoitre.js",
  "truyensex": "truyensex.js",
  "animevietsub": "animevietsub.js",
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
    domains: ["thapcam", "vebo", "90phut", "xoilac", "banhkhuc"],
    script: "xembongdalau.js"
  }
};

// List of excluded hostnames
const excludedDomains = [
  "github.com",
  "workers.dev"
];

// Get current hostname
const hostname = location.hostname;

// Check and find suitable script
let scriptToInject = null;

Object.keys(scriptMap).forEach((key) => {
  const mapping = scriptMap[key];

  if (typeof mapping === "string") {
    // In case of a domain
    if (hostname.includes(key)) {
      scriptToInject = mapping;
    }
  } else if (typeof mapping === "object" && mapping.domains) {
    // Multiple domain case
    if (mapping.domains.some((domain) => hostname.includes(domain))) {
      scriptToInject = mapping.script;
    }
  }
});

// Inject the corresponding script or skip if it is in the exclusion list.
if (scriptToInject) {
  const scriptPath = chrome.runtime.getURL(`scripts/${scriptToInject}`);

  // Create and inject script
  const script = document.createElement("script");
  script.src = scriptPath;
  script.type = "text/javascript";
  script.async = false; // Make sure scripts run sequentially
  document.documentElement.appendChild(script);
} else if (!excludedDomains.some((domain) => hostname.includes(domain))) {
  // If there is no matching script and it is not on the exclusion list
  const scriptPath = chrome.runtime.getURL("scripts/cosmetic.js");
  const script = document.createElement("script");
  script.src = scriptPath;
  script.type = "text/javascript";
  script.async = false;
  document.documentElement.appendChild(script);
}
