document.addEventListener('DOMContentLoaded', async () => {
  const setupScreen = document.getElementById('setup-screen');
  const mainScreen = document.getElementById('main-screen');
  const apiKeyInput = document.getElementById('api-key-input');
  const saveKeyBtn = document.getElementById('save-key-btn');
  const resetSettingsBtn = document.getElementById('reset-settings');
  const generateBtn = document.getElementById('generate-btn');
  const toneSelect = document.getElementById('tone-select');
  const resultText = document.getElementById('result-text');

  // API key check
  const checkKey = async () => {
    const data = await chrome.storage.local.get(['geminiKey']);
    if (data.geminiKey) {
      setupScreen.display = 'none'; // Alternative hide
      setupScreen.setAttribute('style', 'display: none;');
      mainScreen.setAttribute('style', 'display: block;');
    } else {
      setupScreen.setAttribute('style', 'display: block;');
      mainScreen.setAttribute('style', 'display: none;');
    }
  };

  await checkKey();

  // Save the key
  saveKeyBtn.addEventListener('click', async () => {
    const key = apiKeyInput.value.trim();
    if (key) {
      await chrome.storage.local.set({ geminiKey: key });
      await checkKey();
    } else {
      alert('Please enter a valid API key.');
    }
  });

  // Reset settings
  resetSettingsBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to delete the API key?')) {
      await chrome.storage.local.remove('geminiKey');
      apiKeyInput.value = '';
      await checkKey();
    }
  });

  // Generate reply
  generateBtn.addEventListener('click', async () => {
    const data = await chrome.storage.local.get(['geminiKey']);
    const apiKey = data.geminiKey;
    const tone = toneSelect.value;

    resultText.value = 'Reading the email content...';
    generateBtn.disabled = true;

    try {
      // Get the email text from the page
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url.includes('mail.google.com')) {
        resultText.value = 'Error: Please make sure you are on a Gmail tab.';
        generateBtn.disabled = false;
        return;
      }

      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Gmail email body selectors
          const selectors = ['.a3s.aiL', '.ii.gt', '.adP'];
          for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) return element.innerText;
          }
          return null;
        }
      });

      const emailBody = results[0].result;

      if (!emailBody) {
        resultText.value = 'No email content found. Please open an email.';
        generateBtn.disabled = false;
        return;
      }

      resultText.value = 'Generating reply...';

      // Gemini API request (model updated to gemini-2.5-flash)
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are a professional email assistant. Write a reply to the following email in a ${tone} tone. Return only the reply text:\n\n${emailBody}`
            }]
          }]
        })
      });

      const resultData = await response.json();
      
      if (!response.ok) {
        const errorMsg = resultData.error?.message || 'An unknown API error occurred.';
        resultText.value = `ERROR: ${errorMsg}`;
        generateBtn.disabled = false;
        return;
      }

      if (!resultData.candidates || resultData.candidates.length === 0) {
        resultText.value = 'The AI could not produce a meaningful reply.';
        generateBtn.disabled = false;
        return;
      }

      const generatedText = resultData.candidates[0].content?.parts?.[0]?.text;
      if (generatedText) {
        resultText.value = generatedText;
      } else {
        resultText.value = 'The AI could not produce a meaningful reply.';
      }

    } catch (error) {
      console.error(error);
      resultText.value = 'An error occurred: ' + error.message;
    } finally {
      generateBtn.disabled = false;
    }
  });
});
