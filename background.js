import { convertAdblockToDNRRules } from './scripts/filterParser.js';

const RULE_LIMIT = 30000;
const BATCH_SIZE = 500;

async function updateDNRFromLocalFile() {
  try {
    const url = chrome.runtime.getURL('list/filters.txt');
    const response = await fetch(url);
    const text = await response.text();

    const allRules = await convertAdblockToDNRRules(text, 1);
    const rules = allRules.slice(0, RULE_LIMIT);

    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existing.map(rule => rule.id);

    // Remove all existing rules before adding new ones
    if (existingIds.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existingIds });
    }

    // Add new rules in batches
    for (let i = 0; i < rules.length; i += BATCH_SIZE) {
      const batch = rules.slice(i, i + BATCH_SIZE);
      await chrome.declarativeNetRequest.updateDynamicRules({ addRules: batch });
      await new Promise(resolve => setTimeout(resolve, 30)); // avoid overload
    }

    await chrome.storage.local.set({ ruleCount: rules.length });
    await chrome.action.setBadgeText({ text: "" });

    console.log(`[DNR] Updated ${rules.length} rules from local file.`);
  } catch (err) {
    console.error('[DNR ERROR]', err);
    await chrome.action.setBadgeText({ text: "ERR" });
    await chrome.action.setBadgeBackgroundColor({ color: "#F00" });
  }
}

chrome.runtime.onInstalled.addListener(updateDNRFromLocalFile);
