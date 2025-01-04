// Exclusion List
const excludedDomains = [
  "github.com",
  "workers.dev",
  "cloudflare.com"
];

// Read mapping from JSON file
async function loadMapping() {
  const response = await fetch(chrome.runtime.getURL("mapping.json"));
  const mapping = await response.json();
  return mapping;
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
