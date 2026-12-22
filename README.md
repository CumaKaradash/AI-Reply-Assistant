# AI Email Replier

An AI assistant that uses the power of Google's **Gemini API** to read your emails in Gmail and draft a reply in the tone you choose (formal, friendly, etc.) within seconds.

<img src="docs/screenshot.png" alt="AI Email Replier popup asking for a Gemini API key" width="390">

## Features

- **Gmail Integration:** Automatically detects the content of the open email.
- **Gemini 2.5 Flash Model:** Uses Google's latest model for fast, smart replies.
- **Tone Selection:** Choose the style of the reply (e.g. Professional, Friendly, Angry, etc.).
- **Local API Key Storage:** Stores your API key unencrypted in local browser storage (`chrome.storage.local`); it is never sent to a server.
- **Error Handling:** Notifies the user about API errors or empty content.

## Setup

### 1. Get an API Key
To use this extension you need a free API key from Google AI Studio:
- Go to [Google AI Studio](https://aistudio.google.com/).
- Create an API key.

### 2. Install the Extension
- Load the project folder into Chrome as an "unpacked extension".

### 3. Usage
1. Click the extension icon.
2. On first launch, enter your API key and press "Save".
3. Open the email you want to reply to in Gmail.
4. Choose a tone and press **"Generate Reply"**.
5. Copy and use the reply the AI generated.

## Privacy Note
This extension sends your email content to the Google Gemini API **only** at that moment and **only** to generate a reply. Your data is not stored on any other server.

## License

[MIT](LICENSE)
