# ReadBetween

[Play ReadBetween](https://openusagelab.github.io/ReadBetween/)

Choose a cropped English conversation screenshot or paste an exchange. Check the recognized text, pick the incoming message and compare replies. Preview possible reactions, then copy the wording you like. Nothing is sent to a contact.

## How it works

Tesseract.js reads the screenshot in the browser. The recognition library and English data download from this site when needed. GitHub Pages receives normal web requests. The app does not upload chat images or text, add analytics or save conversation history. Copying places a reply on the system clipboard. Crop out names and private details before choosing an image. Never include private conversations in GitHub issues.

Suggestions use English pattern matching and hand-written examples. They can miss sarcasm, context or the speaker. The outcomes are fictional practice scenarios. You decide whether to reply.

## Development

Serve this directory with a static web server. No build step, account or API key is required. Run `node test.js` to check the reply rules. For a quick manual test, use the sample conversation, pick Direct and preview both branches. Try the same exchange in a screenshot and correct any recognition errors.

Bundled recognition assets from Tesseract.js 6.0.1, tesseract.js-core and @tesseract.js-data/eng (fast English model). See OCR-LICENSE.md for the Apache 2.0 license.
