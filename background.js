// URL contains dynamic rules
const DYNAMIC_RULES_URL = "https://raw.githubusercontent.com/luxysiv/update-domains/refs/heads/main/updated-dnr-lang-vi.json";

// Function to load rules from URL
async function fetchDynamicRules() {
    try {
        const response = await fetch(DYNAMIC_RULES_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Failed to fetch dynamic rules:", error);
        return [];
    }
}

// Dynamic rules update function
async function updateDynamicRules() {
    try {
        // Get the number of static rules to determine the starting ID
        const staticRulesCount = await chrome.declarativeNetRequest.getAvailableStaticRuleCount();
        const startingId = staticRulesCount + 1;

        // Get dynamic rules from URL
        const fetchedDynamicRules = await fetchDynamicRules();

        // Get current dynamic rules (if any)
        const existingDynamicRules = await chrome.declarativeNetRequest.getDynamicRules();

        // Remove duplicate ID rules
        const dynamicRules = fetchedDynamicRules.map((rule, index) => {
            const id = startingId + index; // Create new ID
            return { ...rule, id }; // Assign new ID to rule
        });

        // Remove current rules
        const existingRuleIds = existingDynamicRules.map(rule => rule.id);
        if (existingRuleIds.length > 0) {
            await chrome.declarativeNetRequest.updateDynamicRules({
                removeRuleIds: existingRuleIds,
                addRules: [],
            });
        }

        // Add new dynamic rules
        await chrome.declarativeNetRequest.updateDynamicRules({
            addRules: dynamicRules,
        });

        console.log("Dynamic rules updated successfully!");
    } catch (error) {
        console.error("Failed to update dynamic rules:", error);
    }
}

// Function to check and update if necessary
async function updateDynamicRulesDaily() {
    const today = new Date().toISOString().split("T")[0]; // Lấy ngày hiện tại (YYYY-MM-DD)
    chrome.storage.local.get(["lastUpdateDate"], async (result) => {
        const lastUpdateDate = result.lastUpdateDate || null;

        if (lastUpdateDate !== today) {
            console.log("Updating dynamic rules (daily check)...");
            await updateDynamicRules();
            chrome.storage.local.set({ lastUpdateDate: today }, () => {
                console.log("Dynamic rules updated and timestamp saved.");
            });
        } else {
            console.log("Dynamic rules are already updated today. Skipping update.");
        }
    });
}

// Listen when browser starts
chrome.runtime.onStartup.addListener(() => {
    console.log("Browser started. Checking daily update...");
    updateDynamicRulesDaily();
});

// Listen when extensions are installed or updated
chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension installed or updated. Forcing rules update...");
    updateDynamicRules();
});
