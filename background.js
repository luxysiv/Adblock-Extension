import { convertAdblockToDNRRules } from './scripts/filterParser.js';

const RULE_LIMIT = 30000;

/**
 * Load filter list from internal file and update DNR rules.
 */
async function updateDNRFromLocalFile() {
  try {
    const url = chrome.runtime.getURL('list/filters.txt');
    const response = await fetch(url);
    const text = await response.text();

    const rules = await convertAdblockToDNRRules(text, 1);
    const slicedRules = rules.slice(0, RULE_LIMIT);

    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existing.map(r => r.id);

    if (existingIds.length) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingIds
      });
    }

    for (let i = 0; i < slicedRules.length; i += 500) {
      const batch = slicedRules.slice(i, i + 500);
      await chrome.declarativeNetRequest.updateDynamicRules({ addRules: batch });
    }

    await chrome.storage.local.set({ ruleCount: slicedRules.length });
    await chrome.action.setBadgeText({ text: "" });

    console.log(`[DNR] Updated ${slicedRules.length} rules from local file.`);
  } catch (err) {
    console.error('[DNR ERROR]', err);
    await chrome.action.setBadgeText({ text: "ERR" });
    await chrome.action.setBadgeBackgroundColor({ color: "#F00" });
  }
}

// Trigger on install
chrome.runtime.onInstalled.addListener(() => {
  updateDNRFromLocalFile();
});
