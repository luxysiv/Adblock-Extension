// Set cookies to block popup ads
document.cookie = "cucre=cucre%20Popunder; path=/; SameSite=Lax;";

// List of selectors to hide
const selectors = [
  '[class*="module_home_ads"]',
  '[id*="floating_ads_"]',
  '[class*="module_single_ads"]'
];

// Create <style> tag and add CSS to <head>
const style = document.createElement("style"); // Create <style>
style.type = "text/css"; // Set style as CSS
style.textContent = selectors.map(selector => `${selector} { display: none !important; }`).join("\n"); // Generate CSS content
document.head.appendChild(style); // Add <style> tag to <head>
