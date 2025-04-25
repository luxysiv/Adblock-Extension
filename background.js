import { convertAdblockToDNRRules } from './scripts/filterParser.js';

const RULE_LIMIT = 30000;
const BATCH_SIZE = 500;
const FILTER_LIST_URL = 'https://raw.githubusercontent.com/luxysiv/ABPVN-txt/refs/heads/main/adblock.txt';

// Enhanced log storage with structured data
let logs = [{
  message: 'AdBlock Rules Manager initialized',
  type: 'info',
  timestamp: new Date().toISOString()
}];

async function updateDNRFromOnlineFile() {
  try {
    // Clear old logs but keep the initialization message
    logs = logs.slice(0, 1);
    addLog('Starting update process...', 'info');
    
    addLog(`Fetching filter list from: ${FILTER_LIST_URL}`, 'info');
    const response = await fetch(FILTER_LIST_URL);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const text = await response.text();
    addLog('Filter list downloaded successfully', 'success');
    
    addLog('Converting AdBlock rules to DNR rules...', 'info');
    const allRules = await convertAdblockToDNRRules(text, 1, logRuleCreated);
    const rules = allRules.slice(0, RULE_LIMIT);
    addLog(`Converted ${allRules.length} total rules, using ${rules.length} (limit: ${RULE_LIMIT})`, 'info');

    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existing.map(rule => rule.id);
    addLog(`Found ${existingIds.length} existing rules to remove`, 'info');

    if (existingIds.length > 0) {
      addLog('Removing existing rules...', 'info');
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existingIds });
    }

    addLog(`Adding new rules in batches of ${BATCH_SIZE}...`, 'info');
    for (let i = 0; i < rules.length; i += BATCH_SIZE) {
      const batch = rules.slice(i, i + BATCH_SIZE);
      await chrome.declarativeNetRequest.updateDynamicRules({ addRules: batch });
      await new Promise(resolve => setTimeout(resolve, 30));
      
      const progress = Math.min(i + BATCH_SIZE, rules.length);
      addLog(`Added batch ${i}-${progress} (${progress}/${rules.length} rules)`, 'info');
    }

    await saveExtensionData({
      ruleCount: rules.length,
      lastUpdated: new Date().toISOString(),
      logs: logs
    });
    
    await chrome.action.setBadgeText({ text: rules.length.toString() });
    await chrome.action.setBadgeBackgroundColor({ color: "#4361ee" });
    addLog(`Update completed successfully! Total rules: ${rules.length}`, 'success');
    
    return { success: true, ruleCount: rules.length };
  } catch (err) {
    console.error('[DNR ERROR]', err);
    addLog(`Update failed: ${err.message}`, 'error');
    await chrome.action.setBadgeText({ text: "ERR" });
    await chrome.action.setBadgeBackgroundColor({ color: "#F00" });
    await saveExtensionData({ logs: logs });
    return { success: false, error: err.message };
  }
}

function addLog(message, type = 'info') {
  const logEntry = {
    message,
    type,
    timestamp: new Date().toISOString()
  };
  logs.push(logEntry);
  
  // Keep only the last 200 logs to prevent memory issues
  if (logs.length > 200) {
    logs = logs.slice(-200);
  }
  
  console.log(`[${type.toUpperCase()}] ${message}`);
}

// Log the details of each rule created during conversion
function logRuleCreated(line, rule) {
  addLog(`Rule created from line ${line} (ID: ${rule.id})`, 'info');
  console.log(`[DNR Parser] Rule created from line ${line} (ID: ${rule.id}):`, rule);
}

async function saveExtensionData(data) {
  await chrome.storage.local.set(data);
}

async function clearLogs() {
  logs = [{
    message: 'Logs cleared',
    type: 'info',
    timestamp: new Date().toISOString()
  }];
  await saveExtensionData({ logs: logs });
  return { success: true };
}

// Extension lifecycle events
chrome.runtime.onInstalled.addListener(() => {
  addLog('Extension installed', 'info');
  updateDNRFromOnlineFile();
});

// Handle messages from popup and other parts of the extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'updateRules':
      updateDNRFromOnlineFile().then(sendResponse);
      return true; // indicates async response
      
    case 'getLogs':
      chrome.storage.local.get(['logs', 'lastUpdated', 'ruleCount'], (data) => {
        sendResponse({
          logs: data.logs || [],
          lastUpdated: data.lastUpdated,
          ruleCount: data.ruleCount
        });
      });
      return true;
      
    case 'clearLogs':
      clearLogs().then(sendResponse);
      return true;
      
    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
});
