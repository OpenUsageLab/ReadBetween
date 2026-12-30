# ReadBetween

[Play ReadBetween](https://openusagelab.github.io/ReadBetween/)

Choose a cropped English conversation screenshot or paste an exchange. Check the recognized text, pick the incoming message and compare replies. Preview possible reactions, then copy the wording you like. Nothing is sent to a contact.

## How it works

Tesseract.js reads the screenshot in the browser. The recognition library and English data download from this site when needed. GitHub Pages receives normal web requests. The app does not upload chat images or text, add analytics or save conversation history. Copying places a reply on the system clipboard. Crop out names and private details before choosing an image. Never include private conversations in GitHub issues.

## Instant replies for phones

Select Show instant replies. This mode uses English patterns, labeled turns, dates and deadlines to adapt written examples and sort them by your chosen goal. It includes sender observations and fictional reactions to the original reply. It requires no language model or WebGPU. Pasting text skips the screenshot reader download too.

## Optional on-device AI

Add screenshots in chronological order, remove overlapping lines and label turns with Me and Them. Choose the incoming line, optionally give a goal, then select Analyze with AI. All nonempty lines are included. If the model cannot fit the exchange in its context, shorten it manually. The model can misinterpret tone or get facts wrong. Expand A closer look at the sender to review tone, consistency, two possible interpretations, positive signs, concerns and a clarifying question. Check the six drafts and their possible trade-offs before copying. Nothing is sent automatically.

The first AI run fetches WebLLM 0.2.80 from jsDelivr, a WebAssembly runtime from GitHub and quantized Qwen2.5-1.5B-Instruct weights from Hugging Face (about 1 GB). The browser may cache these files. These hosts receive ordinary download requests. Inference runs in a browser worker on a WebGPU-capable device. Clear chat terminates the worker. Basic templates are a separately labeled, smaller alternative that uses English patterns and fictional outcomes.

## Development

Serve this directory with a static web server. No build step, account or API key is required. Run `node test.js` to check the reply rules. For a quick manual test, use the sample conversation, choose Show instant replies, pick Direct and preview both branches. Try the same exchange in a screenshot and correct any recognition errors.

Bundled recognition assets from Tesseract.js 6.0.1, tesseract.js-core and @tesseract.js-data/eng (fast English model). See OCR-LICENSE.md for the Apache 2.0 license.


After selecting an AI draft, choose How might they reply to simulate four fictional responses to the current wording. Each includes a possible emotion or need, an alternative explanation and a respectful next move. These are practice scenarios, not assessments of a person.


## Reply practice

Hide common contact details in recognized or pasted text. Names, unusual formats and identifying details can remain. Check manually. Undo is available until editing or leaving the transcript. Compare replies and their trade-offs, try a draft, adjust the tone, or restore the original. The wording controls use simple English substitutions, so review the result. Practice a fictional turn from a reaction, then rewind or exit. Practice turns use instant mode and stay separate from the original transcript. Clear chat discards practice history.
