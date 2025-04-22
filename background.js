import { parseFilterList, updateRules } from './scripts/rule_parser.js';

const FILTER_URL = chrome.runtime.getURL('list/filters.txt');

// Badge hiển thị trạng thái
const setBadge = async (text = '', color = '#008000') => {
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color });
};

// Fetch & parse bộ lọc
async function fetchAndParseFilter() {
  const res = await fetch(FILTER_URL);
  if (!res.ok) throw new Error(`Failed to fetch filter: ${res.status}`);
  const text = await res.text();
  const rules = await parseFilterList(text);
  return { rules, text };
}

// Khởi tạo extension
async function initialize() {
  console.log('[Adblock] Init started');
  try {
    await setBadge('...');

    const { rules, text } = await fetchAndParseFilter();

    // So sánh hash để tránh load lại không cần thiết
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    const hashHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
    const { lastHash } = await chrome.storage.local.get('lastHash');
    if (hashHex === lastHash) {
      console.log('[Adblock] No changes in filter list');
      await setBadge('');
      return;
    }

    console.log(`[Adblock] Preparing to add ${rules.length} rules`);

    await updateRules(rules);
    await chrome.storage.local.set({ ruleCount: rules.length, lastHash: hashHex });

    console.log(`[Adblock] Loaded ${rules.length} rules`);
    await setBadge('ON', '#008000');

  } catch (err) {
    console.error('[Adblock] Init failed:', err);
    await setBadge('ERR', '#FF0000');
  }
}

// Chỉ khởi chạy khi extension được cài đặt
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Adblock] Installed');
  initialize();
});

// Cho phép reload rules thủ công qua message (nếu cần)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'reloadRules') {
    initialize().then(() => sendResponse({ success: true }));
    return true;
  }
  return false;
});
