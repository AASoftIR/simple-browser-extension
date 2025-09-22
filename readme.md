# Space Home (SVG) Extension

A Vercel-like new tab page for your browser, featuring a lightweight SVG starfield animation and a simple DuckDuckGo search. It's designed to be minimal, fast, and visually pleasing.

## Features

- **Minimalist UI**: Clean, dark interface inspired by Vercel.
- **SVG Starfield**: A lightweight, animated starfield background created with SVG and JavaScript. No heavy assets.
- **DuckDuckGo Search**: Quickly search the web using DuckDuckGo.
- **Persistent Greeting**: Remembers your name for a personalized welcome.
- **Cross-Browser Compatible**: Works in Chrome, Firefox, and other WebExtension-compatible browsers.

## Installation

You can load this extension into your browser in a few simple steps.

### 1. Get the Code

First, you need to get the extension files. You can either download them as a ZIP or clone the repository using Git.

**Option A: Clone the Repository (Recommended)**

If you have Git installed, open your terminal and run:

```bash
git clone https://github.com/AASoftIR/simple-browser-extension.git
```

This will create a `simple-browser-extension` folder on your computer.

**Option B: Download ZIP**

1.  Go to the [repository page](https://github.com/AASoftIR/simple-browser-extension).
2.  Click the green **Code** button.
3.  Select **Download ZIP**.
4.  Extract the contents of the ZIP file to a folder on your computer.

### 2. Load the Extension in Your Browser

**Google Chrome (or other Chromium-based browsers):**

1.  Open Chrome and navigate to `chrome://extensions`.
2.  Enable **Developer mode** by clicking the toggle switch in the top-right corner.
3.  Click the **Load unpacked** button.
4.  Select the folder where you cloned or extracted the extension files (the one containing `manifest.json`).
5.  The extension should now be installed! Open a new tab to see it in action.

**Mozilla Firefox:**

1.  Open Firefox and navigate to `about:debugging`.
2.  Click **This Firefox** in the sidebar.
3.  Click the **Load Temporary Add-on...** button.
4.  Open the extension folder and select the `manifest.json` file.
5.  The extension will be active until you close Firefox. To install it permanently, you would need to package it and sign it through the Firefox Add-on Developer Hub.

## Usage

- **Search**: Type your query into the search bar and press `Enter`.
- **Change Name**: Click the "Change name" button at the bottom to update the name used in the greeting.

---

Enjoy your new tab page!
