/* =====================================================================
   BukuKita - script.js
   Aplikasi toko buku online (front-end only, data disimpan di browser).
   Bagian: Konfigurasi · Util · Data (buku/keranjang/akun/pesanan)
           · Tampilan umum · Halaman (beranda, kategori, detail, keranjang,
           checkout, pesanan, akun, promo, admin)
   ===================================================================== */
(function () {
  'use strict';

  /* ============================ KONFIGURASI ============================ */
  const CONFIG = {
    DEMO: true,          // true = status pengiriman bergerak otomatis (simulasi)
    STEP_SEC: 40,        // detik per tahap pengiriman saat mode simulasi
    PAY_EXPIRE_H: 24,    // batas waktu bayar (jam)
    ADMIN_PIN: 'admin123' // GANTI sebelum publish!
  };

  const COURIERS = [
    { id: 'hemat',   name: 'Kurir Hemat',   price: 10000, eta: '3–5 hari kerja', speed: 1.5 },
    { id: 'reguler', name: 'Kurir Reguler', price: 18000, eta: '2–3 hari kerja', speed: 1 },
    { id: 'kilat',   name: 'Kurir Kilat',   price: 30000, eta: '1 hari kerja',   speed: 0.6 }
  ];
  const PAYMENTS = [
    { id: 'transfer', name: 'Transfer Bank (Virtual Account)', desc: 'Dapatkan nomor virtual account untuk dibayar lewat ATM / m-banking.' },
    { id: 'ewallet',  name: 'QRIS / E-Wallet',                 desc: 'Scan kode QR dengan aplikasi e-wallet atau m-banking.' },
    { id: 'cod',      name: 'Bayar di Tempat (COD)',           desc: 'Bayar tunai ke kurir saat paket tiba.' }
  ];
  const COUPONS = {
    BUKUKITA30:   { label: 'Diskon 30% untuk buku Self Development & Fiksi (maks. Rp 50.000)', pct: 30, genres: ['self-development', 'fiksi'], max: 50000 },
    HEMAT10:      { label: 'Diskon 10% semua buku, min. belanja Rp 100.000 (maks. Rp 30.000)', pct: 10, min: 100000, max: 30000 },
    GRATISONGKIR: { label: 'Gratis ongkir, min. belanja Rp 150.000', freeShip: true, min: 150000 }
  };
  const STAGES = [
    { key: 'created',    label: 'Pesanan dibuat',       note: 'Pesananmu sudah kami terima.' },
    { key: 'paid',       label: 'Pembayaran diterima',  note: 'Pembayaran terkonfirmasi.' },
    { key: 'packing',    label: 'Sedang dikemas',       note: 'Bukumu sedang dikemas dengan aman.' },
    { key: 'shipped',    label: 'Diserahkan ke kurir',  note: 'Paket sudah di tangan kurir.' },
    { key: 'transit',    label: 'Dalam perjalanan',     note: 'Paket sedang menuju kota tujuan.' },
    { key: 'delivering', label: 'Sedang diantar',       note: 'Kurir sedang mengantar paket ke alamatmu.' },
    { key: 'delivered',  label: 'Pesanan diterima',     note: 'Paket sudah sampai. Selamat membaca!' }
  ];

  /* ================================ UTIL ================================ */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  const fmtDate = ts => new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const qs = k => new URLSearchParams(location.search).get(k);
  const slugify = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const hashStr = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  const mem = {};
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };

  const ICONS = {
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    laptop: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M2 20h20"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.3.2-2.3 1.5-2.3H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    star: '<polygon points="12 2 15 9 22 9.3 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9.3 9 9"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
    trend: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/>',
    landmark: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-6 10 6z"/>',
    flask: '<path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><circle cx="9" cy="9.5" r=".6"/><circle cx="15" cy="9.5" r=".6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    cart: '<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2 3h3l2.7 12.4a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevL: '<path d="M15 18l-6-6 6-6"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    truck: '<path d="M1 6h13v10H1zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'
  };
  const icon = (n, cls) => '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || ICONS.book) + '</svg>';

  /* ============================ DATA: BUKU ============================ */
  const Genres = {
    all() { return window.BUKUKITA_GENRES || []; },
    get(slug) { return Genres.all().find(g => g.slug === slug); },
    name(slug) { const g = Genres.get(slug); return g ? g.name : slug; }
  };

  const Books = {
    sold() { return LS.get('bk_sold', {}); },
    decorate(b) {
      const d = Object.assign({ discount: 0, stock: 0, featured: false, desc: '', year: '' }, b);
      d.price = +d.price || 0; d.discount = +d.discount || 0; d.stock = +d.stock || 0;
      d.final = d.discount ? Math.round(d.price * (1 - d.discount / 100) / 1000) * 1000 : d.price;
      d.avail = Math.max(0, d.stock - (Books.sold()[d.id] || 0));
      d.genreName = Genres.name(d.genre);
      return d;
    },
    seedList() { return window.BUKUKITA_BOOKS || []; },
    custom() { return LS.get('bk_custom', []); },
    overrides() { return LS.get('bk_overrides', {}); },
    hidden() { return LS.get('bk_hidden', []); },
    all() {
      const ov = Books.overrides(), hid = Books.hidden();
      const seed = Books.seedList().filter(b => hid.indexOf(b.id) < 0).map(b => Object.assign({}, b, ov[b.id] || {}));
      return seed.concat(Books.custom()).map(Books.decorate);
    },
    get(id) { return Books.all().find(b => b.id === id); },
    isSeed(id) { return Books.seedList().some(b => b.id === id); },
    reserve(id, qty) { const s = Books.sold(); s[id] = (s[id] || 0) + qty; LS.set('bk_sold', s); },
    release(id, qty) { const s = Books.sold(); s[id] = Math.max(0, (s[id] || 0) - qty); LS.set('bk_sold', s); },
    search(list, q) {
      q = (q || '').trim().toLowerCase(); if (!q) return list;
      return list.filter(b => (b.title + ' ' + b.author + ' ' + b.genreName + ' ' + b.desc).toLowerCase().indexOf(q) > -1);
    }
  };

  /* ---------- Sampul buku (CSS, atau gambar jika ada) ---------- */
  const GENRE_HUE = { 'fiksi': 215, 'fantasi-scifi': 275, 'self-development': 38, 'bisnis-keuangan': 150, 'teknologi': 190, 'pendidikan': 12, 'sejarah-biografi': 25, 'sains': 235, 'psikologi-filsafat': 330, 'hobi-gaya-hidup': 95, 'komik-manga': 355, 'anak-remaja': 48 };
  function coverHTML(b) {
    if (b.cover) return '<div class="cover has-img" data-id="' + esc(b.id) + '"><img src="' + esc(b.cover) + '" alt="Sampul ' + esc(b.title) + '" loading="lazy"></div>';
    const author = esc(b.author);
    if (b.cc) return '<div class="cover ' + esc(b.cc) + '" role="img" aria-label="Sampul ' + esc(b.title) + '"><span class="ct">' + esc(b.title) + '</span><small>' + author + '</small></div>';
    const h = hashStr(b.id), hue = ((GENRE_HUE[b.genre] != null ? GENRE_HUE[b.genre] : h % 360) + (h % 28) - 14 + 360) % 360, v = h % 3;
    let c1, c2, fg;
    if (v === 1) { c1 = 'hsl(' + hue + ',45%,88%)'; c2 = 'hsl(' + hue + ',40%,78%)'; fg = 'hsl(' + hue + ',55%,22%)'; }
    else if (v === 2) { c1 = 'hsl(' + hue + ',62%,46%)'; c2 = 'hsl(' + ((hue + 20) % 360) + ',65%,34%)'; fg = '#fff'; }
    else { c1 = 'hsl(' + hue + ',42%,28%)'; c2 = 'hsl(' + hue + ',48%,13%)'; fg = 'hsl(' + hue + ',60%,90%)'; }
    const len = b.title.length, size = len > 34 ? ' xl' : len > 20 ? ' long' : '';
    return '<div class="cover c-gen' + (h % 2 ? ' alt' : '') + size + '" style="--c1:' + c1 + ';--c2:' + c2 + ';--fg:' + fg + '" role="img" aria-label="Sampul ' + esc(b.title) + '"><span class="ct">' + esc(b.title) + '</span><small>' + author + '</small></div>';
  }
  // gambar sampul gagal dimuat -> pakai sampul otomatis
  document.addEventListener('error', function (e) {
    const img = e.target;
    if (!(img && img.tagName === 'IMG' && img.parentNode && img.parentNode.classList.contains('has-img'))) return;
    const b = Books.get(img.parentNode.dataset.id); if (!b) return;
    const copy = Object.assign({}, b); delete copy.cover;
    img.parentNode.outerHTML = coverHTML(copy);
  }, true);

  /* =========================== DATA: KERANJANG =========================== */
  const Cart = {
    raw() { return LS.get('bk_cart', []); },
    save(c) { LS.set('bk_cart', c); updateBadge(); },
    count() { return Cart.raw().reduce((s, i) => s + i.qty, 0); },
    add(id, qty) {
      const b = Books.get(id); qty = qty || 1;
      if (!b) return { ok: false, msg: 'Buku tidak ditemukan.' };
      if (b.avail <= 0) return { ok: false, msg: 'Maaf, stok buku ini habis.' };
      const c = Cart.raw(); let it = c.find(i => i.id === id);
      if (!it) { it = { id, qty: 0 }; c.push(it); }
      const want = it.qty + qty;
      it.qty = Math.min(want, b.avail);
      Cart.save(c);
      return { ok: true, capped: want > b.avail, msg: want > b.avail ? 'Jumlah disesuaikan dengan stok tersedia (' + b.avail + ').' : '' };
    },
    setQty(id, q) { const c = Cart.raw(), it = c.find(i => i.id === id); if (!it) return; const b = Books.get(id); it.qty = Math.max(1, Math.min(q, b ? b.avail : q)); Cart.save(c); },
    remove(id) { Cart.save(Cart.raw().filter(i => i.id !== id)); },
    clear() { Cart.save([]); },
    lines() {
      return Cart.raw().map(i => { const b = Books.get(i.id); return b ? { book: b, qty: Math.min(i.qty, Math.max(b.avail, 0)) || 0, total: 0 } : null; })
        .filter(l => l && l.qty > 0).map(l => { l.total = l.book.final * l.qty; return l; });
    },
    coupon() { return LS.get('bk_coupon', ''); },
    setCoupon(c) { LS.set('bk_coupon', c || ''); }
  };

  function calcTotals(lines, code, shipPrice) {
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const res = { subtotal, discount: 0, shipping: shipPrice, shipDiscount: 0, total: 0, couponOk: false, couponMsg: '' };
    if (code) {
      const cp = COUPONS[code];
      if (!cp) res.couponMsg = 'Kode kupon tidak dikenal.';
      else if (cp.min && subtotal < cp.min) res.couponMsg = 'Kupon ini butuh minimal belanja ' + rp(cp.min) + '.';
      else {
        if (cp.pct) {
          const base = lines.filter(l => !cp.genres || cp.genres.indexOf(l.book.genre) > -1).reduce((s, l) => s + l.total, 0);
          if (base <= 0) res.couponMsg = 'Kupon hanya berlaku untuk genre ' + cp.genres.map(Genres.name).join(' & ') + '.';
          else { res.discount = Math.min(Math.round(base * cp.pct / 100), cp.max || Infinity); res.couponOk = true; }
        }
        if (cp.freeShip) { res.shipDiscount = shipPrice; res.couponOk = true; }
        if (res.couponOk) res.couponMsg = 'Kupon ' + code + ' dipakai.';
      }
    }
    res.total = Math.max(0, subtotal - res.discount + res.shipping - res.shipDiscount);
    return res;
  }

  /* ============================== DATA: AKUN ============================== */
  function sha(str) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(buf => Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, '0')).join(''));
    }
    let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return Promise.resolve('f' + (h >>> 0).toString(16));
  }
  const Auth = {
    users() { return LS.get('bk_users', []); },
    current() { const e = LS.get('bk_session', ''); return e ? Auth.users().find(u => u.email === e) || null : null; },
    register(d) {
      const email = d.email.trim().toLowerCase();
      if (Auth.users().some(u => u.email === email)) return Promise.reject(new Error('Email sudah terdaftar. Silakan masuk.'));
      const salt = Math.random().toString(36).slice(2);
      return sha(salt + d.password).then(hash => {
        const us = Auth.users(); us.push({ name: d.name.trim(), email, phone: d.phone.trim(), salt, hash, address: {} });
        LS.set('bk_users', us); LS.set('bk_session', email);
      });
    },
    login(email, pw) {
      email = email.trim().toLowerCase();
      const u = Auth.users().find(x => x.email === email);
      if (!u) return Promise.reject(new Error('Email atau kata sandi salah.'));
      return sha(u.salt + pw).then(h => { if (h !== u.hash) throw new Error('Email atau kata sandi salah.'); LS.set('bk_session', email); });
    },
    logout() { LS.set('bk_session', ''); },
    update(fields) { const us = Auth.users(), u = us.find(x => x.email === LS.get('bk_session', '')); if (!u) return; Object.assign(u, fields); LS.set('bk_users', us); }
  };
  function requireLogin() {
    if (Auth.current()) return true;
    location.replace('akun.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search));
    return false;
  }

  /* ============================= DATA: PESANAN ============================= */
  const courierOf = id => COURIERS.find(c => c.id === id) || COURIERS[1];
  const Orders = {
    all() { return LS.get('bk_orders', []); },
    save(list) { LS.set('bk_orders', list); },
    mine() { const u = Auth.current(); return u ? Orders.all().filter(o => o.email === u.email).sort((a, b) => b.createdAt - a.createdAt) : []; },
    get(id) { return Orders.all().find(o => o.id === id); },
    put(o) { const l = Orders.all(), i = l.findIndex(x => x.id === o.id); if (i < 0) l.push(o); else l[i] = o; Orders.save(l); },
    newId() { const d = new Date(), p = n => String(n).padStart(2, '0'); return 'BK-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); },
    digits(n) { let s = ''; for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10); return s; },
    create(data) {
      const now = Date.now(), cod = data.payment === 'cod';
      const o = Object.assign({
        id: Orders.newId(), createdAt: now, stage: 0, times: [now], status: 'created',
        payStatus: cod ? 'cod' : 'unpaid', paidAt: cod ? now : null,
        resi: 'BKX' + Orders.digits(10), va: '88' + Orders.digits(12)
      }, data);
      data.items.forEach(i => Books.reserve(i.id, i.qty));
      advance(o); Orders.put(o); return o;
    },
    pay(id) { const o = Orders.get(id); if (!o || o.payStatus !== 'unpaid' || o.status === 'cancelled') return; o.payStatus = 'paid'; o.paidAt = Date.now(); advance(o); Orders.put(o); },
    cancel(id, reason) {
      const o = Orders.get(id); if (!o || o.status === 'cancelled' || o.payStatus === 'paid' || o.stage > 1) return;
      o.items.forEach(i => Books.release(i.id, i.qty));
      o.status = 'cancelled'; o.cancelReason = reason || 'Dibatalkan oleh pembeli.'; o.cancelledAt = Date.now(); Orders.put(o);
    },
    syncAll() {
      const l = Orders.all(); let changed = false;
      l.forEach(o => {
        if (o.status === 'cancelled' || o.status === 'delivered') return;
        if (o.payStatus === 'unpaid' && Date.now() > o.createdAt + CONFIG.PAY_EXPIRE_H * 3600e3) {
          o.items.forEach(i => Books.release(i.id, i.qty));
          o.status = 'cancelled'; o.cancelReason = 'Batas waktu pembayaran habis.'; o.cancelledAt = Date.now(); changed = true; return;
        }
        if (advance(o)) changed = true;
      });
      if (changed) Orders.save(l);
    }
  };
  // Majukan tahap pengiriman berdasarkan waktu sejak pembayaran
  function advance(o) {
    if (o.status === 'cancelled' || o.payStatus === 'unpaid' || !o.paidAt) return false;
    const step = CONFIG.STEP_SEC * 1000 * courierOf(o.courier).speed;
    const target = Math.min(STAGES.length - 1, 1 + Math.floor((Date.now() - o.paidAt) / step));
    let changed = false;
    for (let k = o.stage + 1; k <= target; k++) { o.times[k] = o.paidAt + (k - 1) * step; o.stage = k; changed = true; }
    o.status = STAGES[o.stage].key;
    return changed;
  }
  function statusInfo(o) {
    if (o.status === 'cancelled') return { text: 'Dibatalkan', cls: 'cancel' };
    if (o.payStatus === 'unpaid') return { text: 'Menunggu pembayaran', cls: 'unpaid' };
    const st = STAGES[o.stage];
    if (o.stage >= 6) return { text: st.label, cls: 'done' };
    if (o.stage >= 3) return { text: st.label, cls: 'ship' };
    return { text: st.label, cls: '' };
  }

  /* ============================ TAMPILAN UMUM ============================ */
  function toast(msg, opts) {
    opts = opts || {};
    let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast' + (opts.err ? ' err' : '');
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (opts.link ? '<a href="' + esc(opts.link) + '">' + esc(opts.linkText || 'Lihat') + '</a>' : '');
    box.appendChild(t); setTimeout(() => t.remove(), opts.ms || 2800);
  }
  function updateBadge() { const b = $('#cart-badge'); if (b) { const n = Cart.count(); b.textContent = n || ''; b.dataset.n = n; } }

  function renderChrome() {
    const page = document.body.dataset.page, u = Auth.current();
    const nav = [['index', 'index.html', 'Beranda'], ['kategori', 'kategori.html', 'Kategori'], ['promo', 'promo.html', 'Promo'], ['about', 'about.html', 'Tentang Kami']]
      .map(n => '<a href="' + n[1] + '"' + (page === n[0] ? ' class="active" aria-current="page"' : '') + '>' + n[2] + '</a>').join('');
    const h = $('#app-header');
    if (h) h.outerHTML = '<header class="header" id="hdr"><div class="inner">' +
      '<button class="hamburger" aria-label="Menu" id="hamb">' + icon('menu') + '</button>' +
      '<a href="index.html" class="logo"><svg viewBox="0 0 24 24"><path d="M2 4h7a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>BukuKita</a>' +
      '<nav class="nav" aria-label="Navigasi utama">' + nav + '</nav>' +
      '<form class="search" id="hdr-search" role="search">' + icon('search') + '<input type="search" id="hdr-q" placeholder="Cari buku, penulis, atau genre..." aria-label="Cari buku" value="' + esc(page === 'kategori' ? (qs('q') || '') : '') + '"></form>' +
      '<div class="icons">' +
      (u ? '<a href="pesanan.html" aria-label="Pesanan saya" title="Pesanan saya">' + icon('box') + '</a>' : '') +
      '<a href="akun.html" aria-label="Akun" title="' + (u ? esc(u.name) : 'Masuk / Daftar') + '">' + (u ? '<span class="avatar-mini">' + esc(u.name.charAt(0).toUpperCase()) + '</span>' : icon('user')) + '</a>' +
      '<a href="keranjang.html" aria-label="Keranjang" title="Keranjang">' + icon('cart') + '<span class="badge" id="cart-badge" data-n="0"></span></a>' +
      '</div></div></header>';
    const f = $('#app-footer');
    if (f) f.outerHTML = '<footer class="footer"><div class="cols">' +
      '<div><div class="brand">BukuKita</div><p>Toko buku online dengan koleksi dari berbagai genre. Dikirim ke seluruh Indonesia.</p></div>' +
      '<div><h4>Belanja</h4><ul><li><a href="kategori.html">Semua Kategori</a></li><li><a href="promo.html">Promo &amp; Kupon</a></li><li><a href="keranjang.html">Keranjang</a></li><li><a href="pesanan.html">Pesanan &amp; Lacak Kiriman</a></li></ul></div>' +
      '<div><h4>Informasi</h4><ul><li><a href="about.html">Tentang Kami</a></li><li><a href="about.html#bantuan">Bantuan &amp; FAQ</a></li><li><a href="akun.html">Akun Saya</a></li><li><a href="admin.html">Admin</a></li></ul></div>' +
      '</div><p class="copy">&copy; 2026 BukuKita. Semua hak dilindungi.</p></footer>';
    updateBadge();
    const hamb = $('#hamb'); if (hamb) hamb.addEventListener('click', () => $('#hdr').classList.toggle('nav-open'));
    const form = $('#hdr-search');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault(); const q = $('#hdr-q').value.trim();
      if (page === 'kategori' && window.__setQuery) window.__setQuery(q); else location.href = 'kategori.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
    const hq = $('#hdr-q');
    if (hq && page === 'kategori') hq.addEventListener('input', () => window.__setQuery && window.__setQuery(hq.value));
  }

  function cardHTML(b) {
    const out = b.avail <= 0, url = 'buku.html?id=' + encodeURIComponent(b.id);
    return '<article class="card"><a class="thumb" href="' + url + '" aria-label="Lihat ' + esc(b.title) + '">' +
      (b.discount ? '<span class="tag">-' + b.discount + '%</span>' : '') + (out ? '<span class="tag out">Habis</span>' : '') + coverHTML(b) + '</a>' +
      '<span class="genre-pill">' + esc(b.genreName) + '</span>' +
      '<h3><a href="' + url + '">' + esc(b.title) + '</a></h3><p class="author">' + esc(b.author) + '</p>' +
      '<p class="desc">' + esc(b.desc) + '</p>' +
      '<p class="price">' + rp(b.final) + (b.discount ? '<s>' + rp(b.price) + '</s>' : '') + '</p>' +
      '<button class="btn add-cart" data-add="' + esc(b.id) + '"' + (out ? ' disabled' : '') + '>' + (out ? 'Stok Habis' : icon('cart') + 'Tambah ke Keranjang') + '</button></article>';
  }
  const genreTile = (slug, name, ic, count, active, extra) =>
    '<button type="button" class="cat' + (active ? ' active' : '') + '" data-genre="' + esc(slug) + '"' + (extra || '') + '>' + icon(ic) + esc(name) + (count != null ? '<small>' + count + ' buku</small>' : '') + '</button>';
  const emptyHTML = (title, text, btn) => '<div class="empty">' + icon('book') + '<h3>' + esc(title) + '</h3><p>' + text + '</p>' + (btn || '') + '</div>';

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]'); if (!btn) return;
    const r = Cart.add(btn.dataset.add, 1);
    if (!r.ok) return toast(r.msg, { err: true });
    toast(r.msg || 'Ditambahkan ke keranjang ✓', { link: 'keranjang.html', linkText: 'Lihat keranjang' });
  });

  /* ================================ HALAMAN ================================ */
  const pages = {};

  /* ---------- Beranda ---------- */
  pages.index = function () {
    const books = Books.all(), genres = Genres.all();
    $('#quick-genres').innerHTML = genres.map(g => '<a class="cat" href="kategori.html?genre=' + g.slug + '">' + icon(g.icon) + esc(g.name) + '<small>' + books.filter(b => b.genre === g.slug).length + ' buku</small></a>').join('');

    let rec = books.filter(b => b.featured); if (rec.length < 5) rec = books.slice(0, 10);
    $('#rec-track').innerHTML = rec.map(cardHTML).join('');
    const track = $('#rec-track');
    $$('.slider .arrow').forEach(a => a.addEventListener('click', () => track.scrollBy({ left: (a.classList.contains('r') ? 1 : -1) * track.clientWidth * .8, behavior: 'smooth' })));

    // Jelajahi per genre (chip filter)
    let cur = 'all';
    const tiles = $('#home-genres'), grid = $('#home-grid'), more = $('#home-more');
    function draw() {
      tiles.innerHTML = genreTile('all', 'Semua', 'grid', books.length, cur === 'all') + genres.map(g => genreTile(g.slug, g.name, g.icon, books.filter(b => b.genre === g.slug).length, cur === g.slug)).join('');
      const list = cur === 'all' ? books.slice(0, 8) : books.filter(b => b.genre === cur);
      grid.innerHTML = list.length ? list.map(cardHTML).join('') : emptyHTML('Belum ada buku', 'Genre ini belum memiliki buku.');
      more.href = 'kategori.html' + (cur === 'all' ? '' : '?genre=' + cur);
      $('#home-title').textContent = cur === 'all' ? 'Jelajahi Buku' : Genres.name(cur);
    }
    tiles.addEventListener('click', e => { const t = e.target.closest('[data-genre]'); if (t) { cur = t.dataset.genre; draw(); } });
    draw();

    const disc = books.filter(b => b.discount > 0).sort((a, b) => b.discount - a.discount).slice(0, 5);
    $('#home-promo').innerHTML = disc.map(cardHTML).join('');
  };

  /* ---------- Kategori ---------- */
  pages.kategori = function () {
    const genres = Genres.all(), books = Books.all();
    const state = { genre: qs('genre') || 'all', q: qs('q') || '', sort: qs('sort') || 'populer' };
    if (state.genre !== 'all' && !Genres.get(state.genre)) state.genre = 'all';
    $('#genre-tiles').addEventListener('click', e => { const t = e.target.closest('[data-genre]'); if (t) { state.genre = t.dataset.genre; draw(); } });
    $('#sort').value = state.sort;
    $('#sort').addEventListener('change', e => { state.sort = e.target.value; draw(); });
    const si = $('#page-q'); si.value = state.q;
    si.addEventListener('input', () => { state.q = si.value; const h = $('#hdr-q'); if (h) h.value = si.value; draw(); });
    window.__setQuery = v => { state.q = v; si.value = v; draw(); };
    $('#reset').addEventListener('click', () => { state.genre = 'all'; state.q = ''; si.value = ''; const h = $('#hdr-q'); if (h) h.value = ''; draw(); });

    function draw() {
      $('#genre-tiles').innerHTML = genreTile('all', 'Semua Genre', 'grid', books.length, state.genre === 'all') + genres.map(g => genreTile(g.slug, g.name, g.icon, books.filter(b => b.genre === g.slug).length, state.genre === g.slug)).join('');
      let list = books.filter(b => state.genre === 'all' || b.genre === state.genre);
      list = Books.search(list, state.q);
      const s = state.sort;
      list.sort((a, b) =>
        s === 'murah' ? a.final - b.final : s === 'mahal' ? b.final - a.final :
        s === 'nama' ? a.title.localeCompare(b.title) : s === 'diskon' ? b.discount - a.discount :
        (b.featured - a.featured) || (b.discount - a.discount) || a.title.localeCompare(b.title));
      const g = Genres.get(state.genre);
      $('#genre-banner').innerHTML = g ? '<div class="genre-banner"><div class="ic">' + icon(g.icon) + '</div><div><h2>' + esc(g.name) + '</h2><p>' + esc(g.desc) + '</p></div></div>' : '';
      $('#result-info').textContent = list.length + ' buku ditemukan' + (g ? ' di genre "' + g.name + '"' : '') + (state.q ? ' untuk "' + state.q + '"' : '');
      $('#grid').innerHTML = list.length ? list.map(cardHTML).join('') :
        emptyHTML('Buku tidak ditemukan', 'Coba kata kunci lain atau pilih genre yang berbeda.', '<button class="btn" id="empty-reset">Tampilkan Semua Buku</button>');
      const er = $('#empty-reset'); if (er) er.addEventListener('click', () => $('#reset').click());
      const p = new URLSearchParams(); if (state.genre !== 'all') p.set('genre', state.genre); if (state.q) p.set('q', state.q); if (state.sort !== 'populer') p.set('sort', state.sort);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
      document.title = (g ? g.name + ' - ' : '') + 'Kategori - BukuKita';
    }
    draw();
  };

  /* ---------- Detail buku ---------- */
  pages.buku = function () {
    const b = Books.get(qs('id')), root = $('#detail');
    if (!b) { root.innerHTML = emptyHTML('Buku tidak ditemukan', 'Buku yang kamu cari tidak ada atau sudah dihapus.', '<a class="btn" href="kategori.html">Lihat Semua Buku</a>'); return; }
    document.title = b.title + ' - BukuKita';
    const stock = b.avail <= 0 ? '<span class="pill stock-out">Stok habis</span>' : b.avail <= 5 ? '<span class="pill stock-low">Sisa ' + b.avail + ' buku</span>' : '<span class="pill stock-ok">Stok tersedia (' + b.avail + ')</span>';
    $('#crumb').innerHTML = '<a href="index.html">Beranda</a> / <a href="kategori.html">Kategori</a> / <a href="kategori.html?genre=' + b.genre + '">' + esc(b.genreName) + '</a> / ' + esc(b.title);
    root.innerHTML = '<div class="cover-wrap">' + coverHTML(b) + '</div><div>' +
      '<a class="pill" href="kategori.html?genre=' + b.genre + '">' + esc(b.genreName) + '</a>' + stock +
      '<h1 style="margin-top:12px">' + esc(b.title) + '</h1><p class="by">oleh <b>' + esc(b.author) + '</b></p>' +
      '<div class="big-price">' + rp(b.final) + (b.discount ? '<s>' + rp(b.price) + '</s><span class="off">-' + b.discount + '%</span>' : '') + '</div>' +
      '<div class="buy-row"><div class="qty"><button type="button" data-d="-" aria-label="Kurangi">−</button><span class="q" id="dq">1</span><button type="button" data-d="+" aria-label="Tambah">+</button></div>' +
      '<button class="btn" id="d-add"' + (b.avail <= 0 ? ' disabled' : '') + '>' + icon('cart') + 'Tambah ke Keranjang</button>' +
      '<button class="btn ghost" id="d-buy"' + (b.avail <= 0 ? ' disabled' : '') + '>Beli Sekarang</button></div>' +
      '<h3>Deskripsi</h3><p class="desc-full">' + esc(b.desc || 'Belum ada deskripsi.') + '</p>' +
      '<h3>Detail Buku</h3><table class="spec"><tr><td>Genre</td><td>' + esc(b.genreName) + '</td></tr><tr><td>Penulis</td><td>' + esc(b.author) + '</td></tr>' +
      (b.year ? '<tr><td>Tahun terbit</td><td>' + esc(b.year) + '</td></tr>' : '') + '<tr><td>Stok</td><td>' + b.avail + ' buku</td></tr></table></div>';
    let q = 1;
    $$('.qty button', root).forEach(btn => btn.addEventListener('click', () => { q = Math.max(1, Math.min(q + (btn.dataset.d === '+' ? 1 : -1), Math.max(b.avail, 1))); $('#dq').textContent = q; }));
    const add = () => { const r = Cart.add(b.id, q); if (!r.ok) { toast(r.msg, { err: true }); return false; } toast(r.msg || 'Ditambahkan ke keranjang ✓', { link: 'keranjang.html', linkText: 'Lihat keranjang' }); return true; };
    $('#d-add').addEventListener('click', add);
    $('#d-buy').addEventListener('click', () => { if (Cart.add(b.id, q).ok) location.href = 'checkout.html'; });

    const rel = Books.all().filter(x => x.genre === b.genre && x.id !== b.id).slice(0, 4);
    $('#related-title').textContent = 'Buku ' + b.genreName + ' Lainnya';
    $('#related').innerHTML = rel.length ? rel.map(cardHTML).join('') : '';
    if (!rel.length) $('#related-wrap').style.display = 'none';
  };

  /* ---------- Keranjang ---------- */
  pages.keranjang = function () {
    const root = $('#cart-root');
    function draw() {
      const lines = Cart.lines();
      if (!lines.length) { root.innerHTML = emptyHTML('Keranjangmu kosong', 'Yuk, temukan buku yang kamu suka.', '<a class="btn" href="kategori.html">Mulai Belanja</a>'); return; }
      const cheapest = Math.min.apply(null, COURIERS.map(c => c.price));
      const t = calcTotals(lines, Cart.coupon(), cheapest);
      if (Cart.coupon() && !t.couponOk) { /* kupon tidak valid lagi, tetap tampilkan pesan */ }
      root.innerHTML = '<div class="cart-wrap"><div>' + lines.map(l => {
        const b = l.book;
        return '<div class="cart-item" data-id="' + esc(b.id) + '"><a href="buku.html?id=' + encodeURIComponent(b.id) + '">' + coverHTML(b) + '</a>' +
          '<div class="info"><h3><a href="buku.html?id=' + encodeURIComponent(b.id) + '">' + esc(b.title) + '</a></h3><p class="author">' + esc(b.author) + ' · ' + esc(b.genreName) + '</p>' +
          '<div class="qty"><button data-d="-" aria-label="Kurangi">−</button><span class="q">' + l.qty + '</span><button data-d="+" aria-label="Tambah">+</button></div>' +
          '<button class="rm" data-rm>Hapus</button></div>' +
          '<p class="price">' + rp(l.total) + (l.qty > 1 ? '<small>' + rp(b.final) + ' / buku</small>' : '') + '</p></div>';
      }).join('') + '<a href="kategori.html" class="btn ghost" style="margin-top:6px">← Lanjut Belanja</a></div>' +
        '<aside class="summary"><h3>Ringkasan</h3>' +
        '<div class="row"><span>Subtotal (' + lines.reduce((s, l) => s + l.qty, 0) + ' buku)</span><span>' + rp(t.subtotal) + '</span></div>' +
        (t.discount ? '<div class="row disc"><span>Diskon kupon</span><span>−' + rp(t.discount) + '</span></div>' : '') +
        '<div class="row"><span>Ongkos kirim (mulai dari)</span><span>' + (t.shipDiscount ? '<s>' + rp(t.shipping) + '</s> Gratis' : rp(t.shipping)) + '</span></div>' +
        '<div class="row total"><span>Estimasi total</span><span>' + rp(t.total) + '</span></div>' +
        '<form class="coupon-form" id="cp-form"><input id="cp" placeholder="Kode kupon" value="' + esc(Cart.coupon()) + '" aria-label="Kode kupon"><button class="btn sm" type="submit">Pakai</button></form>' +
        '<p class="coupon-msg ' + (t.couponOk ? 'ok' : 'err') + '">' + esc(Cart.coupon() ? t.couponMsg : '') + '</p>' +
        '<p style="font-size:12px;color:var(--muted)">Coba: BUKUKITA30, HEMAT10, GRATISONGKIR</p>' +
        '<a class="btn" href="checkout.html">Checkout</a></aside></div>';
    }
    root.addEventListener('click', e => {
      const item = e.target.closest('.cart-item'); if (!item) return;
      const id = item.dataset.id;
      if (e.target.closest('[data-rm]')) { Cart.remove(id); draw(); return; }
      const b = e.target.closest('.qty button'); if (!b) return;
      const cur = parseInt($('.q', item).textContent, 10), next = cur + (b.dataset.d === '+' ? 1 : -1);
      const bk = Books.get(id);
      if (next > bk.avail) { toast('Stok hanya tersisa ' + bk.avail + ' buku.', { err: true }); return; }
      if (next < 1) return;
      Cart.setQty(id, next); draw();
    });
    root.addEventListener('submit', e => {
      if (e.target.id !== 'cp-form') return; e.preventDefault();
      const code = $('#cp').value.trim().toUpperCase(); Cart.setCoupon(code); draw();
    });
    draw();
  };

  /* ---------- Checkout ---------- */
  pages.checkout = function () {
    if (!requireLogin()) return;
    const root = $('#co-root'), u = Auth.current(), lines = Cart.lines();
    if (!lines.length) { root.innerHTML = emptyHTML('Tidak ada yang di-checkout', 'Keranjangmu kosong.', '<a class="btn" href="kategori.html">Mulai Belanja</a>'); return; }
    const a = u.address || {};
    let courier = LS.get('bk_courier', 'reguler'), pay = LS.get('bk_pay', 'transfer');
    root.innerHTML = '<form id="co-form" class="cart-wrap" novalidate><div>' +
      '<div class="panel"><h3>1. Alamat Pengiriman</h3>' +
      '<div class="row2"><div class="field"><label for="f-name">Nama penerima</label><input id="f-name" name="name" required value="' + esc(a.name || u.name) + '"></div>' +
      '<div class="field"><label for="f-phone">No. HP / WhatsApp</label><input id="f-phone" name="phone" inputmode="tel" required placeholder="08xxxxxxxxxx" value="' + esc(a.phone || u.phone) + '"></div></div>' +
      '<div class="field"><label for="f-street">Alamat lengkap</label><textarea id="f-street" name="street" required placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan">' + esc(a.street || '') + '</textarea></div>' +
      '<div class="row3"><div class="field"><label for="f-city">Kota / Kabupaten</label><input id="f-city" name="city" required value="' + esc(a.city || '') + '"></div>' +
      '<div class="field"><label for="f-prov">Provinsi</label><input id="f-prov" name="province" required value="' + esc(a.province || '') + '"></div>' +
      '<div class="field"><label for="f-zip">Kode pos</label><input id="f-zip" name="zip" inputmode="numeric" maxlength="5" required value="' + esc(a.zip || '') + '"></div></div>' +
      '<label class="checks"><input type="checkbox" id="f-save" checked> Simpan alamat ini untuk pesanan berikutnya</label></div>' +
      '<div class="panel"><h3>2. Pengiriman</h3>' + COURIERS.map(c => '<label class="opt"><input type="radio" name="courier" value="' + c.id + '"' + (c.id === courier ? ' checked' : '') + '><div><b>' + c.name + '</b><span>Estimasi tiba ' + c.eta + '</span></div><span class="rt">' + rp(c.price) + '</span></label>').join('') + '</div>' +
      '<div class="panel"><h3>3. Pembayaran</h3>' + PAYMENTS.map(p => '<label class="opt"><input type="radio" name="pay" value="' + p.id + '"' + (p.id === pay ? ' checked' : '') + '><div><b>' + p.name + '</b><span>' + p.desc + '</span></div></label>').join('') + '</div>' +
      '</div><aside class="summary"><h3>Pesananmu</h3>' + lines.map(l => '<div class="mini-item">' + coverHTML(l.book) + '<div class="t">' + esc(l.book.title) + '<span>' + l.qty + ' × ' + rp(l.book.final) + '</span></div><b>' + rp(l.total) + '</b></div>').join('') +
      '<div style="border-top:1px solid var(--line);margin:8px 0"></div><div id="co-sum"></div>' +
      '<div id="co-err"></div><button class="btn" type="submit" id="co-btn">Buat Pesanan</button>' +
      '<p style="font-size:11.5px;color:var(--muted);margin-top:10px">Dengan membuat pesanan, kamu menyetujui syarat &amp; ketentuan BukuKita.</p></aside></form>';

    function sum() {
      courier = $('input[name=courier]:checked').value; pay = $('input[name=pay]:checked').value;
      const t = calcTotals(lines, Cart.coupon(), courierOf(courier).price);
      $('#co-sum').innerHTML = '<div class="row"><span>Subtotal</span><span>' + rp(t.subtotal) + '</span></div>' +
        (t.discount ? '<div class="row disc"><span>Diskon kupon (' + esc(Cart.coupon()) + ')</span><span>−' + rp(t.discount) + '</span></div>' : '') +
        '<div class="row"><span>Ongkos kirim</span><span>' + (t.shipDiscount ? '<s>' + rp(t.shipping) + '</s> Gratis' : rp(t.shipping)) + '</span></div>' +
        (Cart.coupon() && !t.couponOk ? '<p class="coupon-msg err">' + esc(t.couponMsg) + '</p>' : '') +
        '<div class="row total"><span>Total bayar</span><span>' + rp(t.total) + '</span></div>';
      return t;
    }
    $$('input[name=courier],input[name=pay]').forEach(i => i.addEventListener('change', sum)); sum();

    $('#co-form').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target, v = n => f.elements[n].value.trim();
      const errs = [];
      if (v('name').length < 3) errs.push('Nama penerima minimal 3 karakter.');
      if (!/^(\+62|62|0)8[0-9]{7,12}$/.test(v('phone').replace(/[\s-]/g, ''))) errs.push('Nomor HP tidak valid (contoh: 081234567890).');
      if (v('street').length < 10) errs.push('Alamat lengkap terlalu pendek.');
      if (!v('city') || !v('province')) errs.push('Kota dan provinsi wajib diisi.');
      if (!/^[0-9]{5}$/.test(v('zip'))) errs.push('Kode pos harus 5 digit angka.');
      // validasi stok terbaru
      const fresh = Cart.lines();
      if (!fresh.length) errs.push('Keranjang kosong.');
      fresh.forEach(l => { if (l.qty < (Cart.raw().find(i => i.id === l.book.id) || {}).qty) errs.push('Stok "' + l.book.title + '" tidak cukup, sesuaikan di keranjang.'); });
      if (errs.length) { $('#co-err').innerHTML = '<div class="alert err" role="alert">' + errs.map(esc).join('<br>') + '</div>'; $('#co-err').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      const t = sum();
      const address = { name: v('name'), phone: v('phone'), street: v('street'), city: v('city'), province: v('province'), zip: v('zip') };
      if ($('#f-save').checked) Auth.update({ address });
      LS.set('bk_courier', courier); LS.set('bk_pay', pay);
      const o = Orders.create({
        email: u.email, address, courier, payment: pay,
        items: fresh.map(l => ({ id: l.book.id, title: l.book.title, author: l.book.author, genre: l.book.genre, price: l.book.final, qty: l.qty })),
        subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, shipDiscount: t.shipDiscount, total: t.total, coupon: t.couponOk ? Cart.coupon() : ''
      });
      Cart.clear(); Cart.setCoupon('');
      location.href = 'pesanan.html?id=' + encodeURIComponent(o.id) + '&baru=1';
    });
  };

  /* ---------- Pesanan & tracking ---------- */
  pages.pesanan = function () {
    if (!requireLogin()) return;
    const root = $('#ord-root'); let timer = null;
    const payName = id => (PAYMENTS.find(p => p.id === id) || {}).name || id;

    function list() {
      Orders.syncAll();
      const os = Orders.mine();
      if (!os.length) { root.innerHTML = emptyHTML('Belum ada pesanan', 'Pesanan yang kamu buat akan muncul di sini beserta status pengirimannya.', '<a class="btn" href="kategori.html">Mulai Belanja</a>'); return; }
      root.innerHTML = os.map(o => { const s = statusInfo(o); return '<div class="order-card"><div class="top"><span class="oid">' + esc(o.id) + '</span><span class="status ' + s.cls + '">' + esc(s.text) + '</span></div>' +
        '<p class="meta">' + fmtDate(o.createdAt) + ' · ' + o.items.reduce((n, i) => n + i.qty, 0) + ' buku · ' + esc(courierOf(o.courier).name) + '</p>' +
        '<p style="font-size:14px;margin-top:6px">' + o.items.slice(0, 2).map(i => esc(i.title) + ' ×' + i.qty).join(', ') + (o.items.length > 2 ? ' dan ' + (o.items.length - 2) + ' lainnya' : '') + '</p>' +
        '<div class="foot"><b>' + rp(o.total) + '</b><a class="btn sm" href="pesanan.html?id=' + encodeURIComponent(o.id) + '">' + (o.payStatus === 'unpaid' && o.status !== 'cancelled' ? 'Bayar / Detail' : 'Lacak Pesanan') + '</a></div></div>'; }).join('');
    }

    function detail(id, fresh) {
      Orders.syncAll();
      const o = Orders.get(id), u = Auth.current();
      if (!o || o.email !== u.email) { root.innerHTML = emptyHTML('Pesanan tidak ditemukan', 'Periksa kembali nomor pesananmu.', '<a class="btn" href="pesanan.html">Semua Pesanan</a>'); return; }
      const s = statusInfo(o), cr = courierOf(o.courier), cancelled = o.status === 'cancelled';
      const unpaid = o.payStatus === 'unpaid' && !cancelled;
      const pct = cancelled ? 0 : Math.round(o.stage / (STAGES.length - 1) * 100);
      const stageLabel = k => (k === 1 && o.payStatus === 'cod') ? 'Pesanan dikonfirmasi (COD)' : STAGES[k].label;
      const stageNote = k => {
        if (k === 1 && o.payStatus === 'cod') return 'Siapkan uang tunai ' + rp(o.total) + ' saat paket tiba.';
        if (k === 3) return 'Paket diserahkan ke ' + cr.name + '. No. resi: ' + o.resi + '.';
        if (k === 4) return 'Paket menuju ' + o.address.city + '.';
        return STAGES[k].note;
      };
      const tl = STAGES.map((st, k) => {
        const reached = k === 0 || (!cancelled && !unpaid && k <= o.stage);
        const now = reached && k > 0 && k === o.stage && o.stage < STAGES.length - 1;
        const cls = !reached ? 'todo' : now ? 'now' : 'done';
        return '<div class="tl ' + cls + '"><span class="dot"></span><h4>' + esc(stageLabel(k)) + '</h4>' + (reached ? '<time>' + fmtDate(o.times[k]) + '</time><p>' + esc(stageNote(k)) + '</p>' : '') + '</div>';
      }).join('') + (cancelled ? '<div class="tl cancelled" style="padding-top:22px"><span class="dot"></span><h4>Pesanan dibatalkan</h4><time>' + fmtDate(o.cancelledAt) + '</time><p>' + esc(o.cancelReason) + '</p></div>' : '');
      const exp = o.createdAt + CONFIG.PAY_EXPIRE_H * 3600e3;

      root.innerHTML = '<p><a href="pesanan.html" class="crumbs" style="padding:0">← Semua pesanan</a></p>' +
        (fresh ? '<div class="alert ok" role="status" style="margin-top:12px"><b>Pesanan berhasil dibuat!</b> ' + (unpaid ? 'Selesaikan pembayaran di bawah agar pesananmu segera diproses.' : 'Pesananmu akan segera diproses.') + '</div>' : '') +
        '<div class="two-col" style="margin-top:14px"><div>' +
        '<div class="panel"><div class="order-card" style="border:0;padding:0;margin:0;background:none"><div class="top"><div><span class="oid" style="font-size:18px">' + esc(o.id) + '</span><p class="meta">Dipesan ' + fmtDate(o.createdAt) + '</p></div><span class="status ' + s.cls + '">' + esc(s.text) + '</span></div></div>' +
        (cancelled ? '' : '<div class="progress" aria-label="Progres pengiriman"><i style="width:' + (unpaid ? 0 : pct) + '%"></i></div>') +
        (!cancelled && !unpaid ? '<p class="meta" style="margin-bottom:14px">' + (o.stage >= 6 ? 'Paket telah sampai.' : 'Estimasi tiba: ' + cr.eta + ' setelah pembayaran.') + '</p>' : '<div style="height:12px"></div>') +
        '<h3>Status Pengiriman</h3>' + (o.stage >= 3 && !cancelled ? '<p style="font-size:13px;margin:-8px 0 14px">No. resi: <b>' + esc(o.resi) + '</b> · ' + esc(cr.name) + '</p>' : '') +
        '<div class="timeline">' + tl + '</div>' +
        (CONFIG.DEMO && !cancelled && o.stage < 6 && !unpaid ? '<p class="meta" style="margin-top:16px">Mode simulasi: status diperbarui otomatis setiap ±' + Math.round(CONFIG.STEP_SEC * cr.speed) + ' detik untuk demonstrasi.</p>' : '') +
        '</div></div><div>' +
        (unpaid ? '<div class="panel"><h3>Selesaikan Pembayaran</h3><div class="pay-box">' +
          (o.payment === 'transfer' ? '<p>Nomor Virtual Account</p><div class="va">' + o.va.replace(/(.{4})/g, '$1 ').trim() + '</div>' : '<p>Scan QRIS dengan e-wallet kamu</p><div class="qris" role="img" aria-label="Kode QR contoh"></div>') +
          '<p style="margin-top:6px">Total: <b>' + rp(o.total) + '</b></p><p class="meta">Bayar sebelum ' + fmtDate(exp) + '</p></div>' +
          '<button class="btn block" id="pay-btn">Saya Sudah Bayar (Simulasi)</button>' +
          '<p class="meta" style="margin-top:8px">Aplikasi ini belum terhubung ke payment gateway sungguhan, tombol di atas mensimulasikan pembayaran berhasil.</p>' +
          '<button class="btn danger block sm" id="cancel-btn" style="margin-top:12px">Batalkan Pesanan</button></div>' : '') +
        '<div class="panel"><h3>Rincian Pesanan</h3>' + o.items.map(i => '<div class="mini-item"><div class="t"><a href="buku.html?id=' + encodeURIComponent(i.id) + '">' + esc(i.title) + '</a><span>' + i.qty + ' × ' + rp(i.price) + '</span></div><b>' + rp(i.price * i.qty) + '</b></div>').join('') +
        '<div style="border-top:1px solid var(--line);margin:8px 0"></div><div class="summary" style="border:0;padding:0;position:static;background:none">' +
        '<div class="row"><span>Subtotal</span><span>' + rp(o.subtotal) + '</span></div>' + (o.discount ? '<div class="row disc"><span>Diskon (' + esc(o.coupon) + ')</span><span>−' + rp(o.discount) + '</span></div>' : '') +
        '<div class="row"><span>Ongkos kirim</span><span>' + (o.shipDiscount ? '<s>' + rp(o.shipping) + '</s> Gratis' : rp(o.shipping)) + '</span></div><div class="row total"><span>Total</span><span>' + rp(o.total) + '</span></div></div></div>' +
        '<div class="panel"><h3>Pengiriman &amp; Pembayaran</h3><dl class="kv"><dt>Penerima</dt><dd>' + esc(o.address.name) + ' (' + esc(o.address.phone) + ')</dd><dt>Alamat</dt><dd>' + esc(o.address.street) + ', ' + esc(o.address.city) + ', ' + esc(o.address.province) + ' ' + esc(o.address.zip) + '</dd><dt>Kurir</dt><dd>' + esc(cr.name) + '</dd><dt>Pembayaran</dt><dd>' + esc(payName(o.payment)) + ' — ' + (o.payStatus === 'paid' ? 'Lunas' : o.payStatus === 'cod' ? 'Bayar di tempat' : cancelled ? 'Dibatalkan' : 'Belum dibayar') + '</dd></dl></div>' +
        '</div></div>';

      const pb = $('#pay-btn'); if (pb) pb.addEventListener('click', () => { Orders.pay(id); toast('Pembayaran berhasil ✓'); detail(id); });
      const cb = $('#cancel-btn'); if (cb) cb.addEventListener('click', () => { if (confirm('Batalkan pesanan ini?')) { Orders.cancel(id); detail(id); } });
      clearTimeout(timer);
      if (!cancelled && o.stage < 6 && !unpaid) timer = setTimeout(() => detail(id), 4000);
    }

    const id = qs('id');
    if (id) detail(id, qs('baru') === '1'); else { list(); timer = setInterval(list, 5000); }
  };

  /* ---------- Akun ---------- */
  pages.akun = function () {
    const root = $('#acc-root'), next = qs('next');
    function authView(tab) {
      root.innerHTML = '<div class="auth-box panel"><div class="tabs" role="tablist"><button class="' + (tab === 'in' ? 'on' : '') + '" data-t="in">Masuk</button><button class="' + (tab === 'up' ? 'on' : '') + '" data-t="up">Daftar</button></div>' +
        (next ? '<div class="alert">Silakan masuk atau daftar untuk melanjutkan.</div>' : '') + '<div id="auth-err"></div>' +
        (tab === 'in' ?
          '<form id="f-in"><div class="field"><label for="e">Email</label><input id="e" type="email" required autocomplete="email"></div><div class="field"><label for="p">Kata sandi</label><input id="p" type="password" required autocomplete="current-password"></div><button class="btn block" type="submit">Masuk</button></form>' :
          '<form id="f-up"><div class="field"><label for="n">Nama lengkap</label><input id="n" required autocomplete="name"></div><div class="field"><label for="e">Email</label><input id="e" type="email" required autocomplete="email"></div><div class="field"><label for="h">No. HP</label><input id="h" inputmode="tel" required placeholder="08xxxxxxxxxx" autocomplete="tel"></div><div class="field"><label for="p">Kata sandi</label><input id="p" type="password" required minlength="6" autocomplete="new-password"><small>Minimal 6 karakter.</small></div><button class="btn block" type="submit">Buat Akun</button></form>') + '</div>';
      $$('.tabs button', root).forEach(b => b.addEventListener('click', () => authView(b.dataset.t)));
      const err = m => { $('#auth-err').innerHTML = '<div class="alert err" role="alert">' + esc(m) + '</div>'; };
      const done = () => { location.href = next || 'akun.html'; };
      const fi = $('#f-in'), fu = $('#f-up');
      if (fi) fi.addEventListener('submit', e => { e.preventDefault(); Auth.login($('#e').value, $('#p').value).then(done).catch(x => err(x.message)); });
      if (fu) fu.addEventListener('submit', e => {
        e.preventDefault();
        if ($('#p').value.length < 6) return err('Kata sandi minimal 6 karakter.');
        if (!/^(\+62|62|0)8[0-9]{7,12}$/.test($('#h').value.replace(/[\s-]/g, ''))) return err('Nomor HP tidak valid.');
        Auth.register({ name: $('#n').value, email: $('#e').value, phone: $('#h').value, password: $('#p').value }).then(done).catch(x => err(x.message));
      });
    }
    function profileView() {
      const u = Auth.current(), a = u.address || {}, n = Orders.mine().length;
      root.innerHTML = '<div class="acc-grid"><div class="panel acc-card"><div class="big-av">' + esc(u.name.charAt(0).toUpperCase()) + '</div><h3 style="margin-bottom:2px">' + esc(u.name) + '</h3><p class="meta" style="color:var(--muted);font-size:13px">' + esc(u.email) + '</p>' +
        '<p style="margin:14px 0"><b>' + n + '</b> pesanan</p><a class="btn block" href="pesanan.html">Pesanan Saya</a><button class="btn ghost block" id="logout" style="margin-top:10px">Keluar</button></div>' +
        '<div class="panel"><h3>Data Akun &amp; Alamat Utama</h3><div id="pf-msg"></div><form id="pf"><div class="row2"><div class="field"><label>Nama</label><input name="name" required value="' + esc(u.name) + '"></div><div class="field"><label>No. HP</label><input name="phone" required value="' + esc(u.phone) + '"></div></div>' +
        '<div class="field"><label>Alamat lengkap</label><textarea name="street">' + esc(a.street || '') + '</textarea></div><div class="row3"><div class="field"><label>Kota / Kabupaten</label><input name="city" value="' + esc(a.city || '') + '"></div><div class="field"><label>Provinsi</label><input name="province" value="' + esc(a.province || '') + '"></div><div class="field"><label>Kode pos</label><input name="zip" maxlength="5" value="' + esc(a.zip || '') + '"></div></div>' +
        '<button class="btn" type="submit">Simpan Perubahan</button></form></div></div>';
      $('#logout').addEventListener('click', () => { Auth.logout(); location.href = 'index.html'; });
      $('#pf').addEventListener('submit', e => {
        e.preventDefault(); const f = e.target.elements;
        Auth.update({ name: f.name.value.trim(), phone: f.phone.value.trim(), address: { name: f.name.value.trim(), phone: f.phone.value.trim(), street: f.street.value.trim(), city: f.city.value.trim(), province: f.province.value.trim(), zip: f.zip.value.trim() } });
        $('#pf-msg').innerHTML = '<div class="alert ok" role="status">Perubahan disimpan.</div>'; renderChrome2();
      });
    }
    function renderChrome2() { const a = $('#hdr .avatar-mini'); if (a) a.textContent = Auth.current().name.charAt(0).toUpperCase(); }
    if (Auth.current()) { if (next) { location.replace(next); return; } profileView(); } else authView('in');
  };

  /* ---------- Promo ---------- */
  pages.promo = function () {
    $('#coupons').innerHTML = Object.keys(COUPONS).map(k => '<div class="coupon"><b>' + k + '</b><p>' + esc(COUPONS[k].label) + '</p><button class="btn sm ghost" data-cp="' + k + '">Pakai Kupon</button></div>').join('');
    $('#coupons').addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (!b) return; Cart.setCoupon(b.dataset.cp); toast('Kupon ' + b.dataset.cp + ' disimpan', { link: 'keranjang.html', linkText: 'Ke keranjang' }); });
    const code = $('#main-code'); if (code) code.addEventListener('click', () => { Cart.setCoupon('BUKUKITA30'); toast('Kupon BUKUKITA30 disimpan', { link: 'keranjang.html', linkText: 'Ke keranjang' }); });
    const d = Books.all().filter(b => b.discount > 0).sort((a, b) => b.discount - a.discount);
    $('#grid').innerHTML = d.length ? d.map(cardHTML).join('') : emptyHTML('Belum ada buku diskon', 'Pantau terus halaman ini ya.');
  };

  /* ---------- Admin ---------- */
  pages.admin = function () {
    const root = $('#adm-root');
    if (sessionStorage.getItem('bk_admin') !== '1') {
      root.innerHTML = '<div class="auth-box panel"><h3>Masuk Admin</h3><div id="ae"></div><form id="pin"><div class="field"><label for="pn">PIN admin</label><input id="pn" type="password" autocomplete="off"></div><button class="btn block" type="submit">Masuk</button></form></div>';
      $('#pin').addEventListener('submit', e => { e.preventDefault(); if ($('#pn').value === CONFIG.ADMIN_PIN) { sessionStorage.setItem('bk_admin', '1'); pages.admin(); } else $('#ae').innerHTML = '<div class="alert err">PIN salah.</div>'; });
      return;
    }
    let tab = 'buku', editing = null;
    function view() {
      root.innerHTML = '<div class="tabs" style="max-width:420px"><button data-t="buku" class="' + (tab === 'buku' ? 'on' : '') + '">Buku</button><button data-t="form" class="' + (tab === 'form' ? 'on' : '') + '">' + (editing ? 'Edit Buku' : 'Tambah Buku') + '</button><button data-t="order" class="' + (tab === 'order' ? 'on' : '') + '">Pesanan</button></div><div id="adm-body"></div>';
      $$('.tabs button', root).forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; if (tab !== 'form') editing = null; view(); }));
      ({ buku: tabBuku, form: tabForm, order: tabOrder })[tab]($('#adm-body'));
    }
    function tabBuku(el) {
      const bs = Books.all();
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;align-items:center"><b>' + bs.length + ' buku</b><span style="flex:1"></span>' +
        '<button class="btn sm" id="a-new">+ Tambah Buku</button><button class="btn sm ghost" id="a-exp">Ekspor data</button><label class="btn sm ghost" style="cursor:pointer">Impor JSON<input type="file" id="a-imp" accept=".json" hidden></label><button class="btn sm ghost" id="a-reset">Reset perubahan</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>Judul</th><th>Genre</th><th>Harga</th><th>Disk.</th><th>Stok</th><th></th></tr></thead><tbody>' +
        bs.map(b => '<tr><td style="width:46px">' + coverHTML(b) + '</td><td><b>' + esc(b.title) + '</b><br><small style="color:var(--muted)">' + esc(b.author) + '</small></td><td><span class="chip">' + esc(b.genreName) + '</span></td><td>' + rp(b.price) + '</td><td>' + (b.discount ? b.discount + '%' : '-') + '</td><td>' + b.avail + '</td><td class="acts"><button class="btn sm ghost" data-e="' + esc(b.id) + '">Edit</button><button class="btn sm danger" data-x="' + esc(b.id) + '">Hapus</button></td></tr>').join('') + '</tbody></table></div>';
      $('#a-new').addEventListener('click', () => { tab = 'form'; editing = null; view(); });
      el.addEventListener('click', e => {
        const eb = e.target.closest('[data-e]'), xb = e.target.closest('[data-x]');
        if (eb) { editing = eb.dataset.e; tab = 'form'; view(); }
        if (xb && confirm('Hapus buku ini dari katalog?')) { removeBook(xb.dataset.x); view(); }
      });
      $('#a-exp').addEventListener('click', () => {
        const out = Books.all().map(b => { const o = Object.assign({}, b); ['final', 'avail', 'genreName'].forEach(k => delete o[k]); o.stock = Books.get(b.id).stock; return o; });
        const text = '// Tempel di data/books.js menggantikan isi window.BUKUKITA_BOOKS\nwindow.BUKUKITA_BOOKS = ' + JSON.stringify(out, null, 2) + ';\n';
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = 'books-export.js'; a.click();
      });
      $('#a-imp').addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return; const r = new FileReader();
        r.onload = () => { try { const arr = JSON.parse(r.result); if (!Array.isArray(arr)) throw 0; const c = Books.custom(); let n = 0;
          arr.forEach(b => { if (!b.title || !Genres.get(b.genre)) return; b.id = b.id || slugify(b.title); if (Books.all().some(x => x.id === b.id)) return; c.push(b); n++; });
          LS.set('bk_custom', c); toast(n + ' buku diimpor'); view(); } catch (x) { toast('File JSON tidak valid (harus berupa array buku).', { err: true }); } };
        r.readAsText(f);
      });
      $('#a-reset').addEventListener('click', () => { if (confirm('Kembalikan katalog ke data awal (hapus buku tambahan, edit, dan stok terjual)?')) { ['bk_custom', 'bk_overrides', 'bk_hidden', 'bk_sold'].forEach(k => LS.set(k, k === 'bk_hidden' ? [] : k === 'bk_custom' ? [] : {})); view(); } });
    }
    function removeBook(id) {
      if (Books.isSeed(id)) { const h = Books.hidden(); h.push(id); LS.set('bk_hidden', h); }
      else LS.set('bk_custom', Books.custom().filter(b => b.id !== id));
    }
    function tabForm(el) {
      const b = editing ? Books.get(editing) : { genre: Genres.all()[0].slug, discount: 0, stock: 10 };
      el.innerHTML = '<div class="panel" style="max-width:760px"><h3>' + (editing ? 'Edit Buku' : 'Tambah Buku Baru') + '</h3><div id="fe"></div><form id="bf">' +
        '<div class="row2"><div class="field"><label>Judul *</label><input name="title" required value="' + esc(b.title || '') + '"></div><div class="field"><label>Penulis *</label><input name="author" required value="' + esc(b.author || '') + '"></div></div>' +
        '<div class="row3"><div class="field"><label>Genre *</label><select name="genre">' + Genres.all().map(g => '<option value="' + g.slug + '"' + (g.slug === b.genre ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>Harga normal (Rp) *</label><input name="price" type="number" min="0" step="500" required value="' + esc(b.price || '') + '"></div><div class="field"><label>Diskon (%)</label><input name="discount" type="number" min="0" max="90" value="' + esc(b.discount || 0) + '"></div></div>' +
        '<div class="row3"><div class="field"><label>Stok *</label><input name="stock" type="number" min="0" required value="' + esc(editing ? b.stock : 10) + '"></div><div class="field"><label>Tahun terbit</label><input name="year" type="number" min="1000" max="2100" value="' + esc(b.year || '') + '"></div>' +
        '<div class="field"><label>URL gambar sampul</label><input name="cover" placeholder="img/covers/judul.jpg (opsional)" value="' + esc(b.cover || '') + '"></div></div>' +
        '<div class="field"><label>Deskripsi *</label><textarea name="desc" required>' + esc(b.desc || '') + '</textarea></div>' +
        '<label class="checks"><input type="checkbox" name="featured"' + (b.featured ? ' checked' : '') + '> Tampilkan di "Rekomendasi Buku" beranda</label>' +
        '<button class="btn" type="submit">' + (editing ? 'Simpan Perubahan' : 'Tambahkan Buku') + '</button></form></div>';
      $('#bf').addEventListener('submit', e => {
        e.preventDefault(); const f = e.target.elements;
        const data = { title: f.title.value.trim(), author: f.author.value.trim(), genre: f.genre.value, price: +f.price.value, discount: +f.discount.value || 0, stock: +f.stock.value || 0, year: f.year.value ? +f.year.value : '', cover: f.cover.value.trim(), desc: f.desc.value.trim(), featured: f.featured.checked };
        if (!data.cover) delete data.cover;
        if (editing) {
          const old = Books.get(editing);
          if (Books.isSeed(editing)) { const ov = Books.overrides(); ov[editing] = Object.assign({}, ov[editing], data); if (!data.cover) ov[editing].cover = ''; LS.set('bk_overrides', ov); }
          else LS.set('bk_custom', Books.custom().map(x => x.id === editing ? Object.assign({}, x, data, { id: old.id }) : x));
        } else {
          let id = slugify(data.title), n = 2; while (Books.all().some(x => x.id === id) || Books.hidden().indexOf(id) > -1) id = slugify(data.title) + '-' + n++;
          const c = Books.custom(); c.push(Object.assign({ id }, data)); LS.set('bk_custom', c);
        }
        toast(editing ? 'Buku diperbarui ✓' : 'Buku ditambahkan ✓'); editing = null; tab = 'buku'; view();
      });
    }
    function tabOrder(el) {
      Orders.syncAll(); const os = Orders.all().sort((a, b) => b.createdAt - a.createdAt);
      el.innerHTML = os.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>No. Pesanan</th><th>Tanggal</th><th>Pembeli</th><th>Total</th><th>Status</th><th>Resi</th></tr></thead><tbody>' +
        os.map(o => { const s = statusInfo(o); return '<tr><td><b>' + esc(o.id) + '</b></td><td>' + fmtDate(o.createdAt) + '</td><td>' + esc(o.address.name) + '<br><small style="color:var(--muted)">' + esc(o.email) + '</small></td><td>' + rp(o.total) + '</td><td><span class="status ' + s.cls + '">' + esc(s.text) + '</span></td><td>' + (o.stage >= 3 ? esc(o.resi) : '-') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="meta" style="margin-top:10px;font-size:12px;color:var(--muted)">Catatan: data pesanan tersimpan di browser ini saja (belum ada server/database).</p>' : emptyHTML('Belum ada pesanan', 'Pesanan dari browser ini akan muncul di sini.');
    }
    view();
  };

  pages.about = function () { /* statis */ };

  /* ================================== INIT ================================== */
  document.addEventListener('DOMContentLoaded', function () {
    renderChrome();
    Orders.syncAll();
    const p = pages[document.body.dataset.page];
    if (p) p();
  });
})();
