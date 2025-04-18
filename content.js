// Cache key for mapping in chrome.storage.local
const CACHE_KEY = "scriptMappingCache";

// Load mapping from cache or fetch and cache it
async function loadMapping() {
  return new Promise((resolve) => {
    chrome.storage.local.get(CACHE_KEY, async (data) => {
      if (data[CACHE_KEY]) {
        resolve(data[CACHE_KEY]);
      } else {
        const response = await fetch(chrome.runtime.getURL("mapping.json"));
        const mapping = await response.json();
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

  Object.keys(scriptMap).forEach((key) => {
    const mapping = scriptMap[key];

    if (typeof mapping === "string") {
      if (hostname.includes(key)) {
        scriptToInject = mapping;
      }
    } else if (typeof mapping === "object" && mapping.domains) {
      if (mapping.domains.some((domain) => hostname.includes(domain))) {
        scriptToInject = mapping.script;
      }
    }
  });

  // Only inject if a script was mapped
  if (scriptToInject) {
    const scriptPath = chrome.runtime.getURL(`scripts/${scriptToInject}`);
    const script = document.createElement("script");
    script.src = scriptPath;
    script.type = "text/javascript";
    script.async = false;
    document.documentElement.appendChild(script);
  }
}

// Call inject script function
injectScript();
