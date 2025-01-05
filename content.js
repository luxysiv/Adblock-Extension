// Exclusion List
const excludedDomains = [
  "github.com",
  "workers.dev",
  "cloudflare.com"
];

// Cache key for mapping in chrome.storage.local
const CACHE_KEY = "scriptMappingCache";

// Preload mapping and store it globally
let cachedMapping = null;

// Load mapping from cache or fetch and cache it
async function loadMapping() {
  if (cachedMapping) {
    return cachedMapping; // Return immediately if already cached
  }

  return new Promise((resolve) => {
    chrome.storage.local.get(CACHE_KEY, async (data) => {
      if (data[CACHE_KEY]) {
        cachedMapping = data[CACHE_KEY];
        resolve(cachedMapping);
      } else {
        // Fetch mapping only if not found in cache
        const response = await fetch(chrome.runtime.getURL("mapping.json"));
        cachedMapping = await response.json();
        // Cache mapping for future use
        chrome.storage.local.set({ [CACHE_KEY]: cachedMapping }, () => {
          resolve(cachedMapping);
        });
      }
    });
  });
}

// Precompile regular expressions for domain matching
function createDomainMatchers(mapping) {
  const matchers = [];
  Object.keys(mapping).forEach((key) => {
    if (typeof mapping[key] === "string") {
      matchers.push({ regex: new RegExp(key), script: mapping[key] });
    } else if (typeof mapping[key] === "object" && mapping[key].domains) {
      const domainsRegex = new RegExp(mapping[key].domains.join("|"));
      matchers.push({ regex: domainsRegex, script: mapping[key].script });
    }
  });
  return matchers;
}

// Get current hostname
const hostname = location.hostname;

// Inject script function
async function injectScript() {
  const scriptMap = await loadMapping();
  const domainMatchers = createDomainMatchers(scriptMap);

  let scriptToInject = null;

  // Find the right script using precompiled matchers
  for (const matcher of domainMatchers) {
    if (matcher.regex.test(hostname)) {
      scriptToInject = matcher.script;
      break;
    }
  }

  // Inject the corresponding script or skip if it is in the exclusion list
  if (scriptToInject) {
    const scriptPath = chrome.runtime.getURL(`scripts/${scriptToInject}`);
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
