const DEBUG = true;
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
 * Phân tích filter list AdBlock sang DNR rules (bản đầy đủ)
 * @param {string} filterListText 
 * @returns {Promise<Array>}
 */
export async function parseFilterList(filterListText) {
  const lines = filterListText.split(/\r?\n/);
  const rules = [];
  const defaultResourceTypes = [
    "script", "image", "stylesheet", "font", 
    "media", "websocket", "xmlhttprequest"
  ];

  let ruleId = 1;
  try {
    const res = await fetch(chrome.runtime.getURL("rule_resources/rules.json"));
    const staticRules = await res.json();
    ruleId = staticRules.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
    debugLog(`Bắt đầu từ rule ID: ${ruleId}`);
  } catch (e) {
    debugWarn("Không tìm thấy rules.json, bắt đầu từ ID 1");
  }

  debugLog(`Đang xử lý ${lines.length} dòng...`);
  let skipped = 0, blocked = 0, redirected = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    
    // Bỏ qua comment, empty line và allow rules
    if (!trimmed || trimmed.startsWith("!") || trimmed.startsWith("#") || trimmed.startsWith("@@")) {
      skipped++;
      continue;
    }

    // Tách phần lọc và options
    const [filterRaw, ...optionsParts] = trimmed.split('$');
    const options = optionsParts.join('$').split(',').map(o => o.trim().toLowerCase());

    // Kiểm tra regex pattern
    const isRegex = filterRaw.startsWith('/') && filterRaw.endsWith('/') && filterRaw.length > 2;
    let condition = { resourceTypes: [...defaultResourceTypes] };
    let redirectResource = null;

    // Xử lý pattern
    if (isRegex) {
      condition.regexFilter = filterRaw.slice(1, -1);
      debugLog(`Nhận diện REGEX pattern: ${condition.regexFilter}`);
    } else {
      condition.urlFilter = filterRaw.trim()
        .replace(/\^/g, "")
        .replace(/\*/g, "*")
        .replace(/^\|\|/, "*://")
        .replace(/^\|/, "");
    }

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
      else if (opt === 'xmlhttprequest') {
        if (!condition.resourceTypes.includes("script")) {
          condition.resourceTypes = ["xmlhttprequest"];
        }
      }
      else if (opt === 'third-party') {
        condition.domainType = 'thirdParty';
      }
      else if (opt === 'first-party') {
        condition.domainType = 'firstParty';
      }
      else if (opt.startsWith('domain=')) {
        const domainPart = opt.slice(7);
        const domains = domainPart.split('|').map(d => d.trim());
        
        const included = [];
        const excluded = [];

        domains.forEach(d => {
          const cleanDomain = d.replace(/^(\*\.|~)/, '');
          if (d.startsWith('~')) {
            excluded.push(cleanDomain);
          } else {
            included.push(cleanDomain);
          }
        });

        if (included.length) condition.initiatorDomains = included;
        if (excluded.length) condition.excludedInitiatorDomains = excluded;
      }
      else if (opt.startsWith('redirect=')) {
        redirectResource = opt.slice(9);
      }
    }

    // Tạo rule hoàn chỉnh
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
    debugLog(`Tạo ${redirectResource ? 'REDIRECT' : 'BLOCK'} rule ID ${rule.id}`);
  }

  debugLog(`Hoàn thành: ${blocked} block, ${redirected} redirect, ${skipped} skipped`);
  return rules;
}

/**
 * Cập nhật dynamic rules lên Chrome
 * @param {Array} rules 
 */
export async function updateRules(rules) {
  const MAX_RULES = chrome.declarativeNetRequest.MAX_NUMBER_OF_DYNAMIC_AND_SESSION_RULES || 5000;
  const toAdd = rules.slice(0, MAX_RULES);

  try {
    // Xóa rules cũ
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existingRules.map(r => r.id);
    if (existingIds.length) {
      debugLog(`Đang xóa ${existingIds.length} rules cũ...`);
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingIds
      });
    }

    // Thêm rules mới theo batch
    const BATCH_SIZE = 100;
    for (let i = 0; i < toAdd.length; i += BATCH_SIZE) {
      const batch = toAdd.slice(i, i + BATCH_SIZE);
      debugLog(`Thêm rules ${i + 1}-${i + batch.length}...`);
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: batch
      });
      await new Promise(r => setTimeout(r, 50));
    }

    debugLog(`Đã cập nhật ${toAdd.length} rules thành công`);
    await chrome.storage.local.set({ ruleCount: toAdd.length });

    // Cập nhật UI
    if (chrome.action?.setBadgeText) {
      await chrome.action.setBadgeText({ text: "" });
    }
  } catch (error) {
    debugError("Lỗi khi cập nhật rules:", error);
    if (chrome.action?.setBadgeText) {
      await chrome.action.setBadgeText({ text: "ERR" });
      await chrome.action.setBadgeBackgroundColor({ color: "#FF0000" });
    }
    throw error;
  }
}
