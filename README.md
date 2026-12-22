# Api-commerce-js
Lightweight browser-based client for uploading files and page parameters to the BooStore API Commerce.
# Boostore.pro Manager — Pure JavaScript (no installation)

Browser-only version of the Boostore.pro Commerce API manager. There is **no PHP, no local web server, no Go and no build step**: just open `index.html` by double-clicking it.

## Files

```text
index.html    — open this file in a browser
style.css     — interface styles
app.js        — application logic (direct Commerce API requests)
locales.js    — translations (ru, en, ua, pl, de, fr, es)
locales.json  — same translations as JSON (optional backup)
```

## How to Launch

1. Download the folder and keep all files together (`index.html`, `style.css`, `app.js`, `locales.js`).
2. Double-click **`index.html`** (recommended: Chrome or Edge; Firefox/Safari work too with limited folder access).
3. Add your site domain, open a section, paste the API key and click **Save key**.
4. Use **Download** to fetch data from the API, edit files in the built-in editor, then select files and click **Upload selected**.
5. For CSS: open **Site CSS**, click **Download CSS**, edit `style.css`, then **Upload CSS** (confirmation is required). CSS upload needs API key type **12** (Site styles) or type **1** (full access).

## Important: API CORS

The app calls `https://<your-domain>/api/commerce/` directly from the browser (origin `file://`). The server must allow cross-origin requests:

```php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
```

This is already updated in `api/api_commerce/api_commerce.php` in this project. If you use an older API copy on your site, upload the updated `api_commerce.php`, otherwise browser requests will fail with a CORS/network error.

## Where Settings and Files Are Stored

The app first tries to read a local **`config.json`** placed next to `index.html` (or in the selected disk folder); if it is missing or cannot be read, it falls back to the browser's `localStorage` (key `boostore_js_config_v1`). Nothing is sent anywhere except your site's API.

- In the site admin (Commerce API settings, under the CSS key) use **Download config.json with full-access key** — it generates `config.json` with the full-access key for all sections. Save it into the folder with the downloaded JS version files.
- **Local config priority:** put `config.json` next to `index.html` for automatic loading. On `file://` some browsers block reading local JSON; then run `index.html` via any local static server or click **Import settings** manually.
- **Export settings** / **Import settings** buttons save/load a JSON config file — use them to back up or move settings.
- **Files — disk folder (default, Chrome/Edge):** the browser does not allow a local page to access its own folder silently. On the first **Download** the app opens the folder picker once — choose the folder where `index.html` is located (the script folder). The app remembers this folder. The site folder and a section subfolder are created only when the first file is written to that section: for example downloading products creates `<domain>/products/`; downloading CSS creates `<domain>/style.css`. Other folders (`blog/`, `blog_categories/`, `pages/`, `blocks/`, `shop_categories/`, `shop_producers/`, `shop_collections/`, `comments/`) appear when files are first saved there. Next downloads go to the same folder automatically. If after reopening the browser the permission needs confirmation, one click on **Allow** is enough — you do not need to choose the folder again. If a wrong folder was selected earlier, click **Reset selected folder** in the sidebar — the remembered folder is cleared and the next Download asks to choose the folder with `index.html` again.
- **Files — browser storage (fallback, not for AI editing):** if folder access is unavailable (Safari/Firefox), downloaded HTML files and `style.css` are kept in IndexedDB inside the browser. They remain after reload and can be edited/uploaded in the app, but **AI tools cannot see them as files**. For AI editing, grant folder access (Chrome/Edge) or use **Download files to PC** to save them into a real folder and give that path to the AI tool.
- **Import files from PC:** in any section the **Upload files from PC** button lets you load existing HTML/CSS files into storage.
- **Save files to PC:** the **Download files to PC** button saves the selected files (or all files if none selected) through the browser Downloads folder; allow multiple downloads if the browser asks. For CSS it saves `style.css`.

## Multilingual Interface

Switch language in the top-right selector: Русский, English, Українська, Polski, Deutsch, Français, Español. The chosen language is remembered in the browser.

## API Key Types (short reference)

| Type | Permission |
|---|---|
| 1 | Full access (read + write everything) |
| 2 | Read all data |
| 4 | Read all + write products, shop categories, producers, collections |
| 7 | Read all + write blog articles (`/blog/articles`) |
| 8 | Read all + write pages (`/pages`) |
| 9 | Read all + write blocks/menus (`/blocks`) |
| 10 | Read all + write reviews/comments (`/comments`) |
| 11 | Read all + write blog catalog categories (`/blog/categories`) |
| 12 | Read all + write site CSS styles (`/styles`) |

Docs: https://boostore.pro/en/docs/api-integration/#hotengine-CommerceAPI

## Notes and Limitations

- Browser storage is tied to the browser profile and file location; use **Export settings** for backup.
- Safari/Firefox do not support choosing an arbitrary disk folder; files are still stored automatically in browser IndexedDB.
- Do not publish a config JSON containing real API keys.
- Downloaded files keep the same format as the desktop version: `<meta name="..." content="...">` tags and content after `<!-- CONTENT SEPARATOR BELOW -->`; CSS is a single `style.css` file.
