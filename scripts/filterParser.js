const DEBUG = true;

function log(...args) { if (DEBUG) console.log('[DNR Parser]', ...args); }
function warn(...args) { console.warn('[WARN]', ...args); }
function logError(...args) { console.error('[ERROR]', ...args); }

const defaultResourceTypes = [
  "main_frame", "sub_frame",
  "script", "image", "stylesheet", "font",
  "media", "websocket", "xmlhttprequest"
];

const resourceTypeMap = new Set(defaultResourceTypes);

async function getMaxRuleId() {
  try {
    const rulesUrl = chrome.runtime.getURL('rule_resources/rules.json');
    const response = await fetch(`${rulesUrl}?t=${Date.now()}`);
    
    if (!response.ok) {
      console.log('rules.json not found or invalid response');
      return 0;
    }
    
    const rules = await response.json();
    
    if (!Array.isArray(rules) || rules.length === 0) {
      console.log('rules.json is empty');
      return 0;
    }
    
    const maxId = rules.reduce((max, rule) => 
      rule.id && rule.id > max ? rule.id : max, 0);
    
    console.log(`Max rule ID found: ${maxId}`);
    return maxId;
    
  } catch (err) {
    console.log('Error loading rules.json, using default ID 0:', err);
    return 0;
  }
}

function convertToDNRUrlFilter(filter) {
  let strimmed = filter.trim();

  if (strimmed.startsWith('/') && strimmed.endsWith('/')) return strimmed;

  if (strimmed.startsWith('|') && !strimmed.startsWith('||')) {
    strimmed = strimmed.slice(1);
  }

  if (strimmed.endsWith('|')) {
    strimmed = strimmed.slice(0, -1);
  }

  if (strimmed.startsWith('||')) {
    strimmed = strimmed.replace(/^(\|\|https?:\/\/)/, '||');
  }

  strimmed = strimmed.replace(/\*+/g, '*');

  if (!strimmed.includes('*') && !strimmed.includes('^') && !strimmed.startsWith('||')) {
    strimmed = '*' + strimmed + '*';
  }

  return strimmed;
}

function fixInvalidRegex(rawRegex) {
  let fixed = rawRegex;
  if (fixed.endsWith('\\')) {
    warn('Automatically removed trailing backslash in regex:', rawRegex);
    fixed = fixed.slice(0, -1);
  }
  return fixed;
}

function isIgnoredLine(line) {
  return (
    !line ||
    /^(!|@@|#|.*##|.*#@#|.*#\?#)/.test(line) ||
    line === '/' ||
    /^\s*\[.*\]\s*$/.test(line)
  );
}

export async function convertAdblockToDNRRules(filterListText, startingId = null, logFn = null) {
  const lines = filterListText.split(/\r?\n/);
  const rules = [];
  
  let id = startingId;
  if (id === null) {
    try {
      const maxId = await getMaxRuleId();
      id = maxId + 1;
      log(`Starting dynamic rule IDs from ${id} (max existing ID: ${maxId})`);
    } catch (err) {
      logError('Failed to get max rule ID, defaulting to starting from 1:', err);
      id = 1;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (isIgnoredLine(line)) continue;

    const [rawFilter, ...optParts] = line.split('$');
    const options = optParts.join('$').split(',').map(o => o.trim().toLowerCase());

    const isRegex = rawFilter.startsWith('/') && rawFilter.endsWith('/');
    let condition = {};
    let redirect = null;

    if (isRegex) {
      try {
        let regexBody = rawFilter.slice(1, -1);
        regexBody = fixInvalidRegex(regexBody);
        new RegExp(regexBody);
        condition.regexFilter = regexBody;
      } catch (e) {
        logError(`Invalid regex at line ${i + 1}: ${rawFilter}`, e);
        continue;
      }
    } else {
      const urlFilter = convertToDNRUrlFilter(rawFilter);
      if (!urlFilter) {
        warn(`Skipped empty urlFilter at line ${i + 1}`);
        continue;
      }
      condition.urlFilter = urlFilter;
    }

    const resourceTypes = new Set();

    for (const opt of options) {
      if (!opt) continue;

      if (resourceTypeMap.has(opt)) {
        resourceTypes.add(opt);
      } else if (opt === 'third-party') {
        condition.domainType = "thirdParty";
      } else if (opt === 'first-party') {
        condition.domainType = "firstParty";
      } else if (opt.startsWith('domain=')) {
        const domainsRaw = opt.slice(7);
        const domainParts = domainsRaw.split(/\s*\|\s*/);
        const included = [], excluded = [];

        for (const d of domainParts) {
          const domain = d.replace(/^\*\./, '');
          if (domain.startsWith('~')) {
            excluded.push(domain.slice(1));
          } else {
            included.push(domain);
          }
        }

        if (included.length) condition.initiatorDomains = included;
        if (excluded.length) condition.excludedInitiatorDomains = excluded;
      } else if (opt.startsWith('redirect=')) {
        redirect = opt.slice(9);
      }
    }

    if (resourceTypes.size > 0) {
      condition.resourceTypes = Array.from(resourceTypes);
    }

    if (!condition.urlFilter && !condition.regexFilter) {
      warn(`Skipped rule at line ${i + 1} because it has neither urlFilter nor regexFilter.`);
      continue;
    }

    const rule = {
      id: id++,
      priority: 1,
      action: redirect
        ? {
            type: "redirect",
            redirect: {
              url: chrome.runtime.getURL(`/rule_resources/redirects/${redirect}`)
            }
          }
        : { type: "block" },
      condition
    };

    if (logFn) logFn(i + 1, rule);
    log(`[Line ${i + 1}] Rule created (ID: ${rule.id}):`, rule);
    rules.push(rule);
  }

  log(`Parsed ${rules.length} rules.`);
  return rules;
}
