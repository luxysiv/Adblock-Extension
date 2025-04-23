const DEBUG = true;

// Utility functions for debugging
function debugLog(...args) {
  if (DEBUG) console.log('[DEBUG]', ...args);
}

function debugWarn(...args) {
  console.warn('[WARN]', ...args);
}

function debugError(...args) {
  console.error('[ERROR]', ...args);
}

/**
 * Parse AdBlock filter list to DNR rules (full version with detailed debugging)
 * @param {string} filterListText 
 * @returns {Promise<Array>}
 */
export async function parseFilterList(filterListText) {
  debugLog('Starting filter list parsing...');
  
  const lines = filterListText.split(/\r?\n/);
  const rules = [];
  const defaultResourceTypes = [
    "script", "image", "stylesheet", "font", 
    "media", "websocket", "xmlhttprequest"
  ];

  let ruleId = 1;
  
  try {
    debugLog('Attempting to load static rules...');
    const res = await fetch(chrome.runtime.getURL("rule_resources/rules.json"));
    const staticRules = await res.json();
    ruleId = staticRules.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
    debugLog(`Starting from rule ID: ${ruleId} (based on existing static rules)`);
  } catch (e) {
    debugWarn("Could not find rules.json, starting from ID 1");
  }

  debugLog(`Processing ${lines.length} lines...`);
  let skipped = 0, blocked = 0, redirected = 0, invalid = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Skip comments, empty lines and allow rules
    if (!trimmed || trimmed.startsWith("!") || trimmed.startsWith("#")) {
      debugLog(`[Line ${i+1}] Skipped (comment/empty): ${trimmed}`);
      skipped++;
      continue;
    }

    if (trimmed.startsWith("@@")) {
      debugLog(`[Line ${i+1}] Skipped (allow rule): ${trimmed}`);
      skipped++;
      continue;
    }

    debugLog(`[Line ${i+1}] Processing: ${trimmed}`);
    
    // Split filter and options
    const [filterRaw, ...optionsParts] = trimmed.split('$');
    const options = optionsParts.join('$').split(',').map(o => o.trim().toLowerCase());
    
    debugLog(`[Line ${i+1}] Filter: "${filterRaw}", Options: [${options.join(', ')}]`);

    // Check for regex pattern
    const isRegex = filterRaw.startsWith('/') && filterRaw.endsWith('/') && filterRaw.length > 2;
    let condition = { resourceTypes: [...defaultResourceTypes] };
    let redirectResource = null;

    // Process pattern
    if (isRegex) {
      try {
        condition.regexFilter = filterRaw.slice(1, -1);
        debugLog(`[Line ${i+1}] Regex pattern: ${condition.regexFilter}`);
      } catch (e) {
        debugError(`[Line ${i+1}] Invalid regex pattern: ${filterRaw}`, e);
        invalid++;
        continue;
      }
    } else {
      const originalFilter = filterRaw.trim();
      let processedFilter = originalFilter
        .replace(/\^/g, "")
        .replace(/\*/g, "*")
        .replace(/^\|\|/, "||")
        .replace(/^\|/, "|");

      condition.urlFilter = processedFilter;
      debugLog(`[Line ${i+1}] URL filter: "${originalFilter}" → "${processedFilter}"`);
    }

    // Process each option
    for (const opt of options) {
      debugLog(`[Line ${i+1}] Processing option: ${opt}`);
      
      if (opt === 'script') {
        condition.resourceTypes = ["script"];
        debugLog(`[Line ${i+1}] Set resourceTypes to script only`);
      } 
      else if (opt === 'image') {
        condition.resourceTypes = ["image"];
        debugLog(`[Line ${i+1}] Set resourceTypes to image only`);
      }
      else if (opt === 'stylesheet') {
        condition.resourceTypes = ["stylesheet"];
        debugLog(`[Line ${i+1}] Set resourceTypes to stylesheet only`);
      }
      else if (opt === 'xmlhttprequest') {
        if (!condition.resourceTypes.includes("script")) {
          condition.resourceTypes = ["xmlhttprequest"];
          debugLog(`[Line ${i+1}] Set resourceTypes to xmlhttprequest only`);
        }
      }
      else if (opt === 'third-party') {
        condition.domainType = 'thirdParty';
        debugLog(`[Line ${i+1}] Set domainType to thirdParty`);
      }
      else if (opt === 'first-party') {
        condition.domainType = 'firstParty';
        debugLog(`[Line ${i+1}] Set domainType to firstParty`);
      }
      else if (opt.startsWith('domain=')) {
        const domainPart = opt.slice(7);
        const domains = domainPart.split('|').map(d => d.trim());
        
        debugLog(`[Line ${i+1}] Domain options: ${domains.join(', ')}`);
        
        const included = [];
        const excluded = [];

        domains.forEach(d => {
          const cleanDomain = d.replace(/^(\*\.|~)/, '');
          if (d.startsWith('~')) {
            excluded.push(cleanDomain);
            debugLog(`[Line ${i+1}] Excluded domain: ${cleanDomain}`);
          } else {
            included.push(cleanDomain);
            debugLog(`[Line ${i+1}] Included domain: ${cleanDomain}`);
          }
        });

        if (included.length) {
          condition.initiatorDomains = included;
          debugLog(`[Line ${i+1}] Set initiatorDomains: ${included.join(', ')}`);
        }
        if (excluded.length) {
          condition.excludedInitiatorDomains = excluded;
          debugLog(`[Line ${i+1}] Set excludedInitiatorDomains: ${excluded.join(', ')}`);
        }
      }
      else if (opt.startsWith('redirect=')) {
        redirectResource = opt.slice(9);
        debugLog(`[Line ${i+1}] Redirect resource: ${redirectResource}`);
      }
      else if (opt) {
        debugLog(`[Line ${i+1}] Unprocessed option: ${opt}`);
      }
    }

    // Create complete rule
    try {
      const rule = {
        id: ruleId++,
        priority: 1,
        action: redirectResource 
          ? { 
              type: "redirect",
              redirect: { 
                url: chrome.runtime.getURL(`/rule_resources/redirects/${redirectResource}`)
              }
            }
          : { type: "block" },
        condition: condition
      };

      rules.push(rule);
      redirectResource ? redirected++ : blocked++;
      
      debugLog(`[Line ${i+1}] Created ${redirectResource ? 'REDIRECT' : 'BLOCK'} rule ID ${rule.id}:`, {
        action: rule.action,
        condition: rule.condition
      });
    } catch (e) {
      debugError(`[Line ${i+1}] Failed to create rule:`, e);
      invalid++;
    }
  }

  debugLog(`Parsing completed:
  - Total lines: ${lines.length}
  - Block rules: ${blocked}
  - Redirect rules: ${redirected}
  - Skipped lines: ${skipped}
  - Invalid rules: ${invalid}
  - Final rule ID: ${ruleId-1}`);

  return rules;
}

/**
 * Update dynamic rules in Chrome with detailed debugging
 * @param {Array} rules 
 */
export async function updateRules(rules) {
  debugLog('Starting rules update process...');
  
  const MAX_RULES = chrome.declarativeNetRequest.MAX_NUMBER_OF_DYNAMIC_AND_SESSION_RULES || 5000;
  const toAdd = rules.slice(0, MAX_RULES);

  debugLog(`Total rules to add: ${toAdd.length} (limited to ${MAX_RULES})`);

  try {
    // Remove old rules
    debugLog('Getting existing dynamic rules...');
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existingRules.map(r => r.id);
    
    if (existingIds.length) {
      debugLog(`Removing ${existingIds.length} existing rules...`);
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingIds
      });
      debugLog('Existing rules removed successfully');
    } else {
      debugLog('No existing rules to remove');
    }

    // Add new rules in batches
    const BATCH_SIZE = 100;
    let addedCount = 0;
    
    for (let i = 0; i < toAdd.length; i += BATCH_SIZE) {
      const batch = toAdd.slice(i, i + BATCH_SIZE);
      const batchStart = i + 1;
      const batchEnd = i + batch.length;
      
      debugLog(`Adding rules ${batchStart}-${batchEnd}...`);
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: batch
      });
      
      addedCount += batch.length;
      debugLog(`Successfully added rules ${batchStart}-${batchEnd}`);
      
      // Small delay between batches
      await new Promise(r => setTimeout(r, 50));
    }

    debugLog(`Successfully updated ${addedCount} rules in total`);
    await chrome.storage.local.set({ ruleCount: addedCount });
    debugLog('Rule count saved to storage');

    // Update UI
    if (chrome.action?.setBadgeText) {
      await chrome.action.setBadgeText({ text: "" });
      debugLog('Cleared extension badge');
    }
  } catch (error) {
    debugError("Error updating rules:", error);
    
    if (chrome.action?.setBadgeText) {
      await chrome.action.setBadgeText({ text: "ERR" });
      await chrome.action.setBadgeBackgroundColor({ color: "#FF0000" });
      debugLog('Set error badge on extension icon');
    }
    
    throw error;
  }                                               }
