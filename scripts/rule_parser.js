const DEBUG = true;
function debugLog(...args) {
  if (DEBUG) console.log(...args);
}
function debugWarn(...args) {
  if (DEBUG) console.warn(...args);
}
function debugError(...args) {
  if (DEBUG) console.error(...args);
}

/**
 * Phân tích filter list AdBlock chỉ chứa block rules
 * @param {string} filterListText 
 * @returns {Promise<Array>}
 */
export async function parseFilterList(filterListText) {
  const lines = filterListText.split(/\r?\n/);
  const rules = [];
  const defaultResourceTypes = ["script", "image", "stylesheet", "font", "media"];

  let ruleId = 1;
  try {
    const res = await fetch(chrome.runtime.getURL("rule_resources/rules.json"));
    const staticRules = await res.json();
    ruleId = staticRules.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
    debugLog(`>> [INIT] Bắt đầu từ rule ID: ${ruleId}`);
  } catch (e) {
    debugWarn(">> [INIT] Không tìm thấy rules.json, bắt đầu từ ID 1");
  }

  debugLog(`>> [PARSE] Đang xử lý ${lines.length} dòng...`);
  let skipped = 0, blocked = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    
    // Bỏ qua comment, empty line và allow rules
    if (!trimmed || trimmed.startsWith("!") || trimmed.startsWith("#") || trimmed.startsWith("@@")) {
      skipped++;
      continue;
    }

    // Tách phần lọc và options
    const [filterRaw, ...optionsParts] = trimmed.split('$');
    const options = optionsParts.join('$').split(',').map(o => o.trim());

    // Giữ nguyên pattern gốc, chỉ xử lý dấu ^ ở cuối
    let urlFilter = filterRaw.trim().replace(/\^$/, "");

    // Tạo điều kiện cơ bản
    const condition = {
      urlFilter: urlFilter,
      resourceTypes: [...defaultResourceTypes]
    };

    // Xử lý từng option
    for (const opt of options) {
      if (opt === 'script') {
        condition.resourceTypes = ["script"];
      } 
      else if (opt === 'image') {
        condition.resourceTypes = ["image"];
      }
      else if (opt === 'stylesheet') {
        condition.resourceTypes = ["stylesheet"];
      }
      else if (opt === 'third-party') {
        condition.domainType = 'thirdParty';
      }
      else if (opt === 'first-party') {
        condition.domainType = 'firstParty';
      }
      else if (opt.startsWith('domain=')) {
        const domains = opt.slice(7).split('|');
        const included = [];
        const excluded = [];

        domains.forEach(d => {
          if (d.startsWith('~')) excluded.push(d.slice(1));
          else included.push(d);
        });

        if (included.length) condition.initiatorDomains = included;
        if (excluded.length) condition.excludedInitiatorDomains = excluded;
      }
    }

    // Tạo rule hoàn chỉnh
    const rule = {
      id: ruleId++,
      priority: 1,
      action: { type: "block" },
      condition: condition
    };

    rules.push(rule);
    blocked++;
    debugLog(`>> [RULE] BLOCK ID ${rule.id}: ${urlFilter}`);
  }

  debugLog(`>> [DONE] Hoàn thành: ${rules.length} block rules (${skipped} skipped)`);
  return rules;
}

/**
 * Cập nhật dynamic rules lên Chrome (giữ nguyên như cũ)
 */
export async function updateRules(rules) {
  const MAX_RULES = chrome.declarativeNetRequest.MAX_NUMBER_OF_DYNAMIC_AND_SESSION_RULES || 5000;
  const toAdd = rules.slice(0, MAX_RULES);

  try {
    // Xóa rules cũ
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existingRules.map(r => r.id);
    if (existingIds.length > 0) {
      debugLog(`>> [CLEAN] Đang xóa ${existingIds.length} rules cũ...`);
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingIds
      });
    }

    // Thêm rules mới theo batch
    const BATCH_SIZE = 100;
    for (let i = 0; i < toAdd.length; i += BATCH_SIZE) {
      const batch = toAdd.slice(i, i + BATCH_SIZE);
      debugLog(`>> [ADD] Đang thêm rules ${i + 1}-${Math.min(i + BATCH_SIZE, toAdd.length)}...`);
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: batch
      });
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    debugLog(`>> [SUCCESS] Đã cập nhật ${toAdd.length} block rules thành công`);
    await chrome.storage.local.set({ ruleCount: toAdd.length });

    // Ẩn badge nếu có
    if (chrome.action?.setBadgeText) {
      await chrome.action.setBadgeText({ text: "" });
    }
  } catch (error) {
    debugError(">> [ERROR] Lỗi khi cập nhật rules:", error);
    if (chrome.action?.setBadgeText) {
      await chrome.action.setBadgeText({ text: "ERR" });
      await chrome.action.setBadgeBackgroundColor({ color: "#FF0000" });
    }
    throw error;
  }
}
