/**
 * Helper functions for reading the Gmail email content.
 */

function getEmailBody() {
  // Common Gmail email body selectors
  const selectors = ['.a3s.aiL', '.ii.gt', '.adP'];
  
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.innerText.trim().length > 0) {
      return element.innerText.trim();
    }
  }
  return null;
}

// Send the content when the popup asks for it
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getEmailContent") {
    const content = getEmailBody();
    sendResponse({ content: content });
  }
});
