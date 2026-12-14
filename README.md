# Lichess Markdown Studio

A visual editor and converter for [Lichess](https://lichess.org) team biographies. Write your bio like in any text editor, insert emojis with your keyboard, and on export they are automatically converted to the HTML entities that Lichess understands (`&#128512;`).

🌐 **Live demo:** https://meowdev1011.github.io/Lichess-Marckdown-Studio-/
---

## ✨ Features

- **Visual editor** with bold, italic, H2–H6 headings, lists, and quotes.
- **Startup tutorial** — an animated SVG walkthrough shown on first visit per device, with a "don't show again" checkbox (reopen it anytime from the help button in the header).
- **Magic Function** — one button applies **every markdown element available** to your biography (H2/H3 headings, bold, italic, bold+italic, bullet lists, numbered lists, tables, links, images, inline code, code blocks and dividers) and decorates it with fitting emojis automatically. Any markdown you already added is preserved untouched. It works in all 5 interface languages (150+ concepts, plurals included) and runs 100% locally in your browser.
- **Automatic emoji conversion** to HTML entities on export.
- **Live preview area** — paste markdown + entities and see the rendered result exactly as Lichess would display it, powered by [marked](https://github.com/markedjs/marked), a real markdown engine downloaded from the web, with a built-in local fallback renderer.
- **Emoji ↔ HTML entity converter** for quick one-off conversions.
- **Download the result** as `team_bio_your_team_name.md`.
- **5 languages**: English, Español, Français, Deutsch, Português.
- **Auto-detection** of browser language and system light/dark theme.
- **Manual blue theme** on top of light and dark modes.
- **Offline**: everything runs in the browser, no servers, no APIs.

---

## 🚀 How to use

1. Open the page.
2. Enter the **team name** (required, 3–30 characters).
3. Write the **biography** in the editor — or press **Magic Function** to format it with markdown and decorate it with emojis automatically.
4. Press **Export markdown** to see the result with emojis already converted.
5. Press **Download .md** to save the file, or **Copy** to copy it.

Paste the result into your team description on Lichess — done.

---

## 🎨 Color modes

| Mode | Background | Logo |
|---|---|---|
| Light | light blue-white | `logo.png` |
| Dark | night blue | `logo_black_blue.png` |
| Blue | bright blue | `logo_black_blue.png` |

- Light/dark mode is picked **automatically** from your operating system.
- Blue mode is **manual only** — press the theme button to cycle it in.
- The button cycles: light → dark → blue → light.

---

## 🌍 Languages

The interface ships in:

- 🇬🇧 English
- 🇪🇸 Español
- 🇫🇷 Français
- 🇩🇪 Deutsch
- 🇵🇹 Português

The language is detected from `navigator.language` on load. You can override it with the selector in the header. The tutorial, the Magic Function and every message are translated in all five languages.

---

## 🧠 How the conversion works

Every emoji in Unicode has an assigned decimal number. For example:

| Emoji | Decimal | HTML entity |
|---|---|---|
| 😀 | 128512 | `&#128512;` |
| 🎉 | 127881 | `&#127881;` |
| ♟️ | 9823 | `&#9823;` |

Lichess uses these **HTML entities** internally because they survive encoding changes, font swaps, and copy-paste between platforms. A raw emoji can be lost or turned into a box; `&#128512;` always means the same thing.

The editor reads each character with `codePointAt(0)`, gets the number, and wraps it with `&#` and `;`. That's it.

**Note:** it works with any emoji in the Unicode standard, today or in the future, with no lists or updates required.

---

## 🎯 The Magic Function (markdown + emojis)

One button, all the markdown. The Magic Function applies **every markdown element Lichess supports** with fixed, deterministic rules that run 100% locally in your browser — no internet connection needed:

| Bio content | Markdown applied |
|---|---|
| First short line of the bio | `##` heading (H2) |
| Other short standalone lines | `###` heading (H3) |
| Team name in the text | `**bold**` |
| Label lines like `Rules:` | `**bold**` label |
| Two or more `Key: value` lines in a row | Markdown **table** |
| Lines with `-`, `*`, `•`, `·` markers | Bullet list |
| Lines starting `1.`, `1)` | Numbered list |
| `(parenthetical remarks)` | `*italic*` |
| A quoted line `"like this"` | `***bold + italic***` |
| Chess moves like `1. e4 e5` | `` `inline code` `` |
| A paragraph made only of moves | Fenced code block |
| Plain URLs | `[link](url)` — or an image if it ends in `.png`, `.jpg`… |
| Right after the main title | `---` divider |
| Matched words | A fitting emoji, once per word |

- Keywords work in English, Spanish, French, German and Portuguese (150+ concepts, accents and plurals included).
- The markdown **you** already wrote or applied with the toolbar is never removed — the Magic Function only adds.
- It respects the 2000-character Lichess limit on every single insertion, so the export is always valid.

---

## 📝 Markdown supported by Lichess

| Name | Syntax | Renders as |
|---|---|---|
| Heading 2 | `## Text` | Large **Text** |
| Heading 3 | `### Text` | Slightly smaller |
| Heading 4–6 | `#### Text` | Minor headings |
| Bold | `**Text**` | **Text** |
| Italic | `*Text*` | *Text* |
| Bold + italic | `***Text***` | ***Text*** |
| Strikethrough | `~~Text~~` | ~~Text~~ |
| Bullet list | `- Item` | • Item |
| Numbered list | `1. Item` | 1. Item |
| Link | `[Text](url)` | [Text](url) |
| Inline code | `` `code` `` | `code` |
| Divider | `---` | Horizontal rule |
| Emoji | `&#128512;` | 😀 |

---

## 📁 Project structure

```

Lichess-Marckdown-Studio/
├── index.html              # Main editor (HTML + animated SVG tutorial)
├── 404.html                # GitHub Pages 404 → redirects to the editor
├── style.css               # Themes and layout (light / dark / blue)
├── i18n-en.js              # English strings
├── i18n-es.js              # Español
├── i18n-fr.js              # Français
├── i18n-de.js              # Deutsch
├── i18n-pt.js              # Português
├── app.js                  # Editor, toolbar, export and converter
├── engine.js               # Startup tutorial + Magic Function
├── logo.png                # Logo for the light theme
├── logo_black_blue.png     # Logo for dark and blue themes
└── README.md               # This file

```

---

## 🛠️ Tech

- **HTML5** + **CSS3** + **vanilla JavaScript**.
- **marked v15** for the live preview — a real markdown engine that exists on the web, downloaded from the jsDelivr CDN in the browser.
- A local fallback renderer ships with the app, so the preview keeps working even without internet access.
- CSS variables for the three themes.
- Inline SVG icons (sprite in `<defs>`) and animated SVG for the tutorial.

---

## 📄 License

Released under the **MIT License**.

Full terms: https://github.com/MeowDev1011/Lichess-Marckdown-Studio-/blob/main/LICENSE

---

## 👤 Author

Created by **[GatoChess89](https://lichess.org/@/GatoChess89)**.

- Lichess: [@GatoChess89](https://lichess.org/@/GatoChess89)
- GitHub: [@MeowDev1011](https://github.com/MeowDev1011)

Source code: https://github.com/MeowDev1011/Lichess-Marckdown-Studio-

---

## ⚠️ Disclaimer

**Independent, unofficial tool.** Not affiliated with, endorsed by, or sponsored by Lichess. "Lichess" is a trademark of the Lichess Foundation; this project is a community contribution.
