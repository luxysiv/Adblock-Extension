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
 * Phân tích filter list AdBlock sang DNR rules
 * @param {string} filterListText 
 * @returns {Promise<Array>}
 */
export async function parseFilterList(filterListText) {
  const lines = filterListText.split(/\r?\n/);
  const rules = [];
  const defaultResourceTypes = [
    "main_frame", "sub_frame", "stylesheet", "script", "image",
    "font", "object", "xmlhttprequest", "ping", "csp_report",
    "media", "websocket", "webtransport", "webbundle", "other"
  ];

  let ruleId = 1;
  try {
    const res = await fetch(chrome.runtime.getURL("rule_resources/rules.json"));
    const staticRules = await res.json();
    const staticMaxId = staticRules.reduce((max, r) => Math.max(max, r.id || 0), 0);
    ruleId = staticMaxId + 1;
    debugLog(`>> [INIT] Starting dynamic rule ID from ${ruleId}`);
  } catch (e) {
    debugWarn(">> [INIT] Không thể đọc rules.json, bắt đầu từ ID 1");
  }

  debugLog(`>> [PARSE] Đang xử lý ${lines.length} dòng...`);

  let skipped = 0, allowed = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("!") || trimmed.startsWith("[")) {
      skipped++;
      continue;
    }
    if (trimmed.startsWith("@@")) {
      allowed++;
      continue;
    }

    let condition = { resourceTypes: [...defaultResourceTypes] };
    let valid = false;

    const [filterRaw, optionsRaw] = trimmed.split("$");
    const options = optionsRaw ? optionsRaw.split(",") : [];

    let urlFilter = filterRaw.trim();
    urlFilter = urlFilter.replace(/\^$/, "");
    urlFilter = urlFilter.replace(/\*/g, "*");

    if (urlFilter.startsWith("||")) {
      urlFilter = urlFilter;
    } else if (urlFilter.startsWith("|")) {
      urlFilter = urlFilter.slice(1);
    } else if (!urlFilter.startsWith("/")) {
      urlFilter = "*" + urlFilter;
    }

    condition.urlFilter = urlFilter;
    valid = true;

    for (let optRaw of options) {
      const opt = optRaw.trim();
      debugLog(`>> [OPTION] Đang xử lý: ${opt}`);

      if (opt === "third-party") {
        condition.domainType = "thirdParty";
      } else if (opt === "first-party") {
        condition.domainType = "firstParty";
      } else if (opt === "script") {
        condition.resourceTypes = ["script"];
      } else if (opt === "image") {
        condition.resourceTypes = ["image"];
      } else if (opt.startsWith("domain=")) {
        const domainOpts = opt.slice(7).split("|");
        const included = [], excluded = [];

        for (const d of domainOpts) {
          if (d.startsWith("~")) excluded.push(d.slice(1));
          else included.push(d);
        }

        if (included.length) condition.initiatorDomains = included;
        if (excluded.length) condition.excludedInitiatorDomains = excluded;
      } else if (opt.startsWith("resource=") || opt.startsWith("type=")) {
        const types = opt.split("=")[1].split("|");
        condition.resourceTypes = types;
      }
    }

    if (condition.initiatorDomains?.some(d => d.startsWith("~"))) {
      const excluded = condition.initiatorDomains.filter(d => d.startsWith("~")).map(d => d.slice(1));
      condition.excludedInitiatorDomains = (condition.excludedInitiatorDomains || []).concat(excluded);
      condition.initiatorDomains = condition.initiatorDomains.filter(d => !d.startsWith("~"));
    }

    if (condition.urlFilter && valid) {
      const rule = {
        id: ruleId++,
        priority: 1,
        action: { type: "block" },
        condition
      };
      rules.push(rule);
      debugLog(`>> [RULE] Thêm rule ID ${rule.id} với urlFilter: "${condition.urlFilter}"`);
    }
  }

  debugLog(`>> [DONE] Tổng số rule hợp lệ: ${rules.length}`);
  debugLog(`>> [DONE] Dòng bị bỏ qua (empty/comment): ${skipped}, Rule cho phép (allow): ${allowed}`);
  return rules;
}

export async function updateRules(rules) {
  const MAX = chrome.declarativeNetRequest.MAX_NUMBER_OF_DYNAMIC_AND_SESSION_RULES || 5000;
  let toAdd = rules;
  if (rules.length > MAX) {
    debugWarn(`>> [WARN] Truncating rules từ ${rules.length} xuống còn ${MAX}`);
    toAdd = rules.slice(0, MAX);
  }

  try {
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existing.map(r => r.id);
    if (existingIds.length) {
      debugLog(`>> [CLEAN] Removing ${existingIds.length} existing rules`);
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: existingIds });
    }

    const BATCH = 100;
    for (let i = 0; i < toAdd.length; i += BATCH) {
      const batch = toAdd.slice(i, i + BATCH);
      debugLog(`>> [ADD] Adding rules ${i + 1}-${i + batch.length} of ${toAdd.length}`);
      await chrome.declarativeNetRequest.updateDynamicRules({ addRules: batch });
      await new Promise(r => setTimeout(r, 50));
    }

    debugLog(`>> [UPDATE] Đã thêm ${toAdd.length} rules`);
    await chrome.storage.local.set({ ruleCount: toAdd.length });

    if (chrome.action?.setBadgeText) {
      const badge = await chrome.action.getBadgeText({});
      if (!badge || !badge.includes("ERR")) {
        await chrome.action.setBadgeText({ text: "" });
      }
    }
  } catch (err) {
    debugError(">> [ERROR] updateRules failed:", err);
    if (chrome.action?.setBadgeText && chrome.action.setBadgeBackgroundColor) {
      await chrome.action.setBadgeText({ text: "UPD ERR" });
      await chrome.action.setBadgeBackgroundColor({ color: "#FF0000" });
    }
  }
}
