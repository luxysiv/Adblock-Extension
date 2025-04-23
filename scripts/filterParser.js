const DEBUG = true;

function log(...args) { if (DEBUG) console.log('[DNR Parser]', ...args); }
function warn(...args) { console.warn('[WARN]', ...args); }
function error(...args) { console.error('[ERROR]', ...args); }

const defaultResourceTypes = [
  "script", "image", "stylesheet", "font",
  "media", "websocket", "xmlhttprequest"
];

const resourceTypeMap = new Set(defaultResourceTypes);

function convertToDNRUrlFilter(filter) {
  let trimmed = filter.trim();

  if (trimmed.startsWith('||https://')) {
    trimmed = '||' + trimmed.slice(10);
  } else if (trimmed.startsWith('||http://')) {
    trimmed = '||' + trimmed.slice(9);
  } else if (trimmed.startsWith('|https://')) {
    trimmed = '|' + trimmed.slice(9);
  } else if (trimmed.startsWith('|http://')) {
    trimmed = '|' + trimmed.slice(8);
  }

  return trimmed; // keep ||, |, ^ if any
}

function fixInvalidRegex(rawRegex) {
  let fixed = rawRegex;
  if (fixed.endsWith('\\')) {
    warn('Automatically removed trailing backslash in regex:', rawRegex);
    fixed = fixed.slice(0, -1);
  }
  return fixed;
}

export async function convertAdblockToDNRRules(filterListText, startingId = 1) {
  const lines = filterListText.split(/\r?\n/);
  const rules = [];
  let id = startingId;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (
      !line ||                                // empty line
      /^(!|@@|#|.*##|.*#@#)/.test(line) ||     // comment, whitelist, cosmetic rule
      line === '/' ||                         // just a slash
      /^\s*\[.*\]\s*$/.test(line)              // metadata like [Adblock Plus 2.0]
    ) continue;

    const [rawFilter, ...optParts] = line.split('$');
    const options = optParts.join('$').split(',').map(o => o.trim().toLowerCase());

    const isRegex = rawFilter.startsWith('/') && rawFilter.endsWith('/');
    let condition = {};
    let redirect = null;

    // Handling urlFilter or regexFilter
    if (isRegex) {
      try {
        let regexBody = rawFilter.slice(1, -1);
        regexBody = fixInvalidRegex(regexBody);
        new RegExp(regexBody); // validate regex
        condition.regexFilter = regexBody;
      } catch (e) {
        error(`Invalid regex at line ${i + 1}: ${rawFilter}`, e);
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

    log(`[Line ${i + 1}] Rule created (ID: ${rule.id}):`, rule);
    rules.push(rule);
  }

  log(`Parsed ${rules.length} rules.`);
  return rules;
}
