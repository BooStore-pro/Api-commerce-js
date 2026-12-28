(function () {
  'use strict';

  const LANGS = [
    ['ru', 'Русский'], ['en', 'English'], ['ua', 'Українська'],
    ['pl', 'Polski'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
    ['uz', 'O‘zbekcha']
  ];
  const FILTER_LANGS = [
    ['', '—'], ['ru', 'Русский'], ['en', 'English'], ['ua', 'Українська'],
    ['pl', 'Polski'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
    ['it', 'Italiano'], ['kk', 'Қазақ'], ['be', 'Беларуская'], ['uz', 'O‘zbekcha']
  ];
  const CFG_KEY = 'boostore_js_config_v1';

  function f(name, type) { return { name: name, type: type || 'string' }; }
  function taxFields(prefix, multi) {
    const a = [
      f('id', 'int'), f(prefix + '_name'), f(prefix + '_title'), f(prefix + '_title_inpage'),
      f(prefix + '_parent_id', 'int'), f(prefix + '_lang'), f(prefix + '_visible', 'int'),
      f(prefix + '_access', 'int'), f(prefix + '_show_tree', 'int'), f(prefix + '_position', 'int'),
      f(prefix + '_button'), f(prefix + '_meta_d'), f(prefix + '_meta_k'), f(prefix + '_text_position', 'int'),
      f(prefix + '_image'), f(prefix + '_image_settings', 'int'), f('resize_width', 'int'),
      f(prefix + '_settings_comments'), f(prefix + '_settings_tags', 'int'), f(prefix + '_settings_rating', 'int'),
      f(prefix + '_password'), f(prefix + '_allow_submit_page', 'int'), f(prefix + '_inside_text_style', 'int'),
      f(prefix + '_onpage', 'int'), f(prefix + '_seemore_blog'), f(prefix + '_order_by'), f(prefix + '_sort_by'),
      f(prefix + '_datestamp'), f('delete', 'bool')
    ];
    if (multi) a.push(f(prefix + '_multilangid'));
    return a;
  }

  const MODULES = [
    {
      Key: 'articles', Icon: '📝', APIPath: 'blog/articles', Subdir: 'blog', EnvelopeKey: 'articles', ContentField: 'description',
      Fields: [f('id', 'int'), f('title'), f('slug'), f('language'), f('category_id', 'int'), f('status', 'int'),
        f('datestamp'), f('meta_title'), f('meta_description'), f('meta_keywords'), f('tags', 'json'),
        f('short_description'), f('image'), f('images', 'json'), f('delete', 'bool')]
    },
    {
      Key: 'blog_categories', Icon: '📰', APIPath: 'blog/categories', Subdir: 'blog_categories', EnvelopeKey: 'categories', ContentField: 'category_text',
      Fields: taxFields('category', true)
    },
    {
      Key: 'pages', Icon: '📄', APIPath: 'pages', Subdir: 'pages', EnvelopeKey: 'pages', ContentField: 'description',
      Fields: [f('id', 'int'), f('title'), f('slug'), f('language'), f('short_description'), f('meta_title'),
        f('meta_description'), f('meta_keywords'), f('status', 'int'), f('show', 'int'), f('show_tree', 'int'),
        f('show_inlist', 'int'), f('schema', 'int'), f('priority', 'int'), f('datestamp'), f('multilangid'),
        f('author'), f('image'), f('meta_html'), f('cat_tree', 'json'), f('delete', 'bool')]
    },
    {
      Key: 'blocks', Icon: '🧩', APIPath: 'blocks', Subdir: 'blocks', EnvelopeKey: 'blocks', ContentField: 'description',
      Fields: [f('id', 'int'), f('name'), f('title'), f('language'), f('position'), f('menu_order', 'int'),
        f('show', 'int'), f('show_on_page', 'json'), f('show_on_device'), f('access'), f('querystring_show'),
        f('querystring_hide'), f('script'), f('script_async', 'int'), f('div'), f('delete', 'bool')]
    },
    {
      Key: 'products', Icon: '📦', APIPath: 'products', Subdir: 'products', EnvelopeKey: 'products', ContentField: 'description',
      Fields: [f('id', 'int'), f('title'), f('slug'), f('language'), f('sku'), f('price'), f('regular_price'),
        f('stock_status'), f('stock_quantity'), f('categories', 'json'), f('producer', 'json'), f('images', 'json'),
        f('attributes', 'json'), f('variations', 'json'), f('dimensions'), f('weight'), f('short_description'),
        f('description_tab_1'), f('description_tab_2'), f('description_tab_3'), f('description_tab_4'),
        f('meta_title'), f('meta_description'), f('meta_keywords'), f('status', 'int'), f('featured', 'int'),
        f('new', 'int'), f('promotion', 'int'), f('currency'), f('delete', 'bool')]
    },
    {
      Key: 'shop_categories', Icon: '📂', APIPath: 'products/categories', Subdir: 'shop_categories', EnvelopeKey: 'categories', ContentField: 'category_text',
      Fields: taxFields('category', false)
    },
    {
      Key: 'shop_producers', Icon: '🏭', APIPath: 'products/producers', Subdir: 'shop_producers', EnvelopeKey: 'producers', ContentField: 'producer_text',
      Fields: taxFields('producer', false)
    },
    {
      Key: 'shop_collections', Icon: '📚', APIPath: 'products/collections', Subdir: 'shop_collections', EnvelopeKey: 'collections', ContentField: 'collection_text',
      Fields: taxFields('collection', false)
    },
    {
      Key: 'comments', Icon: '💬', APIPath: 'comments', Subdir: 'comments', EnvelopeKey: 'comments', ContentField: 'text',
      Fields: [f('id', 'int'), f('type'), f('page_type'), f('page_id', 'int'), f('parent_id', 'int'),
        f('author_name'), f('author_email'), f('rating', 'int'), f('text_good'), f('text_bad'), f('hide', 'int'), f('delete', 'bool')]
    },
    {
      Key: 'styles', Icon: '🎨', APIPath: 'styles', Subdir: '', IsCSS: true
    }
  ];

  const S = {
    cfg: { active_site: '', sites: [] },
    lang: 'ru',
    locales: {},
    module: '_welcome',
    files: [],
    selected: new Set(),
    options: {},
    result: null,
    syncResult: null,
    busy: false,
    dirHandle: null,
    storageMode: 'idb'
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function t(key) {
    const d = S.locales[S.lang] || S.locales.ru || {};
    if (d[key] !== undefined) return d[key];
    const ru = S.locales.ru || {};
    return ru[key] !== undefined ? ru[key] : key;
  }
  function esc(v) {
    return String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function toast(msg, type) {
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'ok');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function setBusy(on, text) {
    const ov = $('#busyOverlay');
    if (!ov) return;
    if (on) {
      const bt = $('#busyText');
      if (bt) bt.textContent = text || t('loading');
      ov.hidden = false;
    } else {
      ov.hidden = true;
    }
  }

  // ---------------- Config (localStorage) ----------------
  function normalizeDomain(v) {
    v = String(v || '').trim();
    if (!v) return '';
    v = v.replace(/^https?:\/\//i, '');
    v = v.replace(/[\/?#].*$/, '');
    v = v.replace(/^www\./i, '').toLowerCase();
    return v.trim();
  }
  function loadConfig() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return { active_site: '', sites: [] };
      const c = JSON.parse(raw);
      if (!c.sites) c.sites = [];
      c.sites.forEach(s => { if (!s.keys) s.keys = {}; });
      return c;
    } catch (e) { return { active_site: '', sites: [] }; }
  }
  function saveConfig() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(S.cfg)); } catch (e) {}
  }
  function currentSite() {
    if (S.cfg.active_site) return S.cfg.active_site;
    return S.cfg.sites.length ? S.cfg.sites[0].domain : '';
  }
  function siteObj(domain) {
    return S.cfg.sites.find(s => s.domain === domain) || null;
  }
  function keyFor(site, module) {
    const st = siteObj(site);
    return st && st.keys ? (st.keys[module] || '') : '';
  }
  function moduleDef(key) { return MODULES.find(m => m.Key === key) || null; }

  // ---------------- IndexedDB storage ----------------
  let dbPromise = null;
  function openDB() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open('boostore_js_app', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('files')) db.createObjectStore('files');
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return dbPromise;
  }
  async function idbOp(store, mode, fn) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const r = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(r && r.result !== undefined ? r.result : r);
      tx.onerror = () => reject(tx.error);
    });
  }
  const idbGet = (store, key) => idbOp(store, 'readonly', os => os.get(key));
  const idbSet = (store, key, val) => idbOp(store, 'readwrite', os => os.put(val, key));
  const idbDel = (store, key) => idbOp(store, 'readwrite', os => os.delete(key));
  const idbKeys = (store) => idbOp(store, 'readonly', os => os.getAllKeys());

  async function initStorage() {
    try {
      try { await idbDel('kv', 'dirHandle'); } catch (e) {}
      const h = await idbGet('kv', 'dirHandle_v2');
      if (h && h.queryPermission) {
        S.dirHandle = h;
        S.storageMode = 'folder';
        const perm = await h.queryPermission({ mode: 'readwrite' });
        if (perm === 'granted') { /* folders are created on first write */ }
      }
    } catch (e) { S.storageMode = 'idb'; }
  }

  async function ensureFolderAccess(interactive) {
    if (!S.dirHandle) {
      if (!interactive || !window.showDirectoryPicker) return false;
      try {
        const h = await window.showDirectoryPicker({ mode: 'readwrite', id: 'boostore-workspace' });
        S.dirHandle = h;
        S.storageMode = 'folder';
        await idbSet('kv', 'dirHandle_v2', h);
          updateStorageUI();
        toast(t('folder_connected'), 'ok');
        return true;
      } catch (e) {
        if (e && e.name !== 'AbortError') toast(t('folder_error') + ': ' + e.message, 'err');
        return false;
      }
    }
    let perm = 'prompt';
    try { perm = await S.dirHandle.queryPermission({ mode: 'readwrite' }); } catch (e) {}
    if (perm === 'granted') {
      return true;
    }
    if (interactive && perm === 'prompt') {
      try { perm = await S.dirHandle.requestPermission({ mode: 'readwrite' }); } catch (e) {}
      if (perm === 'granted') {
          updateStorageUI();
        return true;
      }
      toast(t('folder_error'), 'err');
    }
    return false;
  }

  async function prepareStorageForAction() {
    if (S.dirHandle) {
      return await ensureFolderAccess(true);
    }
    if (S.storageMode === 'folder') {
      return await ensureFolderAccess(true);
    }
    if (window.showDirectoryPicker) {
      return await ensureFolderAccess(true);
    }
    return true;
  }

  async function getDir(pathParts, create) {
    let handle = S.dirHandle;
    for (const part of pathParts) {
      if (!part) continue;
      handle = await handle.getDirectoryHandle(part, { create: !!create });
    }
    return handle;
  }

  function idbKey(site, module, name) { return site + '|' + module + '|' + name; }

  async function fsList(site, module) {
    const def = moduleDef(module);
    if (!def) return [];
    if (S.storageMode === 'folder' && S.dirHandle) {
      if (!(await ensureFolderAccess(false))) return [];
      try {
        const dirParts = [site];
        if (def.Subdir) dirParts.push(def.Subdir);
        const dir = await getDir(dirParts, false);
        const out = [];
        for await (const entry of dir.values()) {
          if (entry.kind !== 'file') continue;
          const name = entry.name;
          if (def.IsCSS) { if (name !== 'style.css') continue; }
          else if (!name.toLowerCase().endsWith('.html')) continue;
          const file = await entry.getFile();
          out.push({ name, size: file.size, modified: new Date(file.lastModified).toLocaleString() });
        }
        out.sort((a, b) => a.name.localeCompare(b.name));
        return out;
      } catch (e) {
        if (e && e.name !== 'NotFoundError') toast(e.message, 'err');
        return [];
      }
    }
    const keys = await idbKeys('files');
    const prefix = site + '|' + module + '|';
    const out = [];
    for (const k of keys) {
      if (typeof k !== 'string' || !k.startsWith(prefix)) continue;
      const obj = await idbGet('files', k);
      if (!obj) continue;
      out.push({ name: obj.name, size: obj.size || 0, modified: obj.modified || '' });
    }
    out.sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }

  async function fsRead(site, module, name) {
    const def = moduleDef(module);
    if (S.storageMode === 'folder' && S.dirHandle) {
      if (!(await ensureFolderAccess(true))) throw new Error(t('folder_error'));
      const dirParts = [site];
      if (def.Subdir) dirParts.push(def.Subdir);
      const dir = await getDir(dirParts, false);
      const fh = await dir.getFileHandle(name);
      const file = await fh.getFile();
      return await file.text();
    }
    const obj = await idbGet('files', idbKey(site, module, name));
    if (!obj) throw new Error('File not found: ' + name);
    return obj.content;
  }

  async function fsWrite(site, module, name, content) {
    const def = moduleDef(module);
    if (S.storageMode === 'folder' && S.dirHandle) {
      if (!(await ensureFolderAccess(true))) throw new Error(t('folder_error'));
      const dirParts = [site];
      if (def.Subdir) dirParts.push(def.Subdir);
      const dir = await getDir(dirParts, true);
      const fh = await dir.getFileHandle(name, { create: true });
      const w = await fh.createWritable();
      await w.write(content);
      await w.close();
      return;
    }
    const now = new Date().toLocaleString();
    await idbSet('files', idbKey(site, module, name), {
      name: name, content: content, size: new Blob([content]).size, modified: now
    });
  }

  async function saveFilesToPC(files) {
    const site = currentSite();
    if (!site) return;
    if (!files || !files.length) { toast(t('no_files'), 'err'); return; }
    const def = moduleDef(S.module);
    for (const name of files) {
      try {
        const content = await fsRead(site, S.module, name);
        const mime = (def && def.IsCSS) ? 'text/css' : 'text/html';
        const blob = new Blob([content], { type: mime + ';charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        await new Promise(r => setTimeout(r, 250));
        URL.revokeObjectURL(url);
      } catch (e) { toast(e.message, 'err'); }
    }
    toast(t('saved_files') + ': ' + files.length, 'ok');
  }

  async function importLocalFiles(files) {
    if (!files || !files.length) return;
    const site = currentSite();
    if (!site) return;
    const def = moduleDef(S.module);
    let n = 0;
    for (const file of files) {
      try {
        const content = await file.text();
        let name = file.name;
        if (def.IsCSS) name = 'style.css';
        await fsWrite(site, S.module, name, content);
        n++;
      } catch (e) { toast(e.message, 'err'); }
    }
    toast(t('files_imported') + ': ' + n, 'ok');
    await loadFiles();
  }

  // ---------------- Commerce API ----------------
  async function commerceFetch(site, key, method, path, opts) {
    opts = opts || {};
    let url = 'https://' + normalizeDomain(site) + '/api/commerce/' + String(path || '').replace(/^\/+/, '');
    if (opts.query) {
      const qs = new URLSearchParams();
      Object.keys(opts.query).forEach(k => {
        const v = opts.query[k];
        if (v !== undefined && v !== null && String(v).trim() !== '') qs.set(k, String(v).trim());
      });
      const q = qs.toString();
      if (q) url += (url.includes('?') ? '&' : '?') + q;
    }
    const headers = { 'Authorization': 'Bearer ' + key };
    if (opts.contentType) headers['Content-Type'] = opts.contentType;
    const init = { method: method, headers: headers };
    if (opts.body !== undefined && opts.body !== null) init.body = opts.body;
    let resp;
    try {
      resp = await fetch(url, init);
    } catch (e) {
      throw new Error('Network/CORS error: ' + e.message);
    }
    const text = await resp.text();
    if (!resp.ok) {
      let msg = '';
      try {
        const j = JSON.parse(text);
        if (j && j.error) msg = typeof j.error === 'string' ? j.error : JSON.stringify(j.error);
        else if (j && j.message) msg = j.message;
      } catch (e2) {}
      throw new Error(msg || ('HTTP ' + resp.status));
    }
    return text;
  }

  async function apiJSON(site, key, method, path, payload, query) {
    const opts = { query: query || null };
    if (payload !== undefined) {
      opts.body = JSON.stringify(payload);
      opts.contentType = 'application/json';
    }
    const txt = await commerceFetch(site, key, method, path, opts);
    let data = {};
    if (txt) {
      try { data = JSON.parse(txt); } catch (e) { throw new Error('Invalid API JSON'); }
    }
    if (data && data.error) {
      throw new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error));
    }
    return data;
  }

  function listFromResponse(data, listKey) {
    const keys = [listKey, 'results', 'articles', 'categories', 'products', 'pages', 'blocks', 'comments', 'producers', 'collections'];
    for (const k of keys) {
      if (!data || data[k] === undefined) continue;
      const v = data[k];
      if (Array.isArray(v)) return v.filter(x => x && typeof x === 'object');
      if (v && typeof v === 'object') return [v];
    }
    return [];
  }

  async function getList(site, key, path, listKey, query) {
    const data = await apiJSON(site, key, 'GET', path, undefined, query);
    const items = listFromResponse(data, listKey);
    let total = items.length;
    if (typeof data.total === 'number') total = data.total;
    let pages = 1;
    if (typeof data.total_pages === 'number' && data.total_pages > 1) pages = data.total_pages;
    return { items: items, total: total, pages: pages };
  }

  // ---------------- Record HTML format ----------------
  const SEP = '<!-- CONTENT SEPARATOR BELOW -->';
  function htmlEsc(v) {
    return String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function htmlUnesc(v) {
    const ta = document.createElement('textarea');
    ta.innerHTML = v;
    return ta.value;
  }
  function metaValue(v) {
    if (v === undefined || v === null) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'boolean') return v ? '1' : '0';
    if (typeof v === 'number') return String(v);
    try { return JSON.stringify(v); } catch (e) { return String(v); }
  }
  function buildRecordHTML(meta, content, fields) {
    const seen = {};
    let out = '';
    const write = (k) => {
      if (seen[k] || meta[k] === undefined) return;
      seen[k] = true;
      out += `<meta name="${htmlEsc(k)}" content="${htmlEsc(meta[k])}">\n`;
    };
    fields.forEach(fd => write(fd.name));
    Object.keys(meta).sort().forEach(k => write(k));
    return out + SEP + '\n' + (content || '') + '\n';
  }
  function parseRecordHTML(text) {
    const meta = {};
    const re = /<meta\s+name="([^"]+)"\s+content="([^"]*)"\s*\/?>/gi;
    let m;
    while ((m = re.exec(text)) !== null) meta[m[1].trim()] = htmlUnesc(m[2]);
    let content = '';
    const i = text.indexOf(SEP);
    if (i >= 0) content = text.slice(i + SEP.length).trim();
    return { meta: meta, content: content };
  }
  function coerceField(fd, raw) {
    raw = String(raw === undefined || raw === null ? '' : raw).trim();
    if (fd.type === 'int') {
      if (!raw) return 0;
      const n = parseInt(raw, 10);
      return isNaN(n) ? 0 : n;
    }
    if (fd.type === 'bool') return raw === '1' || raw.toLowerCase() === 'true' || raw.toLowerCase() === 'yes';
    if (fd.type === 'list' || fd.type === 'json') {
      if (!raw) return fd.type === 'list' ? [] : null;
      try { return JSON.parse(raw); } catch (e) {
        if (fd.type === 'list') return raw.split(',').map(x => x.trim()).filter(Boolean);
        return raw;
      }
    }
    return raw;
  }
  function safePart(v) {
    return String(v || '').toLowerCase().trim().replace(/[^a-z0-9_.-]+/g, '-').replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '');
  }
  function buildFilename(def, meta, id) {
    let slug = meta.slug;
    if (!slug) {
      if (def.Key === 'blog_categories' || def.Key === 'shop_categories') slug = meta.category_name;
      else if (def.Key === 'shop_producers') slug = meta.producer_name;
      else if (def.Key === 'shop_collections') slug = meta.collection_name;
    }
    if (!slug) slug = meta.name || meta.title || 'item';
    let lang = meta.language || meta.category_lang || meta.producer_lang || meta.collection_lang || 'ru';
    if (!id || id === '0') id = 'new';
    let sp = safePart(slug) || 'item';
    if (sp.length > 70) sp = sp.slice(0, 70);
    return id + '-' + sp + '-' + (safePart(lang) || 'ru') + '.html';
  }

  // ---------------- Import / Export ----------------
  async function downloadModule(site, module, options, onProgress) {
    const def = moduleDef(module);
    const key = keyFor(site, module);
    if (!key) throw new Error(t('key_missing'));
    if (def.IsCSS) {
      const css = await commerceFetch(site, key, 'GET', 'styles/css', { contentType: '' });
      await fsWrite(site, 'styles', 'style.css', css);
      if (onProgress) onProgress(1, 1);
      return { saved: 1, total: 1, pages: 1 };
    }
    const perPage = Math.min(2000, Math.max(1, parseInt((options && options.per_page) || '2000', 10) || 2000));
    const baseQ = Object.assign({}, options || {});
    delete baseQ.per_page; delete baseQ.page;
    const res = { saved: 0, skipped: 0, total: 0, pages: 0, details: [] };
    let totalPages = 1;
    for (let page = 1; page <= totalPages && page <= 1000; page++) {
      const q = Object.assign({}, baseQ, { per_page: perPage, page: page });
      const got = await getList(site, key, def.APIPath, def.EnvelopeKey, q);
      let pages = got.pages;
      if (pages === 1 && got.items.length >= perPage && got.total > got.items.length) {
        pages = Math.ceil(got.total / perPage);
      }
      totalPages = pages;
      res.total = got.total;
      res.pages = page;
      for (const item of got.items) {
        const meta = {};
        def.Fields.forEach(fd => {
          if (item[fd.name] !== undefined && item[fd.name] !== null) meta[fd.name] = metaValue(item[fd.name]);
        });
        let id = meta.id || '';
        if (!id && item.id !== undefined) { id = metaValue(item.id); meta.id = id; }
        let content = '';
        if (def.ContentField && item[def.ContentField] !== undefined && item[def.ContentField] !== null) {
          content = typeof item[def.ContentField] === 'string' ? item[def.ContentField] : metaValue(item[def.ContentField]);
        }
        const filename = buildFilename(def, meta, id);
        try {
          await fsWrite(site, module, filename, buildRecordHTML(meta, content, def.Fields));
          res.saved++;
          if (onProgress) onProgress(res.saved, res.total);
        } catch (e) {
          res.skipped++;
          res.details.push(e.message);
        }
      }
      if (!got.items.length) break;
    }
    return res;
  }

  async function uploadModule(site, module, files, mode, dryRun) {
    const def = moduleDef(module);
    const key = keyFor(site, module);
    if (!key) throw new Error(t('key_missing'));
    mode = (mode === 'insert' || mode === 'update') ? mode : 'all';
    if (def.IsCSS) {
      let css;
      try { css = await fsRead(site, 'styles', 'style.css'); }
      catch (e) { throw new Error(t('css_empty')); }
      if (!css.trim()) throw new Error(t('css_empty'));
      const res = { processed: 1, total: 1 };
      if (dryRun) return res;
      await commerceFetch(site, key, 'PUT', 'styles', { body: css, contentType: 'text/css' });
      res.updated = 1; res.batches = 1;
      return res;
    }
    if (!files || !files.length) {
      const list = await fsList(site, module);
      files = list.map(x => x.name);
    }
    const res = { processed: 0, total: 0, created: 0, updated: 0, errors: 0, skipped: 0, batches: 0, details: [] };
    const payloads = [];
    for (const file of files) {
      let text;
      try { text = await fsRead(site, module, file); }
      catch (e) { res.skipped++; continue; }
      const rec = parseRecordHTML(text);
      const payload = {};
      let hasDelete = rec.meta.delete === '1' || String(rec.meta.delete || '').toLowerCase() === 'true';
      def.Fields.forEach(fd => {
        if (fd.name === 'delete' || rec.meta[fd.name] === undefined) return;
        const raw = rec.meta[fd.name];
        if (String(raw).trim() === '' && (fd.type === 'string' || fd.type === 'list' || fd.type === 'json')) return;
        if (fd.name === 'id') {
          const n = parseInt(raw, 10);
          if (!(n > 0)) return;
        }
        payload[fd.name] = coerceField(fd, raw);
      });
      if (def.ContentField && rec.content && rec.content.trim() !== '') payload[def.ContentField] = rec.content;
      if (hasDelete) {
        payload.delete = true;
        if (rec.meta.id) payload.id = parseInt(rec.meta.id, 10) || 0;
      }
      const id = typeof payload.id === 'number' ? payload.id : 0;
      if (mode !== 'insert' && id > 0) payload.update_exists = true;
      payloads.push(payload);
      res.processed++;
    }
    res.total = res.processed;
    if (dryRun || !payloads.length) return res;
    const method = mode === 'update' ? 'PUT' : 'POST';
    const batchSize = 100;
    for (let i = 0; i < payloads.length; i += batchSize) {
      const chunk = payloads.slice(i, i + batchSize);
      res.batches++;
      try {
        const data = await apiJSON(site, key, method, def.APIPath, { [def.EnvelopeKey]: chunk }, null);
        let results = listFromResponse(data, def.EnvelopeKey);
        if (!results.length) results = chunk.map(() => ({}));
        for (let j = 0; j < results.length; j++) {
          const r = results[j] || {};
          const gl = r.errors_global, fl = r.errors;
          const hasErr = (Array.isArray(gl) && gl.length) || (typeof gl === 'string' && gl) ||
            (Array.isArray(fl) && fl.length) || (fl && typeof fl === 'object' && Object.keys(fl).length);
          if (hasErr) { res.errors++; res.details.push('#' + (i + j + 1) + ': ' + JSON.stringify(gl || fl)); }
          else if (r.added !== undefined) res.created++;
          else res.updated++;
        }
        if (results.length < chunk.length) res.updated += chunk.length - results.length;
      } catch (e) {
        res.errors += chunk.length;
        res.details.push(e.message);
      }
    }
    return res;
  }

  async function syncRun(kind, modules, mode, dryRun, onProgress) {
    const site = currentSite();
    const out = [];
    for (let idx = 0; idx < modules.length; idx++) {
      const mod = modules[idx];
      if (onProgress) onProgress(mod, idx, modules.length);
      let result;
      try {
        result = kind === 'download'
          ? await downloadModule(site, mod, {})
          : await uploadModule(site, mod, [], mode, dryRun);
      } catch (e) {
        result = { error: e.message, errors: 1 };
      }
      out.push({ module: mod, result: result });
    }
    return out;
  }

  // ---------------- UI ----------------
  function applyStaticI18n() {
    document.documentElement.lang = S.lang === 'ua' ? 'uk' : S.lang;
    document.title = t('app_title');
    $$('[data-i18n]').forEach(el => {
      const val = t(el.getAttribute('data-i18n'));
      if (val !== undefined) el.textContent = val;
    });
  }
  function populateLangSelect() {
    $('#langSelect').innerHTML = LANGS.map(([code, label]) =>
      `<option value="${code}"${code === S.lang ? ' selected' : ''}>${esc(label)}</option>`).join('');
  }
  function updateStorageUI() {
    const el = $('#storageInfo');
    if (!el) return;
    const forget = $('#forgetFolderBtn');
    if (S.dirHandle) {
      el.textContent = '📁 ' + (S.dirHandle.name || t('folder_mode') || 'Folder');
      el.title = t('w_permission') || '';
      if (forget) forget.hidden = false;
    } else {
      el.textContent = '💾 ' + (t('browser_storage_ai') || t('browser_storage') || 'Browser');
      el.title = t('browser_save_hint') || '';
      if (forget) forget.hidden = true;
    }
  }
  function renderSiteSelect() {
    const sel = $('#siteSelect');
    const sites = S.cfg.sites || [];
    const active = currentSite();
    if (!sites.length) sel.innerHTML = '<option value="">—</option>';
    else sel.innerHTML = sites.map(s => `<option value="${esc(s.domain)}"${s.domain === active ? ' selected' : ''}>${esc(s.domain)}</option>`).join('');
    const keyCount = sites.filter(s => s.keys && Object.values(s.keys).some(v => v && String(v).trim())).length;
    $('#siteStatus').className = 'dot ' + (sites.length && keyCount ? 'ok' : (sites.length ? 'err' : ''));
    updateStorageUI();
  }
  function renderNav() {
    const items = [
      { key: '_welcome', icon: '📖', label: t('w_nav') },
      { key: '_all', icon: '🔄', label: t('all_data') }
    ].concat(MODULES.map(m => ({ key: m.Key, icon: m.Icon, label: t(m.Key) })));
    $('#nav').innerHTML = items.map((it, i) => {
      const sep = i === 2 ? '<div class="nav-sep"></div>' : '';
      return sep + `<button class="nav-item${S.module === it.key ? ' active' : ''}" data-mod="${it.key}">
        <span class="ico">${esc(it.icon)}</span><span>${esc(it.label)}</span></button>`;
    }).join('');
    $$('.nav-item').forEach(btn => btn.addEventListener('click', () => {
      S.module = btn.getAttribute('data-mod');
      S.selected.clear(); S.result = null; S.syncResult = null; S.files = []; S.options = {};
      renderAll();
      if (S.module !== '_all' && S.module !== '_welcome') loadFiles();
    }));
  }
  function hideSections() {
    ['#welcomeView', '#emptyState', '#keyBar', '#moduleView', '#syncView', '#stylesView'].forEach(id => {
      const el = $(id); if (el) el.hidden = true;
    });
  }
  function renderWelcome() {
    const host = $('#welcomeView');
    if (!host) return;
    const site = currentSite() || 'site.com';
    const hasSite = !!currentSite();
    const paths = [site + '/blog/', site + '/blog_categories/', site + '/pages/', site + '/blocks/', site + '/products/',
      site + '/shop_categories/', site + '/shop_producers/', site + '/shop_collections/', site + '/comments/', site + '/style.css'].join('\n');
    const sample = '<meta name="title" content="..." />\n<meta name="slug" content="..." />\n<!-- CONTENT SEPARATOR BELOW -->\n...\n<!-- MAIN CONTENT -->\n...';
    host.innerHTML = `
      <div class="welcome-hero">
        <h2>👋 ${esc(t('welcome_title'))}</h2>
        <p>${esc(t('welcome_subtitle'))}</p>
        <div class="welcome-actions">
          ${hasSite ? `<button id="welcomeAllBtn" class="btn primary">🔄 ${esc(t('all_data'))}</button>` : ''}
          <button id="welcomeAddBtn" class="btn ${hasSite ? 'ghost' : 'primary'}">➕ ${esc(t('add_site'))}</button>
        </div>
      </div>
      <div class="welcome-grid">
        <div class="welcome-card">
          <h3>${esc(t('w_keys_title'))}</h3>
          <p>${esc(t('w_keys_text'))}</p>
        </div>
        <div class="welcome-card">
          <h3>${esc(t('w_files_title'))}</h3>
          <p>${esc(t('w_files_text'))}</p>
          <pre class="welcome-code">${esc(paths)}</pre>
          <p style="margin-top:10px">${esc(t('w_permission'))}</p>
        </div>
        <div class="welcome-card">
          <h3>${esc(t('w_edit_title'))}</h3>
          <p>${esc(t('w_edit_text'))}</p>
          <p>${esc(t('w_choose_section'))}</p>
        </div>
        <div class="welcome-card wide">
          <h3>🤖 ${esc(t('w_ai_title'))}</h3>
          <ul>
            <li>${esc(t('w_ai_1'))}</li>
            <li>${esc(t('w_ai_2'))}</li>
            <li>${esc(t('w_ai_3'))}</li>
            <li>${esc(t('w_ai_4'))}</li>
          </ul>
          <pre class="welcome-code">${esc(sample)}</pre>
        </div>
      </div>`;
    const add = $('#welcomeAddBtn');
    if (add) add.addEventListener('click', openAddSite);
    const all = $('#welcomeAllBtn');
    if (all) all.addEventListener('click', () => {
      S.module = '_all'; S.files = []; renderAll();
    });
  }
  function renderAll() {
    applyStaticI18n();
    populateLangSelect();
    renderSiteSelect();
    renderNav();
    hideSections();
    const site = currentSite();
    if (S.module === '_welcome') {
      $('#crumb').textContent = '';
      $('#pageTitle').textContent = t('welcome_title');
      $('#pageDesc').textContent = t('welcome_subtitle');
      $('#welcomeView').hidden = false;
      renderWelcome();
      return;
    }
    if (!site) {
      $('#crumb').textContent = '';
      $('#pageTitle').textContent = t('app_title');
      $('#pageDesc').textContent = t('app_sub');
      $('#emptyState').hidden = false;
      return;
    }
    if (S.module === '_all') {
      $('#crumb').textContent = t('modules');
      $('#pageTitle').textContent = t('all_data');
      $('#pageDesc').textContent = t('download_desc') + ' · ' + t('upload_desc');
      $('#syncView').hidden = false;
      renderSync();
      return;
    }
    const def = moduleDef(S.module);
    if (!def) return;
    $('#crumb').textContent = t('modules');
    $('#pageTitle').textContent = t(S.module);
    $('#pageDesc').textContent = S.module === 'styles' ? t('styles_desc') : t('download_desc') + ' · ' + t('upload_desc');
    renderKeyBar();
    if (S.module === 'styles') { $('#stylesView').hidden = false; renderStyles(); }
    else { $('#moduleView').hidden = false; renderModule(); }
  }
  function renderKeyBar() {
    const host = $('#keyBar');
    host.hidden = false;
    const site = currentSite();
    host.innerHTML = `
      <div class="field">
        <label>${esc(t('key'))} · <code>${esc(site)}</code></label>
        <input id="keyInput" type="text" value="${esc(keyFor(site, S.module))}" placeholder="${esc(t('key_ph'))}" autocomplete="off">
      </div>
      <button id="saveKeyBtn" class="btn primary">💾 ${esc(t('save_key'))}</button>
      <button id="deleteSiteBtn" class="btn danger small">🗑 ${esc(t('delete'))}</button>`;
    $('#saveKeyBtn').addEventListener('click', () => {
      let st = siteObj(site);
      if (!st) { st = { domain: site, keys: {} }; S.cfg.sites.push(st); }
      st.keys = st.keys || {};
      st.keys[S.module] = $('#keyInput').value.trim();
      saveConfig();
      toast(t('key_saved'), 'ok');
      renderAll();
    });
    $('#deleteSiteBtn').addEventListener('click', () => {
      if (!confirm(t('confirm_delete'))) return;
      S.cfg.sites = S.cfg.sites.filter(s => s.domain !== site);
      if (S.cfg.active_site === site) S.cfg.active_site = S.cfg.sites.length ? S.cfg.sites[0].domain : '';
      saveConfig();
      toast(t('site_deleted'), 'ok');
      S.module = 'articles'; S.files = []; S.selected.clear(); S.result = null;
      renderAll();
      loadFiles();
    });
  }
  function openModal(title, html, small) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    const m = $('#modal .modal');
    if (m) m.classList.toggle('small', !!small);
    $('#modal').hidden = false;
    $('#modalClose').onclick = closeModal;
    $('#modal').onclick = (ev) => { if (ev.target.id === 'modal') closeModal(); };
  }
  function closeModal() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; }

  function openAddSite() {
    openModal(t('add_site'), `
      <label>${esc(t('active_site'))}</label>
      <input id="newDomainInput" type="text" placeholder="${esc(t('domain_ph'))}" autocomplete="off">
      <div class="modal-actions">
        <button id="cancelSiteBtn" class="btn ghost">${esc(t('cancel'))}</button>
        <button id="confirmSiteBtn" class="btn primary">${esc(t('add'))}</button>
      </div>`, true);
    const input = $('#newDomainInput'); input.focus();
    const submit = () => {
      const domain = normalizeDomain(input.value);
      if (!domain) return;
      if (!siteObj(domain)) S.cfg.sites.push({ domain: domain, keys: {} });
      const keepWelcome = (S.module === '_welcome');
      S.cfg.active_site = domain;
      saveConfig();
      closeModal(); toast(t('site_added'), 'ok');
      S.module = keepWelcome ? '_welcome' : 'articles';
      S.files = []; S.selected.clear(); S.result = null;
      renderAll();
      if (!keepWelcome) loadFiles();
    };
    $('#confirmSiteBtn').addEventListener('click', submit);
    $('#cancelSiteBtn').addEventListener('click', closeModal);
    input.addEventListener('keydown', ev => { if (ev.key === 'Enter') submit(); });
  }

  function resultHTML(res) {
    if (!res) return '';
    const hasErr = !!res.error || (res.errors || 0) > 0;
    const parts = [];
    const add = (key, val) => {
      if (val === undefined || val === null) return;
      if (val === 0 && ['pages'].includes(key)) return;
      parts.push(`<div>${esc(t(key))}<b>${esc(val)}</b></div>`);
    };
    ['saved', 'processed', 'created', 'updated', 'errors', 'skipped', 'pages'].forEach(k => add(k, res[k]));
    const details = (res.details || []).map(esc).join('\n');
    return `<div class="result-box ${hasErr ? 'err' : 'ok'}">
      <div class="stats">${parts.join('') || `<div>${esc(t('result'))}<b>OK</b></div>`}</div>
      ${res.error ? `<div class="result-error">${esc(res.error)}</div>` : ''}
      ${details ? `<div class="result-details">${details}</div>` : ''}
    </div>`;
  }
  async function loadFiles() {
    if (S.module === '_all' || S.module === '_welcome') return;
    const site = currentSite();
    if (!site) return;
    try {
      S.files = await fsList(site, S.module);
      S.selected.clear();
      if (S.module === 'styles') renderStyles(); else renderModuleFiles();
    } catch (e) { toast(e.message, 'err'); }
  }
  function formatSize(n) {
    n = Number(n || 0);
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }
  function renderModule() {
    const host = $('#moduleView');
    const o = S.options;
    const optLbl = {
      ru: { slug: 'Slug (точно, через запятую)', sku: 'SKU (точно, через запятую)', ids: 'ID (include, через запятую)', status: 'Статус (publish/draft/1/0)' },
      en: { slug: 'Slug (exact, comma-separated)', sku: 'SKU (exact, comma-separated)', ids: 'IDs (include, comma-separated)', status: 'Status (publish/draft/1/0)' },
      ua: { slug: 'Slug (точно, через кому)', sku: 'SKU (точно, через кому)', ids: 'ID (include, через кому)', status: 'Статус (publish/draft/1/0)' },
      pl: { slug: 'Slug (dokładnie, po przecinku)', sku: 'SKU (dokładnie, po przecinku)', ids: 'ID (include, po przecinku)', status: 'Status (publish/draft/1/0)' },
      de: { slug: 'Slug (exakt, durch Kommas getrennt)', sku: 'SKU (exakt, durch Kommas getrennt)', ids: 'IDs (include, durch Kommas getrennt)', status: 'Status (publish/draft/1/0)' },
      fr: { slug: 'Slug (exact, séparé par des virgules)', sku: 'SKU (exact, séparé par des virgules)', ids: 'IDs (include, séparés par des virgules)', status: 'Statut (publish/draft/1/0)' },
      es: { slug: 'Slug (exacto, separado por comas)', sku: 'SKU (exacto, separado por comas)', ids: 'IDs (include, separados por comas)', status: 'Estado (publish/draft/1/0)' },
      uz: { slug: 'Slug (aniq, vergul bilan)', sku: 'SKU (aniq, vergul bilan)', ids: 'ID (include, vergul bilan)', status: 'Holat (publish/draft/1/0)' }
    };
    const L = optLbl[S.lang] || optLbl.en;
    host.innerHTML = `
      <div class="panel">
        <div class="toolbar">
          <button id="btnDownload" class="btn primary">📥 ${esc(t('download'))}</button>
          <button id="btnRefresh" class="btn ghost">↻ ${esc(t('refresh'))}</button>
          <button id="btnImportFiles" class="btn ghost">⬆ ${esc(t('import_files'))}</button>
          <button id="btnSavePC" class="btn ghost">⬇ ${esc(t('save_to_pc'))}</button>
          <div class="spacer"></div>
          <div class="toolbar-right">
            <select id="modeSelect" class="select">
              <option value="all">${esc(t('mode_all'))}</option>
              <option value="insert">${esc(t('mode_insert'))}</option>
              <option value="update">${esc(t('mode_update'))}</option>
            </select>
            <label class="check"><input id="dryRunCheck" type="checkbox"> ${esc(t('dry_run'))}</label>
          </div>
        </div>
        <details style="margin-top:12px"><summary class="muted" style="cursor:pointer;font-size:12px">${esc(t('download_options'))}</summary>
          <div class="filters">
            <div><label>${esc(t('lang_filter'))}</label><select data-opt="lang">${FILTER_LANGS.map(([code, label]) => `<option value="${code}"${(o.lang || '') === code ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></div>
            <div><label>${esc(t('search_filter'))}</label><input data-opt="search" type="text" value="${esc(o.search || '')}"></div>
            <div><label>${esc(t('category_filter'))}</label><input data-opt="category_id" type="text" value="${esc(o.category_id || '')}"></div>
            <div><label>${esc(t('id_min'))}</label><input data-opt="id_min" type="text" value="${esc(o.id_min || '')}"></div>
            <div><label>${esc(t('id_max'))}</label><input data-opt="id_max" type="text" value="${esc(o.id_max || '')}"></div>
            <div><label>${esc(L.slug)}</label><input data-opt="slug" type="text" value="${esc(o.slug || '')}"></div>
            ${S.module === 'products' ? `<div><label>${esc(L.sku)}</label><input data-opt="sku" type="text" value="${esc(o.sku || '')}"></div>` : ''}
            <div><label>${esc(L.ids)}</label><input data-opt="include" type="text" value="${esc(o.include || '')}"></div>
            <div><label>${esc(L.status)}</label><input data-opt="status" type="text" value="${esc(o.status || '')}"></div>
            <div><label>${esc(t('per_page'))}</label><input data-opt="per_page" type="number" min="1" max="2000" value="${esc(o.per_page || '')}"></div>
          </div>
        </details>
        <div id="resultHost">${resultHTML(S.result)}</div>
      </div>
      <div class="panel">
        <div class="toolbar">
          <strong>${esc(t('local_files'))}</strong>
          <span id="filesCount" class="muted small"></span>
          <div class="spacer"></div>
          <button id="selAllBtn" class="btn small ghost">${esc(t('select_all'))}</button>
          <button id="deselAllBtn" class="btn small ghost">${esc(t('deselect_all'))}</button>
          <button id="uploadSelBtn" class="btn success small">${esc(t('upload_selected'))}</button>
        </div>
        <div id="filesHost"></div>
      </div>`;
    host.querySelectorAll('[data-opt]').forEach(inp => {
      const syncOpt = () => { S.options[inp.getAttribute('data-opt')] = inp.value; };
      inp.addEventListener('input', syncOpt);
      inp.addEventListener('change', syncOpt);
    });
    $('#btnDownload').addEventListener('click', downloadCurrent);
    $('#btnRefresh').addEventListener('click', loadFiles);
    $('#selAllBtn').addEventListener('click', () => { S.files.forEach(x => S.selected.add(x.name)); renderModuleFiles(); });
    $('#deselAllBtn').addEventListener('click', () => { S.selected.clear(); renderModuleFiles(); });
    $('#uploadSelBtn').addEventListener('click', uploadSelected);
    $('#btnImportFiles').addEventListener('click', () => pickLocalFiles(false));
    $('#btnSavePC').addEventListener('click', () => {
      const list = S.selected.size ? Array.from(S.selected) : S.files.map(x => x.name);
      saveFilesToPC(list);
    });
    renderModuleFiles();
  }
  function pickLocalFiles(isCSS) {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = !isCSS;
    input.accept = isCSS ? '.css,text/css' : '.html,text/html';
    input.onchange = () => importLocalFiles(input.files);
    input.click();
  }
  function renderModuleFiles() {
    const host = $('#filesHost');
    if (!host) return;
    const count = $('#filesCount');
    if (count) count.textContent = '(' + S.files.length + ')';
    if (!S.files.length) { host.innerHTML = `<div class="empty-files">${esc(t('no_files'))}</div>`; return; }
    host.innerHTML = '<div class="file-list">' + S.files.map(fi => `
      <div class="file-row">
        <input type="checkbox" data-file="${esc(fi.name)}" ${S.selected.has(fi.name) ? 'checked' : ''}>
        <span class="file-name" title="${esc(fi.name)}">${esc(fi.name)}</span>
        <span class="file-meta">${formatSize(fi.size)} · ${esc(fi.modified)}</span>
        <div class="file-actions"><button class="btn small ghost" data-edit="${esc(fi.name)}">✎ ${esc(t('edit'))}</button></div>
      </div>`).join('') + '</div>';
    host.querySelectorAll('[data-file]').forEach(chk => chk.addEventListener('change', () => {
      const name = chk.getAttribute('data-file');
      if (chk.checked) S.selected.add(name); else S.selected.delete(name);
    }));
    host.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => openEditor(btn.getAttribute('data-edit'))));
  }
  async function downloadCurrent() {
    if (S.busy) return;
    if (!(await prepareStorageForAction())) return;
    S.busy = true;
    setBusy(true, t('loading_download'));
    try {
      const res = await downloadModule(currentSite(), S.module, S.options, (saved, total) => {
        setBusy(true, t('loading_download') + ' ' + saved + (total ? ' / ' + total : ''));
      });
      S.result = res;
      if (res.error) toast(res.error, 'err'); else toast(t('saved_files') + ': ' + res.saved, 'ok');
      renderAll();
      await loadFiles();
    } catch (e) { S.result = { error: e.message, errors: 1 }; renderAll(); toast(e.message, 'err'); }
    setBusy(false);
    S.busy = false;
  }
  async function uploadSelected() {
    if (S.busy) return;
    const files = Array.from(S.selected);
    if (!files.length) { toast(t('no_files') + ' — ' + t('selected') + ' 0', 'err'); return; }
    if (!(await prepareStorageForAction())) return;
    if (!confirm(t('confirm_upload'))) return;
    S.busy = true;
    setBusy(true, t('loading_upload'));
    try {
      const res = await uploadModule(currentSite(), S.module, files,
        $('#modeSelect') ? $('#modeSelect').value : 'all',
        $('#dryRunCheck') ? $('#dryRunCheck').checked : false);
      S.result = res;
      if (res.error) toast(res.error, 'err'); else toast(t('updated') + ': ' + ((res.created || 0) + (res.updated || 0)), 'ok');
      renderAll();
    } catch (e) { S.result = { error: e.message, errors: 1 }; renderAll(); toast(e.message, 'err'); }
    setBusy(false);
    S.busy = false;
  }
  function renderStyles() {
    const host = $('#stylesView');
    const info = S.files.find(fi => fi.name === 'style.css');
    host.innerHTML = `
      <div class="panel styles-hero">
        <div class="styles-icon">🎨</div>
        <div class="styles-info">
          <h3 style="margin:0 0 4px">style.css</h3>
          <div class="muted small">${esc(t('styles_desc'))}</div>
          <div class="swatch-bar"></div>
        </div>
        <div class="toolbar-right">
          <button id="cssDownloadBtn" class="btn primary">📥 ${esc(t('css_download'))}</button>
          <button id="cssUploadBtn" class="btn success" ${info ? '' : 'disabled'}>📤 ${esc(t('css_upload'))}</button>
          ${info ? `<button id="cssEditBtn" class="btn ghost">✎ ${esc(t('edit'))}</button>` : ''}
        </div>
      </div>
      <div class="panel">
        <div class="toolbar">
          <strong>${esc(t('local_files'))}</strong>
          <div class="spacer"></div>
          <button id="cssImportBtn" class="btn small ghost">⬆ ${esc(t('import_files'))}</button>
          ${info ? `<button id="cssSavePCBtn" class="btn small ghost">⬇ ${esc(t('save_to_pc'))}</button>` : ''}
          <button id="cssRefreshBtn" class="btn small ghost">↻ ${esc(t('refresh'))}</button>
        </div>
        ${info ? `<div class="file-list"><div class="file-row">
            <span class="file-name">style.css</span>
            <span class="file-meta">${formatSize(info.size)} · ${esc(info.modified)}</span>
          </div></div>` : `<div class="empty-files">${esc(t('css_empty'))}</div>`}
        <div id="resultHost">${resultHTML(S.result)}</div>
      </div>`;
    $('#cssDownloadBtn').addEventListener('click', downloadCurrent);
    $('#cssUploadBtn').addEventListener('click', async () => {
      if (!info) { toast(t('css_empty'), 'err'); return; }
      if (!confirm(t('css_confirm'))) return;
      await uploadSelectedStyle();
    });
    const ed = $('#cssEditBtn'); if (ed) ed.addEventListener('click', () => openEditor('style.css'));
    $('#cssImportBtn').addEventListener('click', () => pickLocalFiles(true));
    const cssSave = $('#cssSavePCBtn');
    if (cssSave) cssSave.addEventListener('click', () => saveFilesToPC(['style.css']));
    $('#cssRefreshBtn').addEventListener('click', loadFiles);
  }
  async function uploadSelectedStyle() {
    if (S.busy) return;
    if (!(await prepareStorageForAction())) return;
    S.busy = true;
    setBusy(true, t('loading_upload'));
    try {
      const res = await uploadModule(currentSite(), 'styles', ['style.css'], 'all', false);
      S.result = res;
      if (res.error) toast(res.error, 'err'); else toast(t('updated') + ': 1', 'ok');
      renderAll();
    } catch (e) { S.result = { error: e.message, errors: 1 }; renderAll(); toast(e.message, 'err'); }
    setBusy(false);
    S.busy = false;
  }
  function openEditor(file) {
    const site = currentSite();
    openModal(t('editor') + ' · ' + file, `<div class="muted small" style="margin-bottom:8px">${esc(t('edit_hint'))}</div>
      <textarea id="editorArea" spellcheck="false"></textarea>
      <div class="modal-actions">
        <button id="editorCancel" class="btn ghost">${esc(t('cancel'))}</button>
        <button id="editorSave" class="btn primary">💾 ${esc(t('save_file'))}</button>
      </div>`);
    const area = $('#editorArea');
    fsRead(site, S.module, file)
      .then(content => { area.value = content || ''; })
      .catch(e => { area.value = ''; toast(e.message, 'err'); });
    $('#editorCancel').addEventListener('click', closeModal);
    $('#editorSave').addEventListener('click', async () => {
      try {
        await fsWrite(site, S.module, file, area.value);
        toast(t('file_saved'), 'ok');
        closeModal();
        loadFiles();
      } catch (e) { toast(e.message, 'err'); }
    });
  }
  function renderSync() {
    const host = $('#syncView');
    host.innerHTML = `
      <div class="panel">
        <div class="toolbar">
          <button id="syncDlBtn" class="btn primary">📥 ${esc(t('sync_download'))}</button>
          <button id="syncUpBtn" class="btn success">📤 ${esc(t('sync_upload'))}</button>
          <div class="spacer"></div>
          <select id="syncMode" class="select">
            <option value="all">${esc(t('mode_all'))}</option>
            <option value="insert">${esc(t('mode_insert'))}</option>
            <option value="update">${esc(t('mode_update'))}</option>
          </select>
          <label class="check"><input id="syncDry" type="checkbox"> ${esc(t('dry_run'))}</label>
        </div>
        <div class="sync-list">
          ${MODULES.map(m => `<label class="sync-check">
            <input type="checkbox" data-sync-mod="${esc(m.Key)}" checked>
            <span>${esc(m.Icon)} ${esc(t(m.Key))}</span>
            <small>${keyFor(currentSite(), m.Key) ? '● key' : '○ no key'}</small>
          </label>`).join('')}
        </div>
        <div id="syncResultHost"></div>
      </div>`;
    const selectedModules = () => $$('[data-sync-mod]').filter(c => c.checked).map(c => c.getAttribute('data-sync-mod'));
    $('#syncDlBtn').addEventListener('click', async () => {
      const mods = selectedModules();
      if (!mods.length || S.busy) return;
      if (!(await prepareStorageForAction())) return;
      S.busy = true;
      setBusy(true, t('loading_sync_download'));
      try {
        S.syncResult = await syncRun('download', mods, 'all', false, (mod, idx, total) => {
          setBusy(true, t('loading_sync_download') + ' (' + (idx + 1) + '/' + total + '): ' + t(mod));
        });
        toast(t('result') + ': OK', 'ok');
        renderSyncResults();
      } catch (e) { toast(e.message, 'err'); }
      setBusy(false);
      S.busy = false;
    });
    $('#syncUpBtn').addEventListener('click', async () => {
      const mods = selectedModules();
      if (!mods.length || S.busy) return;
      if (!(await prepareStorageForAction())) return;
      if (!confirm(t('confirm_sync_upload'))) return;
      S.busy = true;
      setBusy(true, t('loading_sync_upload'));
      try {
        S.syncResult = await syncRun('upload', mods, $('#syncMode').value, $('#syncDry').checked, (mod, idx, total) => {
          setBusy(true, t('loading_sync_upload') + ' (' + (idx + 1) + '/' + total + '): ' + t(mod));
        });
        toast(t('result') + ': OK', 'ok');
        renderSyncResults();
      } catch (e) { toast(e.message, 'err'); }
      setBusy(false);
      S.busy = false;
    });
    renderSyncResults();
  }
  function renderSyncResults() {
    const host = $('#syncResultHost');
    if (!host) return;
    if (!S.syncResult || !S.syncResult.length) { host.innerHTML = ''; return; }
    host.innerHTML = `<table class="sync-table">
      <thead><tr><th>${esc(t('modules'))}</th><th>${esc(t('saved_files'))}</th><th>${esc(t('processed'))}</th><th>${esc(t('updated'))}</th><th>${esc(t('errors'))}</th><th>${esc(t('result'))}</th></tr></thead>
      <tbody>${S.syncResult.map(item => {
        const r = item.result || {};
        const err = r.error || (r.errors || 0) > 0;
        return `<tr><td>${esc(t(item.module))}</td><td>${esc(r.saved || 0)}</td><td>${esc(r.processed || 0)}</td><td>${esc(r.updated || 0)}</td><td>${esc(r.errors || 0)}</td>
          <td><span class="badge ${err ? 'err' : 'ok'}">${err ? esc(t('errors')) : 'OK'}</span>${r.error ? `<div class="result-error">${esc(r.error)}</div>` : ''}</td></tr>`;
      }).join('')}</tbody></table>`;
  }

  // ---------------- Config export / import ----------------
  function normalizeLoadedConfig(data) {
    if (!data || !Array.isArray(data.sites)) return null;
    const sites = [];
    data.sites.forEach(s => {
      const domain = normalizeDomain(s.domain);
      if (!domain) return;
      sites.push({ domain: domain, keys: s.keys && typeof s.keys === 'object' ? s.keys : {} });
    });
    if (!sites.length) return null;
    let active = normalizeDomain(data.active_site || '');
    if (!sites.some(s => s.domain === active)) active = sites[0].domain;
    return { active_site: active, sites: sites };
  }

  async function tryLoadLocalConfig() {
    let data = null;
    try {
      const resp = await fetch('config.json', { cache: 'no-store' });
      if (resp.ok) data = await resp.json();
    } catch (e) {}
    if (!data && S.storageMode === 'folder' && S.dirHandle) {
      try {
        const fh = await S.dirHandle.getFileHandle('config.json');
        const file = await fh.getFile();
        data = JSON.parse(await file.text());
      } catch (e) {}
    }
    const cfg = normalizeLoadedConfig(data);
    if (!cfg) return false;
    S.cfg = cfg;
    saveConfig();
    return true;
  }

  function exportConfig() {
    const blob = new Blob([JSON.stringify(S.cfg, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'config.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast(t('config_exported'), 'ok');
  }
  function importConfig() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data || !Array.isArray(data.sites)) throw new Error('Invalid config');
        data.sites.forEach(s => {
          s.domain = normalizeDomain(s.domain);
          if (!s.keys) s.keys = {};
        });
        S.cfg = { active_site: normalizeDomain(data.active_site || ''), sites: data.sites.filter(s => s.domain) };
        if (!siteObj(S.cfg.active_site) && S.cfg.sites.length) S.cfg.active_site = S.cfg.sites[0].domain;
        saveConfig();
        toast(t('config_imported'), 'ok');
        S.module = 'articles'; S.files = []; S.selected.clear(); S.result = null;
        renderAll(); loadFiles();
      } catch (e) { toast(e.message, 'err'); }
    };
    input.click();
  }

  function openAbout() {}

  async function init() {
    S.locales = window.BOOSTORE_LOCALES || {};
    let savedLang = null;
    try { savedLang = localStorage.getItem('boostore_go_lang'); } catch (e) {}
    const navLang = (navigator.language || 'ru').slice(0, 2);
    S.lang = (savedLang && S.locales[savedLang]) ? savedLang : (S.locales[navLang] ? navLang : 'ru');
    if (!S.locales[S.lang]) S.lang = 'ru';

    S.cfg = loadConfig();
    if (!S.cfg.active_site && S.cfg.sites.length) S.cfg.active_site = S.cfg.sites[0].domain;

    $('#langSelect').addEventListener('change', ev => {
      S.lang = ev.target.value;
      try { localStorage.setItem('boostore_go_lang', S.lang); } catch (e) {}
      renderAll();
      if (S.module !== '_all' && S.module !== '_welcome') loadFiles();
    });
    $('#siteSelect').addEventListener('change', ev => {
      const d = normalizeDomain(ev.target.value);
      if (!d) return;
      S.cfg.active_site = d; saveConfig();
      S.files = []; S.selected.clear(); S.result = null; S.syncResult = null;
      renderAll();
      if (S.module !== '_all' && S.module !== '_welcome') loadFiles();
    });
    $('#addSiteBtn').addEventListener('click', openAddSite);
    $('#emptyAddBtn').addEventListener('click', openAddSite);
    $('#exportConfigBtn').addEventListener('click', exportConfig);
    $('#importConfigBtn').addEventListener('click', importConfig);
    $('#forgetFolderBtn').addEventListener('click', async () => {
      if (!confirm(t('forget_folder') + '?')) return;
      try { await idbDel('kv', 'dirHandle_v2'); } catch (e) {}
      S.dirHandle = null;
      S.storageMode = 'idb';
      S.files = []; S.selected.clear();
      updateStorageUI();
      toast(t('folder_reset'), 'ok');
      if (S.module !== '_all' && S.module !== '_welcome') loadFiles();
    });

    renderAll();
    if (currentSite() && S.module !== '_all' && S.module !== '_welcome') loadFiles();
    initStorage().then(async () => {
      updateStorageUI();
      const loaded = await tryLoadLocalConfig();
      if (loaded) {
        S.files = []; S.selected.clear(); S.result = null; S.syncResult = null;
        renderAll();
      }
      if (S.storageMode === 'folder' && currentSite() && S.module !== '_all' && S.module !== '_welcome') loadFiles();
    }).catch(() => {});
  }

  document.addEventListener('DOMContentLoaded', init);
})();
