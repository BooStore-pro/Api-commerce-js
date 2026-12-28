# Boostore.pro Manager — Browser Version

A browser tool for downloading, editing and uploading your **Boostore.pro** site data through the **Commerce API**. It works directly in the browser — no installation, no local server.

## Quick Start

1. On your Boostore.pro site, open the API settings and create an API key. You can also download a ready config file with a full-access key from the Commerce API settings.
2. Open `index.html` in Chrome or Edge (double-click the file).
3. Add your site domain, open the needed section, paste the API key and save it.
4. Click **Download** to save your site data. If the browser asks for permission, choose the folder where `index.html` is located and allow writing.
5. Edit the downloaded files manually or with any AI tool.
6. Return to the interface and click **Upload** to send the changes back to the site.

For site styles, open the **Site CSS** section: download `style.css`, edit it and upload it back.

## How It Works

- Choose a section — blog articles, categories, pages, blocks, products, reviews, CSS and others.
- Download the data you need.
- Edit the files.
- Upload the changed files back to your site.
- Use **All data** to download or upload all sections at once.

## Download Filters

Under **Download options** the filters are sent to the API and applied on the server (SQL), so only matching records are downloaded:

- `lang` — content language;
- `search` — text search by title/name/slug/SKU/description or exact ID;
- `category_id` — category ID (or comma-separated list);
- `id_min` / `id_max` — ID range;
- `slug` — exact slug (comma-separated list allowed);
- `sku` — exact product SKU (products section only);
- `include` — comma-separated IDs to include;
- `status` — `publish`/`1` (visible), `draft`/`0` (hidden), `any` (no filter);
- `per_page` — records per request (1–2000).

## Notes

- Downloaded files are stored in your site folder by data type.
- When editing, keep the file structure, meta fields and content unchanged except for the data you want to change.
- Use Chrome or Edge for automatic saving to a folder on your computer.
