// Exclusion List
const excludedDomains = [
  "github.com",
  "workers.dev",
  "cloudflare.com",
  "ohaytv",
  "fast.com",
  "speedtest.net",
  "vnexpress.net",
  "bbc.com",
  "dantri.com.vn"
];

// Cache key for mapping in chrome.storage.local
const CACHE_KEY = "scriptMappingCache";

// Load mapping from cache or fetch and cache it
async function loadMapping() {
  return new Promise((resolve) => {
    chrome.storage.local.get(CACHE_KEY, async (data) => {
      if (data[CACHE_KEY]) {
        // Mapping found in cache
        resolve(data[CACHE_KEY]);
      } else {
        // Mapping not in cache, fetch it
        const response = await fetch(chrome.runtime.getURL("mapping.json"));
        const mapping = await response.json();

        // Cache mapping for future use
        chrome.storage.local.set({ [CACHE_KEY]: mapping }, () => {
          resolve(mapping);
        });
      }
    });
  });
}

// Get current hostname
const hostname = location.hostname;

// Inject script function
async function injectScript() {
  const scriptMap = await loadMapping();

  let scriptToInject = null;

  // Find the right script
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
    // If there is no matching script and it is not in the exclusion list
    const scriptPath = chrome.runtime.getURL("scripts/cosmetic.js");
    const script = document.createElement("script");
    script.src = scriptPath;
    script.type = "text/javascript";
    script.async = false;
    document.documentElement.appendChild(script);
  }
}

// Call inject script function
injectScript();
