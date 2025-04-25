import { convertAdblockToDNRRules } from './scripts/filterParser.js';

const RULE_LIMIT = 30000;
const BATCH_SIZE = 500;
const FILTER_LIST_URL = 'https://raw.githubusercontent.com/luxysiv/ABPVN-txt/refs/heads/main/adblock.txt';

let updateLogs = [];

async function updateDNRFromOnlineFile() {
  try {
    updateLogs = []; // Reset logs
    logUpdate('Starting update process...');
    
    logUpdate(`Fetching filter list from: ${FILTER_LIST_URL}`);
    const response = await fetch(FILTER_LIST_URL);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const text = await response.text();
    logUpdate('Filter list downloaded successfully');
    
    logUpdate('Converting AdBlock rules to DNR rules...');
    const allRules = await convertAdblockToDNRRules(text, 1, logRuleCreated);
    const rules = allRules.slice(0, RULE_LIMIT);
    logUpdate(`Converted ${allRules.length} total rules, using ${rules.length} (limit: ${RULE_LIMIT})`);

    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existing.map(rule => rule.id);
    logUpdate(`Found ${existingIds.length} existing rules to remove`);

    if (existingIds.length > 0) {
      logUpdate('Removing existing rules...');
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existingIds });
    }

    logUpdate(`Adding new rules in batches of ${BATCH_SIZE}...`);
    for (let i = 0; i < rules.length; i += BATCH_SIZE) {
      const batch = rules.slice(i, i + BATCH_SIZE);
      await chrome.declarativeNetRequest.updateDynamicRules({ addRules: batch });
      await new Promise(resolve => setTimeout(resolve, 30));
      
      const progress = Math.min(i + BATCH_SIZE, rules.length);
      logUpdate(`Added batch ${i}-${progress} (${progress}/${rules.length} rules)`);
    }

    await chrome.storage.local.set({ 
      ruleCount: rules.length,
      lastUpdated: new Date().toISOString(),
      updateLogs: updateLogs 
    });
    
    await chrome.action.setBadgeText({ text: "" });
    logUpdate(`Update completed successfully! Total rules: ${rules.length}`);
    
    return { success: true, ruleCount: rules.length };
  } catch (err) {
    console.error('[DNR ERROR]', err);
    logUpdate(`ERROR: ${err.message}`);
    await chrome.action.setBadgeText({ text: "ERR" });
    await chrome.action.setBadgeBackgroundColor({ color: "#F00" });
    await chrome.storage.local.set({ updateLogs: updateLogs });
    return { success: false, error: err.message };
  }
}

function logUpdate(message) {
  const timestamp = new Date().toLocaleTimeString();
  const logEntry = `[${timestamp}] ${message}`;
  updateLogs.push(logEntry);
  console.log(logEntry);
}

// Log the details of each rule created during conversion
function logRuleCreated(line, rule) {
  updateLogs.push(`[DNR Parser] [Line ${line}] Rule created (ID: ${rule.id}):`, rule);
  console.log(`[DNR Parser] [Line ${line}] Rule created (ID: ${rule.id}):`, rule);
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ updateLogs: ['Extension installed'] });
  updateDNRFromOnlineFile();
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateRules') {
    updateDNRFromOnlineFile().then(sendResponse);
    return true; // indicates we want to send response asynchronously
  }
  if (request.action === 'getLogs') {
    chrome.storage.local.get(['updateLogs', 'lastUpdated', 'ruleCount'], (data) => {
      sendResponse({
        logs: data.updateLogs || [],
        lastUpdated: data.lastUpdated,
        ruleCount: data.ruleCount
      });
    });
    return true;
  }
});
