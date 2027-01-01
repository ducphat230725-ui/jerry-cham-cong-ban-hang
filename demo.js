/* JERRY BÁN HÀNG – BẢN DEMO. Tải tệp này lên cùng chỗ với index.html; mở link app thêm đuôi ?demo */
/* ===== BẢN DEMO: giả lập Google Apps Script ngay trong trình duyệt =====
   Máy chủ chạy đúng code Code.gs thật; dữ liệu lưu trên máy này (localStorage), không đụng Google Sheet thật. */
window.JERRY_CFG = { api: 'DEMO', ls: 'jbhdemo_' };
(function (G) {
  /* SHA-256 đồng bộ (thay cho Utilities.computeDigest) */
  function sha256(str) {
    const b = new TextEncoder().encode(str); const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const l = b.length, n = ((l + 9 + 63) >> 6) << 6; const m = new Uint8Array(n); m.set(b); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
    const w = new Uint32Array(64); const r = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0 }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) { const S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0, S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0; h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0 }
      H = H.map((x, i) => (x + [a, bb, c, d, e, f, g, h][i]) | 0)
    }
    const out = []; H.forEach(x => out.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255)); return out
  }
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16) }));
  function Range(sh, r, c, nr, nc) { this.sh = sh; this.r = r; this.c = c; this.nr = nr || 1; this.nc = nc || 1 }
  ['setFontSize', 'setFontWeight', 'setFontColor', 'setFontStyle', 'setBackground', 'setBackgrounds', 'setHorizontalAlignment', 'setVerticalAlignment', 'setWrap', 'setFontFamily', 'setNumberFormat', 'setNumberFormats', 'setBorder', 'merge', 'setDataValidation', 'setFontWeights', 'setFontColors', 'setNote', 'setWrapStrategy', 'breakApart', 'clearContent', 'clearFormat', 'setRichTextValue', 'protect'].forEach(k => Range.prototype[k] = function () { if (k === 'clearContent') { for (let i = 0; i < this.nr; i++)for (let j = 0; j < this.nc; j++)this.sh.put(this.r + i, this.c + j, '') } if (k === 'protect') return Sheet.prototype.protect(); return this });
  const bo1 = v => typeof v === 'string' && v[0] === "'" ? v.slice(1) : v; /* như Google Sheet: dấu ' đầu chỉ để giữ dạng chữ */
  Range.prototype.setValue = function (v) { this.sh.put(this.r, this.c, bo1(v)); return this };
  Range.prototype.setFormula = function (v) { this.sh.put(this.r, this.c, v); return this };
  Range.prototype.setValues = function (V) { V.forEach((row, i) => row.forEach((v, j) => this.sh.put(this.r + i, this.c + j, bo1(v)))); return this };
  Range.prototype.getValues = function () { const o = []; for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++)row.push(this.sh.get(this.r + i, this.c + j)); o.push(row) } return o };
  Range.prototype.getValue = function () { return this.sh.get(this.r, this.c) };
  Range.prototype.getDisplayValues = Range.prototype.getValues;
  Range.prototype.getRow = function () { return this.r }; Range.prototype.getColumn = function () { return this.c };
  function Sheet(name) { this.name = name; this.d = [] }
  Sheet.prototype.put = function (r, c, v) { while (this.d.length < r) this.d.push([]); const row = this.d[r - 1]; while (row.length < c) row.push(''); row[c - 1] = v };
  Sheet.prototype.get = function (r, c) { const v = (this.d[r - 1] || [])[c - 1]; return v === undefined || v === null ? '' : v };
  Sheet.prototype.getLastRow = function () { return this.d.length };
  Sheet.prototype.getLastColumn = function () { return Math.max(0, ...this.d.map(r => r.length)) };
  Sheet.prototype.getMaxRows = function () { return Math.max(1000, this.d.length) };
  Sheet.prototype.getMaxColumns = function () { return 26 };
  Sheet.prototype.getName = function () { return this.name };
  Sheet.prototype.getRange = function (r, c, nr, nc) { if (typeof r === 'string') { const m = r.match(/^([A-Z]+)(\d+)/); const col = m[1].split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0); return new Range(this, +m[2], col, 1, 1) } return new Range(this, r, c, nr, nc) };
  Sheet.prototype.getDataRange = function () { return new Range(this, 1, 1, this.getLastRow(), this.getLastColumn()) };
  Sheet.prototype.appendRow = function (a) { this.d.push(a.map(bo1)) };
  Sheet.prototype.deleteRow = function (r) { this.d.splice(r - 1, 1) };
  Sheet.prototype.deleteRows = function (r, n) { this.d.splice(r - 1, n) };
  Sheet.prototype.insertRowsAfter = function () { return this };
  ['setFrozenRows', 'setFrozenColumns', 'setTabColor', 'setHiddenGridlines', 'setColumnWidth', 'setColumnWidths', 'setRowHeight', 'setRowHeights', 'clear', 'setConditionalFormatRules', 'hideColumns', 'showColumns', 'autoResizeColumns', 'setName', 'activate', 'clearConditionalFormatRules', 'setFrozen'].forEach(k => Sheet.prototype[k] = function (a) { if (k === 'clear') this.d = []; if (k === 'setName') this.name = a; return this });
  Sheet.prototype.getConditionalFormatRules = () => []; Sheet.prototype.getProtections = () => [];
  Sheet.prototype.protect = function () { const p = { setDescription() { return p }, setUnprotectedRanges() { return p }, setWarningOnly() { return p }, removeEditors() { return p }, addEditor() { return p }, getEditors() { return [] }, canDomainEdit() { return false }, setDomainEdit() { }, remove() { } }; return p };
  function Book(name, id) { this.name = name; this.sh = {}; this.ord = []; this.id = id || 'f' + Math.random().toString(36).slice(2, 10) }
  Book.prototype.getSheetByName = function (n) { return this.sh[n] || null };
  Book.prototype.insertSheet = function (n) { if (!this.sh[n]) this.ord.push(n); return this.sh[n] = new Sheet(n) };
  Book.prototype.getSheets = function () { return this.ord.filter(n => this.sh[n]).map(n => this.sh[n]) };
  Book.prototype.deleteSheet = function (s) { delete this.sh[s.name]; this.ord = this.ord.filter(n => n !== s.name) };
  Book.prototype.getId = function () { return this.id }; Book.prototype.getName = function () { return this.name }; Book.prototype.rename = function (n) { this.name = n };
  Book.prototype.getUrl = function () { return 'https://docs.google.com/spreadsheets/d/' + this.id };
  Book.prototype.setActiveSheet = function () { }; Book.prototype.moveActiveSheet = function () { }; Book.prototype.addEditor = function () { return this }; Book.prototype.setSpreadsheetTimeZone = function () { };
  let BOOKS = {}, MAIN = null, PROPS = {}, IMG = {};
  function moi() { BOOKS = {}; MAIN = new Book('Jerry Ban hang (demo)', 'main'); BOOKS.main = MAIN; PROPS = {}; IMG = {} }
  G.SpreadsheetApp = {
    getActive: () => MAIN, getActiveSpreadsheet: () => MAIN, openById: id => { if (!BOOKS[id]) throw new Error('Không có file ' + id); return BOOKS[id] },
    create: n => { const b = new Book(n); b.insertSheet('Sheet1'); BOOKS[b.id] = b; return b },
    getUi: () => ({ alert: m => console.log('[Sheet]', m), createMenu: () => ({ addItem() { return this }, addSeparator() { return this }, addToUi() { } }) }),
    newConditionalFormatRule: () => { const o = { whenFormulaSatisfied: () => o, whenCellEmpty: () => o, setBackground: () => o, setFontColor: () => o, setRanges: () => o, build: () => ({}) }; return o },
    newDataValidation: () => { const o = { requireValueInList: () => o, setAllowInvalid: () => o, build: () => ({}) }; return o },
    ProtectionType: { SHEET: 'SHEET', RANGE: 'RANGE' }, BorderStyle: { SOLID: 1, SOLID_MEDIUM: 2 }, WrapStrategy: { WRAP: 1, CLIP: 2 }, flush() { }
  };
  const two = n => ('0' + n).slice(-2);
  G.Utilities = {
    formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 7 * 3600e3); return f.replace('yyyy', x.getUTCFullYear()).replace('MM', two(x.getUTCMonth() + 1)).replace('dd', two(x.getUTCDate())).replace('HH', two(x.getUTCHours())).replace('mm', two(x.getUTCMinutes())).replace('ss', two(x.getUTCSeconds())) },
    getUuid: uuid, base64Encode: b => btoa(String.fromCharCode.apply(null, b)), base64Decode: s => ({ b64: s }),
    computeDigest: (a, s) => sha256(s), DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
    newBlob: (b, m, n) => ({ b, m, n, getBytes: () => [], getContentType: () => m }), sleep() { }
  };
  G.PropertiesService = { getScriptProperties: () => ({ getProperty: k => PROPS[k] || null, setProperty: (k, v) => { PROPS[k] = v }, deleteProperty: k => { delete PROPS[k] } }) };
  const CA = {}; G.CacheService = { getScriptCache: () => ({ get: k => CA[k] || null, put: (k, v) => { CA[k] = v }, remove: k => { delete CA[k] } }) };
  G.LockService = { getScriptLock: () => ({ waitLock() { }, releaseLock() { }, tryLock: () => true }) };
  G.ContentService = { createTextOutput: s => ({ s, setMimeType() { return this } }), MimeType: { JSON: 1 } };
  G.Logger = { log: m => console.log(m) };
  function Folder(n) { this.n = n; this.sub = {} }
  Folder.prototype.getId = () => 'fold'; Folder.prototype.getName = function () { return this.n };
  Folder.prototype.getFoldersByName = function (n) { const f = this.sub[n]; let used = false; return { hasNext: () => !!f && !used, next: () => { used = true; return f } } };
  Folder.prototype.createFolder = function (n) { return this.sub[n] = new Folder(n) };
  Folder.prototype.createFile = function (bl) { const id = 'img' + Math.random().toString(36).slice(2, 9); if (bl && bl.b && bl.b.b64) IMG[id] = 'data:' + (bl.m || 'image/jpeg') + ';base64,' + bl.b.b64; return { setSharing() { }, getId: () => id, getUrl: () => '#' } };
  Folder.prototype.getFiles = () => ({ hasNext: () => false }); Folder.prototype.getFilesByName = () => ({ hasNext: () => false }); Folder.prototype.getParents = () => ({ hasNext: () => false }); Folder.prototype.setSharing = function () { return this };
  const root = new Folder('root');
  G.DriveApp = { createFolder: n => root.createFolder(n), getRootFolder: () => root, getFoldersByName: n => root.getFoldersByName(n), getFolderById: () => root.sub['Jerry Ban hang - Anh'] || root.createFolder('Jerry Ban hang - Anh'), getFileById: () => ({ moveTo() { }, getBlob: () => null, setSharing() { }, addEditor() { } }), Access: {}, Permission: {} };
  G.ScriptApp = { getProjectTriggers: () => [], deleteTrigger() { }, newTrigger: () => { const o = { timeBased: () => o, forSpreadsheet: () => o, onEdit: () => o, everyMinutes: () => o, everyHours: () => o, atHour: () => o, nearMinute: () => o, everyDays: () => o, create: () => o }; return o } };
  G.UrlFetchApp = { fetch: () => ({ getContentText: () => '{}', getResponseCode: () => 200 }) };
  G.Session = { getScriptTimeZone: () => 'Asia/Ho_Chi_Minh', getActiveUser: () => ({ getEmail: () => 'demo@jerry' }) };
  /* lưu / nạp kho dữ liệu demo */
  const KEY = 'jbhdemo_db', VER = '1.11'; /* đổi VER khi đổi dữ liệu mẫu: máy đang giữ dữ liệu demo cũ sẽ tự nạp lại từ đầu */
  function luuKho() {
    const books = {}; Object.keys(BOOKS).forEach(id => { const b = BOOKS[id]; books[id] = { n: b.name, o: b.ord, s: {} }; b.getSheets().forEach(s => books[id].s[s.name] = s.d) });
    const tk = {}; Object.keys(PROPS).forEach(k => tk[k] = PROPS[k]);
    let anh = Object.assign({}, IMG);
    for (let lan = 0; lan < 30; lan++) {
      try { localStorage.setItem(KEY, JSON.stringify({ v: VER, books, props: tk, img: anh })); return } catch (e) { const ks = Object.keys(anh); if (!ks.length) return; ks.slice(0, Math.ceil(ks.length / 3)).forEach(k => { anh[k] = DEMO_ANH; IMG[k] = DEMO_ANH }) }
    }
  }
  function napKho() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY)) } catch (e) { }
    if (!o || !o.books || !o.books.main || o.v !== VER) { try { Object.keys(localStorage).filter(k => k.indexOf('jbhdemo_') === 0).forEach(k => localStorage.removeItem(k)) } catch (e) { } return false }
    BOOKS = {}; Object.keys(o.books).forEach(id => { const x = o.books[id]; const b = new Book(x.n, id); (x.o || Object.keys(x.s)).forEach(n => { const s = b.insertSheet(n); s.d = x.s[n] || [] }); BOOKS[id] = b }); MAIN = BOOKS.main; PROPS = o.props || {}; IMG = o.img || {}; return true
  }
  const DEMO_ANH = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="#E8D9C5"/><text x="60" y="50" font-size="11" text-anchor="middle" fill="#7A6250" font-family="sans-serif">Ảnh demo</text></svg>');
  function thayAnh(s) { return s.replace(/https:\/\/drive\.google\.com\/thumbnail\?id=([A-Za-z0-9_-]+)(&sz=w\d+)?/g, (m, id) => IMG[id] || DEMO_ANH) }
  G.DEMO = {
    BOOKS: () => BOOKS,
    khoiTao(seed) { moi(); __srv.caiDatLanDau(); seed(); luuKho() },
    post(body) {
      return new Promise(res => setTimeout(() => {
        let out; try { const o = JSON.parse(body); out = __srv.doPost({ postData: { contents: body } }).s; if (!['khoiDong', 'ping', 'danhSach'].includes(o.a)) luuKho() } catch (e) { out = JSON.stringify({ ok: false, code: 'DN-05', err: String(e && e.message || e) }) }
        res(JSON.parse(thayAnh(out)))
      }, 120))
    },
    lamLai() { try { localStorage.removeItem(KEY); Object.keys(localStorage).filter(k => k.indexOf('jbhdemo_') === 0).forEach(k => localStorage.removeItem(k)) } catch (e) { } location.reload() },
    goiY() {
      return '<div class="dmo"><b>BẢN DEMO · dữ liệu mẫu</b><span>Mọi thao tác chỉ lưu trên máy này, không ảnh hưởng dữ liệu thật. Bấm một tài khoản để vào ngay, hoặc chọn vai rồi gõ mật khẩu.</span><div class="dmoc">' +
        [['nv', '135701', 'Mai · NV kiêm xếp ca'], ['nv', '135702', 'Trang · nhân viên'], ['nv', '246810', 'Vy · mật khẩu tạm'], ['ql', '357901', 'Quản lý / Lãnh đạo'], ['kt', '468021', 'Kế toán']].map(x => '<button data-dmv="' + x[0] + '" data-dmp="' + x[1] + '"><b>' + x[2] + '</b>mật khẩu ' + x[1] + '</button>').join('') +
        '</div><button class="dmor" data-x="dmolamlai">↺ Làm lại dữ liệu mẫu từ đầu</button></div>'
    },
    xemFile(id) {
      const b = BOOKS[id]; if (!b) return false; let tab = 0; const ov = document.createElement('div'); ov.className = 'dmf';
      const ve = () => { const S = b.getSheets(); const s = S[tab]; const rows = s ? s.d : []; ov.innerHTML = '<div class="dmfh"><b>' + b.name + '</b><button data-dmfx="1">✕ Đóng</button></div><div class="dmft">' + S.map((x, i) => '<button data-dmft="' + i + '" class="' + (i === tab ? 'on' : '') + '">' + x.name + '</button>').join('') + '</div><p class="dmfn">Bản demo: đây là bản xem trước của file Google Sheet. Bản thật mở file trên Google Drive, kế toán sửa được cột vàng.</p><div class="dmfb"><table>' + rows.map((r, i) => '<tr>' + r.map(v => '<' + (i === 0 ? 'th' : 'td') + '>' + (String(v).charAt(0) === '=' ? '<i style="color:#7A6250">công thức</i>' : String(v === undefined || v === null ? '' : v).replace(/</g, '&lt;')) + '</' + (i === 0 ? 'th' : 'td') + '>').join('') + '</tr>').join('') + '</table></div>' };
      ov.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.dmfx) ov.remove(); else if (t.dataset.dmft) { tab = +t.dataset.dmft; ve() } }); ve(); document.body.appendChild(ov); return true
    }
  };
  /* mở file báo cáo giả, nút làm lại, chọn nhanh tài khoản */
  const fid = u => { const m = String(u || '').match(/spreadsheets\/d\/([A-Za-z0-9_-]+)/); return m && BOOKS[m[1]] ? m[1] : null };
  const wo = window.open; window.open = function (u) { const id = fid(u); if (id) { DEMO.xemFile(id); return null } return wo.apply(window, arguments) };
  window.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (a && fid(a.getAttribute('href'))) { e.preventDefault(); e.stopImmediatePropagation(); DEMO.xemFile(fid(a.getAttribute('href'))); return }
    const b = e.target.closest('[data-dmp],[data-x="dmolamlai"]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation();
    if (b.dataset.x === 'dmolamlai') { if (confirm('Xóa mọi thao tác thử và nạp lại dữ liệu mẫu?')) DEMO.lamLai(); return }
    S.lg.vai = b.dataset.dmv; S.lg.mode = 'dn'; S.lg.step = 'pin'; S.lg.pin = b.dataset.dmp; S.lg.err = ''; render(); setTimeout(lgTry, 50)
  }, true);
  G.__demoNap = napKho;
})(window);

(function(){
/**
 * JERRY BÁN HÀNG – máy chủ (Google Apps Script)
 * Dán toàn bộ tệp này vào Code.gs của dự án Apps Script gắn với file Google Sheet hệ thống.
 * Lần đầu: chạy hàm caiDatLanDau() trong trình soạn Apps Script (nút ▶ Chạy).
 * Phiên bản: 1.0 (23/12/2026)
 */
const TZ = 'Asia/Ho_Chi_Minh';
const PHIEN_BAN = '1.0';
const SHEETS = {
  CAIDAT: 'Cài đặt', COSO: 'Cơ sở', CA: 'Ca', NV: 'Nhân viên', TK: 'Tài khoản', VIEC: 'Việc mẫu', VS: 'Lịch vệ sinh', SOTAY: 'Sổ tay', KHACH: 'Khách thu COD', KHD: 'Khách lấy hóa đơn',
  LICH: 'Lịch ca', DK: 'Đăng ký ca', CC: 'Chấm công', VC: 'Việc ca', BG: 'Bàn giao', DUYET: 'Duyệt', XN: 'Xin nghỉ',
  TIN: 'Tin nhắn', TP: 'Thưởng phạt', CHOT: 'Chốt tháng', HS: 'Hồ sơ yêu cầu', LOG: 'Log lỗi đăng nhập', NK: 'Nhật ký', LIXI: 'Lì xì', LE: 'Ngày lễ'
};
const COLS = {
  'Cài đặt': ['Khóa', 'Giá trị', 'Ghi chú'],
  'Cơ sở': ['Mã', 'Tên ngắn', 'Tên đầy đủ', 'Vĩ độ', 'Kinh độ', 'Bán kính (m)', 'Vị trí 1', 'Ảnh vị trí 1', 'Vị trí 2', 'Ảnh vị trí 2', 'Vị trí 3', 'Ảnh vị trí 3'],
  'Ca': ['Cơ sở', 'Mã ca', 'Bắt đầu', 'Kết thúc'],
  'Nhân viên': ['Mã', 'Họ tên', 'Vai trò', 'Cơ sở', 'Ngày vào làm', 'Ngày sinh', 'SĐT', 'Lương giờ', 'Ngân hàng', 'Số tài khoản', 'Trạng thái', 'Xếp ca', 'Mật khẩu', 'Chủ tài khoản', 'Ngày nghỉ việc'],
  'Tài khoản': ['Mã', 'PIN băm', 'Muối', 'Mật khẩu tạm', 'Đã đổi', 'Sai liên tiếp', 'Khóa đến', 'Cập nhật', 'Thiết bị', 'Tên thiết bị', 'Ngày đăng ký máy', 'Máy chờ', 'Tên máy chờ', 'Lý do đổi máy', 'Lúc xin đổi', 'Xác nhận thông tin'],
  'Việc mẫu': ['Mã', 'Tên việc', 'Mốc giờ', 'Vai', 'Ca A', 'Ca B', 'Ca C', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN', 'Cần ảnh', 'Số ảnh', 'Ảnh mẫu', 'Đang dùng', 'Người sửa', 'Lúc sửa'],
  'Lịch vệ sinh': ['Thứ', 'Nội dung'],
  'Ngày lễ': ['Ngày', 'Tên ngày lễ', 'Hệ số', 'Ghi chú'],
  'Sổ tay': ['Tên tài liệu', 'Mô tả', 'Link Google Drive', 'Hiện cho nhân viên'],
  'Khách thu COD': ['Tên khách', 'Nhóm', 'Ghi chú', 'Ngày thêm', 'Hiện cho nhân viên'],
  'Khách lấy hóa đơn': ['Tên khách', 'Ghi VAT trên bill', 'In phiếu giao hàng', 'Ghi chú', 'Ngày thêm', 'Hiện cho nhân viên'],
  'Lịch ca': ['Ngày', 'Mã NV', 'Cơ sở', 'Ca', 'Nguồn', 'Cập nhật'],
  'Đăng ký ca': ['Tuần', 'Mã NV', 'Ngày', 'Cơ sở', 'Ca', 'Ghi chú', 'Gửi lúc'],
  'Chấm công': ['Mã dòng', 'Ngày', 'Mã NV', 'Cơ sở', 'Ca', 'Vai', 'Giờ vào', 'Giờ ra', 'Muộn (phút)', 'Sớm (phút)', 'Ảnh vào', 'Ảnh ra', 'GPS vào', 'GPS ra', 'Xin bổ sung (phút)', 'Lý do bổ sung', 'Cảnh báo', 'Ghi chú', 'Vị trí chụp', 'AI vị trí', 'Về sớm (phút)', 'Lý do về sớm', 'Ảnh bổ sung'],
  'Việc ca': ['Ngày', 'Cơ sở', 'Ca', 'Mã việc', 'Trạng thái', 'Ghi chú', 'Người', 'Lúc', 'Ảnh', 'AI điểm', 'AI nhận xét', 'AI trạng thái'],
  'Bàn giao': ['Mã', 'Ngày', 'Cơ sở', 'Ca', 'Người viết', 'Lúc', 'Nội dung', 'Nháp', 'Đã đọc'],
  'Duyệt': ['Loại', 'Mã dòng', 'Mã NV', 'Ngày', 'Ca', 'Số phút', 'Quyết định', 'Giá trị', 'Ghi chú', 'Người duyệt', 'Lúc'],
  'Xin nghỉ': ['Mã', 'Mã NV', 'Ngày', 'Ca', 'Người thay', 'Thay đồng ý', 'Bù ngày', 'Bù ca', 'Lý do', 'Gửi lúc', 'Trạng thái', 'Cho bù', 'Xếp thay', 'Kết quả', 'Người duyệt', 'Lúc duyệt'],
  'Tin nhắn': ['Mã', 'Lúc', 'Người gửi', 'Gửi tới', 'Loại', 'Nội dung', 'Ảnh', 'Trả lời tin', 'Đã đọc'],
  'Thưởng phạt': ['Tháng', 'Mã NV', 'Chuyên cần', 'Ca A', 'Giờ làm', 'Vệ sinh', 'Trả đơn', 'Đi đơn sớm', 'Thưởng khác', 'Phạt', 'Ghi chú', 'Trạng thái', 'Lúc'],
  'Chốt tháng': ['Tháng', 'QL gửi lúc', 'Khóa dữ liệu lúc', 'Gửi LĐ lúc', 'LĐ duyệt lúc', 'LĐ trả lại', 'QL xin mở sổ', 'Lịch tuần chốt', 'Ghi chú'],
  'Hồ sơ yêu cầu': ['Mã', 'Mã NV', 'Mục', 'Nội dung', 'Lúc', 'Trạng thái', 'Dữ liệu', 'Người xử lý', 'Lúc xử lý'],
  'Log lỗi đăng nhập': ['Lúc', 'Vai', 'Mã', 'Mã lỗi', 'Chi tiết', 'Thiết bị', 'Đã xử lý'],
  'Nhật ký': ['Lúc', 'Người', 'Việc', 'Chi tiết'],
  'Lì xì': ['Năm', 'Mã NV', 'Họ tên', 'Lúc', 'Bao số', 'Kết quả', 'Số tiền']
};
const TU_GHI = ['Tài khoản', 'Lịch ca', 'Đăng ký ca', 'Chấm công', 'Việc ca', 'Bàn giao', 'Duyệt', 'Xin nghỉ', 'Tin nhắn', 'Thưởng phạt', 'Chốt tháng', 'Hồ sơ yêu cầu', 'Log lỗi đăng nhập', 'Nhật ký', 'Lì xì'];
const LOI = {
  'DN-01': 'Sai mật khẩu', 'DN-02': 'Tài khoản chưa có hoặc đã nghỉ việc', 'DN-03': 'Tài khoản đang bị khóa tạm do sai nhiều lần',
  'DN-04': 'Hết phiên đăng nhập, cần đăng nhập lại', 'DN-05': 'Lỗi máy chủ'
};

/* ===================== CỔNG API ===================== */
function doGet(e) {
  return json_({ ok: true, app: 'Jerry Bán hàng', v: PHIEN_BAN, now: now_() });
}
function doPost(e) {
  let o = {}; _RC = {};
  try {
    o = JSON.parse(e.postData.contents || '{}');
    const f = API[o.a];
    if (!f) return json_({ ok: false, err: 'Không có thao tác ' + o.a });
    let u = null;
    if (!['dangNhap', 'danhSach', 'ping', 'doiMatKhauDN'].includes(o.a)) {
      u = phien_(o.tk);
      if (!u) return json_({ ok: false, code: 'DN-04', err: LOI['DN-04'] });
    }
    const lock = LockService.getScriptLock();
    const ghi = !['khoiDong', 'ping', 'danhSach', 'veTuyenShip', 'baoLoi', 'ketQuaThang', 'baoCaoNam'].includes(o.a);
    if (ghi) lock.waitLock(20000);
    try { return json_(Object.assign({ ok: true }, f(o, u) || {})); }
    finally { if (ghi) lock.releaseLock(); _RC = null; }
  } catch (err) {
    _RC = null;
    nk_('?', 'LỖI ' + (o.a || ''), String(err && err.stack || err));
    return json_({ ok: false, code: 'DN-05', err: String(err && err.message || err) });
  }
}
function json_(x) { return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON); }

const API = {
  ping: () => ({ now: now_() }),
  danhSach: danhSach_, dangNhap: dangNhap_, capNhatTT: capNhatTT_, doiMatKhau: doiMatKhau_, doiMatKhauDN: doiMatKhauDN_, themNV: themNV_, dangXuat: (o) => { CacheService.getScriptCache().remove('tk_' + o.tk); PropertiesService.getScriptProperties().deleteProperty('tk_' + o.tk); return {}; },
  khoiDong: khoiDong_,
  chamCong: chamCong_, setViec: setViec_, banGiao: banGiao_, docBanGiao: docBanGiao_,
  dangKy: dangKy_, xinNghi: xinNghi_, dongYThay: dongYThay_, guiTin: guiTin_, docTin: docTin_, suaHoSo: suaHoSo_,
  duyet: duyet_, chotTP: chotTP_, guiKT: guiKT_, xinMoSo: xinMoSo_, luuViecMau: luuViecMau_, anhMau: anhMau_,
  luuCoSo: luuCoSo_, xinDoiMay: xinDoiMay_, duyetMay: duyetMay_, xepCa: xepCa_, chotLich: chotLich_, duyetXinNghi: duyetXinNghi_, xuLyHoSo: xuLyHoSo_, capMatKhau: capMatKhau_, moSo: moSo_,
  chotThang: chotThang_, ldDuyet: ldDuyet_, veTuyenShip: veTuyenShip_, lixiCfg: lixiCfg_, lixiBoc: lixiBoc_,
  /* 01/01: app báo lỗi hiển thị → ghi trang Nhật ký để tìm nguyên nhân */
  baoLoi: (o, u) => { nk_(u.id, 'LỖI APP', String(o.t || '').slice(0, 1500)); return {}; },
  xinGioRa: xinGioRa_, ketQuaThang: ketQuaThang_, baoCaoNam: baoCaoNam_
};

/* ===================== TIỆN ÍCH SHEET ===================== */
function ss_() { return SpreadsheetApp.getActive(); }
var _SH = {};
function sh_(n) { if (_SH[n]) return _SH[n]; const s = ss_().getSheetByName(n); if (s) _SH[n] = s; if (!s) throw new Error('Thiếu trang ' + n + '. Chạy caiDatLanDau().'); return s; }
/** Đọc bảng: dòng 1 là tiêu đề. Trả mảng object theo tên cột. */
/* 01/01: mỗi lần gọi máy chủ chỉ đọc mỗi trang 1 lần (trước đây khoiDong đọc lặp ~30 lần, rất chậm). Ghi vào Sheet là xóa bộ nhớ này. */
var _RC = null;
function memoXoa_() { if (_RC) _RC = {}; }
function rows_(n) {
  if (_RC && _RC[n]) return _RC[n].map(o => Object.assign({}, o));
  const s = sh_(n); const v = s.getDataRange().getValues(); const h = v.shift() || [];
  const L = v.filter(r => r.join('') !== '').map((r, i) => { const o = { _r: i + 2 }; h.forEach((k, j) => o[k] = r[j] instanceof Date ? fmtCell_(r[j], k) : r[j]); return o; });
  if (_RC) { _RC[n] = L; return L.map(o => Object.assign({}, o)); }
  return L;
}
function fmtCell_(d, k) {
  if (k === 'Tháng' || k === 'Tuần chốt') return Utilities.formatDate(d, TZ, 'yyyy-MM'); // 28/12: Sheet tiếng Việt hay tự đổi "2027-01" thành ngày
  if (/Giờ|Bắt đầu|Kết thúc/.test(k) && d.getFullYear() < 1901) return Utilities.formatDate(d, TZ, 'HH:mm');
  if (/Lúc|lúc|Cập nhật|Khóa đến/.test(k)) return Utilities.formatDate(d, TZ, 'yyyy-MM-dd HH:mm');
  return Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
}
const HDR = {};
function hdr_(n) { if (!HDR[n]) { const s = sh_(n); HDR[n] = s.getLastColumn() ? s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String) : COLS[n]; } return HDR[n]; }
function chu_(v) { return typeof v === 'string' && (/^\d{4}-\d{2}$/.test(v) || /^\d{1,2}:\d{2}$/.test(v)) ? "'" + v : v; } // giữ "2027-01" là chữ, không để Sheet đổi thành ngày
function add_(n, o) { memoXoa_(); const s = sh_(n); const h = hdr_(n); s.appendRow(h.map(k => !k || o[k] === undefined ? '' : chu_(o[k]))); return s.getLastRow(); }
function set_(n, r, o) { memoXoa_(); const s = sh_(n); const h = hdr_(n); Object.keys(o).forEach(k => { const j = h.indexOf(k); if (j >= 0) s.getRange(r, j + 1).setValue(chu_(o[k])); }); }
function del_(n, r) { memoXoa_(); sh_(n).deleteRow(r); }
function upsert_(n, match, o) { const L = rows_(n).filter(match); if (L.length) { set_(n, L[0]._r, o); return L[0]._r; } return add_(n, o); }
function cfg_(k, d) { const r = rows_(SHEETS.CAIDAT).find(x => x['Khóa'] === k); return r && r['Giá trị'] !== '' ? r['Giá trị'] : d; }
function setCfg_(k, v) { upsert_(SHEETS.CAIDAT, x => x['Khóa'] === k, { 'Khóa': k, 'Giá trị': v }); }
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function hm_() { return Utilities.formatDate(new Date(), TZ, 'HH:mm'); }
function toM_(s) { s = String(s); const p = s.split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
function addD_(d, n) { const t = new Date(d + 'T12:00:00+07:00'); t.setDate(t.getDate() + n); return Utilities.formatDate(t, TZ, 'yyyy-MM-dd'); }
function dow_(d) { return new Date(d + 'T12:00:00+07:00').getDay(); }
function mon_(d) { const w = dow_(d); return addD_(d, w === 0 ? -6 : 1 - w); }
function uid_(p) { return (p || '') + Utilities.getUuid().slice(0, 8); }
function nk_(ai, viec, ct) { try { add_(SHEETS.NK, { 'Lúc': now_(), 'Người': ai, 'Việc': viec, 'Chi tiết': String(ct).slice(0, 4000) }); } catch (e) { } }
/* 27/12: ca bán hàng chỉ có A, B, C. Cùng người, cùng ngày, cùng cơ sở mà có A+B hoặc B+C thì nối thành một ca liền AB / BC / ABC */
/* 28/12: giờ của một ca, kể cả khi một người làm liền nhiều ca (AB = đầu ca A đến cuối ca B) */
function gioCa_(site, ca) {
  const L = rows_(SHEETS.CA).filter(r => r['Cơ sở'] === site); const r1 = L.find(r => r['Mã ca'] === ca); if (r1) return r1;
  const t = String(ca || '').split('').map(c => L.find(r => r['Mã ca'] === c)).filter(Boolean); if (!t.length) return null;
  return { 'Cơ sở': site, 'Mã ca': ca, 'Bắt đầu': t[0]['Bắt đầu'], 'Kết thúc': t[t.length - 1]['Kết thúc'] };
}
function gopLich_(L) {
  const G = {}, out = []; L.forEach(r => { const k = r[0] + '|' + r[1] + '|' + r[2]; (G[k] = G[k] || []).push(r[3]); });
  Object.keys(G).forEach(k => { const [id, d, site] = k.split('|'); const cas = G[k]; const co = ['A', 'B', 'C'].filter(c => cas.indexOf(c) >= 0); const khac = cas.filter(c => ['A', 'B', 'C'].indexOf(c) < 0);
    let run = []; const ra = []; co.forEach(c => { if (run.length && 'ABC'.indexOf(c) !== 'ABC'.indexOf(run[run.length - 1]) + 1) { ra.push(run.join('')); run = []; } run.push(c); }); if (run.length) ra.push(run.join(''));
    ra.concat(khac).forEach(c => out.push([id, d, site, c])); });
  return out;
}
/* 02/01: cột Cơ sở ở trang Nhân viên được ghi "Cả 2" (hoặc "DVN, TC") cho người làm cả hai nơi.
   sitesNV_ = danh sách cơ sở; siteNV_ = cơ sở chính (cơ sở đầu tiên) để các chỗ cũ vẫn chạy. */
function sitesNV_(v) { const s = String(v || '').trim(); const all = rows_(SHEETS.COSO).map(r => String(r['Mã'])).filter(Boolean); if (!s) return []; if (/^c[aả]\s*(2|hai)$/i.test(s) || /^t[aấ]t\s*c[aả]$/i.test(s)) return all.length ? all : ['DVN', 'TC']; const L = s.split(/\s*[,;+\/]\s*|\s+/).filter(x => all.indexOf(x) >= 0 || /^(DVN|TC)$/.test(x)); return L.length ? L : [s]; }
function siteNV_(v) { return sitesNV_(v)[0] || String(v || ''); }
function str_(x) { return x === null || x === undefined ? '' : String(x); }

/* ===================== ĐĂNG NHẬP ===================== */
function vai_(s) { s = String(s || '').toLowerCase(); return s.indexOf('kế') >= 0 || s.indexOf('ke_toan') >= 0 ? 'kt' : s.indexOf('quản') >= 0 || s.indexOf('quan_ly') >= 0 || s.indexOf('lãnh') >= 0 ? 'ql' : 'nv'; }
function danhSach_() {
  return { ds: rows_(SHEETS.NV).filter(r => r['Trạng thái'] !== 'Đã nghỉ').map(r => ({ id: r['Mã'], name: r['Họ tên'], vai: vai_(r['Vai trò']), site: siteNV_(r['Cơ sở']) })) };
}
function bam_(pin, muoi) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, muoi + '|' + pin, Utilities.Charset.UTF_8)); }
function logLoi_(o, code, ct) { add_(SHEETS.LOG, { 'Lúc': now_(), 'Vai': o.vai || '', 'Mã': o.id || '', 'Mã lỗi': code, 'Chi tiết': ct || LOI[code], 'Thiết bị': str_(o.ua).slice(0, 200), 'Đã xử lý': '' }); }
function timNV_(o) {
  const k = String(o.id || '').trim().toUpperCase(); const so = k.replace(/\D/g, '');
  return rows_(SHEETS.NV).find(r => r['Trạng thái'] !== 'Đã nghỉ' && (String(r['Mã']).toUpperCase() === k || (so.length >= 9 && String(r['SĐT']).replace(/\D/g, '').replace(/^84/, '0') === so.replace(/^84/, '0'))));
}
/** Kiểm tra mã + mật khẩu. Mật khẩu đúng nếu khớp mã băm, hoặc khớp ô "Mật khẩu" trong trang Nhân viên (chị sửa tay ô này thì mật khẩu mới có hiệu lực ngay). */
function dungPin_(nv, tk, pin) {
  const tay = str_(nv['Mật khẩu']).trim();
  return { bam: !!(tk && tk['PIN băm'] === bam_(pin, tk['Muối'])), tay: /^\d{6}$/.test(tay) && pin === tay };
}
/** Kiểm tra đăng nhập. Có mã/SĐT thì tìm theo mã; không có thì tìm theo mật khẩu trong vai đã chọn (mật khẩu mỗi người khác nhau). */
function kiemTra_(o) {
  const pin = String(o.pinCu || o.pin || ''); let nv = null, tk = null;
  if (!/^\d{6}$/.test(pin)) return { loi: { ok: false, code: 'DN-01', err: 'Bấm đủ 6 số mật khẩu.' } }; // 30/12: không tính lượt sai khi chưa đủ 6 số
  if (o.id) nv = timNV_(o);
  else {
    const key = 'sai_' + String(o.dev || 'x').slice(0, 40); const C = CacheService.getScriptCache(); const n0 = +(C.get(key) || 0);
    if (n0 >= 10) return { loi: { ok: false, code: 'DN-03', err: 'Nhập sai quá nhiều lần trên máy này. Thử lại sau 15 phút.' } };
    const TK = rows_(SHEETS.TK);
    const ds = rows_(SHEETS.NV).filter(r => r['Trạng thái'] !== 'Đã nghỉ' && (!o.vai || vai_(r['Vai trò']) === o.vai)).filter(r => { const t = TK.find(x => x['Mã'] === r['Mã']); const k = dungPin_(r, t, pin); return k.bam || k.tay; });
    if (ds.length > 1) { logLoi_(o, 'DN-06', ds.map(r => r['Mã']).join(',')); return { loi: { ok: false, code: 'DN-06', err: 'Mật khẩu này trùng với người khác. Báo kế toán cấp lại mật khẩu.' } }; }
    if (!ds.length) { C.put(key, String(n0 + 1), 900); logLoi_(o, 'DN-01', 'Không khớp ai'); return { loi: { ok: false, code: 'DN-01', err: 'Sai mật khẩu' + (n0 + 1 >= 5 ? ' (lần ' + (n0 + 1) + '/10)' : '') + '. Kiểm tra lại vai đã chọn.' } }; }
    C.remove(key); nv = ds[0];
  }
  if (!nv) { logLoi_(o, 'DN-02'); return { loi: { ok: false, code: 'DN-02', err: 'Không có mã hoặc số điện thoại này (hoặc đã nghỉ việc).' } }; }
  if (o.vai && vai_(nv['Vai trò']) !== o.vai) { logLoi_(o, 'DN-02', 'Sai vai'); return { loi: { ok: false, code: 'DN-02', err: 'Hãy chọn đúng vai của bạn.' } }; }
  tk = rows_(SHEETS.TK).find(r => r['Mã'] === nv['Mã']); const tay = str_(nv['Mật khẩu']).trim();
  if (!tk && !/^\d{6}$/.test(tay)) { logLoi_(o, 'DN-02', 'Chưa được cấp mật khẩu'); return { loi: { ok: false, code: 'DN-02', err: 'Chưa được cấp mật khẩu. Nhờ kế toán cấp.' } }; }
  if (tk && tk['Khóa đến'] && tk['Khóa đến'] > now_()) { logLoi_(o, 'DN-03'); return { loi: { ok: false, code: 'DN-03', err: LOI['DN-03'] + ' (đến ' + tk['Khóa đến'] + ')' } }; }
  const k = dungPin_(nv, tk, pin);
  if (!k.bam && !k.tay) {
    if (!tk) { logLoi_(o, 'DN-01'); return { loi: { ok: false, code: 'DN-01', err: 'Sai mật khẩu.' } }; }
    const n = (+tk['Sai liên tiếp'] || 0) + 1; const kh = n >= 5 ? Utilities.formatDate(new Date(Date.now() + 15 * 60000), TZ, 'yyyy-MM-dd HH:mm') : '';
    set_(SHEETS.TK, tk._r, { 'Sai liên tiếp': n, 'Khóa đến': kh }); logLoi_(o, n >= 5 ? 'DN-03' : 'DN-01', 'Sai lần ' + n);
    return { loi: { ok: false, code: n >= 5 ? 'DN-03' : 'DN-01', err: n >= 5 ? 'Sai 5 lần, tài khoản khóa 15 phút. Báo kế toán nếu cần.' : 'Sai mật khẩu (lần ' + n + '/5).' } };
  }
  if (!k.bam) { datPin_(nv['Mã'], pin, true); tk = rows_(SHEETS.TK).find(r => r['Mã'] === nv['Mã']); }
  set_(SHEETS.TK, tk._r, { 'Sai liên tiếp': 0, 'Khóa đến': '' });
  return { nv, tk };
}
/** Mật khẩu đã có người khác cùng vai dùng chưa (để mỗi người một mật khẩu). */
function trungPin_(id, pin) {
  const NV = rows_(SHEETS.NV); const me = NV.find(r => r['Mã'] === id); const v = me ? vai_(me['Vai trò']) : '';
  const TK = rows_(SHEETS.TK);
  return NV.some(r => r['Mã'] !== id && r['Trạng thái'] !== 'Đã nghỉ' && vai_(r['Vai trò']) === v && (k => k.bam || k.tay)(dungPin_(r, TK.find(x => x['Mã'] === r['Mã']), pin)));
}
/** Tạo mật khẩu tạm không trùng ai. */
function pinMoi_(id) { for (let i = 0; i < 50; i++) { const t = String(100000 + Math.floor(Math.random() * 899999)); if (!trungPin_(id, t)) return t; } return String(100000 + Math.floor(Math.random() * 899999)); }
function dangNhap_(o) {
  const k = kiemTra_(o); if (k.loi) return k.loi; const nv = k.nv, tk = k.tk;
  const token = Utilities.getUuid().replace(/-/g, '');
  const u = { id: nv['Mã'], vai: vai_(nv['Vai trò']), xep: String(nv['Xếp ca']).toLowerCase() === 'x', exp: Date.now() + 30 * 864e5 };
  const PS = PropertiesService.getScriptProperties(); try { if (Math.random() < 0.2) { const all = PS.getProperties(); Object.keys(all).forEach(k => { if (/^tk_/.test(k)) { try { if (JSON.parse(all[k]).exp < Date.now()) PS.deleteProperty(k); } catch (e) { PS.deleteProperty(k); } } }); } } catch (e) { } // 30/12: dọn phiên hết hạn để kho thuộc tính không đầy
  PS.setProperty('tk_' + token, JSON.stringify(u));
  CacheService.getScriptCache().put('tk_' + token, JSON.stringify(u), 21600);
  return { tk: token, id: u.id, name: nv['Họ tên'], vai: u.vai, xep: u.xep, doiMK: tk['Đã đổi'] !== true && tk['Đã đổi'] !== 'x' };
}
/** Đổi mật khẩu ngay ở màn đăng nhập: mã + mật khẩu cũ + mật khẩu mới. */
function doiMatKhauDN_(o) { const k = kiemTra_(o); if (k.loi) return k.loi; return doiMatKhau_({ pin: o.pin }, { id: k.nv['Mã'] }); }
/** Kế toán thêm nhân viên mới ngay trong app; trả về mật khẩu tạm. */
function themNV_(o, u) {
  if (u.vai !== 'kt') return { ok: false, err: 'Chỉ kế toán thêm nhân viên.' };
  if (!o.ten) return { ok: false, err: 'Cần họ tên.' };
  const NV = rows_(SHEETS.NV); let ma = String(o.ma || '').trim().toUpperCase();
  if (!ma) { let n = 1; NV.forEach(r => { const m = String(r['Mã']).match(/^BH(\d+)$/); if (m) n = Math.max(n, +m[1] + 1); }); ma = 'BH' + ('00' + n).slice(-3); }
  if (NV.find(r => String(r['Mã']).toUpperCase() === ma)) return { ok: false, err: 'Mã ' + ma + ' đã có.' };
  add_(SHEETS.NV, { 'Mã': ma, 'Họ tên': o.ten, 'Vai trò': 'Nhân viên', 'Cơ sở': o.site || 'DVN', 'Ngày vào làm': o.vao || today_(), 'Ngày sinh': o.sinh || '', 'SĐT': o.sdt || '', 'Lương giờ': +o.luong || 0, 'Trạng thái': 'Đang làm' });
  const t = pinMoi_(ma); datPin_(ma, t, true); nk_(u.id, 'Thêm nhân viên', ma + ' ' + o.ten);
  return { ma, tam: t };
}
function phien_(token) {
  if (!token) return null;
  let s = CacheService.getScriptCache().get('tk_' + token) || PropertiesService.getScriptProperties().getProperty('tk_' + token);
  if (!s) return null; const u = JSON.parse(s); if (u.exp < Date.now()) return null;
  CacheService.getScriptCache().put('tk_' + token, s, 21600); return u;
}
function datPin_(id, pin, tam) {
  const muoi = Utilities.getUuid().slice(0, 12);
  upsert_(SHEETS.TK, r => r['Mã'] === id, { 'Mã': id, 'PIN băm': bam_(String(pin), muoi), 'Muối': muoi, 'Mật khẩu tạm': tam ? String(pin) : '', 'Đã đổi': tam ? '' : 'x', 'Sai liên tiếp': 0, 'Khóa đến': '', 'Cập nhật': now_() });
  const nv = rows_(SHEETS.NV).find(r => r['Mã'] === id); if (nv) set_(SHEETS.NV, nv._r, { 'Mật khẩu': String(pin) });
}
function doiMatKhau_(o, u) {
  const p = String(o.pin || '');
  if (!/^\d{6}$/.test(p)) return { ok: false, err: 'Mật khẩu phải đủ 6 số.' };
  if (/^(\d)\1{5}$/.test(p) || ['123456', '654321', '012345', '123123', '112233'].includes(p)) return { ok: false, err: 'Mật khẩu quá dễ, chọn số khác.' };
  if (trungPin_(u.id, p)) return { ok: false, err: 'Mật khẩu này đã có người dùng, hãy chọn 6 số khác.' };
  datPin_(u.id, p, false); return {};
}
function capMatKhau_(o, u) {
  if (u.vai !== 'kt') return { ok: false, err: 'Chỉ kế toán cấp mật khẩu.' };
  const ids = o.tatCa ? rows_(SHEETS.NV).filter(r => r['Trạng thái'] !== 'Đã nghỉ').map(r => r['Mã']) : [o.id];
  const out = {}; ids.forEach(id => { const t = pinMoi_(id); datPin_(id, t, true); out[id] = t; });
  nk_(u.id, 'Cấp mật khẩu', ids.join(','));
  /* cấp lại mật khẩu thì người đó cũng bị thoát khỏi Tuyến ship */
  let tsLoi = '';
  if (PropertiesService.getScriptProperties().getProperty('TUYEN_SHIP_API')) { const hong = ids.filter(id => !catTuyenShip_(id)); if (hong.length) tsLoi = 'Chưa cắt được Tuyến ship, vào Tuyến ship bấm Cắt giúp (' + hong.join(', ') + ').'; }
  return { tam: out, tsLoi: tsLoi };
}

/* ===================== DỮ LIỆU KHỞI ĐỘNG ===================== */
/* ===== Nút Tuyến ship – theo bản chung 27/12/2026 (vé n2 dùng một lần, mở trong 15 phút, phiên 12 giờ do Tuyến ship giữ) =====
   Thuộc tính tập lệnh: TUYEN_SHIP_LINK (trang Tuyến ship), TUYEN_SHIP_KHOA (Khóa nối app chấm công, ≥ 32 ký tự),
   TUYEN_SHIP_API (link /exec máy chủ Tuyến ship, dùng để cắt phiên khi nghỉ việc / cấp lại mật khẩu).
   Vai: nhân viên 'ban'; quản lý, kế toán, lãnh đạo 'ql'. Mã trong vé: mã bắt đầu BH giữ nguyên, mã khác thêm 'BH_'.
   Không lưu link, không ghi nhật ký. Cài bằng menu Jerry Bán hàng → Cài nút Tuyến ship. */
const APP_TUYEN_SHIP = 'BH_';
function maTuyenShip_(ma) { ma = String(ma || '').trim(); return /^BH/.test(ma) ? ma : APP_TUYEN_SHIP + ma; }
function dangLam_(r) { const t = String(r && r['Trạng thái'] || '').trim(); return !!r && (t === '' || t === 'Đang làm'); }
function linkTuyenShip_(u) {
  const P = PropertiesService.getScriptProperties(), link = String(P.getProperty('TUYEN_SHIP_LINK') || '').trim(), khoa = String(P.getProperty('TUYEN_SHIP_KHOA') || '');
  if (!link || khoa.length < 32 || !u) return '';
  const r = rows_(SHEETS.NV).find(x => x['Mã'] === u.id); if (!dangLam_(r)) return '';
  const vai = u.vai === 'nv' ? 'ban' : 'ql', ma = maTuyenShip_(u.id);
  if (!/^(?:SH|BH)[A-Za-z0-9_-]{1,21}$/.test(ma)) return '';
  const tenGoc = String(r['Tên Tuyến ship'] || r['Họ tên'] || '').trim().slice(0, 30);
  const ten = tenGoc ? Utilities.base64EncodeWebSafe(tenGoc, Utilities.Charset.UTF_8) : '';
  const han = Date.now() + 15 * 60 * 1000, nonce = Utilities.getUuid();
  const noiDung = [vai, ma, han, nonce, ten].join('.');
  const ky = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('noi2.' + noiDung, khoa));
  return link.replace(/#.*$/, '') + '#v=n2-' + noiDung + '.' + ky;
}
function veTuyenShip_(o, u) { return { tuyenShip: linkTuyenShip_(u), luc: Date.now() }; }
/* Báo Tuyến ship cắt mọi phiên của một người (nghỉ việc, cấp lại mật khẩu). Trả true nếu Tuyến ship đã nhận. */
function catTuyenShip_(maNV) {
  const P = PropertiesService.getScriptProperties(), api = String(P.getProperty('TUYEN_SHIP_API') || '').trim(), khoa = String(P.getProperty('TUYEN_SHIP_KHOA') || '');
  if (!api || khoa.length < 32 || !maNV) return false;
  const ma = maTuyenShip_(maNV), han = Date.now();
  const ky = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('chan.' + ma + '.' + han, khoa));
  try {
    const r = UrlFetchApp.fetch(api, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ viec: 'chan', ma: ma, han: han, ky: ky }), muteHttpExceptions: true, followRedirects: true });
    const j = JSON.parse(r.getContentText() || '{}'); return !!j.ok;
  } catch (e) { return false; }
}
/* Trình kích hoạt khi sửa Sheet: đổi ô Trạng thái ở trang Nhân viên khỏi "Đang làm" thì cắt Tuyến ship ngay */
function khiSuaSheet(e) {
  try {
    const sh = e && e.range && e.range.getSheet(); if (!sh || sh.getName() !== SHEETS.NV) return;
    const h = hdr_(SHEETS.NV), jTT = h.indexOf('Trạng thái') + 1, jMa = h.indexOf('Mã') + 1; if (!jTT || !jMa) return;
    const c0 = e.range.getColumn(), c1 = c0 + e.range.getNumColumns() - 1; if (jTT < c0 || jTT > c1) return;
    for (let i = 0; i < e.range.getNumRows(); i++) {
      const row = e.range.getRow() + i; if (row < 2) continue;
      const tt = String(sh.getRange(row, jTT).getValue() || '').trim(), ma = String(sh.getRange(row, jMa).getValue() || '').trim();
      if (ma && tt && tt !== 'Đang làm') { if (catTuyenShip_(ma)) daCat_(ma, true); }
    }
  } catch (x) { }
}
function daCat_(ma, them) { const P = PropertiesService.getScriptProperties(); let d = {}; try { d = JSON.parse(P.getProperty('TS_DA_CAT') || '{}'); } catch (e) { } if (them) d[ma] = now_(); else delete d[ma]; P.setProperty('TS_DA_CAT', JSON.stringify(d)); return d; }
/* Quét mỗi giờ để không sót: ai không còn "Đang làm" mà chưa cắt thì cắt; ai quay lại làm thì bỏ khỏi danh sách đã cắt */
function quetTuyenShip() {
  if (!PropertiesService.getScriptProperties().getProperty('TUYEN_SHIP_API')) return;
  let d = {}; try { d = JSON.parse(PropertiesService.getScriptProperties().getProperty('TS_DA_CAT') || '{}'); } catch (e) { }
  rows_(SHEETS.NV).forEach(r => { const ma = String(r['Mã'] || ''); if (!ma) return; if (!dangLam_(r)) { if (!d[ma] && catTuyenShip_(ma)) d = daCat_(ma, true); } else if (d[ma]) d = daCat_(ma, false); });
}

/* ===== Lịch Ship (chỉ xem): đọc file hệ thống của app Jerry Ship ===== */
// Cài đặt → LINK_SHIP = link Google Sheet "Jerry Ship · Dữ liệu". Tài khoản chạy app Bán hàng phải mở được file đó.
// Đọc trang "Lịch ca" (mỗi dòng 1 tuần, JSON: xep {Mã NV: [7 ô T2..CN, vd "AB"]}, chot = lúc chốt),
// áp các xin nghỉ đã duyệt ở "Lịch ca - Yêu cầu" (người thay, làm bù), tên lấy ở "Nhân sự".
function lichShip_(tu, den) {
  const link = String(cfg_('LINK_SHIP', '') || ''); const m = link.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || link.match(/^([a-zA-Z0-9_-]{20,})$/);
  if (!m) return { loi: 'Chưa dán link file Ship (Cài đặt → LINK_SHIP).', ds: [] };
  const C = CacheService.getScriptCache(), ck = 'ship_' + tu + '_' + den, c0 = C.get(ck); if (c0) return JSON.parse(c0);
  let out;
  try {
    const ss = SpreadsheetApp.openById(m[1]);
    const doc = (ten) => { const sh = ss.getSheetByName(ten); if (!sh || sh.getLastRow() < 2) return []; const v = sh.getDataRange().getValues(); const h = v[0].map(String); return v.slice(1).map(r => { const o = {}; h.forEach((k, i) => o[k] = r[i]); return o; }); };
    const ymd = x => x instanceof Date ? Utilities.formatDate(x, TZ, 'yyyy-MM-dd') : String(x || '').slice(0, 10);
    const ten = {}, hoten = {}; doc('Nhân sự').forEach(r => { if (r['Mã NV']) hoten[r['Mã NV']] = String(r['Họ tên'] || '').trim().split(/\s+/); });
    const dem = {}; Object.values(hoten).forEach(w => { const k = w[w.length - 1]; dem[k] = (dem[k] || 0) + 1; });
    Object.keys(hoten).forEach(ma => { const w = hoten[ma]; ten[ma] = !w[0] ? ma : dem[w[w.length - 1]] > 1 ? w.slice(-2).join(' ') : w[w.length - 1]; }); /* trùng tên thì lấy 2 chữ cuối */
    /* tên gọi ngắn: ưu tiên cột "Tên Tuyến ship" của Ship, rồi bảng TEN_SHIP_GOI ở trang Cài đặt (vd. Quang Huy=Huy lớn; Đình Huy=Huy bé) */
    const goi = {}; String(cfg_('TEN_SHIP_GOI', 'Quang Huy=Huy lớn; Đình Huy=Huy bé')).split(/[;\n]+/).forEach(x => { const p = x.split('='); if (p.length === 2 && p[0].trim()) goi[p[0].trim().toLowerCase()] = p[1].trim(); });
    doc('Nhân sự').forEach(r => { const ma = r['Mã NV']; if (!ma) return; const tts = String(r['Tên Tuyến ship'] || '').trim(); if (tts) { ten[ma] = tts; return; } const ht = String(r['Họ tên'] || '').trim().toLowerCase(); const k = Object.keys(goi).find(g => ht === g || ht.endsWith(' ' + g)); if (k) ten[ma] = goi[k]; });
    const ca = []; doc('Quy định').forEach(r => { const v = Object.keys(r).map(k => String(r[k])); if (v[0] === 'Ca' && /^Ca [A-Z]+$/.test(v[1]) && /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(v[2])) { const g = v[2].split('-').map(x => x.trim()); ca.push([v[1].slice(3), g[0], g[1]]); } });
    if (!ca.length) ca.push(['A', '07:00', '11:00'], ['B', '11:00', '15:00'], ['C', '15:00', '19:00']);
    const set = {}, chua = [];
    doc('Lịch ca').forEach(r => {
      const tuan = ymd(r['Tuần']); if (!tuan || addD_(tuan, 6) < tu || tuan > den) return;
      let d; try { d = JSON.parse(r['Dữ liệu (JSON)'] || '{}'); } catch (e) { return; }
      if (!d.chot || !d.xep) { chua.push(tuan); return; }
      Object.keys(d.xep).forEach(ma => (d.xep[ma] || []).forEach((o, i) => String(o || '').split('').forEach(k => { if (/[A-Z]/.test(k)) set[addD_(tuan, i) + '|' + k + '|' + ma] = 1; })));
    });
    doc('Lịch ca - Yêu cầu').forEach(r => {
      if (String(r['Trạng thái']) !== 'ok') return; let d; try { d = JSON.parse(r['Dữ liệu (JSON)'] || '{}'); } catch (e) { return; }
      if (d.loai !== 'nghi' || !d.ngay || !d.ca) return;
      delete set[d.ngay + '|' + d.ca + '|' + d.ma];
      const thay = d.qlThay || d.thay; if (thay) set[d.ngay + '|' + d.ca + '|' + thay] = 1;
      if (d.bu && d.bu.ngay && d.bu.ca) set[d.bu.ngay + '|' + d.bu.ca + '|' + d.ma] = 1;
    });
    const ds = Object.keys(set).map(k => k.split('|')).filter(x => x[0] >= tu && x[0] <= den).map(x => [x[0], x[1], ten[x[2]] || x[2]]).sort();
    out = { ca, ds, chua, loi: '' };
  } catch (e) { out = { loi: 'Không mở được file Ship: ' + e.message, ds: [] }; }
  try { C.put(ck, JSON.stringify(out), 1200); } catch (e) { }
  return out;
}

function khoiDong_(o, u) {
  const t = today_(); const d0 = addD_(t.slice(0, 8) + '01', -45 > 0 ? 0 : 0); // đầu tháng này
  const tu = (() => { const x = new Date(t + 'T12:00:00+07:00'); x.setMonth(x.getMonth() - (u.vai === 'nv' ? 1 : 2)); return Utilities.formatDate(x, TZ, 'yyyy-MM') + '-01'; })();
  const cuoiThang = (() => { const x = new Date(t + 'T12:00:00+07:00'); x.setMonth(x.getMonth() + 1, 0); return Utilities.formatDate(x, TZ, 'yyyy-MM-dd'); })();
  const den = addD_(t, 21) > cuoiThang ? addD_(t, 21) : cuoiThang; /* 01/01: lấy lịch đến hết tháng để xem trọn tháng */
  const NV = rows_(SHEETS.NV); const me = NV.find(r => r['Mã'] === u.id);
  const staff = NV.filter(r => vai_(r['Vai trò']) === 'nv' && (r['Trạng thái'] !== 'Đã nghỉ')).map(r => ({
    id: r['Mã'], name: r['Họ tên'], site: siteNV_(r['Cơ sở']), sites: sitesNV_(r['Cơ sở']), role: 'Nhân viên bán hàng', start: dmy_(r['Ngày vào làm']), dob: dmy_(r['Ngày sinh']),
    sdt: u.vai === 'nv' && r['Mã'] !== u.id ? '' : str_(r['SĐT']), rate: u.vai === 'nv' && r['Mã'] !== u.id ? 0 : +r['Lương giờ'] || 0,
    bank: r['Mã'] === u.id || u.vai === 'kt' ? str_(r['Ngân hàng']) + ' ' + str_(r['Số tài khoản']) : ''
  }));
  const sites = {}, siteFull = {}, geo = {}, vitri = {}; rows_(SHEETS.COSO).forEach(r => { sites[r['Mã']] = r['Tên ngắn']; siteFull[r['Mã']] = r['Tên đầy đủ']; const td = toaDo_(r['Vĩ độ'], r['Kinh độ']); geo[r['Mã']] = [td.lat, td.lng, +r['Bán kính (m)'] || 100, td.loi || '']; vitri[r['Mã']] = [1, 2, 3].map(i => ({ n: str_(r['Vị trí ' + i]) || 'Vị trí ' + i, img: str_(r['Ảnh vị trí ' + i]) })); });
  const shifts = {}; rows_(SHEETS.CA).forEach(r => { if (/^[ABC]{2,3}$/.test(String(r['Mã ca']))) return; (shifts[r['Cơ sở']] = shifts[r['Cơ sở']] || []).push({ id: r['Mã ca'], s: hmCell_(r['Bắt đầu']), e: hmCell_(r['Kết thúc']) }); });
  const MOC = { 'Đầu ca': 'dau', 'Đơn sáng': 'don', 'Theo đơn': 'theodon', 'Báo cáo': 'bc', 'Vệ sinh': 'vs', 'Cuối ca': 'cuoi' };
  const tasks = rows_(SHEETS.VIEC).filter(r => r['Đang dùng'] !== 'Không' && r['Tên việc']).map(r => ({
    id: r['Mã'], t: r['Tên việc'], m: MOC[r['Mốc giờ']] || 'cuoi', vai: r['Vai'] || 'NV1', ca: (r['Ca A'] ? 'A' : '') + (r['Ca B'] ? 'B' : '') + (r['Ca C'] ? 'C' : ''),
    dow: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((k, i) => r[k] ? i : -1).filter(i => i >= 0), anh: r['Cần ảnh'] === 'Có', nanh: +r['Số ảnh'] || 3, mau: str_(r['Ảnh mẫu']).split(/\s*,\s*/).filter(Boolean), by: str_(r['Người sửa']), at: str_(r['Lúc sửa'])
  }));
  const vsDow = {}; const TH = { 'Chủ nhật': 0, 'Thứ 2': 1, 'Thứ 3': 2, 'Thứ 4': 3, 'Thứ 5': 4, 'Thứ 6': 5, 'Thứ 7': 6 }; rows_(SHEETS.VS).forEach(r => { if (TH[r['Thứ']] !== undefined) vsDow[TH[r['Thứ']]] = r['Nội dung']; });
  const inR = d => d >= tu && d <= den;
  const sch = gopLich_(rows_(SHEETS.LICH).filter(r => inR(r['Ngày'])).map(r => [r['Mã NV'], r['Ngày'], r['Cơ sở'], r['Ca']]));
  const BGS = {}; rows_(SHEETS.BG).forEach(r => { if (r['Nháp'] !== 'x') BGS[r['Ngày'] + '|' + r['Cơ sở'] + '|' + r['Ca']] = 1; }); const nowM = toM_(hm_());
  const att = rows_(SHEETS.CC).filter(r => inR(r['Ngày']) && (u.vai !== 'nv' || r['Mã NV'] === u.id || r['Ngày'] === t)).map(r => ({
    k: r['Mã dòng'], id: r['Mã NV'], d: r['Ngày'], site: r['Cơ sở'], ca: r['Ca'], vai: r['Vai'], in: r['Giờ vào'] ? toM_(hmCell_(r['Giờ vào'])) : null, out: r['Giờ ra'] ? toM_(hmCell_(r['Giờ ra'])) : null,
    late: +r['Muộn (phút)'] || 0, early: +r['Sớm (phút)'] || 0, imgIn: r['Ảnh vào'], imgOut: r['Ảnh ra'], aiVt: str_(r['AI vị trí']), ht: (str_(r['Ghi chú']).match(/Hỗ trợ ca ([A-Za-z0-9]+)/) || [])[1] || '', bs: +r['Xin bổ sung (phút)'] || 0, ly: r['Lý do bổ sung'], som: +r['Về sớm (phút)'] || 0, lySom: str_(r['Lý do về sớm']), imgBs: str_(r['Ảnh bổ sung']), vt: r['Vị trí chụp'], ai: [r['Cảnh báo'], thieuBG_(r, BGS, t, nowM) ? 'Thiếu bàn giao' : '', aiTT_(r), (str_(r['Ghi chú']).match(/Việc chưa xong:[^·]*/) || [''])[0].trim()].filter(Boolean).join(' · ')
  }));
  const vc = rows_(SHEETS.VC).filter(r => r['Ngày'] >= addD_(t, -45)).map(r => ({ d: r['Ngày'], site: r['Cơ sở'], ca: r['Ca'], id: r['Mã việc'], st: r['Trạng thái'], note: r['Ghi chú'], by: r['Người'], at: str_(r['Lúc']).slice(11, 16), img: str_(r['Ảnh']).split(',').filter(Boolean), aiD: r['AI điểm'], aiN: r['AI nhận xét'], aiT: str_(r['AI trạng thái']) }));
  const bg = rows_(SHEETS.BG).filter(r => r['Ngày'] >= addD_(t, -45)).map(r => ({ k: r['Mã'], day: r['Ngày'], site: r['Cơ sở'], ca: r['Ca'], by: r['Người viết'], at: str_(r['Lúc']).slice(11, 16), items: safeJ_(r['Nội dung'], {}), nhap: r['Nháp'] === 'x', read: str_(r['Đã đọc']).split(',').filter(Boolean) }));
  const tin = rows_(SHEETS.TIN).filter(r => r['Lúc'] >= addD_(t, -45) && (u.vai !== 'nv' || r['Gửi tới'] === 'all' || r['Gửi tới'] === u.id || r['Người gửi'] === u.id || str_(r['Gửi tới']).split(',').includes(u.id))).map(r => ({ k: r['Mã'], at: r['Lúc'], from: r['Người gửi'], to: r['Gửi tới'], loai: r['Loại'], t: r['Nội dung'], img: str_(r['Ảnh']).split(',').filter(Boolean), re: r['Trả lời tin'], read: str_(r['Đã đọc']).split(',').filter(Boolean) }));
  const dk = rows_(SHEETS.DK).filter(r => r['Tuần'] >= mon_(addD_(t, -7))).map(r => [r['Mã NV'], r['Ngày'], r['Cơ sở'], r['Ca'], r['Ghi chú'], r['Gửi lúc'], r['Tuần']]);
  const xn = rows_(SHEETS.XN).filter(r => r['Ngày'] >= addD_(t, -30) && (u.vai !== 'nv' || u.xep || r['Mã NV'] === u.id || r['Người thay'] === u.id || r['Xếp thay'] === u.id)).map(r => ({ k: r['Mã'], id: r['Mã NV'], d: r['Ngày'], ca: r['Ca'], thay: r['Người thay'] || r['Xếp thay'] || null, thayOk: r['Thay đồng ý'] === 'x', bu: r['Bù ngày'] ? { d: r['Bù ngày'], ca: r['Bù ca'] } : null, ly: r['Lý do'], at: r['Gửi lúc'], st: r['Trạng thái'] || null, kq: r['Kết quả'] }));
  const TKme = rows_(SHEETS.TK).find(r => r['Mã'] === u.id) || {};
  const out = { now: now_(), today: t, dev: { id: str_(TKme['Thiết bị']), name: str_(TKme['Tên thiết bị']), at: dmy_(TKme['Ngày đăng ký máy']), cho: str_(TKme['Tên máy chờ']) }, me: me ? { id: me['Mã'], name: me['Họ tên'], vai: vai_(me['Vai trò']), site: siteNV_(me['Cơ sở']), sites: sitesNV_(me['Cơ sở']), sdt: str_(me['SĐT']), dob: dmy_(me['Ngày sinh']), start: dmy_(me['Ngày vào làm']), bank: str_(me['Ngân hàng']) + ' ' + str_(me['Số tài khoản']), nh: str_(me['Ngân hàng']), stk: str_(me['Số tài khoản']), chu: str_(me['Chủ tài khoản']), sinh: str_(me['Ngày sinh']).slice(0, 10), ttOk: !!((rows_(SHEETS.TK).find(x => x['Mã'] === u.id) || {})['Xác nhận thông tin']), xep: String(me['Xếp ca']).toLowerCase() === 'x' } : null,
    staff, sites, siteFull, geo, vitri, xepId: (NV.find(r => String(r['Xếp ca']).toLowerCase() === 'x') || {})['Mã'] || '', shifts, tasks, vsDow, sch, att, vc, bg, tin, dk, xn, chot: chotState_(), le: ngayLe_(addD_(t, -62), addD_(t, 400)),
    shipLich: lichShip_(mon_(addD_(t, -14)), addD_(mon_(t), 13)),
    /* Tuyến ship: nhân viên 'ban' (xem, xếp tuyến, duyệt đơn shipper xin); quản lý, kế toán, lãnh đạo 'ql'. Vé 15 phút, app tự lấy vé mới */
    tuyenShip: linkTuyenShip_(u),
    cfg: { traLuong: +cfg_('NGAY_TRA_LUONG', 10), hanQL: +cfg_('HAN_QUAN_LY', 6), hanKT: +cfg_('HAN_KE_TOAN', 8), sotay: soTay_(), khach: khach_(), khd: khachHD_(), tenKhach: String(cfg_('TEN_BANG_KHACH', 'Khách thu COD') || 'Khách thu COD') } };
  /* quản lý (và lãnh đạo) lấy từ trang Nhân viên: app hiện đúng tên trong Sheet, không dùng tên mẫu */
  out.quanLy = NV.filter(r => vai_(r['Vai trò']) === 'ql' && r['Trạng thái'] !== 'Đã nghỉ').map(r => ({ id: r['Mã'], name: str_(r['Họ tên']), role: str_(r['Vai trò']) || 'Quản lý' }));
  if (u.vai !== 'nv') {
    out.duyet = rows_(SHEETS.DUYET).filter(r => r['Ngày'] >= tu).map(r => ({ loai: r['Loại'], k: r['Mã dòng'], st: r['Quyết định'], v: +r['Giá trị'] || 0, note: r['Ghi chú'], by: r['Người duyệt'], at: r['Lúc'] }));
    out.tp = rows_(SHEETS.TP).filter(r => String(r['Tháng']) >= tu.slice(0, 7)).map(r => ({ m: String(r['Tháng']), id: r['Mã NV'], cc: num_(r['Chuyên cần']), caA: num_(r['Ca A']), gl: num_(r['Giờ làm']), vs: num_(r['Vệ sinh']), td: num_(r['Trả đơn']), ds: num_(r['Đi đơn sớm']), khac: num_(r['Thưởng khác']), phat: num_(r['Phạt']), note: r['Ghi chú'], st: r['Trạng thái'] }));
    out.rate = {}; NV.forEach(r => out.rate[r['Mã']] = +r['Lương giờ'] || 0);
  }
  out.myhs = rows_(SHEETS.HS).filter(r => r['Mã NV'] === u.id && (!r['Trạng thái'] || r['Lúc'] >= addD_(t, -14))).map(r => ({ k: r['Mã'], muc: r['Mục'], t: r['Nội dung'], at: r['Lúc'], st: r['Trạng thái'] }));
  if (u.vai === 'kt') {
    out.hs = rows_(SHEETS.HS).filter(r => !r['Trạng thái'] || r['Lúc'] >= addD_(t, -30)).map(r => ({ k: r['Mã'], id: r['Mã NV'], muc: r['Mục'], t: r['Nội dung'], at: r['Lúc'], st: r['Trạng thái'] }));
    const TK = rows_(SHEETS.TK); out.may = TK.filter(x => x['Máy chờ']).map(x => ({ id: x['Mã'], name: str_(x['Tên máy chờ']), cu: str_(x['Tên thiết bị']), at: str_(x['Lúc xin đổi']).slice(11, 16) + ' ' + dmy_(str_(x['Lúc xin đổi']).slice(0, 10)), ly: str_(x['Lý do đổi máy']) })); out.pw = {}; NV.forEach(r => { const x = TK.find(z => z['Mã'] === r['Mã']); out.pw[r['Mã']] = { doi: !!x && (x['Đã đổi'] === 'x' || x['Đã đổi'] === true), tam: x && x['Đã đổi'] !== 'x' ? str_(x['Mật khẩu tạm']) : '', co: !!x }; });
  } else {
    out.duyet = out.duyet || rows_(SHEETS.DUYET).filter(r => r['Mã NV'] === u.id && r['Ngày'] >= tu).map(r => ({ loai: r['Loại'], k: r['Mã dòng'], st: r['Quyết định'], v: +r['Giá trị'] || 0, note: r['Ghi chú'], by: r['Người duyệt'], at: r['Lúc'] }));
  }
  /* 02/01: người đã nghỉ (để Báo cáo đếm "đã nghỉ" theo tháng): cột Ngày nghỉ việc ở trang Nhân viên */
  if (u.vai !== 'nv') { try { out.nghi = NV.filter(r => r['Trạng thái'] === 'Đã nghỉ' && vai_(r['Vai trò']) === 'nv').map(r => { const v = r['Ngày nghỉ việc']; const d = v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : (String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/) ? String(v).replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4}).*/, (x, a, b, c) => c + '-' + ('0' + b).slice(-2) + '-' + ('0' + a).slice(-2)) : String(v || '').slice(0, 10)); return { id: r['Mã'], name: r['Họ tên'], d }; }); } catch (e) { out.nghi = []; } }
  out.lixi = lixiTT_(u);
  /* 01/01 (22h10): tháng đầu tiên có chấm công của người này → app chỉ liệt kê tháng cũ từ tháng đó */
  try { let m0 = ''; rows_(SHEETS.CC).forEach(r => { if (u.vai === 'nv' && r['Mã NV'] !== u.id) return; const v = r['Ngày']; const d = v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v || ''); if (/^\d{4}-\d{2}/.test(d) && (!m0 || d.slice(0, 7) < m0)) m0 = d.slice(0, 7); }); out.thangDau = m0; } catch (e) { out.thangDau = ''; }
  return out;
}
function thieuBG_(r, BGS, t, nowM) {
  const caR = String(r['Ca'] || '').trim() || (str_(r['Ghi chú']).match(/Hỗ trợ ca ([A-Za-z0-9]+)/) || [])[1] || ''; /* 01/01: giờ tự chọn hỗ trợ ca nào thì vẫn phải bàn giao ca đó */
  if (!r['Giờ ra'] || !caR) return false; const ra = toM_(hmCell_(r['Giờ ra'])); const qua = r['Ngày'] < t || nowM - ra >= 60; if (!qua) return false;
  const ca = caR === 'BC' ? ['BC', 'C', 'B'] : [caR]; return !ca.some(c => BGS[r['Ngày'] + '|' + r['Cơ sở'] + '|' + c]);
}
function num_(x) { return x === '' || x === null ? null : +x; }
/** Tài liệu PDF hiện trong Sổ tay: lấy từ trang "Sổ tay" (có link, cột Hiện khác "không"). */
/* 01/01 (23h): bảng tra cứu khách — quản lý/kế toán thêm dòng trong trang "Khách thu COD" là app tự cập nhật.
   5 khách có "Ngày thêm" mới nhất (không ghi ngày thì lấy 5 dòng cuối) được đánh dấu MỚI. */
function khach_() { let L = []; try { const R = rows_(SHEETS.KHACH).filter(r => String(r['Tên khách'] || '').trim() && String(r['Hiện cho nhân viên']).toLowerCase() !== 'không');
  const ng = r => { const v = r['Ngày thêm']; if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd'); const m = String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(v || ''); };
  L = R.map((r, i) => ({ t: String(r['Tên khách']).trim(), n: String(r['Nhóm'] || '').trim(), g: str_(r['Ghi chú']), d: ng(r), i }));
  const moi = L.slice().sort((a, b) => (b.d || '').localeCompare(a.d || '') || b.i - a.i).slice(0, 5); moi.forEach(x => x.moi = 1); L.forEach(x => delete x.i); } catch (e) { } return L; }
/* 01/01 (23h15): bảng Khách lấy hóa đơn: tên, có ghi VAT trên bill không, có in phiếu giao hàng không, ghi chú. 5 khách mới nhất đánh dấu MỚI. */
function khachHD_() { let L = []; try { const co = v => /^(có|co|x|yes|true)$/i.test(String(v === true ? 'x' : v || '').trim());
  const R = rows_(SHEETS.KHD).filter(r => String(r['Tên khách'] || '').trim() && String(r['Hiện cho nhân viên']).toLowerCase() !== 'không');
  const ng = r => { const v = r['Ngày thêm']; if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd'); const m = String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(v || ''); };
  L = R.map((r, i) => ({ t: String(r['Tên khách']).trim(), vat: co(r['Ghi VAT trên bill']) ? 1 : 0, phieu: co(r['In phiếu giao hàng']) ? 1 : 0, g: str_(r['Ghi chú']), d: ng(r), i }));
  L.slice().sort((a, b) => (b.d || '').localeCompare(a.d || '') || b.i - a.i).slice(0, 5).forEach(x => x.moi = 1); L.forEach(x => delete x.i); } catch (e) { } return L; }
function soTay_() { let L = []; try { L = rows_(SHEETS.SOTAY).filter(r => r['Tên tài liệu'] && String(r['Hiện cho nhân viên']).toLowerCase() !== 'không').map(r => [r['Tên tài liệu'], str_(r['Link Google Drive']), r['Mô tả'] || '']); } catch (e) { } return L.length ? L : safeJ_(cfg_('SO_TAY_PDF', '[]'), []); }
function safeJ_(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function dmy_(d) { if (!d) return ''; if (String(d).indexOf('/') >= 0) return String(d); const p = String(d).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(d); }
function hmCell_(v) { if (v instanceof Date) return Utilities.formatDate(v, TZ, 'HH:mm'); const s = String(v); return s.length >= 5 ? s.slice(0, 5) : s; }
function chotState_() {
  const R = {}; rows_(SHEETS.CHOT).forEach(r => R[String(r['Tháng'])] = { ql: r['QL gửi lúc'], khoa: r['Khóa dữ liệu lúc'], gui: r['Gửi LĐ lúc'], ok: r['LĐ duyệt lúc'], back: r['LĐ trả lại'], mo: r['QL xin mở sổ'], lich: r['Lịch tuần chốt'] });
  R.files = { cc: cfg_('FILE_CHAM_CONG_' + today_().slice(0, 4), ''), bl: cfg_('FILE_BANG_LUONG_' + today_().slice(0, 4), '') };
  return R;
}
function chotRow_(m) { const r = rows_(SHEETS.CHOT).find(x => String(x['Tháng']) === m); return r ? r._r : add_(SHEETS.CHOT, { 'Tháng': m }); }
function daKhoa_(ngay) { const m = String(ngay).slice(0, 7); const r = rows_(SHEETS.CHOT).find(x => String(x['Tháng']) === m); return !!(r && (r['Khóa dữ liệu lúc'] || r['LĐ duyệt lúc'])); }

/* ===================== ẢNH (DRIVE) ===================== */
function thuMuc_(ten) {
  let goc = cfg_('THU_MUC_ANH', ''); let root;
  try { root = goc ? DriveApp.getFolderById(goc) : null; } catch (e) { root = null; }
  if (!root) { root = DriveApp.createFolder('Jerry Ban hang - Anh'); setCfg_('THU_MUC_ANH', root.getId()); }
  const it = root.getFoldersByName(ten); return it.hasNext() ? it.next() : root.createFolder(ten);
}
/** Lưu ảnh dạng dataURL vào Drive, trả link xem ảnh. */
function luuAnh_(dataUrl, ten, thu) {
  if (!dataUrl || String(dataUrl).indexOf('base64,') < 0) return str_(dataUrl);
  const m = String(dataUrl).match(/^data:([^;]+);base64,(.*)$/); if (!m) return '';
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], ten + '.jpg');
  const f = thuMuc_(thu || 'Cham cong').createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/thumbnail?id=' + f.getId() + '&sz=w1000';
}
function khoangCach_(a, b) { const R = 6371000, r = x => x * Math.PI / 180; const dLa = r(b[0] - a[0]), dLo = r(b[1] - a[1]); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLo / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(h))); }

/* ===================== NHÂN VIÊN: CHẤM CÔNG ===================== */
function chamCong_(o, u) {
  const tkr = rows_(SHEETS.TK).find(r => r['Mã'] === u.id);
  if (tkr && o.dev) { if (!tkr['Thiết bị']) set_(SHEETS.TK, tkr._r, { 'Thiết bị': o.dev, 'Tên thiết bị': o.devName || '', 'Ngày đăng ký máy': today_() }); else if (tkr['Thiết bị'] !== o.dev) return { ok: false, code: 'TB-01', err: 'Máy này chưa được đăng ký chấm công cho bạn. Vào Tài khoản → Thiết bị chấm công → Xin đổi sang máy này.' }; }
  const t = today_(); const gio = hm_(); const ph = toM_(gio);
  const lich = rows_(SHEETS.LICH).filter(r => r['Mã NV'] === u.id && r['Ngày'] === t);
  const site = o.site; const lg = gopLich_(lich.map(r => [u.id, t, r['Cơ sở'], r['Ca']])); const ca = o.ca || (lg.find(r => r[2] === site) || lg[0] || [])[3] || '';
  const caRow = gioCa_(site, ca);
  const cs = rows_(SHEETS.COSO).find(r => r['Mã'] === site);
  let canh = '';
  if (o.gps && cs && cs['Vĩ độ']) { const kc = khoangCach_([o.gps[0], o.gps[1]], [+cs['Vĩ độ'], +cs['Kinh độ']]); if (kc > (+cs['Bán kính (m)'] || 100)) canh = 'Chấm cách quán ' + kc + ' m'; }
  if (!o.gps) canh = 'Không lấy được vị trí';
  const htTu = o.kind === 'in' && o.ngoai === 'tu' && /^[A-Za-z0-9]{1,4}$/.test(String(o.ht || '')) ? String(o.ht) : ''; /* 01/01: giờ tự chọn hỗ trợ ca nào */
  if (o.kind === 'in' && o.ngoai) canh = [canh, o.ngoai === 'tu' ? 'Ngoài lịch · giờ tự chọn (chờ quản lý duyệt giờ)' : 'Ngoài lịch · tự chọn ca ' + ca].filter(Boolean).join(' · '); /* 01/01 */
  const L = rows_(SHEETS.CC).filter(r => r['Mã NV'] === u.id && r['Ngày'] === t);
  if (o.kind === 'in') {
    if (L.some(r => r['Giờ vào'] && !r['Giờ ra'])) return { ok: false, err: 'Bạn đang trong ca, hãy check-out trước.' };
    const s = caRow ? toM_(hmCell_(caRow['Bắt đầu'])) : null;
    const k = u.id + '|' + t + (L.length ? '|' + (L.length + 1) : '');
    const anh = luuAnh_(o.img, k.replace(/\|/g, '_') + '_vao', 'Cham cong');
    add_(SHEETS.CC, { 'Ghi chú': htTu ? 'Hỗ trợ ca ' + htTu : '', 'Mã dòng': k, 'Ngày': t, 'Mã NV': u.id, 'Cơ sở': site, 'Ca': ca, 'Vai': o.vai || '', 'Giờ vào': gio, 'Muộn (phút)': s !== null && ph > s ? ph - s : 0, 'Sớm (phút)': s !== null && s - ph > 0 ? s - ph : 0, 'Ảnh vào': anh, 'GPS vào': o.gps ? o.gps.join(',') : '', 'Cảnh báo': canh, 'Vị trí chụp': o.vt != null ? +o.vt + 1 : '', 'AI vị trí': anh ? 'chờ' : '' });
    return { k, gio, late: s !== null && ph > s ? ph - s : 0 };
  }
  const r = L.filter(x => x['Giờ vào'] && !x['Giờ ra']).pop();
  if (!r) return { ok: false, err: 'Chưa check-in nên chưa check-out được.' };
  const anh = luuAnh_(o.img, String(r['Mã dòng']).replace(/\|/g, '_') + '_ra', 'Cham cong');
  const som = o.som || null; const anhBs = o.bsImg ? luuAnh_(o.bsImg, String(r['Mã dòng']).replace(/\|/g, '_') + '_bs', 'Cham cong') : '';
  if (o.ghiViec) set_(SHEETS.CC, r._r, { 'Ghi chú': [str_(r['Ghi chú']), 'Việc chưa xong: ' + String(o.ghiViec).slice(0, 300)].filter(Boolean).join(' · ') }); /* 01/01 */
  set_(SHEETS.CC, r._r, { 'Về sớm (phút)': som ? +som.phut || 0 : '', 'Lý do về sớm': som ? [som.ly, som.phep, som.ghi].filter(Boolean).join(' · ') : '', 'Ảnh bổ sung': anhBs, 'Giờ ra': gio, 'Ảnh ra': anh, 'GPS ra': o.gps ? o.gps.join(',') : '', 'Xin bổ sung (phút)': o.bs || '', 'Lý do bổ sung': o.ly || '', 'AI vị trí': anh ? 'chờ ra' : r['AI vị trí'], 'Ghi chú': [r['Ghi chú'], o.vt != null ? 'Ra: vị trí ' + (+o.vt + 1) : ''].filter(Boolean).join(' · '), 'Cảnh báo': [r['Cảnh báo'], canh ? 'Ra: ' + canh : ''].filter(Boolean).join(' · ') });
  return { k: r['Mã dòng'], gio };
}

/* ===================== VIỆC CA ===================== */
function moSua_(u, d, site) {
  const t = today_(); const L = rows_(SHEETS.CC).filter(r => r['Mã NV'] === u.id && r['Ngày'] === d && (!site || r['Cơ sở'] === site));
  if (!L.length) return u.vai !== 'nv' ? '' : (d < t ? 'Ca đã qua, không sửa được.' : '');
  const r = L[L.length - 1]; if (!r['Giờ ra']) return '';
  const qua = d < t || toM_(hm_()) - toM_(hmCell_(r['Giờ ra'])) > 60; return qua ? 'Đã quá 1 giờ sau check-out, ca đã khóa.' : '';
}
function setViec_(o, u) {
  const kh = moSua_(u, o.d, o.site); if (kh) return { ok: false, err: kh };
  const anh = (o.imgs || []).map((x, i) => luuAnh_(x, o.d + '_' + o.site + '_' + o.ca + '_' + o.id + '_' + i, 'Viec ca')).join(',');
  const r = upsert_(SHEETS.VC, x => x['Ngày'] === o.d && x['Cơ sở'] === o.site && x['Ca'] === o.ca && x['Mã việc'] === o.id,
    { 'Ngày': o.d, 'Cơ sở': o.site, 'Ca': o.ca, 'Mã việc': o.id, 'Trạng thái': o.st, 'Ghi chú': o.note || '', 'Người': u.id, 'Lúc': now_(), 'Ảnh': anh, 'AI điểm': '', 'AI nhận xét': '', 'AI trạng thái': anh ? 'chờ' : '' });
  return { anh: anh.split(',').filter(Boolean) };
}
function luuViecMau_(o, u) {
  if (u.vai !== 'ql') return { ok: false, err: 'Chỉ quản lý sửa việc mẫu.' };
  const t = o.t; const MOCN = { dau: 'Đầu ca', don: 'Đơn sáng', theodon: 'Theo đơn', bc: 'Báo cáo', vs: 'Vệ sinh', cuoi: 'Cuối ca' };
  const v = { 'Mã': t.id, 'Tên việc': t.t, 'Mốc giờ': MOCN[t.m] || t.m, 'Vai': t.vai, 'Ca A': t.ca.indexOf('A') >= 0 ? 'x' : '', 'Ca B': t.ca.indexOf('B') >= 0 ? 'x' : '', 'Ca C': t.ca.indexOf('C') >= 0 ? 'x' : '', 'Cần ảnh': t.anh ? 'Có' : 'Không', 'Số ảnh': t.anh ? t.nanh : '', 'Đang dùng': 'Có', 'Người sửa': P_(u.id), 'Lúc sửa': now_() };
  ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].forEach((k, i) => v[k] = (t.dow || []).indexOf(i) >= 0 ? 'x' : '');
  if (t.maus) v['Ảnh mẫu'] = t.maus.map((x, i) => luuAnh_(x, 'mau_' + t.id + '_' + i, 'Anh mau')).join(',');
  upsert_(SHEETS.VIEC, x => x['Mã'] === t.id, v); nk_(u.id, 'Sửa việc mẫu', t.id); return { mau: str_(v['Ảnh mẫu']).split(',').filter(Boolean) };
}
function anhMau_(o, u) { return luuViecMau_({ t: o.t }, u); }

/* ===================== BÀN GIAO ===================== */
function banGiao_(o, u) {
  const kh = moSua_(u, o.d, o.site); if (kh) return { ok: false, err: kh + ' Bàn giao bị ghi là thiếu.' };
  const k = o.d + '|' + o.site + '|' + o.ca;
  /* 01/01: mỗi ca chỉ 1 bàn giao, 1 người viết. Người khác trong ca đã GỬI rồi thì không gửi đè được. */
  const cu = rows_(SHEETS.BG).find(x => x['Mã'] === k);
  if (cu && String(cu['Người viết']) !== String(u.id) && cu['Nháp'] !== 'x') { const nv = rows_(SHEETS.NV).find(x => x['Mã NV'] === cu['Người viết']) || {}; return { ok: false, code: 'BG-DA', err: (nv['Họ tên'] || cu['Người viết']) + ' trong cùng ca đã gửi bàn giao lúc ' + String(cu['Lúc']).slice(11, 16) + '. Mỗi ca chỉ một bàn giao, bạn xem ở Lịch sử bàn giao.' }; }
  if (cu && String(cu['Người viết']) !== String(u.id) && o.nhap) return { k }; /* nháp của người khác: không lưu đè nháp */
  upsert_(SHEETS.BG, x => x['Mã'] === k, { 'Mã': k, 'Ngày': o.d, 'Cơ sở': o.site, 'Ca': o.ca, 'Người viết': u.id, 'Lúc': now_(), 'Nội dung': JSON.stringify(o.items || {}), 'Nháp': o.nhap ? 'x' : '' });
  return { k };
}
function docBanGiao_(o, u) { const r = rows_(SHEETS.BG).find(x => x['Mã'] === o.k); if (r) { const L = str_(r['Đã đọc']).split(',').filter(Boolean); if (L.indexOf(u.id) < 0) { L.push(u.id); set_(SHEETS.BG, r._r, { 'Đã đọc': L.join(',') }); } } return {}; }

/* ===================== LỊCH: ĐĂNG KÝ, XIN NGHỈ ===================== */
function dangKy_(o, u) {
  const tuan = o.tuan; const L = rows_(SHEETS.DK).filter(r => r['Tuần'] === tuan && r['Mã NV'] === u.id).sort((a, b) => b._r - a._r);
  L.forEach(r => del_(SHEETS.DK, r._r));
  if (o.xoa) return {};
  const at = now_(); (o.ds || []).forEach(x => add_(SHEETS.DK, { 'Tuần': tuan, 'Mã NV': u.id, 'Ngày': x[0], 'Cơ sở': x[1], 'Ca': x[2], 'Ghi chú': o.note || '', 'Gửi lúc': at }));
  return { at };
}
function xinNghi_(o, u) {
  const out = []; (o.cas || [o.ca]).forEach((ca, i) => {
    const k = uid_('XN'); const bu = (o.bu || [])[i];
    add_(SHEETS.XN, { 'Mã': k, 'Mã NV': u.id, 'Ngày': o.d, 'Ca': ca, 'Người thay': o.thay || '', 'Bù ngày': bu ? bu.d : '', 'Bù ca': bu ? bu.ca : '', 'Lý do': o.ly || '', 'Gửi lúc': now_() }); out.push(k);
  });
  if (o.thay) guiTinHT_(o.thay, 'Nhắc nhở', P_(u.id) + ' nhờ bạn làm thay ca ' + (o.cas || [o.ca]).join(', ') + ' ngày ' + dmy_(o.d) + '. Mở Lịch để Đồng ý / Không nhận.');
  return { ks: out };
}
function dongYThay_(o, u) {
  const r = rows_(SHEETS.XN).find(x => x['Mã'] === o.k); if (!r) return { ok: false, err: 'Không thấy yêu cầu.' };
  if (o.dongY) { set_(SHEETS.XN, r._r, { 'Thay đồng ý': 'x' }); if (r['Trạng thái'] === 'duyet') apLich_(r['Ngày'], r['Ca'], r['Mã NV'], u.id); }
  else { set_(SHEETS.XN, r._r, { 'Người thay': '', 'Xếp thay': '', 'Thay đồng ý': '' }); guiTinHT_(r['Mã NV'], 'Nhắc nhở', P_(u.id) + ' không nhận làm thay ca ' + r['Ca'] + ' ' + dmy_(r['Ngày']) + '.'); }
  return {};
}
function P_(id) { const r = rows_(SHEETS.NV).find(x => x['Mã'] === id); return r ? r['Họ tên'] : id; }
function apLich_(d, ca, tu, den) {
  const L = rows_(SHEETS.LICH).filter(r => r['Ngày'] === d && r['Mã NV'] === tu && r['Ca'] === ca);
  const site = L.length ? L[0]['Cơ sở'] : siteNV_((rows_(SHEETS.NV).find(r => r['Mã'] === tu) || {})['Cơ sở']);
  L.sort((a, b) => b._r - a._r).forEach(r => del_(SHEETS.LICH, r._r));
  if (den) add_(SHEETS.LICH, { 'Ngày': d, 'Mã NV': den, 'Cơ sở': site, 'Ca': ca, 'Nguồn': 'làm thay', 'Cập nhật': now_() });
}

/* ===================== TIN NHẮN, HỒ SƠ ===================== */
function guiTinHT_(to, loai, t) { const cu = addD_(today_(), -1); if (rows_(SHEETS.TIN).some(r => r['Người gửi'] === 'HT' && String(r['Gửi tới']) === String(to) && r['Nội dung'] === t && String(r['Lúc']) >= cu)) return; /* 28/12: không gửi trùng một thông báo trong 1 ngày */ add_(SHEETS.TIN, { 'Mã': uid_('T'), 'Lúc': now_(), 'Người gửi': 'HT', 'Gửi tới': to, 'Loại': loai, 'Nội dung': t }); }
function guiTin_(o, u) {
  const anh = (o.imgs || []).map((x, i) => luuAnh_(x, 'tin_' + Date.now() + '_' + i, 'Tin nhan')).join(',');
  const k = uid_('T'); add_(SHEETS.TIN, { 'Mã': k, 'Lúc': now_(), 'Người gửi': u.id, 'Gửi tới': u.vai === 'nv' ? (o.to || 'QL') : (o.to || 'all'), 'Loại': o.loai || 'Tin', 'Nội dung': sach_(o.t), 'Ảnh': anh, 'Trả lời tin': o.re || '' });
  return { k, anh: anh.split(',').filter(Boolean) };
}
function sach_(h) { return String(h || '').replace(/<(?!\/?(b|i|br|span)( style="color:#[0-9A-Fa-f]{6}")?\s*\/?>)[^>]*>/g, '').slice(0, 3000); }
function docTin_(o, u) { const R = rows_(SHEETS.TIN); (o.ks || []).forEach(k => { const r = R.find(x => x['Mã'] === k); if (r) { const L = str_(r['Đã đọc']).split(',').filter(Boolean); if (L.indexOf(u.id) < 0) { L.push(u.id); set_(SHEETS.TIN, r._r, { 'Đã đọc': L.join(',') }); } } }); return {}; }
function suaHoSo_(o, u) { add_(SHEETS.HS, { 'Mã': uid_('HS'), 'Mã NV': u.id, 'Mục': o.muc, 'Nội dung': o.t, 'Lúc': now_(), 'Dữ liệu': o.dl ? JSON.stringify(o.dl) : '' }); return {}; }
/** Nhân viên tự cập nhật thông tin chung (họ tên, ngày sinh, SĐT) — không cần kế toán duyệt. */
function capNhatTT_(o, u) {
  const r = rows_(SHEETS.NV).find(x => x['Mã'] === u.id); if (!r) return { ok: false, err: 'Không thấy hồ sơ.' };
  /* 27/12: thông tin chung ô đang trống thì lưu luôn; đã có mà khác thì gửi kế toán duyệt */
  const v = {}; const doi = {}; const ten = String(o.ten || '').trim(), sinh = String(o.sinh || '').trim(), sdt = String(o.sdt || '').replace(/[^\d+]/g, '');
  const cuSinh = r['Ngày sinh'] instanceof Date ? Utilities.formatDate(r['Ngày sinh'], TZ, 'yyyy-MM-dd') : str_(r['Ngày sinh']).slice(0, 10);
  [['Họ tên', ten, str_(r['Họ tên']).trim(), 'ten'], ['Ngày sinh', sinh, cuSinh, 'sinh'], ['SĐT', sdt, str_(r['SĐT']).replace(/[^\d+]/g, ''), 'sdt']].forEach(([k, moi, cu, key]) => {
    if (!moi || moi === cu) return; if (!cu) v[k] = k === 'SĐT' ? "'" + moi : moi; else doi[key] = moi; });
  let guiTT = false;
  if (Object.keys(doi).length) { suaHoSo_({ muc: 'Thông tin chung', t: [doi.ten ? 'Họ tên: ' + doi.ten : '', doi.sinh ? 'Ngày sinh: ' + doi.sinh.split('-').reverse().join('/') : '', doi.sdt ? 'SĐT: ' + doi.sdt : ''].filter(Boolean).join(' · '), dl: { tt: doi } }, u); guiTT = true; }
  /* tài khoản nhận lương (lần đăng nhập đầu): ô đang trống thì lưu luôn; đã có mà khác thì gửi kế toán duyệt */
  let guiKT = false;
  if (o.nh === 'Tiền mặt') { v['Ngân hàng'] = 'Tiền mặt'; v['Số tài khoản'] = ''; }
  else if (o.stk !== undefined && String(o.stk || '').replace(/\s/g, '')) {
    const nh = String(o.nh || '').trim(), stk = String(o.stk).replace(/\s/g, ''), chu = String(o.chu || '').trim().toUpperCase();
    const cu = { nh: str_(r['Ngân hàng']), stk: str_(r['Số tài khoản']).replace(/\s/g, ''), chu: str_(r['Chủ tài khoản']) };
    if (!cu.stk) { v['Ngân hàng'] = nh; v['Số tài khoản'] = "'" + stk; if (hdr_(SHEETS.NV).indexOf('Chủ tài khoản') >= 0) v['Chủ tài khoản'] = chu; }
    else if (cu.stk !== stk || (nh && cu.nh !== nh)) { suaHoSo_({ muc: 'Tài khoản nhận lương', t: nh + ' · ' + stk + ' · ' + chu, dl: { bank: nh, stk: stk, chu: chu } }, u); guiKT = true; }
  }
  set_(SHEETS.NV, r._r, v); nk_(u.id, 'Tự cập nhật thông tin', JSON.stringify(v));
  if (o.xn) { const tk = rows_(SHEETS.TK).find(x => x['Mã'] === u.id); if (tk) set_(SHEETS.TK, tk._r, { 'Xác nhận thông tin': now_() }); }
  return { guiKT: guiKT || guiTT, guiTT: guiTT };
}

/* ===================== QUẢN LÝ ===================== */
function laQL_(u) { if (u.vai !== 'ql') throw new Error('Chỉ quản lý làm được việc này.'); }
function duyet_(o, u) {
  laQL_(u); if (daKhoa_(o.d)) return { ok: false, err: 'Tháng này đã khóa dữ liệu. Xin kế toán mở lại.' };
  if (o.loai === 'ra') { /* 01/01: duyệt giờ ra cho ca quên check-out → ghi Giờ ra vào Chấm công */
    const cc = rows_(SHEETS.CC).find(r => r['Mã dòng'] === o.k); if (!cc) return { ok: false, err: 'Không tìm thấy dòng chấm công.' };
    if (o.st === 'ok') { const v = Math.round(+o.v || 0); if (!(v > 0 && v < 1440)) return { ok: false, err: 'Giờ ra không hợp lệ.' };
      if (v <= toM_(hmCell_(cc['Giờ vào']))) return { ok: false, err: 'Giờ ra phải sau giờ vào.' };
      set_(SHEETS.CC, cc._r, { 'Giờ ra': hmS_(v) }); }
    else if (o.st === 'khong' && !cc['Giờ ra']) { /* không duyệt: ca đó 0 giờ */ }
    guiTinHT_(o.id, 'Hệ thống', o.st === 'ok' ? 'Quản lý đã duyệt giờ ra ' + hmS_(Math.round(+o.v || 0)) + ' cho ca ngày ' + dmy_(o.d) + '.' : 'Quản lý không duyệt giờ ra ca ngày ' + dmy_(o.d) + ': ca đó không được tính giờ.');
  }
  upsert_(SHEETS.DUYET, x => x['Loại'] === o.loai && x['Mã dòng'] === o.k, { 'Loại': o.loai, 'Mã dòng': o.k, 'Mã NV': o.id, 'Ngày': o.d, 'Ca': o.ca || '', 'Số phút': o.phut || '', 'Quyết định': o.st, 'Giá trị': o.v || 0, 'Ghi chú': o.note || '', 'Người duyệt': u.id, 'Lúc': now_() });
  return {};
}
function chotTP_(o, u) {
  laQL_(u); const m = o.m; if (daKhoa_(m + '-01')) return { ok: false, err: 'Tháng ' + m + ' đã khóa dữ liệu.' };
  const c = o.c || {};
  upsert_(SHEETS.TP, x => String(x['Tháng']) === m && x['Mã NV'] === o.id, { 'Tháng': m, 'Mã NV': o.id, 'Chuyên cần': c.cc, 'Ca A': c.caA, 'Giờ làm': c.gl, 'Vệ sinh': c.vs, 'Trả đơn': c.td, 'Đi đơn sớm': c.ds, 'Thưởng khác': c.khac, 'Phạt': c.phat, 'Ghi chú': c.note || '', 'Trạng thái': c.st || 'nhap', 'Lúc': now_() });
  if (c.st === 'chot' && c.note) guiTinHT_(o.id, 'Thông báo', 'Quản lý đã chốt thưởng phạt tháng ' + m + ': ' + c.note);
  return {};
}
function guiKT_(o, u) { laQL_(u); set_(SHEETS.CHOT, chotRow_(o.m), { 'QL gửi lúc': now_() }); return { at: now_() }; }
function xinMoSo_(o, u) { laQL_(u); set_(SHEETS.CHOT, chotRow_(o.m), { 'QL xin mở sổ': now_() }); return {}; }

/* ===================== KẾ TOÁN ===================== */
function laKT_(u) { if (u.vai !== 'kt') throw new Error('Chỉ kế toán làm được việc này.'); }
function laXep_(u) { if (!u.xep) throw new Error('Chỉ nhân viên kiêm xếp ca làm được việc này.'); }
function xepCa_(o, u) {
  laXep_(u); // o.tuan, o.as: {"site|date|ca":[ids]}
  const tuan = o.tuan; const het = addD_(tuan, 6);
  rows_(SHEETS.LICH).filter(r => r['Ngày'] >= tuan && r['Ngày'] <= het).sort((a, b) => b._r - a._r).forEach(r => del_(SHEETS.LICH, r._r));
  const gop = {}; Object.keys(o.as || {}).forEach(k => { const [st, d, ca] = k.split('|'); (o.as[k] || []).forEach(id => { const g = id + '|' + d + '|' + st; (gop[g] = gop[g] || []).push(ca); }); });
  const vals = []; Object.keys(gop).forEach(g => { const [id, d, st] = g.split('|'); let L = gop[g]; if (L.indexOf('B') >= 0 && L.indexOf('C') >= 0) L = L.filter(c => c !== 'B' && c !== 'C').concat(['BC']); L.forEach(ca => vals.push([d, id, st, ca, 'kế toán xếp', now_()])); });
  memoXoa_(); if (vals.length) { const s = sh_(SHEETS.LICH); s.getRange(s.getLastRow() + 1, 1, vals.length, 6).setValues(vals); }
  return { n: vals.length };
}
function chotLich_(o, u) {
  laXep_(u); if (o.as) xepCa_(o, u);
  const m = o.tuan.slice(0, 7); set_(SHEETS.CHOT, chotRow_(m), { 'Lịch tuần chốt': o.mo ? '' : o.tuan + ' ' + now_() });
  if (!o.mo) guiTinHT_('all', 'Thông báo', 'Đã có lịch tuần ' + dmy_(o.tuan) + ' – ' + dmy_(addD_(o.tuan, 6)) + '. Xem ở Lịch → Cả bộ phận.');
  return {};
}
function duyetXinNghi_(o, u) {
  laXep_(u); const r = rows_(SHEETS.XN).find(x => x['Mã'] === o.k); if (!r) return { ok: false, err: 'Không thấy yêu cầu.' };
  if (o.tuChoi) { set_(SHEETS.XN, r._r, { 'Trạng thái': 'tuchoi', 'Kết quả': 'Từ chối', 'Người duyệt': u.id, 'Lúc duyệt': now_() }); guiTinHT_(r['Mã NV'], 'Nhắc nhở', 'Yêu cầu nghỉ ca ' + r['Ca'] + ' ' + dmy_(r['Ngày']) + ' không được duyệt.'); return {}; }
  const thay = r['Thay đồng ý'] === 'x' ? r['Người thay'] : (o.thay && o.thay !== 'khong' ? o.thay : '');
  set_(SHEETS.XN, r._r, { 'Trạng thái': 'duyet', 'Cho bù': o.bu === true ? 'x' : o.bu === false ? 'không' : '', 'Xếp thay': o.thay && o.thay !== 'khong' && r['Thay đồng ý'] !== 'x' ? o.thay : '', 'Kết quả': o.kq || 'Đã duyệt', 'Người duyệt': u.id, 'Lúc duyệt': now_() });
  apLich_(r['Ngày'], r['Ca'], r['Mã NV'], r['Thay đồng ý'] === 'x' ? r['Người thay'] : '');
  if (o.bu === true && r['Bù ngày']) add_(SHEETS.LICH, { 'Ngày': r['Bù ngày'], 'Mã NV': r['Mã NV'], 'Cơ sở': siteNV_((rows_(SHEETS.NV).find(x => x['Mã'] === r['Mã NV']) || {})['Cơ sở']), 'Ca': r['Bù ca'], 'Nguồn': 'làm bù', 'Cập nhật': now_() });
  if (o.thay && o.thay !== 'khong' && r['Thay đồng ý'] !== 'x') guiTinHT_(o.thay, 'Nhắc nhở', 'Người xếp ca xếp bạn làm thay ca ' + r['Ca'] + ' ' + dmy_(r['Ngày']) + '. Mở Lịch để Đồng ý.');
  guiTinHT_(r['Mã NV'], 'Thông báo', 'Đã duyệt nghỉ ca ' + r['Ca'] + ' ' + dmy_(r['Ngày']) + (o.kq ? ' · ' + o.kq : '') + '.');
  return {};
}
/* 28/12: đọc tọa độ cơ sở chịu được cách gõ tay trên Sheet: dấu phẩy thập phân (21,01534), cả cặp trong một ô ("21.015, 105.826"), link Google Maps.
   Ô bị Sheet tự đổi thành ngày (gõ 21.01534 ở Sheet tiếng Việt) thì báo lỗi để kế toán gắn lại trong app. */
function toaDo_(a, b) {
  const so = v => { if (typeof v === 'number') return v; v = String(v == null ? '' : v).trim(); if (!v) return null; if (/^\d{4}-\d{2}-\d{2}/.test(v)) return NaN; if (v.indexOf('.') < 0 && (v.match(/,/g) || []).length === 1) v = v.replace(',', '.'); const n = Number(v); return isFinite(n) ? n : NaN; };
  const cap = v => { const m = String(v || '').match(/(-?\d{1,3}\.\d+)\s*[,; ]\s*(-?\d{1,3}\.\d+)/); return m ? [+m[1], +m[2]] : null; };
  let lat = so(a), lng = so(b);
  if (!(lat > 0) || !(lng > 0)) { const c = cap(a) || cap(b); if (c) { lat = c[0]; lng = c[1]; } }
  const ok = lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && lat !== 0 && lng !== 0 && isFinite(lat) && isFinite(lng);
  if (ok) return { lat: lat, lng: lng };
  const raw = String(a || '') + String(b || '');
  return { lat: null, lng: null, loi: raw ? 'Tọa độ trên Sheet không đọc được (Vĩ độ: ' + String(a) + ' · Kinh độ: ' + String(b) + '). Kế toán gắn lại trong app: Tài khoản → Vị trí cơ sở.' : '' };
}
function luuCoSo_(o, u) {
  laKT_(u); const r = rows_(SHEETS.COSO).find(x => x['Mã'] === o.site); if (!r) return { ok: false, err: 'Không thấy cơ sở ' + o.site };
  const v = { 'Vĩ độ': String(+o.lat), 'Kinh độ': String(+o.lng), 'Bán kính (m)': String(+o.r || 100) }; // ghi chữ có dấu chấm: Sheet tiếng Việt định dạng chữ (@) sẽ đổi số thành "21,01" nếu ghi số
  (o.vt || []).forEach((x, i) => { v['Vị trí ' + (i + 1)] = x.n || ''; if (x.img) v['Ảnh vị trí ' + (i + 1)] = luuAnh_(x.img, 'vitri_' + o.site + '_' + (i + 1), 'Anh mau vi tri'); });
  set_(SHEETS.COSO, r._r, v); nk_(u.id, 'Sửa vị trí cơ sở', o.site); return {};
}
function xinDoiMay_(o, u) { const r = rows_(SHEETS.TK).find(x => x['Mã'] === u.id); if (!r) return { ok: false, err: 'Chưa có tài khoản.' }; set_(SHEETS.TK, r._r, { 'Máy chờ': o.dev, 'Tên máy chờ': o.devName || '', 'Lý do đổi máy': o.ly || '', 'Lúc xin đổi': now_() }); return {}; }
function duyetMay_(o, u) {
  laKT_(u); const r = rows_(SHEETS.TK).find(x => x['Mã'] === o.id); if (!r) return {};
  if (o.dongY) set_(SHEETS.TK, r._r, { 'Thiết bị': r['Máy chờ'], 'Tên thiết bị': r['Tên máy chờ'], 'Ngày đăng ký máy': today_(), 'Máy chờ': '', 'Tên máy chờ': '', 'Lý do đổi máy': '', 'Lúc xin đổi': '' });
  else set_(SHEETS.TK, r._r, { 'Máy chờ': '', 'Tên máy chờ': '', 'Lý do đổi máy': '', 'Lúc xin đổi': '' });
  guiTinHT_(o.id, 'Thông báo', o.dongY ? 'Kế toán đã duyệt đổi máy chấm công sang ' + r['Tên máy chờ'] + '.' : 'Kế toán chưa duyệt đổi máy chấm công. Nhắn kế toán nếu cần.'); return {};
}
function xuLyHoSo_(o, u) {
  laKT_(u); const r = rows_(SHEETS.HS).find(x => x['Mã'] === o.k); if (!r) return {};
  const ok = o.st === 'Đã cập nhật' || o.st === 'dongy';
  set_(SHEETS.HS, r._r, { 'Trạng thái': ok ? 'Đã cập nhật' : 'Không đồng ý', 'Người xử lý': u.id, 'Lúc xử lý': now_() });
  const dl = safeJ_(r['Dữ liệu'], null);
  if (ok && dl && dl.tt) { const nv = rows_(SHEETS.NV).find(x => x['Mã'] === r['Mã NV']); if (nv) { const w = {}; if (dl.tt.ten) w['Họ tên'] = dl.tt.ten; if (dl.tt.sinh) w['Ngày sinh'] = dl.tt.sinh; if (dl.tt.sdt) w['SĐT'] = "'" + dl.tt.sdt; set_(SHEETS.NV, nv._r, w); } }
  if (ok && dl && dl.bank) { const nv = rows_(SHEETS.NV).find(x => x['Mã'] === r['Mã NV']); if (nv) set_(SHEETS.NV, nv._r, { 'Ngân hàng': dl.bank, 'Số tài khoản': "'" + dl.stk, 'Chủ tài khoản': dl.chu || '' }); }
  guiTinHT_(r['Mã NV'], 'Thông báo', ok ? 'Kế toán đã cập nhật ' + r['Mục'] + ' của bạn.' : 'Kế toán không đồng ý thay đổi ' + r['Mục'] + (o.ly ? ': ' + o.ly : '') + '. Nhắn kế toán nếu cần.');
  return {};
}
function moSo_(o, u) { laKT_(u); set_(SHEETS.CHOT, chotRow_(o.m), o.dongY ? { 'QL xin mở sổ': '', 'Khóa dữ liệu lúc': '', 'LĐ duyệt lúc': '', 'Gửi LĐ lúc': '' } : { 'QL xin mở sổ': '' }); return {}; }
/** Kế toán: tạo/cập nhật file, khóa dữ liệu, gửi lãnh đạo, rút lại, mở lại sổ. */
function chotThang_(o, u) {
  laKT_(u); const m = o.m; const r = chotRow_(m);
  if (o.viec === 'tao' || o.viec === 'capNhat') { const f = xuatBaoCao_(m); return { files: f, bl: bangLuong_(m) }; }
  if (o.viec === 'khoa') { xuatBaoCao_(m); set_(SHEETS.CHOT, r, { 'Khóa dữ liệu lúc': now_() }); }
  if (o.viec === 'moKhoa') set_(SHEETS.CHOT, r, { 'Khóa dữ liệu lúc': '' });
  if (o.viec === 'gui') { set_(SHEETS.CHOT, r, { 'Gửi LĐ lúc': now_(), 'LĐ trả lại': '' }); trangThaiFile_(m, 'Chờ lãnh đạo duyệt'); }
  if (o.viec === 'rut') { set_(SHEETS.CHOT, r, { 'Gửi LĐ lúc': '' }); trangThaiFile_(m, 'Kế toán đang sửa'); }
  if (o.viec === 'moSo') { set_(SHEETS.CHOT, r, { 'LĐ duyệt lúc': '', 'Gửi LĐ lúc': '', 'Khóa dữ liệu lúc': '' }); trangThaiFile_(m, 'Đã mở lại sổ'); }
  return { chot: chotState_(), bl: bangLuong_(m) };
}
function ldDuyet_(o, u) {
  laQL_(u); const r = chotRow_(o.m);
  if (o.dongY) { set_(SHEETS.CHOT, r, { 'LĐ duyệt lúc': now_() }); trangThaiFile_(o.m, 'Lãnh đạo đã duyệt · đã khóa'); }
  else { set_(SHEETS.CHOT, r, { 'Gửi LĐ lúc': '', 'LĐ trả lại': o.y || 'Lãnh đạo cần xem lại' }); trangThaiFile_(o.m, 'Lãnh đạo trả lại'); }
  return { chot: chotState_() };
}


/* ===================== LÌ XÌ TẾT (kế toán bật/tắt, chỉ mở dịp Tết âm lịch) =====================
   Cài đặt lưu ở trang Cài đặt: LIXI_BAT (x = bật), LIXI_CFG (JSON). Ai đã nhận ghi ở trang 'Lì xì' (tự ghi, khóa).
   Kế toán thấy mục từ 30 ngày trước Tết đến hết mùng 15. Nhân viên bốc bao từ mùng 1 đến hết mùng 10, mỗi người một lần mỗi năm.
   Cách chia: 'ngaunhien' = theo số suất từng mức, hết suất thì là lời chúc; 'deu' = ai cũng một mức; 'chuc' = chỉ lời chúc. */
const AL_=(()=>{const PI=Math.PI,INT=Math.floor,TZ=7;
function jd(dd,mm,yy){const a=INT((14-mm)/12),y=yy+4800-a,m=mm+12*a-3;let j=dd+INT((153*m+2)/5)+365*y+INT(y/4)-INT(y/100)+INT(y/400)-32045;if(j<2299161)j=dd+INT((153*m+2)/5)+365*y+INT(y/4)-32083;return j}
function fromJd(j){let a,b,c;if(j>2299160){a=j+32044;b=INT((4*a+3)/146097);c=a-INT(b*146097/4)}else{b=0;c=j+32082}const d=INT((4*c+3)/1461),e=c-INT(1461*d/4),m=INT((5*e+2)/153);return[e-INT((153*m+2)/5)+1,m+3-12*INT(m/10),b*100+d-4800+INT(m/10)]}
function newMoon(k){const T=k/1236.85,T2=T*T,T3=T2*T,dr=PI/180;let Jd1=2415020.75933+29.53058868*k+0.0001178*T2-0.000000155*T3;Jd1+=0.00033*Math.sin((166.56+132.87*T-0.009173*T2)*dr);const M=359.2242+29.10535608*k-0.0000333*T2-0.00000347*T3,Mpr=306.0253+385.81691806*k+0.0107306*T2+0.00001236*T3,F=21.2964+390.67050646*k-0.0016528*T2-0.00000239*T3;let C1=(0.1734-0.000393*T)*Math.sin(M*dr)+0.0021*Math.sin(2*dr*M)-0.4068*Math.sin(Mpr*dr)+0.0161*Math.sin(dr*2*Mpr)-0.0004*Math.sin(dr*3*Mpr)+0.0104*Math.sin(dr*2*F)-0.0051*Math.sin(dr*(M+Mpr))-0.0074*Math.sin(dr*(M-Mpr))+0.0004*Math.sin(dr*(2*F+M))-0.0004*Math.sin(dr*(2*F-M))-0.0006*Math.sin(dr*(2*F+Mpr))+0.0010*Math.sin(dr*(2*F-Mpr))+0.0005*Math.sin(dr*(2*Mpr+M));const deltat=T<-11?0.001+0.000839*T+0.0002261*T2-0.00000845*T3-0.000000081*T*T3:-0.000278+0.000265*T+0.000262*T2;return Jd1+C1-deltat}
function nm(k){return INT(newMoon(k)+0.5+TZ/24)}
function sunLong(j){const T=(j-2451545.5-TZ/24)/36525,T2=T*T,dr=PI/180,M=357.52910+35999.05030*T-0.0001559*T2-0.00000048*T*T2,L0=280.46645+36000.76983*T+0.0003032*T2;let DL=(1.914600-0.004817*T-0.000014*T2)*Math.sin(dr*M)+(0.019993-0.000101*T)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M);let L=(L0+DL)*dr;L=L-PI*2*INT(L/(PI*2));return INT(L/PI*6)}
function m11(yy){const off=jd(31,12,yy)-2415021;const k=INT(off/29.530588853);let n=nm(k);if(sunLong(n)>=9)n=nm(k-1);return n}
function leapOff(a11){const k=INT((a11-2415021.076998695)/29.530588853+0.5);let last=0,i=1,arc=sunLong(nm(k+i));do{last=arc;i++;arc=sunLong(nm(k+i))}while(arc!=last&&i<14);return i-1}
function toSolar(ld,lm,ly,leap){let a11,b11;if(lm<11){a11=m11(ly-1);b11=m11(ly)}else{a11=m11(ly);b11=m11(ly+1)}const k=INT(0.5+(a11-2415021.076998695)/29.530588853);let off=lm-11;if(off<0)off+=12;if(b11-a11>365){const lo=leapOff(a11);let lpm=lo-2;if(lpm<0)lpm+=12;if(leap&&lm!=lpm)return null;if(leap||off>=lo)off+=1}const ms=nm(k+off);return fromJd(ms+ld-1)}
return{toSolar}})();
function ngayTet_(y) { const r = AL_.toSolar(1, 1, y, 0); return r[2] + '-' + ('0' + r[1]).slice(-2) + '-' + ('0' + r[0]).slice(-2); }
/* Tết đang tới gần hoặc vừa qua: năm âm lịch, ngày mùng 1, khoảng kế toán thấy mục, khoảng nhân viên bốc bao */
function dipTet_(t) {
  t = t || today_(); let y = +t.slice(0, 4); let tet = ngayTet_(y);
  if (t > addD_(tet, 14)) { y++; tet = ngayTet_(y); }
  const D = { nam: y, tet: tet, ktTu: addD_(tet, -30), ktDen: addD_(tet, 14), nvTu: tet, nvDen: addD_(tet, 9) };
  /* LIXI_THU = x trong Cài đặt: mở thử ngay hôm nay để kiểm tra (xóa dòng này khi chạy thật) */
  if (String(cfg_('LIXI_THU', '')).toLowerCase() === 'x') { if (t < D.ktTu) D.ktTu = t; if (t < D.nvTu) D.nvTu = t; }
  return D;
}
function lixiCfgDoc_() {
  let c = {}; try { c = JSON.parse(cfg_('LIXI_CFG', '{}') || '{}'); } catch (e) { c = {}; }
  return { kieu: ['ngaunhien', 'deu', 'chuc'].includes(c.kieu) ? c.kieu : 'ngaunhien', muc: (c.muc || []).map(x => ({ v: Math.max(0, Math.round(+x.v || 0)), n: Math.max(0, Math.round(+x.n || 0)) })).filter(x => x.v > 0 && x.n > 0), deu: Math.max(0, Math.round(+c.deu || 0)),
    toiThieu: c.toiThieu === undefined || c.toiThieu === '' ? 10000 : Math.max(0, Math.round(+c.toiThieu || 0)), bat: String(cfg_('LIXI_BAT', '')).toLowerCase() === 'x' };
}
function lixiDaNhan_(nam) { return sh_(SHEETS.LIXI).getLastRow() > 1 ? rows_(SHEETS.LIXI).filter(r => String(r['Năm']) === String(nam)) : []; }
/* người nhận: nhân viên và quản lý đang làm (giống app Ship: shipper và quản lý) */
function lixiNguoiNhan_() { return rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv' && r['Trạng thái'] !== 'Đã nghỉ'); }
/* Chia n bao tiền theo tỷ lệ số suất còn lại (giống chiaBao_ của app Ship): mức nào còn suất có ít nhất 1 bao, không vượt số suất còn; dư thì ưu tiên mức nhỏ.
   ds: [{v, con}] → mảng số tiền (có thể ít hơn n nếu hết suất) */
function chiaBao_(ds, n) {
  const L = ds.filter(m => m.con > 0).sort((a, b) => a.v - b.v); if (!L.length) return [];
  const tong = L.reduce((t, m) => t + m.con, 0), k = Math.min(n, tong);
  let a = L.map(m => ({ v: m.v, con: m.con, so: 0, t: k * m.con / tong }));
  if (a.length > k) a = a.slice().sort((x, y) => y.con - x.con || x.v - y.v).slice(0, k).sort((x, y) => x.v - y.v);
  a.forEach(x => x.so = 1); let du = k - a.length;
  while (du > 0) { let b = null; a.forEach(x => { if (x.so < x.con && (!b || x.t - x.so > b.t - b.so + 1e-9)) b = x; }); if (!b) break; b.so++; du--; }
  const out = []; a.forEach(x => { for (let i = 0; i < x.so; i++) out.push(x.v); }); return out;
}
/* 6 bao cho một lượt bốc: ngẫu nhiên theo suất = 5 bao tiền + 1 bao lời chúc; hết suất thì bao tiền về mức tối thiểu (tối thiểu 0 thì thành lời chúc) */
function lixiSauBao_(c, L) {
  if (c.kieu === 'chuc') return Array.from({ length: 6 }, () => ({ k: 'chuc', v: 0 }));
  if (c.kieu === 'deu') return Array.from({ length: 6 }, () => ({ k: 'tien', v: c.deu }));
  const con = c.muc.map(m => ({ v: m.v, con: m.n - L.filter(r => r['Kết quả'] === 'Tiền' && (+r['Số tiền'] || 0) === m.v).length }));
  const tien = chiaBao_(con, 5).map(v => ({ k: 'tien', v }));
  while (tien.length < 5) tien.push(c.toiThieu > 0 ? { k: 'toithieu', v: c.toiThieu } : { k: 'chuc', v: 0 });
  const B = tien.concat([{ k: 'chuc', v: 0 }]);
  for (let i = B.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = B[i]; B[i] = B[j]; B[j] = t; }
  return B;
}
/* gửi kèm khoiDong: nhân viên / quản lý biết có được bốc bao không, đã bốc chưa */
function lixiTT_(u) {
  try {
    const t = today_(), D = dipTet_(t), c = lixiCfgDoc_();
    const mo = c.bat && t >= D.nvTu && t <= D.nvDen && u.vai === 'nv'; /* 01/01: quản lý không nhận lì xì */
    const r = mo ? lixiDaNhan_(D.nam).find(x => x['Mã NV'] === u.id) : null;
    return { nam: D.nam, tet: D.tet, mo: mo, da: r ? { tien: +r['Số tiền'] || 0, bao: +r['Bao số'] || 0, kq: str_(r['Kết quả']), luc: str_(r['Lúc']) } : null, ktHien: u.vai === 'kt' && t >= D.ktTu && t <= D.ktDen };
  } catch (e) { return { mo: false }; }
}
/* kế toán: xem / lưu cài đặt lì xì */
function lixiCfg_(o, u) {
  if (u.vai !== 'kt') throw new Error('Chỉ kế toán cài đặt lì xì.');
  const t = today_(), D = dipTet_(t);
  if (o.luu) {
    if (t < D.ktTu || t > D.ktDen) throw new Error('Mục lì xì chỉ mở từ ' + dmy_(D.ktTu) + ' đến ' + dmy_(D.ktDen) + '.');
    const x = o.luu; const c = { kieu: ['ngaunhien', 'deu', 'chuc'].includes(x.kieu) ? x.kieu : 'ngaunhien', muc: (x.muc || []).map(m => ({ v: Math.round(+m.v || 0), n: Math.round(+m.n || 0) })).filter(m => m.v > 0 && m.n > 0).slice(0, 8), deu: Math.round(+x.deu || 0), toiThieu: Math.max(0, Math.round(+x.toiThieu || 0)) };
    if (c.kieu === 'deu' && !c.deu) throw new Error('Nhập số tiền mỗi người.');
    if (c.kieu === 'ngaunhien' && !c.muc.length) throw new Error('Nhập ít nhất một mức tiền và số suất.');
    setCfg_('LIXI_CFG', JSON.stringify(c)); setCfg_('LIXI_BAT', x.bat ? 'x' : '');
    nk_(u.id, 'Cài đặt lì xì', (x.bat ? 'Bật' : 'Tắt') + ' · ' + JSON.stringify(c));
  }
  const c = lixiCfgDoc_(), L = lixiDaNhan_(D.nam), NV = lixiNguoiNhan_();
  const dung = {}; L.forEach(r => { if (r['Kết quả'] === 'Tiền') { const v = +r['Số tiền'] || 0; dung[v] = (dung[v] || 0) + 1; } });
  return { cfg: c, dip: D, tong: NV.length, nhan: L.map(r => ({ id: r['Mã NV'], ten: r['Họ tên'], at: str_(r['Lúc']), tien: +r['Số tiền'] || 0, kq: str_(r['Kết quả']) })), daChi: L.reduce((s, r) => s + (+r['Số tiền'] || 0), 0), dung: dung };
}
/* nhân viên / quản lý bốc bao: máy chủ dựng 6 bao, người dùng chọn 1, chỉ bao được chọn mới trừ suất; mỗi người một lần mỗi năm */
function lixiBoc_(o, u) {
  const t = today_(), D = dipTet_(t), c = lixiCfgDoc_();
  if (u.vai !== 'nv') throw new Error('Lì xì dành cho nhân viên.');
  if (!c.bat || t < D.nvTu || t > D.nvDen) throw new Error('Lì xì Tết hiện chưa mở.');
  const L = lixiDaNhan_(D.nam); const cu = L.find(r => r['Mã NV'] === u.id);
  const me = rows_(SHEETS.NV).find(r => r['Mã'] === u.id) || {};
  const ngayTet = Math.round((new Date(t + 'T12:00:00') - new Date(D.tet + 'T12:00:00')) / 864e5) + 1;
  if (cu) return { cu: true, tien: +cu['Số tiền'] || 0, kq: str_(cu['Kết quả']), bao: +cu['Bao số'] || 0, ten: me['Họ tên'] || '', ma: u.id, luc: str_(cu['Lúc']).slice(11, 16), mung: ngayTet };
  const B = lixiSauBao_(c, L), i = Math.max(0, Math.min(5, +o.bao || 0)), b = B[i];
  const kq = b.k === 'tien' ? 'Tiền' : b.k === 'toithieu' ? 'Tối thiểu' : 'Lời chúc';
  const luc = now_();
  add_(SHEETS.LIXI, { 'Năm': D.nam, 'Mã NV': u.id, 'Họ tên': me['Họ tên'] || '', 'Lúc': luc, 'Bao số': i + 1, 'Kết quả': kq, 'Số tiền': b.v || 0 });
  return { bao6: B.map(x => ({ k: x.k === 'toithieu' ? 'tien' : x.k, v: x.v })), chon: i, tien: b.v || 0, kq: kq, ten: me['Họ tên'] || '', ma: u.id, luc: String(luc).slice(11, 16), mung: ngayTet };
}


/* ===== 29/12: Ngày lễ (giống app Ship) — trang "Ngày lễ" do kế toán sửa: Ngày · Tên ngày lễ · Hệ số (2 = ×2, 3 = ×3) =====
   Giờ làm ngày lễ được nhân hệ số khi tính lương. Hàm cài đặt điền sẵn các ngày lễ chính của năm nay và năm sau (hệ số 2). */
function heSoLe_(d) { const v = ngayLeMap_()[String(d).slice(0, 10)]; return v ? v.hs : 1; }
let LE_CACHE_ = null;
function ngayLeMap_() { if (LE_CACHE_) return LE_CACHE_; const m = {}; try { rows_(SHEETS.LE).forEach(r => { const d = String(r['Ngày']).replace(/^'/, '').slice(0, 10); const hs = +String(r['Hệ số']).replace(',', '.') || 0; if (/^\d{4}-\d{2}-\d{2}$/.test(d) && hs > 0) m[d] = { ten: str_(r['Tên ngày lễ']), hs: hs }; }); } catch (e) { } LE_CACHE_ = m; return m; }
function ngayLe_(tu, den) { const m = ngayLeMap_(); return Object.keys(m).filter(d => d >= tu && d <= den).sort().map(d => ({ d: d, ten: m[d].ten, hs: m[d].hs })); }
function lePhatSan_(y) {
  const am = (ng, th) => { const r = AL_.toSolar(ng, th, y, 0); return r[2] + '-' + ('0' + r[1]).slice(-2) + '-' + ('0' + r[0]).slice(-2); };
  const tet = am(1, 1);
  return [[y + '-01-01', 'Tết Dương lịch'], [addD_(tet, -1), 'Tết Nguyên đán (30 Tết)'], [tet, 'Tết Nguyên đán (mùng 1)'], [addD_(tet, 1), 'Tết Nguyên đán (mùng 2)'], [addD_(tet, 2), 'Tết Nguyên đán (mùng 3)'],
    [am(10, 3), 'Giỗ Tổ Hùng Vương'], [y + '-04-30', 'Ngày Thống nhất'], [y + '-05-01', 'Quốc tế Lao động'], [y + '-09-02', 'Quốc khánh']];
}
function caiNgayLe_() {
  const s = sh_(SHEETS.LE); if (s.getLastRow() > 1) return 0; const y = +today_().slice(0, 4); const v = [];
  [y, y + 1].forEach(n => lePhatSan_(n).forEach(x => v.push(["'" + x[0], x[1], 2, 'Hệ số 2 = lương ×2. Sửa 3 nếu ×3. Xóa dòng nếu không tính.'])));
  memoXoa_(); s.getRange(2, 1, v.length, 4).setValues(v); return v.length;
}

/* 01/01: cột AI cảnh báo không để trống khi AI chưa thật sự chấm (trước đây trống = tưởng là "đạt") */
function aiTT_(r) {
  if (!str_(r['Ảnh vào'])) return 'Thiếu ảnh check-in';
  if (!r['Giờ ra'] && String(r['Ngày']).slice(0, 10) < today_()) return 'Quên check-out' + (str_(r['Ảnh ra']) ? '' : ' · thiếu ảnh check-out');
  if (r['Giờ ra'] && !str_(r['Ảnh ra'])) return 'Thiếu ảnh check-out';
  const v = str_(r['AI vị trí']);
  if ((v === 'chờ' || v === 'chờ ra') && String(r['Ngày']).slice(0, 10) < today_()) return 'AI chưa chấm ảnh'; /* trong ngày thì chờ AI chạy, không báo */
  if (v === 'không có mẫu') return 'Chưa có ảnh mẫu vị trí (trang Cơ sở), AI chưa so được';
  if (v === 'lỗi') return 'AI lỗi khi chấm ảnh, bấm menu Chấm ảnh AI ngay';
  return '';
}

/* 01/01: nhân viên quên check-out xin giờ ra (trong 3 ngày), chờ quản lý duyệt */
function xinGioRa_(o, u) {
  const t = today_(); const cc = rows_(SHEETS.CC).find(r => r['Mã dòng'] === o.k && r['Mã NV'] === u.id);
  if (!cc) return { ok: false, err: 'Không tìm thấy ca này.' };
  if (cc['Giờ ra']) return { ok: false, err: 'Ca này đã có giờ ra.' };
  const d = String(cc['Ngày']).slice(0, 10); if (d >= t) return { ok: false, err: 'Ca hôm nay thì bấm Check-out như thường.' };
  if (d < addD_(t, -3)) return { ok: false, err: 'Đã quá 3 ngày, không xin giờ ra được nữa. Ca này không được tính giờ.' };
  const v = Math.round(+o.v || 0), vao = toM_(hmCell_(cc['Giờ vào']));
  if (!(v > vao && v < 1440)) return { ok: false, err: 'Giờ ra phải sau giờ vào (' + hmS_(vao) + ').' };
  const ly = String(o.ly || '').trim(); if (!ly) return { ok: false, err: 'Cần ghi lý do.' };
  upsert_(SHEETS.DUYET, x => x['Loại'] === 'ra' && x['Mã dòng'] === o.k, { 'Loại': 'ra', 'Mã dòng': o.k, 'Mã NV': u.id, 'Ngày': d, 'Ca': cc['Ca'] || '', 'Số phút': v - vao, 'Quyết định': 'cho', 'Giá trị': v, 'Ghi chú': ly, 'Người duyệt': '', 'Lúc': now_() });
  return {};
}
/* 02/01: báo cáo Cả năm (quản lý, kế toán, lãnh đạo): 12 tháng của một năm chọn, lấy thẳng từ trang Chấm công.
   Lương: tháng đã khóa lấy bảng lương; tháng chưa khóa tạm tính = giờ × lương giờ. */
function baoCaoNam_(o, u) {
  if (u.vai === 'nv') return { ok: false, err: 'Chỉ quản lý, kế toán xem báo cáo năm.' };
  const y = +o.y || +today_().slice(0, 4); const NV = {}; rows_(SHEETS.NV).forEach(r => NV[r['Mã']] = r); const ch = chotState_();
  const T = [], P = {};
  for (let k = 1; k <= 12; k++) {
    const m = y + '-' + ('0' + k).slice(-2); if (m > today_().slice(0, 7)) { T.push({ k, chua: 1 }); continue; }
    const L = ccThang_(m); const c = ch[m] || {}; let bl = null; if (c.ok || c.khoa) { try { bl = {}; bangLuong_(m).forEach(x => bl[x.id] = +x.tong || 0); } catch (e) { bl = null; } }
    const ids = {}; let n = 0, h = 0, bs = 0, l = 0, lm = 0, lg = 0, ph = 0;
    const tien = r => { const nv = NV[r.id] || {}; const p = (+r.phut || 0) + (+r.bs || 0) + (+r.phutLe || 0); const rg = +nv['Lương giờ'] || 0; if (rg) return Math.round(p / 60 * rg); const lt = +nv['Lương tháng'] || 0; return lt ? Math.round(lt / (+cfg_('NGAY_CONG_CHUAN', 26) || 26)) : 0; }; /* Bếp FULL: lương tháng chia ngày công */
    L.forEach(r => { const p = (+r.phut || 0) + (+r.bs || 0) + (+r.phutLe || 0); ids[r.id] = 1; n++; h += p; bs += +r.bs || 0; if (r.muon > 0) { l++; lm += +r.muon } ph += +r.phatMuon || 0;
      const q = P[r.id] = P[r.id] || { id: r.id, name: r.ten, th: {}, n: 0, h: 0, bs: 0, l: 0, lm: 0, tn: 0 }; q.th[k] = 1; q.n++; q.h += p; q.bs += +r.bs || 0; if (r.muon > 0) { q.l++; q.lm += +r.muon } if (!bl) q.tn += tien(r); });
    if (bl) { Object.keys(bl).forEach(id => { lg += bl[id]; if (P[id]) P[id].tn += bl[id]; }); } else lg = L.reduce((t, r) => t + tien(r), 0);
    T.push({ k, ns: Object.keys(ids).length, n, h: Math.round(h / 6) / 10, bs, l, lm, lg, ph, khoa: !!bl });
  }
  return { y, thang: T, nguoi: Object.keys(P).map(id => Object.assign(P[id], { th: Object.keys(P[id].th).length, h: Math.round(P[id].h / 6) / 10 })) };
}
/* 01/01: kết quả một tháng cũ của một nhân viên (nhân viên chỉ xem của mình) */
function ketQuaThang_(o, u) {
  const m = String(o.m || ''); if (!/^\d{4}-\d{2}$/.test(m)) return { ok: false, err: 'Tháng không hợp lệ.' };
  const id = u.vai === 'nv' ? u.id : String(o.id || u.id);
  const L = ccThang_(m).filter(r => r.id === id);
  const c = (chotState_()[m] || {});
  let bl = null; if (u.vai !== 'nv' && (c.ok || c.khoa)) { /* nhân viên không xem lương */ try { const x = bangLuong_(m).find(r => r.id === id); if (x) bl = { gio: x.gio, gioLe: x.gioLe, luongGio: x.luongGio, thuong: x.thuong, phat: x.phat, tong: x.tong }; } catch (e) { } }
  return { m, khoa: !!(c.ok || c.khoa), ds: L.map(r => ({ d: r.d, ca: r.ca, site: r.site, gioCa: r.gioCa, vao: r.vao, ra: r.ra, phut: r.phut, bs: r.bs, le: r.phutLe, muon: r.muon, som: r.veSom, ghi: r.ghi })), bl };
}

/**
 * BÁO CÁO (bản 25/12/2026, theo mẫu file của đội Ship)
 * Mỗi năm 2 file Google Sheet:
 *  - "Jerry Ban hang · Cham cong YYYY": Tổng năm · Tháng N (lưới ngày theo ký hiệu ca) · Chi tiết tháng N (từng ca).
 *  - "Jerry Ban hang · Luong YYYY": Tổng năm · Phiếu lương · Tháng N (thu nhập, khấu trừ, thực nhận, chuyển khoản).
 * Ô nền vàng nhạt = kế toán điền tay (Thưởng khác, Phạt khác, Ghi chú kế toán). App đọc lại khi bấm "Cập nhật từ Google Sheet".
 */
const XANH = '#3E2216', DAI = '#EADCC8', SOC = '#FAF5EE', KE = '#E2D3BF', VANG = '#FFF8E1', XAM = '#7A6250', HONG = '#FBE9EE', DO = '#A3231A';
const MAU_CA = { A: ['#F2C14E', '#4A2F00'], B: ['#4FB286', '#FFFFFF'], C: ['#5B73C9', '#FFFFFF'], AB: ['#E58A2E', '#FFFFFF'], BC: ['#2E9C9C', '#FFFFFF'], ABC: ['#8A5A3C', '#FFFFFF'] };

/** Số liệu chấm công một tháng: mỗi ca một dòng. */
function ccThang_(m) {
  const CA = {}; rows_(SHEETS.CA).forEach(r => CA[r['Cơ sở'] + '|' + r['Mã ca']] = [toM_(hmCell_(r['Bắt đầu'])), toM_(hmCell_(r['Kết thúc']))]);
  Object.keys(CA).forEach(k => { const st = k.split('|')[0]; ['AB', 'BC', 'ABC'].forEach(g => { const a = CA[st + '|' + g[0]], b = CA[st + '|' + g[g.length - 1]]; if (a && b && !CA[st + '|' + g]) CA[st + '|' + g] = [a[0], b[1]]; }); });
  const D = {}; rows_(SHEETS.DUYET).forEach(r => D[r['Loại'] + '|' + r['Mã dòng']] = r);
  const NV = {}; rows_(SHEETS.NV).forEach(r => NV[r['Mã']] = r);
  return rows_(SHEETS.CC).filter(r => String(r['Ngày']).slice(0, 7) === m && r['Giờ vào']).map(r => {
    const c = CA[r['Cơ sở'] + '|' + r['Ca']] || [toM_(hmCell_(r['Giờ vào'])), toM_(hmCell_(r['Giờ ra'] || r['Giờ vào']))];
    const vao = toM_(hmCell_(r['Giờ vào'])), ra = r['Giờ ra'] ? toM_(hmCell_(r['Giờ ra'])) : null;
    const so = D['som|' + r['Mã dòng']]; const lySom = str_(r['Lý do về sớm']); const veSom = +r['Về sớm (phút)'] || 0;
    const duCa = veSom > 0 && (so ? so['Quyết định'] === 'du' : /^Hết đơn/.test(lySom)); /* 29/12: về sớm vì hết đơn hoặc quản lý cho đủ ca thì tính đến hết ca */
    /* 01/01: không có ca (giờ tự chọn) → chỉ tính phần quản lý duyệt ở mục Bổ sung giờ */
    const khongCa = !String(r['Ca'] || '').trim();
    const trong = khongCa || ra === null ? 0 : Math.max(0, Math.min(duCa ? c[1] : ra, c[1]) - Math.max(vao, c[0]));
    const hs = heSoLe_(r['Ngày']);
    const bs = D['bs|' + r['Mã dòng']]; const bsP = bs && bs['Quyết định'] !== 'khong' ? +bs['Giá trị'] || 0 : 0;
    const mu = D['muon|' + r['Mã dòng']]; const muon = +r['Muộn (phút)'] || 0;
    return { k: r['Mã dòng'], d: String(r['Ngày']).slice(0, 10), id: r['Mã NV'], ten: NV[r['Mã NV']] ? NV[r['Mã NV']]['Họ tên'] : r['Mã NV'], site: r['Cơ sở'], ca: r['Ca'], gioCa: hmS_(c[0]) + '–' + hmS_(c[1]),
      vao: hmS_(vao), ra: ra === null ? '' : hmS_(ra), phut: trong, bs: bsP, hs, phutLe: Math.round((trong + bsP) * (hs - 1)), veSom, lySom, duCa, xinBs: +r['Xin bổ sung (phút)'] || 0, choBs: !!(+r['Xin bổ sung (phút)'] && !bs), muon,
      vaoSom: vao <= c[0] - 10, caA: r['Ca'] === 'A' && vao <= c[0],
      phatMuon: mu && mu['Quyết định'] !== 'mien' ? +mu['Giá trị'] || 0 : 0, ghi: [hs > 1 ? 'Ngày lễ ×' + hs : '', veSom > 0 ? 'Về sớm ' + veSom + 'p' + (duCa ? ' (tính đủ ca)' : '') + (lySom ? ': ' + lySom : '') : '', muon > 0 ? 'Đi muộn ' + muon + 'p' : '', bs && bs['Quyết định'] === 'khong' ? 'Bổ sung không duyệt' : '', r['Cảnh báo'], r['AI vị trí'] && r['AI vị trí'] !== 'khớp' && r['AI vị trí'] !== 'chờ' && r['AI vị trí'] !== 'chờ ra' ? 'Ảnh vị trí: ' + r['AI vị trí'] : ''].filter(Boolean).join(' · ') };
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : a.d < b.d ? -1 : 1);
}
function hmS_(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }

/** Bảng lương tháng (dùng cho app và file). Khoản kế toán điền tay đọc lại từ file bảng lương. */
function bangLuong_(m) {
  const L = ccThang_(m); const NV = rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv');
  const TP = {}; rows_(SHEETS.TP).filter(r => String(r['Tháng']) === m).forEach(r => TP[r['Mã NV']] = r);
  const khac = docKhac_(m);
  return NV.map(r => {
    const id = r['Mã']; const my = L.filter(x => x.id === id); if (!my.length && r['Trạng thái'] === 'Đã nghỉ') return null;
    const phut = my.reduce((t, x) => t + x.phut + x.bs + (x.phutLe || 0), 0); const gioLe = Math.round(my.reduce((t, x) => t + (x.phutLe || 0), 0) / 60 * 100) / 100; const gio = Math.round(phut / 60 * 100) / 100; const rate = +r['Lương giờ'] || 0;
    const t = TP[id] || {}; const n = k => +t[k] || 0;
    const tb = { cc: n('Chuyên cần'), caA: n('Ca A'), gl: n('Giờ làm'), vs: n('Vệ sinh'), td: n('Trả đơn'), ds: n('Đi đơn sớm'), khacQL: n('Thưởng khác') };
    const thuong = tb.cc + tb.caA + tb.gl + tb.vs + tb.td + tb.ds + tb.khacQL;
    const phatMuon = my.reduce((s, x) => s + x.phatMuon, 0), phatQL = n('Phạt'); const phat = phatQL + phatMuon;
    const kh = khac[id] || { t: 0, p: 0, g: '' }; const lg = Math.round(gio * rate);
    const ngay = {}; my.forEach(x => ngay[x.d] = 1);
    return { id, ten: r['Họ tên'], site: r['Cơ sở'], ngay: Object.keys(ngay).length, ca: my.length, gio, gioLe, bsPhut: my.reduce((s, x) => s + x.bs, 0), lanMuon: my.filter(x => x.muon > 0).length, phutMuon: my.reduce((s, x) => s + x.muon, 0),
      rate, luongGio: lg, tb, thuong, phatMuon, phatQL, phat, khacT: kh.t, khacP: kh.p, ghi: kh.g, tpGhi: t['Ghi chú'] || '', bank: str_(r['Ngân hàng']), stk: str_(r['Số tài khoản']),
      tong: lg + thuong - phat + kh.t - kh.p };
  }).filter(Boolean);
}
function fileNam_(loai, nam) {
  const key = (loai === 'cc' ? 'FILE_CHAM_CONG_' : 'FILE_BANG_LUONG_') + nam; let id = cfg_(key, '');
  try { if (id) return SpreadsheetApp.openById(id); } catch (e) { }
  const f = SpreadsheetApp.create((loai === 'cc' ? 'Jerry Ban hang · Cham cong ' : 'Jerry Ban hang · Luong ') + nam);
  try { const file = DriveApp.getFileById(f.getId()); file.moveTo(thuMuc_('Bao cao')); } catch (e) { }
  setCfg_(key, f.getId()); return f;
}
function tenThang_(m) { return 'Tháng ' + (+m.slice(5)); }
/** Đọc 3 cột vàng kế toán đã điền trong file lương (tìm theo tên cột, không theo vị trí). */
function docKhac_(m) {
  const out = {}; const id = cfg_('FILE_BANG_LUONG_' + m.slice(0, 4), ''); if (!id) return out;
  try {
    const f = SpreadsheetApp.openById(id); const s = f.getSheetByName(tenThang_(m)) || f.getSheetByName('T' + (+m.slice(5))); if (!s || s.getLastRow() < 8) return out;
    const V = s.getRange(1, 1, s.getLastRow(), s.getLastColumn()).getValues(); let hr = V.findIndex(r => r.indexOf('Mã NV') >= 0); if (hr < 0) return out;
    const H = V[hr]; const c = k => H.indexOf(k); const cm = c('Mã NV'), ct = c('Thưởng khác'), cp = c('Phạt khác'), cg = c('Ghi chú kế toán');
    V.slice(hr + 1).forEach(r => { if (r[cm] && String(r[cm]).indexOf('TỔNG') < 0) out[r[cm]] = { t: ct >= 0 ? +r[ct] || 0 : 0, p: cp >= 0 ? +r[cp] || 0 : 0, g: cg >= 0 ? r[cg] || '' : '' }; });
  } catch (e) { }
  return out;
}
function cot_(n) { let s = ''; while (n > 0) { const k = (n - 1) % 26; s = String.fromCharCode(65 + k) + s; n = Math.floor((n - 1) / 26); } return s; }
function dauTrang2_(s, tieuDe, moTa, trangThai) {
  s.clear(); s.setHiddenGridlines(true);
  s.getRange(1, 1).setValue(tieuDe).setFontSize(16).setFontWeight('bold').setFontColor(XANH);
  s.getRange(2, 1).setValue(moTa).setFontColor(XAM);
  s.getRange(3, 1).setValue(trangThai).setFontWeight('bold').setFontColor(/KHÓA/.test(trangThai) ? '#1F6B3F' : '#8A4B10');
}
function nhom_(s, r, G) { G.forEach(g => s.getRange(r, g[0], 1, g[1] - g[0] + 1).merge().setValue(g[2]).setBackground(DAI).setFontColor(XANH).setFontWeight('bold').setHorizontalAlignment('center')); }
function tieuDeCot_(s, r, cot) { s.getRange(r, 1, 1, cot.length).setValues([cot]).setBackground(XANH).setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true); s.setRowHeight(r, 38); }
function khung_(s, r, n, c) { if (n < 1) return; s.getRange(r, 1, n, c).setBorder(true, true, true, true, true, true, KE, SpreadsheetApp.BorderStyle.SOLID).setFontSize(10).setVerticalAlignment('middle'); }
function soc_(s, r, n, c) { if (n < 1) return; const rules = []; rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=MOD(ROW(),2)=0').setBackground(SOC).setRanges([s.getRange(r, 1, n, c)]).build()); s.setConditionalFormatRules(rules); }
function trangThaiChot_(m) { const st = rows_(SHEETS.CHOT).find(x => String(x['Tháng']) === m) || {}; return st['LĐ duyệt lúc'] ? '🔒 ĐÃ KHÓA SỔ · lãnh đạo duyệt ' + st['LĐ duyệt lúc'] : st['Gửi LĐ lúc'] ? 'CHỜ LÃNH ĐẠO DUYỆT · gửi ' + st['Gửi LĐ lúc'] : st['Khóa dữ liệu lúc'] ? '🔒 ĐÃ KHÓA DỮ LIỆU ' + st['Khóa dữ liệu lúc'] + ' · kế toán đang kiểm tra' : 'ĐANG LẬP · số liệu tự cập nhật từ app'; }

/** Ghi 2 file của năm cho tháng m. Giữ lại số kế toán đã điền ở cột vàng. */
function xuatBaoCao_(m) {
  const nam = m.slice(0, 4), th = +m.slice(5), ten = tenThang_(m); const tt = trangThaiChot_(m);
  const L = ccThang_(m); const B = bangLuong_(m); const nDay = new Date(+nam, th, 0).getDate();
  const XN = {}; rows_(SHEETS.XN).filter(r => r['Trạng thái'] === 'duyet' && String(r['Ngày']).slice(0, 7) === m).forEach(r => XN[r['Mã NV'] + '|' + String(r['Ngày']).slice(0, 10)] = 1);
  /* ===== FILE CHẤM CÔNG ===== */
  const fc = fileNam_('cc', nam); let s = fc.getSheetByName(ten) || fc.insertSheet(ten);
  dauTrang2_(s, 'BẢNG CHẤM CÔNG THÁNG ' + th + '/' + nam, 'Jerry Bakery · Bộ phận bán hàng · tự động từ app chấm công · cập nhật ' + now_(), 'TRẠNG THÁI: ' + tt);
  const kh = [['A', 'Ca A 06:00–12:00'], ['B', 'Ca B 12:00–17:30'], ['C', 'Ca C 16:00–20:00'], ['AB', 'Làm ca A và ca B (06:00–17:30)'], ['BC', 'Làm ca B và ca C (12:00–20:00)']];
  s.getRange(4, 1).setValue('KÝ HIỆU').setFontWeight('bold').setFontColor(XANH);
  kh.forEach((k, i) => { s.getRange(4, 4 + i * 4).setValue(k[0]).setBackground(MAU_CA[k[0]][0]).setFontColor(MAU_CA[k[0]][1]).setFontWeight('bold').setHorizontalAlignment('center'); s.getRange(4, 5 + i * 4).setValue(k[1]).setFontColor(XAM); });
  [['AC', 'Làm 2 ca trong ngày (ghi liền mã ca)'], ['P', 'Nghỉ có phép, đã duyệt'], ['A', 'Chữ đỏ: ca đó đi muộn'], ['', 'Cột chủ nhật tô hồng · nền vàng: bổ sung giờ chờ duyệt']].forEach((k, i) => { const c = s.getRange(5, 4 + i * 5); c.setValue(k[0]).setHorizontalAlignment('center').setFontWeight('bold'); if (i === 2) c.setFontColor(DO); if (i === 3) c.setBackground(VANG); s.getRange(5, 5 + i * 5).setValue(k[1]).setFontColor(XAM); });
  const c0 = 5, cT = c0 + 31; // cột ngày 1 ở cột E
  const cot = ['STT', 'Mã NV', 'Họ tên', 'Cơ sở'].concat(Array.from({ length: 31 }, (_, i) => i < nDay ? String(i + 1) : '')).concat(['Ngày làm', 'Số ca', 'Giờ làm', 'Bổ sung duyệt (phút)', 'Lần muộn', 'Phút muộn']);
  tieuDeCot_(s, 7, cot);
  const thu = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']; const dw = i => new Date(+nam, th - 1, i + 1).getDay();
  s.getRange(8, 1, 1, cot.length).setValues([['', '', '', ''].concat(Array.from({ length: 31 }, (_, i) => i < nDay ? thu[dw(i)] : '')).concat(['', '', '', '', '', ''])]).setBackground(DAI).setFontColor(XANH).setFontWeight('bold').setHorizontalAlignment('center');
  const NVc = rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv' && (r['Trạng thái'] !== 'Đã nghỉ' || L.some(x => x.id === r['Mã'])));
  const V = [], BG = [], FC = [];
  NVc.forEach((r, i) => {
    const id = r['Mã']; const my = L.filter(x => x.id === id); const row = [i + 1, id, r['Họ tên'], r['Cơ sở']]; const bg = ['', '', '', ''], fc2 = ['', '', '', ''];
    for (let d = 1; d <= 31; d++) {
      const ds = m + '-' + ('0' + d).slice(-2); const ca = my.filter(x => x.d === ds); const cn = d <= nDay && dw(d - 1) === 0;
      row.push(d > nDay ? '' : ca.length ? ca.map(x => x.ca).join('') : XN[id + '|' + ds] ? 'P' : '');
      bg.push(ca.some(x => x.choBs) ? VANG : cn ? HONG : ''); fc2.push(ca.some(x => x.muon > 0) ? DO : '');
    }
    const ng = {}; my.forEach(x => ng[x.d] = 1); const gio = Math.round(my.reduce((t, x) => t + x.phut + x.bs, 0) / 60 * 100) / 100;
    row.push(Object.keys(ng).length, my.length, gio, my.reduce((t, x) => t + x.bs, 0), my.filter(x => x.muon > 0).length, my.reduce((t, x) => t + x.muon, 0));
    V.push(row); BG.push(bg.concat(['', '', '', '', '', ''])); FC.push(fc2.concat(['', '', '', '', '', '']));
  });
  if (V.length) {
    const rg = s.getRange(9, 1, V.length, cot.length); rg.setValues(V); khung_(s, 9, V.length, cot.length);
    rg.setBackgrounds(BG.map(r => r.map(x => x || '#FFFFFF'))); rg.setFontColors(FC.map(r => r.map(x => x || '#2B1A10')));
    s.getRange(9, c0, V.length, 31).setHorizontalAlignment('center').setFontWeight('bold');
    const tr = 9 + V.length; s.getRange(tr, 1, 1, cot.length).setValues([['', '', 'TỔNG', ''].concat(Array.from({ length: 31 }, (_, i) => i < nDay ? '=COUNTIF(' + cot_(c0 + i) + '9:' + cot_(c0 + i) + (tr - 1) + ',"?*")-COUNTIF(' + cot_(c0 + i) + '9:' + cot_(c0 + i) + (tr - 1) + ',"P")' : '')).concat([0, 1, 2, 3, 4, 5].map(k => '=SUM(' + cot_(cT + k) + '9:' + cot_(cT + k) + (tr - 1) + ')'))]).setFontWeight('bold').setBackground(DAI).setHorizontalAlignment('center');
    s.getRange(9, cT + 2, V.length + 1, 1).setNumberFormat('#,##0.00');
  }
  s.setColumnWidth(1, 40); s.setColumnWidth(2, 64); s.setColumnWidth(3, 170); s.setColumnWidth(4, 56); for (let i = 0; i < 31; i++) s.setColumnWidth(c0 + i, 34); [70, 56, 70, 86, 64, 70].forEach((w, i) => s.setColumnWidth(cT + i, w));
  s.setFrozenRows(8); s.setFrozenColumns(3); s.getRange(1, 1, Math.max(9, 9 + V.length), cot.length).setFontFamily('Arial');
  // chi tiết từng ca
  const tc = 'Chi tiết ' + ten.toLowerCase(); let s2 = fc.getSheetByName(tc) || fc.insertSheet(tc);
  dauTrang2_(s2, 'CHI TIẾT TỪNG CA · THÁNG ' + th + '/' + nam, 'Mỗi lần check-in là một dòng · để kế toán đối chiếu giờ vào/ra, bổ sung, đi muộn, ảnh vị trí', 'TRẠNG THÁI: ' + tt);
  nhom_(s2, 6, [[1, 3, 'NGƯỜI · NGÀY'], [4, 6, 'CA'], [7, 9, 'GIỜ CHẤM'], [10, 12, 'TÍNH GIỜ'], [13, 13, 'GHI CHÚ']]);
  const cot2 = ['Mã NV', 'Họ tên', 'Ngày', 'Cơ sở', 'Ca', 'Giờ ca', 'Check-in', 'Check-out', 'Muộn (phút)', 'Bổ sung duyệt (phút)', 'Giờ tính', 'Xin bổ sung (phút)', 'Ghi chú'];
  tieuDeCot_(s2, 7, cot2);
  if (L.length) { s2.getRange(8, 1, L.length, 13).setValues(L.map(x => [x.id, x.ten, x.d.split('-').reverse().join('/'), x.site, x.ca, x.gioCa, x.vao, x.ra, x.muon || '', x.bs || '', Math.round((x.phut + x.bs) / 60 * 100) / 100, x.xinBs || '', x.ghi])); khung_(s2, 8, L.length, 13); soc_(s2, 8, L.length, 13); s2.getRange(8, 11, L.length, 1).setNumberFormat('#,##0.00'); }
  [64, 170, 80, 56, 40, 90, 64, 64, 64, 80, 64, 80, 280].forEach((w, i) => s2.setColumnWidth(i + 1, w)); s2.setFrozenRows(7); s2.setFrozenColumns(3); /* 02/01: khớp ô gộp NGƯỜI · NGÀY (cột 1–3) */
  tongNamCC_(fc, nam);
  /* ===== FILE LƯƠNG ===== */
  const fb = fileNam_('bl', nam); let b = fb.getSheetByName(ten) || fb.insertSheet(ten); const cu = docKhac_(m);
  dauTrang2_(b, 'BẢNG LƯƠNG BÁN HÀNG THÁNG ' + th + '/' + nam, 'Jerry Bakery · Bộ phận bán hàng · trả lương ngày ' + cfg_('NGAY_TRA_LUONG', 10) + '/' + (th === 12 ? 1 : th + 1) + ' · cập nhật ' + now_(), 'TRẠNG THÁI: ' + tt);
  b.getRange(4, 1).setValue('Ô nền vàng nhạt').setBackground(VANG).setFontWeight('bold'); b.getRange(4, 3).setValue('kế toán điền tay (thưởng khác, phạt khác, ghi chú kế toán), rồi bấm "↻ Cập nhật từ Google Sheet" trong app. Các cột khác tự tính, không sửa.').setFontColor(XAM);
  nhom_(b, 6, [[1, 4, 'THÔNG TIN'], [5, 10, 'SỐ LIỆU THÁNG'], [11, 21, 'THU NHẬP'], [22, 25, 'KHẤU TRỪ'], [26, 26, 'THỰC NHẬN'], [27, 28, 'CHUYỂN KHOẢN'], [29, 30, 'GHI CHÚ']]);
  const cb = ['STT', 'Mã NV', 'Họ tên', 'Cơ sở', 'Ngày làm', 'Số ca', 'Giờ làm', 'Bổ sung duyệt (phút)', 'Lần muộn', 'Phút muộn', 'Lương giờ', 'Lương theo giờ', 'Chuyên cần', 'Thưởng ca A', 'Thưởng giờ làm', 'Vệ sinh', 'Trả đơn đúng giờ', 'Đi đơn sớm', 'Thưởng QL khác', 'Thưởng khác', 'Tổng thu nhập', 'Lỗi đi muộn', 'Lỗi khác (QL)', 'Phạt khác', 'Tổng khấu trừ', 'Thực nhận', 'Ngân hàng', 'Số tài khoản', 'Ghi chú quản lý', 'Ghi chú kế toán'];
  tieuDeCot_(b, 7, cb);
  if (B.length) {
    b.getRange(8, 1, B.length, cb.length).setValues(B.map((x, i) => { const r = 8 + i; const k = cu[x.id] || {}; return [i + 1, x.id, x.ten, x.site, x.ngay, x.ca, x.gio, x.bsPhut, x.lanMuon, x.phutMuon, x.rate, '=ROUND(G' + r + '*K' + r + ',0)', x.tb.cc, x.tb.caA, x.tb.gl, x.tb.vs, x.tb.td, x.tb.ds, x.tb.khacQL, k.t || '', '=SUM(L' + r + ':T' + r + ')', x.phatMuon, x.phatQL, k.p || '', '=SUM(V' + r + ':X' + r + ')', '=U' + r + '-Y' + r, x.bank, x.stk ? "'" + x.stk : '', x.tpGhi, k.g || '']; }));
    const tr = 8 + B.length; b.getRange(tr, 1, 1, cb.length).setValues([['', '', 'TỔNG', '', '=SUM(E8:E' + (tr - 1) + ')', '=SUM(F8:F' + (tr - 1) + ')', '=SUM(G8:G' + (tr - 1) + ')', '=SUM(H8:H' + (tr - 1) + ')', '=SUM(I8:I' + (tr - 1) + ')', '=SUM(J8:J' + (tr - 1) + ')', ''].concat(Array.from({ length: 15 }, (_, i) => '=SUM(' + cot_(12 + i) + '8:' + cot_(12 + i) + (tr - 1) + ')')).concat(['', '', '', ''])]).setFontWeight('bold').setBackground(DAI);
    khung_(b, 8, B.length + 1, cb.length); soc_(b, 8, B.length, cb.length);
    b.getRange(8, 7, B.length + 1, 1).setNumberFormat('#,##0.00'); b.getRange(8, 11, B.length + 1, 16).setNumberFormat('#,##0');
    [20, 24, 30].forEach(c => b.getRange(8, c, B.length, 1).setBackground(VANG));
    b.getRange(8, 22, B.length + 1, 4).setFontColor(DO); b.getRange(8, 26, B.length + 1, 1).setFontWeight('bold').setFontColor(XANH);
    const khoa = /KHÓA/.test(tt);
    b.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(p => p.remove());
    const p = b.protect().setDescription(khoa ? 'Đã khóa · không sửa' : 'Tự động · chỉ sửa ô vàng'); if (!khoa) p.setUnprotectedRanges([b.getRange(8, 20, B.length, 1), b.getRange(8, 24, B.length, 1), b.getRange(8, 30, B.length, 1)]); p.setWarningOnly(!khoa);
  }
  [40, 64, 170, 56, 60, 50, 64, 76, 56, 60, 70, 96, 80, 80, 86, 70, 86, 76, 86, 86, 104, 80, 80, 80, 96, 110, 100, 130, 200, 200].forEach((w, i) => b.setColumnWidth(i + 1, w));
  b.setFrozenRows(7); b.setFrozenColumns(4); /* 02/01: khớp ô gộp THÔNG TIN (cột 1–4), cố định 3 cột bị Google báo lỗi */ b.getRange(1, 1, Math.max(9, 9 + B.length), cb.length).setFontFamily('Arial');
  phieuLuong_(fb, nam); tongNamLuong_(fb, nam);
  [fc, fb].forEach(f => { ['Sheet1', 'Trang tính1', 'Trang tính 1'].forEach(n => { const d = f.getSheetByName(n); if (d && f.getSheets().length > 1) f.deleteSheet(d); }); });
  return { cc: fc.getUrl(), bl: fb.getUrl() };
}
function thangCo_(f) { const T = []; for (let i = 1; i <= 12; i++) if (f.getSheetByName('Tháng ' + i)) T.push(i); return T; }
/** Tổng năm chấm công: giờ làm, số ca từng người theo tháng + tổng đội. */
function tongNamCC_(f, nam) {
  const ten = 'Tổng năm ' + nam; let s = f.getSheetByName(ten) || f.insertSheet(ten, 0);
  dauTrang2_(s, 'TỔNG HỢP CHẤM CÔNG NĂM ' + nam, 'Tự lấy từ các trang tháng. Có trang tháng mới là số tự hiện.', '');
  const NV = rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv');
  const khoi = (r0, td, cotSo, nf) => {
    s.getRange(r0, 1).setValue(td).setFontWeight('bold').setFontColor(XANH);
    tieuDeCot_(s, r0 + 1, ['Mã NV', 'Họ tên'].concat(Array.from({ length: 12 }, (_, i) => 'T' + (i + 1))).concat(['Cả năm']));
    const V = NV.map((r, j) => { const rr = r0 + 2 + j; return [r['Mã'], r['Họ tên']].concat(Array.from({ length: 12 }, (_, i) => '=IFERROR(INDEX(INDIRECT("\'Tháng ' + (i + 1) + '\'!' + cotSo + '9:' + cotSo + '300"),MATCH($A' + rr + ',INDIRECT("\'Tháng ' + (i + 1) + '\'!B9:B300"),0)),"")')).concat(['=SUM(C' + rr + ':N' + rr + ')']); });
    if (V.length) { s.getRange(r0 + 2, 1, V.length, 15).setValues(V); const tr = r0 + 2 + V.length; s.getRange(tr, 1, 1, 15).setValues([['TỔNG ĐỘI', ''].concat(Array.from({ length: 13 }, (_, i) => '=SUM(' + cot_(3 + i) + (r0 + 2) + ':' + cot_(3 + i) + (tr - 1) + ')'))]).setFontWeight('bold').setBackground(DAI); khung_(s, r0 + 2, V.length + 1, 15); soc_(s, r0 + 2, V.length, 15); s.getRange(r0 + 2, 3, V.length + 1, 13).setNumberFormat(nf); }
    return r0 + 4 + V.length;
  };
  let r = khoi(5, '1. GIỜ LÀM TỪNG NGƯỜI THEO THÁNG', 'AL', '#,##0.00'); r = khoi(r, '2. SỐ CA TỪNG NGƯỜI THEO THÁNG', 'AK', '#,##0'); khoi(r, '3. SỐ LẦN ĐI MUỘN THEO THÁNG', 'AN', '#,##0');
  s.setColumnWidth(1, 70); s.setColumnWidth(2, 180); for (let i = 3; i <= 15; i++) s.setColumnWidth(i, 62); s.setFrozenColumns(2);
}
/** Phiếu lương: chọn tháng và nhân viên ở 2 ô vàng, phiếu tự đổi theo. */
function phieuLuong_(f, nam) {
  let s = f.getSheetByName('Phiếu lương') || f.insertSheet('Phiếu lương', 1); s.clear(); s.setHiddenGridlines(true);
  const T = thangCo_(f); const thMoi = T.length ? T[T.length - 1] : 1; const NV = rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv' && r['Trạng thái'] !== 'Đã nghỉ').map(r => r['Họ tên']);
  s.getRange('B2').setValue('CHỌN PHIẾU').setFontWeight('bold').setFontColor(XANH);
  s.getRange('B4').setValue('Tháng (' + nam + ')'); s.getRange('C4').setValue('Tháng ' + thMoi).setBackground(VANG).setFontWeight('bold');
  s.getRange('B5').setValue('Nhân viên'); s.getRange('C5').setValue(NV[0] || '').setBackground(VANG).setFontWeight('bold');
  try { s.getRange('C4').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(T.map(i => 'Tháng ' + i), true).build()); if (NV.length) s.getRange('C5').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(NV, true).build()); } catch (e) { }
  s.getRange('B7').setValue('Bấm mũi tên ở 2 ô vàng để đổi tháng / người. Phiếu tự lấy số từ trang tháng.').setFontColor(XAM).setWrap(true);
  s.getRange('F2').setValue('JERRY BAKERY').setFontWeight('bold').setFontSize(14).setFontColor(XANH); s.getRange('F3').setValue('Bộ phận bán hàng').setFontColor(XAM);
  s.getRange('I2').setValue('PHIẾU LƯƠNG').setFontWeight('bold').setFontSize(14).setFontColor(XANH); s.getRange('I3').setFormula('="THÁNG "&SUBSTITUTE(UPPER($C$4),"THÁNG ","")&"/' + nam + '"').setFontWeight('bold').setFontColor('#8A4B10');
  const g = c => 'IFERROR(INDEX(INDIRECT("\'"&$C$4&"\'!' + c + '8:' + c + '300"),MATCH($C$5,INDIRECT("\'"&$C$4&"\'!C8:C300"),0)),"")';
  const dong = [['Họ tên', '=$C$5'], ['Mã nhân viên · Cơ sở', '=' + g('B') + '&" · "&' + g('D')], ['Ngày làm · Số ca · Giờ làm', '=' + g('E') + '&" ngày · "&' + g('F') + '&" ca · "&TEXT(' + g('G') + ',"0.00")&" giờ"'], ['Lần muộn · Phút muộn · Bổ sung', '=' + g('I') + '&" lần · "&' + g('J') + '&" phút muộn · "&' + g('H') + '&" phút bổ sung"'], null,
    ['THU NHẬP'], ['Lương theo giờ', '=' + g('L'), '=' + g('K')], ['Chuyên cần', '=' + g('M')], ['Thưởng ca A', '=' + g('N')], ['Thưởng giờ làm', '=' + g('O')], ['Vệ sinh', '=' + g('P')], ['Trả đơn đúng giờ', '=' + g('Q')], ['Đi đơn sớm', '=' + g('R')], ['Thưởng QL khác', '=' + g('S')], ['Thưởng khác', '=' + g('T')], ['Tổng thu nhập', '=' + g('U')], null,
    ['KHẤU TRỪ'], ['Lỗi đi muộn', '=' + g('V')], ['Lỗi khác (quản lý)', '=' + g('W')], ['Phạt khác', '=' + g('X')], ['Tổng khấu trừ', '=' + g('Y')], null,
    ['THỰC NHẬN', '=' + g('Z')], ['Chuyển khoản', '=' + g('AA') + '&" · "&' + g('AB')], ['Ghi chú', '=TRIM(' + g('AC') + '&" "&' + g('AD') + ')']];
  dong.forEach((d, i) => { const r = 4 + i; if (!d) return; s.getRange(r, 6).setValue(d[0]);
    if (d.length === 1) { s.getRange(r, 6, 1, 6).setBackground(DAI).setFontWeight('bold').setFontColor(XANH); return }
    s.getRange(r, 7).setFormula(d[1]); if (d[2]) s.getRange(r, 9).setFormula('="(giá "&TEXT(' + d[2].slice(1) + ',"#,##0")&"đ/giờ)"').setFontColor(XAM);
    if (i >= 6) s.getRange(r, 7).setNumberFormat('#,##0').setHorizontalAlignment('right');
    if (/^Tổng|THỰC NHẬN/.test(d[0])) s.getRange(r, 6, 1, 2).setFontWeight('bold');
    if (d[0] === 'THỰC NHẬN') { s.getRange(r, 6, 1, 6).setBackground(XANH).setFontColor('#FFFFFF'); s.getRange(r, 7).setFontColor('#F2C14E').setFontSize(13); }
    if (/Lỗi|Phạt|khấu/.test(d[0])) s.getRange(r, 7).setFontColor(DO);
  });
  s.getRange(4, 6, dong.length, 6).setBorder(true, true, true, true, false, true, KE, SpreadsheetApp.BorderStyle.SOLID);
  s.setColumnWidth(1, 16); s.setColumnWidth(2, 110); s.setColumnWidth(3, 170); s.setColumnWidth(4, 16); s.setColumnWidth(5, 16); s.setColumnWidth(6, 200); s.setColumnWidth(7, 220); s.setColumnWidth(9, 150);
  s.getRange(1, 1, 40, 12).setFontFamily('Arial');
}
/** Tổng năm lương: ô số tóm tắt, thực nhận từng người theo tháng, tổng đội theo tháng. */
function tongNamLuong_(f, nam) {
  const ten = 'Tổng năm ' + nam; let s = f.getSheetByName(ten) || f.insertSheet(ten, 0);
  dauTrang2_(s, 'TỔNG HỢP LƯƠNG NĂM ' + nam, 'Tự lấy từ các trang tháng. Có trang tháng mới là số tự hiện.', '');
  const NV = rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv'); const n = NV.length; const r1 = 9, rT = r1 + n, r3 = rT + 4;
  [['TỔNG CHI LƯƠNG NĂM', '=SUM(N' + (r3 + 1) + ':N' + (r3 + 12) + ')'], ['TRUNG BÌNH MỖI THÁNG', '=IFERROR(AVERAGEIF(N' + (r3 + 1) + ':N' + (r3 + 12) + ',">0"),0)'], ['SỐ THÁNG CÓ LƯƠNG', '=COUNTIF(N' + (r3 + 1) + ':N' + (r3 + 12) + ',">0")'], ['TỔNG GIỜ CẢ NĂM', '=SUM(D' + (r3 + 1) + ':D' + (r3 + 12) + ')'], ['NHÂN SỰ ĐANG LÀM', NV.filter(r => r['Trạng thái'] !== 'Đã nghỉ').length]].forEach((k, i) => {
    const c = 1 + i * 3; s.getRange(4, c, 1, 2).merge().setValue(k[0]).setFontSize(8).setFontColor('#FBF3E8').setBackground(XANH).setFontWeight('bold');
    s.getRange(5, c, 1, 2).merge().setValue(k[1]).setFontSize(14).setFontWeight('bold').setFontColor('#F2C14E').setBackground(XANH).setNumberFormat('#,##0'); });
  s.getRange(7, 1).setValue('1. THỰC NHẬN TỪNG NGƯỜI THEO THÁNG').setFontWeight('bold').setFontColor(XANH);
  tieuDeCot_(s, 8, ['Mã NV', 'Họ tên'].concat(Array.from({ length: 12 }, (_, i) => 'T' + (i + 1))).concat(['Cả năm']));
  if (n) { s.getRange(r1, 1, n, 15).setValues(NV.map((r, j) => { const rr = r1 + j; return [r['Mã'], r['Họ tên']].concat(Array.from({ length: 12 }, (_, i) => '=IFERROR(INDEX(INDIRECT("\'Tháng ' + (i + 1) + '\'!Z8:Z300"),MATCH($A' + rr + ',INDIRECT("\'Tháng ' + (i + 1) + '\'!B8:B300"),0)),"")')).concat(['=SUM(C' + rr + ':N' + rr + ')']); }));
    s.getRange(rT, 1, 1, 15).setValues([['TỔNG ĐỘI', ''].concat(Array.from({ length: 13 }, (_, i) => '=SUM(' + cot_(3 + i) + r1 + ':' + cot_(3 + i) + (rT - 1) + ')'))]).setFontWeight('bold').setBackground(DAI); khung_(s, r1, n + 1, 15); soc_(s, r1, n, 15); s.getRange(r1, 3, n + 1, 13).setNumberFormat('#,##0'); }
  s.getRange(r3 - 1, 1).setValue('2. TỔNG ĐỘI THEO THÁNG').setFontWeight('bold').setFontColor(XANH);
  tieuDeCot_(s, r3, ['Tháng', 'Số người', 'Số ca', 'Giờ làm', 'Lương theo giờ', 'Thưởng (QL chốt)', 'Thưởng khác', 'Tổng thu nhập', 'Lỗi đi muộn', 'Lỗi khác', 'Phạt khác', 'Tổng khấu trừ', '', 'Thực nhận']);
  const sm = (i, c) => '=IFERROR(SUMIFS(INDIRECT("\'Tháng ' + i + '\'!' + c + '8:' + c + '299"),INDIRECT("\'Tháng ' + i + '\'!B8:B299"),"<>"),0)';
  s.getRange(r3 + 1, 1, 12, 14).setValues(Array.from({ length: 12 }, (_, k) => { const i = k + 1; return ['Tháng ' + i, '=IFERROR(COUNTA(INDIRECT("\'Tháng ' + i + '\'!B8:B299")),0)', sm(i, 'F'), sm(i, 'G'), sm(i, 'L'), '=' + ['M', 'N', 'O', 'P', 'Q', 'R', 'S'].map(c => sm(i, c).slice(1)).join('+'), sm(i, 'T'), sm(i, 'U'), sm(i, 'V'), sm(i, 'W'), sm(i, 'X'), sm(i, 'Y'), '', sm(i, 'Z')]; }));
  s.getRange(r3 + 13, 1, 1, 14).setValues([['CẢ NĂM'].concat(Array.from({ length: 13 }, (_, i) => i === 11 ? '' : '=SUM(' + cot_(2 + i) + (r3 + 1) + ':' + cot_(2 + i) + (r3 + 12) + ')'))]).setFontWeight('bold').setBackground(DAI);
  khung_(s, r3 + 1, 13, 14); s.getRange(r3 + 1, 3, 13, 12).setNumberFormat('#,##0');
  s.setColumnWidth(1, 80); s.setColumnWidth(2, 170); for (let i = 3; i <= 15; i++) s.setColumnWidth(i, 92); s.setFrozenColumns(2);
}
function trangThaiFile_(m, t) {
  try { xuatBaoCao_(m); } catch (e) { nk_('HT', 'Trạng thái file', e); }
}

/**
 * AI CHẤM ẢNH VIỆC CA (so với ảnh mẫu) – dùng Gemini của Google.
 * Cần khóa API: vào https://aistudio.google.com/apikey → Create API key → dán vào trang "Cài đặt", dòng GEMINI_KEY.
 * Chạy tự động mỗi 10 phút (trình kích hoạt tạo trong caiDatLanDau). Không có khóa thì bỏ qua, app vẫn chạy bình thường.
 */
/* Hết hạn mức AI trong ngày (mã 429) hoặc Google bận: ảnh giữ trạng thái 'chờ', lượt sau (10 phút) chấm tiếp, không bị bỏ sót */
let HET_AI = false;
function aiChamAnh() {
  HET_AI = false;
  const key = cfg_('GEMINI_KEY', ''); if (!key) return;
  const model = moHinhAI_();
  const VIEC = {}; rows_(SHEETS.VIEC).forEach(r => VIEC[r['Mã']] = r);
  aiViTri_(key, model);
  const L = rows_(SHEETS.VC).filter(r => r['AI trạng thái'] === 'chờ').slice(0, 8);
  L.forEach(r => {
    if (HET_AI) return;
    try {
      const v = VIEC[r['Mã việc']] || {}; const mau = str_(v['Ảnh mẫu']).split(',').filter(Boolean).slice(0, 2); const anh = str_(r['Ảnh']).split(',').filter(Boolean).slice(0, 4);
      const parts = [{ text: 'Bạn là quản lý cửa hàng bánh, chấm ảnh công việc "' + (v['Tên việc'] || r['Mã việc']) + '" của nhân viên.' + (mau.length ? ' ' + mau.length + ' ảnh đầu là ẢNH MẪU (chuẩn sạch, đúng khu vực).' : ' Không có ảnh mẫu, chấm theo mức sạch sẽ, gọn gàng.') + ' Các ảnh sau là ẢNH NHÂN VIÊN chụp. Đánh giá: đúng khu vực không, sạch và gọn không, có giống ảnh mẫu không. Trả lời đúng JSON: {"diem":số 1-10,"dat":true/false,"nhan_xet":"một câu ngắn tiếng Việt"}. Đạt khi điểm từ 7.' }];
      mau.concat(anh).forEach(u => { const b = layAnh_(u); if (b) parts.push({ inline_data: { mime_type: b.getContentType() || 'image/jpeg', data: Utilities.base64Encode(b.getBytes()) } }); });
      const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key },
        payload: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } })
      });
      if (res.getResponseCode() === 429 || res.getResponseCode() >= 500) throw { het: 1 };
      const j = JSON.parse(res.getContentText()); const txt = j.candidates && j.candidates[0].content.parts[0].text;
      const kq = JSON.parse(txt);
      set_(SHEETS.VC, r._r, { 'AI điểm': kq.diem, 'AI nhận xét': kq.nhan_xet, 'AI trạng thái': kq.dat ? 'đạt' : 'chưa đạt' });
    } catch (e) { if (e && e.het) { HET_AI = true; return; } set_(SHEETS.VC, r._r, { 'AI trạng thái': 'lỗi' }); nk_('AI', 'Chấm ảnh lỗi', e); }
  });
}
/** AI so ảnh check-in/out với ảnh mẫu của vị trí đã chọn. Không khớp thì ghi vào Cảnh báo. */
function aiViTri_(key, model) {
  const CS = {}; rows_(SHEETS.COSO).forEach(r => CS[r['Mã']] = r);
  rows_(SHEETS.CC).filter(r => r['AI vị trí'] === 'chờ' || r['AI vị trí'] === 'chờ ra').slice(0, 6).forEach(r => {
    if (HET_AI) return;
    try {
      const vao = r['AI vị trí'] === 'chờ'; const anh = vao ? r['Ảnh vào'] : r['Ảnh ra']; const cs = CS[r['Cơ sở']] || {}; const i = +r['Vị trí chụp'] || 1;
      const mau = [1, 2, 3].map(k => str_(cs['Ảnh vị trí ' + k])).filter(Boolean); if (!mau.length || !anh) { set_(SHEETS.CC, r._r, { 'AI vị trí': vao ? 'không có mẫu' : r['AI vị trí'] }); return; }
      const parts = [{ text: 'Các ảnh đầu là ẢNH MẪU 3 vị trí trong cửa hàng bánh (' + [1, 2, 3].map(k => k + ': ' + (cs['Vị trí ' + k] || '')).join(', ') + '). Ảnh cuối là ảnh nhân viên vừa chụp khi chấm công. Ảnh cuối có chụp đúng một trong các vị trí mẫu, trong cùng cửa hàng không? Trả lời đúng JSON: {"khop":true/false,"vi_tri":số 1-3 hoặc 0,"nhan_xet":"một câu ngắn"}' }];
      mau.concat([anh]).forEach(x => { const b = layAnh_(x); if (b) parts.push({ inline_data: { mime_type: b.getContentType() || 'image/jpeg', data: Utilities.base64Encode(b.getBytes()) } }); });
      const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key }, payload: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } }) });
      if (res.getResponseCode() === 429 || res.getResponseCode() >= 500) throw { het: 1 };
      const kq = JSON.parse(JSON.parse(res.getContentText()).candidates[0].content.parts[0].text);
      const canh = kq.khop ? '' : (vao ? 'Ảnh vào' : 'Ảnh ra') + ' không khớp vị trí mẫu: ' + (kq.nhan_xet || '');
      set_(SHEETS.CC, r._r, { 'AI vị trí': kq.khop ? 'khớp' : 'không khớp', 'Cảnh báo': [r['Cảnh báo'], canh].filter(Boolean).join(' · ') });
    } catch (e) { if (e && e.het) { HET_AI = true; return; } set_(SHEETS.CC, r._r, { 'AI vị trí': 'lỗi' }); nk_('AI', 'Vị trí lỗi', e); }
  });
}
function layAnh_(u) {
  const m = String(u).match(/[?&]id=([^&]+)/) || String(u).match(/\/d\/([^/]+)/); if (!m) return null;
  try { return DriveApp.getFileById(m[1]).getBlob(); } catch (e) { return null; }
}
/** Mô hình AI: theo dòng AI_MODEL; để trống hoặc còn ghi bản cũ đã ngừng (gemini-2.5-flash) thì dùng gemini-3.5-flash-lite. */
function moHinhAI_() { const m = String(cfg_('AI_MODEL', '') || '').trim(); return !m || /^gemini-(1\.|2\.0|2\.5-flash$)/.test(m) ? 'gemini-3.5-flash-lite' : m; }
/** Chạy tay để thử khóa AI: kết quả ghi ở Nhật ký. */
function thuAI() {
  const key = cfg_('GEMINI_KEY', ''); if (!key) { baoUI_('Chưa có GEMINI_KEY trong trang Cài đặt.'); return; }
  const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + moHinhAI_() + ':generateContent', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key }, payload: JSON.stringify({ contents: [{ parts: [{ text: 'Trả lời đúng một chữ: OK' }] }] }) });
  baoUI_('Mã ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300));
}

/**
 * CÀI ĐẶT LẦN ĐẦU + VIỆC TỰ ĐỘNG.
 * Chạy caiDatLanDau() một lần. Chạy lại cũng an toàn: chỉ thêm trang/cột còn thiếu, không xóa dữ liệu.
 */
function daChayThat_() { return PropertiesService.getScriptProperties().getProperty('DA_CHAY_THAT') === '1'; }
function onOpen() {
  const that = daChayThat_();
  const m = SpreadsheetApp.getUi().createMenu('Jerry Bán hàng')
    .addItem('Cài đặt lần đầu / bổ sung cột', 'caiDatLanDau')
    .addItem('Cấp mật khẩu tạm cho người chưa có', 'capMatKhauThieu')
    .addItem('Đổi mã nhân viên (sửa ở mọi trang)', 'doiMaNhanVien')
    .addItem('Nạp lại việc mẫu chuẩn (28 việc)', 'napLaiViecMau')
    .addSeparator();
  /* đã chốt chạy thật: nút xóa dữ liệu biến mất khỏi menu */
  if (!that) m.addItem('Xóa dữ liệu chạy thử (trước khi dùng thật)', 'xoaDuLieuChayThu').addItem('Chốt chạy thật (bỏ hẳn nút xóa dữ liệu)', 'chotChayThat').addSeparator();
  m.addItem('Cài nút Tuyến ship', 'caiTuyenShip')
    .addItem('Gỡ nút Tuyến ship', 'goTuyenShip')
    .addItem('Thử khóa AI', 'thuAI')
    .addItem('Chấm ảnh AI ngay', 'aiChamAnh')
    .addToUi();
}
/* 27/12: ca chuẩn bán hàng A 06:00–12:00 · B 12:00–17:30 · C 16:00–20:00; ca nối AB, BC, ABC để app tính giờ khi một người làm liền 2–3 ca.
   Chạy lại cài đặt thì tự thêm ca còn thiếu và đổi giờ mặc định cũ (A 11:30, B 17:00) sang giờ mới; giờ chị đã tự sửa khác thì giữ nguyên. */
function chuanCa_() {
  const CHUAN = [['A', '06:00', '12:00'], ['B', '12:00', '17:30'], ['C', '16:00', '20:00']]; // 28/12: chỉ 3 ca. Làm 2–3 ca liền thì app tự tính giờ từ đầu ca đầu đến cuối ca cuối
  const CU = { A: ['06:00', '11:30'], B: ['12:00', '17:00'] };
  let sites = rows_(SHEETS.COSO).map(r => r['Mã']).filter(Boolean); if (!sites.length) sites = ['DVN', 'TC'];
  rows_(SHEETS.CA).filter(r => /^[ABC]{2,3}$/.test(String(r['Mã ca']))).sort((a, b) => b._r - a._r).forEach(r => del_(SHEETS.CA, r._r)); // bỏ ca nối AB, BC, ABC cũ
  const L = rows_(SHEETS.CA);
  sites.forEach(st => CHUAN.forEach(([ma, a, b]) => {
    const r = L.find(x => x['Cơ sở'] === st && x['Mã ca'] === ma);
    if (!r) { add_(SHEETS.CA, { 'Cơ sở': st, 'Mã ca': ma, 'Bắt đầu': a, 'Kết thúc': b }); return; }
    const cu = CU[ma]; if (cu && hmCell_(r['Bắt đầu']) === cu[0] && hmCell_(r['Kết thúc']) === cu[1]) set_(SHEETS.CA, r._r, { 'Bắt đầu': a, 'Kết thúc': b });
  }));
}
function caiDatLanDau() {
  const ss = ss_();
  Object.keys(COLS).forEach((n, i) => {
    let s = ss.getSheetByName(n); if (!s) s = ss.insertSheet(n, i);
    const h = COLS[n]; const cur = s.getLastColumn() ? s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0] : [];
    if (!cur.join('')) s.getRange(1, 1, 1, h.length).setValues([h]);
    else h.forEach(k => { if (cur.indexOf(k) < 0) { s.getRange(1, s.getLastColumn() + 1).setValue(k); } });
    const hd = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0]; const hn = hd.indexOf('') < 0 ? hd.length : hd.indexOf('');
    s.getRange(1, 1, 1, Math.max(h.length, hn)).setFontWeight('bold').setBackground('#3E2216').setFontColor('#FFFFFF');
    s.setFrozenRows(1); s.getRange(1, 1, s.getMaxRows(), h.length).setFontFamily('Arial').setFontSize(10).setNumberFormat('@');
    if (TU_GHI.indexOf(n) >= 0) {
      s.setTabColor('#9CA3AF'); s.getRange(1, h.length + 2).setValue('Tự động – không sửa').setFontColor('#6B7280').setFontStyle('italic');
      s.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(p => p.remove());
      const p = s.protect().setDescription('Tự động – không sửa'); p.removeEditors(p.getEditors()); if (p.canDomainEdit()) p.setDomainEdit(false);
    } else s.setTabColor('#3E2216');
  });
  const d = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1'); if (d && ss.getSheets().length > 1) ss.deleteSheet(d);
  // dữ liệu mẫu cho trang cấu hình (chỉ khi còn trống)
  const vd = (n, rows) => { const s = sh_(n); if (s.getLastRow() < 2) s.getRange(2, 1, rows.length, rows[0].length).setValues(rows); };
  vd(SHEETS.CAIDAT, [['NGAY_TRA_LUONG', '10', 'Ngày trả lương bán hàng'], ['HAN_QUAN_LY', '6', 'Quản lý gửi thưởng phạt trước 12h ngày này'], ['HAN_KE_TOAN', '8', 'Kế toán gửi bảng lương trước 12h ngày này'],
    ['GEMINI_KEY', '', 'Khóa AI chấm ảnh (aistudio.google.com/apikey). Để trống = tắt AI'], ['AI_MODEL', 'gemini-3.5-flash-lite', 'Tên mô hình AI (để trống = gemini-3.5-flash-lite)'], ['THU_MUC_ANH', '', 'Tự tạo'], ['SO_TAY_PDF', '[]', 'Danh sách PDF sổ tay: [["Tên","link Drive"],…]'], ['GIU_ANH_NGAY', '45', 'Số ngày giữ ảnh']]);
  // khóa cấu hình thêm sau (file đã có dữ liệu vẫn được bổ sung)
  const themKhoa = (k, v, g) => { const s = sh_(SHEETS.CAIDAT); const ks = s.getLastRow() > 1 ? s.getRange(2, 1, s.getLastRow() - 1, 1).getValues().map(r => String(r[0])) : []; if (ks.indexOf(k) < 0) s.appendRow([k, v, g]); };
  themKhoa('TEN_SHIP_GOI', 'Quang Huy=Huy lớn; Đình Huy=Huy bé', 'Tên gọi ngắn ở tab Lịch Ship cho người trùng tên (Tên đầy đủ hoặc 2 chữ cuối = tên gọi, cách nhau bằng dấu ;)');
  themKhoa('LINK_SHIP', 'https://docs.google.com/spreadsheets/d/1oyOwZ3r50k6TD_VQ_nkuXpeoBoB2mw07ZEqVI0QOl4U/edit', 'Link file "Jerry Ship · Dữ liệu" để tab Lịch Ship lấy lịch thật (chỉ đọc trang Lịch ca, Lịch ca - Yêu cầu, Nhân sự, Quy định)');
  vd(SHEETS.COSO, [['DVN', 'ĐVN', 'Đặng Văn Ngữ', '', '', '100', 'Quầy thu ngân', '', 'Tủ bánh', '', 'Cửa ra vào', ''], ['TC', 'Trại Cá', 'Trại Cá', '', '', '100', 'Quầy thu ngân', '', 'Tủ mát', '', 'Kệ hộp', '']]);
  chuanCa_();
  caiNgayLe_();
  vd(SHEETS.VS, [['Thứ 2', 'Lau cửa; giá xe bánh; tủ đông'], ['Thứ 3', 'Chà sân ngoài; phân loại hộp/nắp; tủ đông'], ['Thứ 4', 'Lau cửa; giá xe bánh; tủ đông'], ['Thứ 5', 'Cọ dép; tủ đông'], ['Thứ 6', 'Lau thùng hộp/nắp; fill hộp nắp; tủ đông'], ['Thứ 7', 'Tủ đông'], ['Chủ nhật', 'Tủ đông']]);
  vd(SHEETS.NV, [['QL01', 'Quản lý bán hàng', 'Quản lý', '', '', '', '', '', '', '', 'Đang làm', ''], ['KT01', 'Kế toán', 'Kế toán', '', '', '', '', '', '', '', 'Đang làm', '']]);
  if (sh_(SHEETS.VIEC).getLastRow() < 2) napViecMau_();
  try { const kd = sh_(SHEETS.KHD); kd.getRange(1, 8).setValue('Thêm một dòng là app tự cập nhật. Ghi VAT trên bill / In phiếu giao hàng chọn có hoặc không; 5 khách có Ngày thêm mới nhất hiện MỚI màu đỏ.').setFontColor('#6B7280').setFontStyle('italic'); [2, 3, 6].forEach(c => kd.getRange(2, c, 500, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['có', 'không'], true).build())); } catch (e) { }
  try { const kh = sh_(SHEETS.KHACH); kh.getRange(1, 7).setValue('Thêm một dòng là app tự cập nhật. Nhóm gõ tự do (vd VAT, Thường); 5 khách có Ngày thêm mới nhất hiện MỚI màu đỏ. Hiện cho nhân viên = không để ẩn.').setFontColor('#6B7280').setFontStyle('italic'); kh.getRange(2, 4, 500, 1).setNumberFormat('dd/mm/yyyy'); kh.getRange(2, 5, 500, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['có', 'không'], true).build()); } catch (e) { }
  if (sh_(SHEETS.SOTAY).getLastRow() < 2) sh_(SHEETS.SOTAY).getRange(2, 1, 3, 4).setValues([['Quy định bán hàng', 'Giờ giấc, chấm công, lịch, lương, thưởng và lỗi', '', 'có'], ['Việc trong ca', 'Mốc giờ, 28 việc CV01–CV28, lịch vệ sinh, bàn giao', '', 'có'], ['Hướng dẫn dùng app', 'Cài app, đăng nhập, chấm công, bàn giao, xin nghỉ', '', 'có']]);
  // định dạng cột nhập
  [[SHEETS.NV, 'Vai trò', ['Nhân viên', 'Quản lý', 'Kế toán']], [SHEETS.NV, 'Trạng thái', ['Đang làm', 'Đã nghỉ']], [SHEETS.NV, 'Cơ sở', ['DVN', 'TC', 'Cả 2']], [SHEETS.NV, 'Xếp ca', ['x']], [SHEETS.VIEC, 'Mốc giờ', ['Đầu ca', 'Đơn sáng', 'Theo đơn', 'Báo cáo', 'Vệ sinh', 'Cuối ca']], [SHEETS.VIEC, 'Vai', ['NV1', 'NV2']], [SHEETS.VIEC, 'Cần ảnh', ['Có', 'Không']], [SHEETS.VIEC, 'Đang dùng', ['Có', 'Không']]].forEach(x => {
    const s = sh_(x[0]); const j = COLS[x[0]].indexOf(x[1]) + 1; s.getRange(2, j, 500, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(x[2], true).build());
  });
  // việc tự động
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('aiChamAnh').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('donDep45Ngay').timeBased().atHour(2).everyDays(1).create();
  ScriptApp.newTrigger('nhac20h').timeBased().atHour(20).everyDays(1).create();
  ScriptApp.newTrigger('khiSuaSheet').forSpreadsheet(ss_()).onEdit().create();
  ScriptApp.newTrigger('quetTuyenShip').timeBased().everyHours(1).create();
  thuMuc_('Cham cong');
  baoUI_('Đã cài xong. Tiếp theo: điền trang "Nhân viên", "Cơ sở" (tọa độ GPS), rồi chọn menu Jerry Bán hàng → Cấp mật khẩu tạm.');
}
function napViecMau_() {
  const T = [["CV01", "Đếm tồn đầu ca, kiểm tủ bánh (bánh xấu, lỗi, không đều → báo quản lý)", "Đầu ca", "NV2", "ABC", 3, null], ["CV02", "Kiểm nhiệt độ tủ và côn trùng", "Đầu ca", "NV2", "ABC", 0, null], ["CV03", "Ghi và in xong đơn sáng", "Đơn sáng", "NV1", "A", 0, null], ["CV04", "Gói ít nhất 50% số đơn trước 7h", "Đơn sáng", "NV2", "A", 0, null], ["CV05", "Giao ship lượt 1 / lượt 2", "Đơn sáng", "NV1", "A", 0, null], ["CV06", "Đơn nhận trong ca: đủ bánh gói 15–20 phút, chưa đủ 30–45 phút", "Theo đơn", "NV2", "ABC", 0, null], ["CV07", "Đơn bánh quy chưa có bánh: ghi bảng trắng, bàn giao ca sau", "Theo đơn", "NV2", "ABC", 0, null], ["CV08", "Đơn tỉnh, sỉ, lẻ: quay video đóng hàng, gửi Nhóm 1", "Theo đơn", "NV2", "ABC", 3, null], ["CV09", "Báo cáo ca về đơn: đã đi, còn tồn, lý do (9h ca A · 17h ca B)", "Báo cáo", "NV1", "AB", 0, null], ["CV10", "Báo tồn, date, nguyên vật liệu (10h · 16h)", "Báo cáo", "NV2", "AB", 0, null], ["CV11", "Kiểm tồn nguyên vật liệu (thứ 2, thứ 5)", "Báo cáo", "NV2", "B", 0, [1, 4]], ["CV12", "Lau cửa kính", "Vệ sinh", "NV2", "A", 3, null], ["CV13", "Vệ sinh tủ mát", "Vệ sinh", "NV2", "A", 3, null], ["CV14", "Vệ sinh khu rắc tira", "Vệ sinh", "NV2", "A", 3, null], ["CV15", "Dán nhãn khu bánh quy", "Vệ sinh", "NV2", "A", 0, null], ["CV16", "Vệ sinh theo lịch hôm nay", "Vệ sinh", "NV2", "ABC", 3, null], ["CV17", "Quét, lau nhà", "Vệ sinh", "NV2", "A", 3, null], ["CV18", "Đổ thùng rác, thay túi", "Vệ sinh", "NV1", "A", 0, null], ["CV19", "Ghi sổ nhập xuất tồn (qua app bán hàng)", "Cuối ca", "NV1", "ABC", 0, null], ["CV20", "Đối tồn cuối ca: thực tế – app bán hàng", "Cuối ca", "NV1", "ABC", 0, null], ["CV21", "Báo cáo bánh hỏng, hủy, NV mua", "Cuối ca", "NV1", "ABC", 0, null], ["CV22", "Bánh MÃ HỦY trả bếp", "Cuối ca", "NV2", "ABC", 0, null], ["CV23", "Vệ sinh khay", "Cuối ca", "NV2", "ABC", 0, null], ["CV24", "Xếp hộp, nắp theo size", "Cuối ca", "NV2", "ABC", 0, null], ["CV25", "Gom và phân loại túi nilon cũ, bìa", "Cuối ca", "NV2", "ABC", 0, null], ["CV26", "Đưa vật dụng, dép lên giá", "Cuối ca", "NV2", "ABC", 0, null], ["CV27", "Dọn bàn đóng đơn, cửa, khu kế toán", "Cuối ca", "NV1", "ABC", 0, null], ["CV28", "Bàn giao đơn và chứng từ (viết bàn giao)", "Cuối ca", "NV1", "ABC", 0, null]];
  const rows = T.map(t => [t[0], t[1], t[2], t[3], t[4].indexOf('A') >= 0 ? 'x' : '', t[4].indexOf('B') >= 0 ? 'x' : '', t[4].indexOf('C') >= 0 ? 'x' : ''].concat([1, 2, 3, 4, 5, 6, 0].map(w => !t[6] || t[6].indexOf(w) >= 0 ? 'x' : '')).concat([t[5] ? 'Có' : 'Không', t[5] || '', '', 'Có']));
  sh_(SHEETS.VIEC).getRange(2, 1, rows.length, rows[0].length).setValues(rows);
}
/** Menu: nạp lại danh sách việc mẫu chuẩn 28 việc (bản 25/12). Giữ ảnh mẫu đã tải theo mã cũ → mã mới. */
function napLaiViecMau() {
  const MAP = {"CV01": "CV01", "CV23": "CV02", "CV02": "CV03", "CV03": "CV04", "CV04": "CV05", "CV05": "CV06", "CV06": "CV07", "CV29": "CV08", "CV07": "CV09", "CV08": "CV10", "CV28": "CV11", "CV09": "CV12", "CV11": "CV13", "CV14": "CV14", "CV13": "CV15", "CV27": "CV16", "CV16": "CV17", "CV10": "CV18", "CV12": "CV19", "CV24": "CV20", "CV30": "CV21", "CV20": "CV22", "CV26": "CV23", "CV18": "CV24", "CV15": "CV25", "CV21": "CV25", "CV19": "CV26", "CV22": "CV26", "CV17": "CV27", "CV25": "CV28"};
  const s = sh_(SHEETS.VIEC); const cu = rows_(SHEETS.VIEC); const anh = {};
  cu.forEach(r => { const m = MAP[r['Mã']]; if (m && r['Ảnh mẫu'] && !anh[m]) anh[m] = r['Ảnh mẫu']; });
  if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).clearContent();
  napViecMau_(); Object.keys(HDR).forEach(k => delete HDR[k]);
  rows_(SHEETS.VIEC).forEach(r => { if (anh[r['Mã']]) set_(SHEETS.VIEC, r._r, { 'Ảnh mẫu': anh[r['Mã']] }); });
  baoUI_('Đã nạp 28 việc mẫu (mã mới CV01–CV28). Ảnh mẫu cũ đã chuyển sang mã mới.');
}
function capMatKhauThieu() {
  // người chưa có mật khẩu: chưa có dòng ở trang Tài khoản, hoặc có dòng nhưng trống PIN băm (vd. tự thêm mã bằng tay)
  const TK = rows_(SHEETS.TK).filter(r => String(r['PIN băm'] || '').trim()).map(r => r['Mã']); const out = [];
  rows_(SHEETS.NV).filter(r => r['Trạng thái'] !== 'Đã nghỉ' && TK.indexOf(r['Mã']) < 0).forEach(r => { const t = pinMoi_(r['Mã']); datPin_(r['Mã'], t, true); out.push(r['Mã'] + ' ' + r['Họ tên'] + ': ' + t); });
  baoUI_(out.length ? 'Mật khẩu tạm (gửi riêng từng người):\n' + out.join('\n') : 'Ai cũng đã có mật khẩu.');
}
/** Xóa ảnh và tin nhắn quá 45 ngày (chữ trong Trao đổi theo ngày giữ mãi). */
function donDep45Ngay() {
  const n = +cfg_('GIU_ANH_NGAY', 45); const moc = addD_(today_(), -n);
  ['Cham cong', 'Viec ca', 'Tin nhan'].forEach(ten => { const it = thuMuc_(ten).getFiles(); const han = new Date(Date.now() - n * 864e5); while (it.hasNext()) { const f = it.next(); if (f.getDateCreated() < han) f.setTrashed(true); } });
  rows_(SHEETS.TIN).filter(r => r['Lúc'] < moc).sort((a, b) => b._r - a._r).forEach(r => del_(SHEETS.TIN, r._r));
}
/** 20h: nhắc người chưa check-out, nhắc đăng ký ca thứ Năm–Sáu. */
function nhac20h() {
  const t = today_(); rows_(SHEETS.CC).filter(r => r['Ngày'] === t && r['Giờ vào'] && !r['Giờ ra']).forEach(r => guiTinHT_(r['Mã NV'], 'Nhắc nhở', 'Bạn chưa check-out ca hôm nay.'));
  const w = dow_(t); if (w === 4 || w === 5) { const tuan = addD_(mon_(t), 7); const da = rows_(SHEETS.DK).filter(r => r['Tuần'] === tuan).map(r => r['Mã NV']); rows_(SHEETS.NV).filter(r => vai_(r['Vai trò']) === 'nv' && r['Trạng thái'] !== 'Đã nghỉ' && da.indexOf(r['Mã']) < 0).forEach(r => guiTinHT_(r['Mã'], 'Nhắc nhở', 'Nhớ đăng ký ca tuần ' + dmy_(tuan) + ' trước 20h thứ Sáu.')); }
}
/** Hiện thông báo trong Sheet; nếu chạy từ trình sửa Apps Script thì ghi vào Nhật ký thực thi. */
function baoUI_(s) { try { SpreadsheetApp.getUi().alert(s); } catch (e) { Logger.log(s); console.log(s); } }
/**
 * Menu: Xóa dữ liệu chạy thử (trước khi dùng thật).
 * GIỮ: Cài đặt, Cơ sở, Ca, Nhân viên, Việc mẫu (kể cả ảnh mẫu), Lịch vệ sinh, Sổ tay, mật khẩu nhân viên.
 * XÓA: lịch ca, đăng ký, chấm công, việc ca, bàn giao, duyệt, xin nghỉ, tin nhắn, thưởng phạt, chốt tháng, hồ sơ, log lỗi, nhật ký;
 *      thiết bị chấm công đã đăng ký (mọi người đăng ký lại máy ở lần check-in đầu); liên kết file báo cáo cũ.
 */
function xoaDuLieuChayThu() {
  let ui = null; try { ui = SpreadsheetApp.getUi(); } catch (e) { }
  if (!ui) { Logger.log('Hãy chạy từ menu Jerry Bán hàng trong Google Sheet để xác nhận.'); return; }
  if (daChayThat_()) { ui.alert('App đã chốt chạy thật nên chức năng xóa dữ liệu đã bị khóa vĩnh viễn. Dữ liệu được giữ nguyên.'); return; }
  /* tự khóa nếu đã có chấm công quá 14 ngày (phòng quên chốt chạy thật) */
  const cc0 = ss_().getSheetByName('Chấm công'); if (cc0 && cc0.getLastRow() > 1) { const H0 = cc0.getRange(1, 1, 1, cc0.getLastColumn()).getValues()[0]; const ci = H0.indexOf('Ngày'); if (ci >= 0) { const ds = cc0.getRange(2, ci + 1, cc0.getLastRow() - 1, 1).getValues().map(r => new Date(r[0])).filter(d => !isNaN(d)); const cu = ds.length ? Math.min.apply(null, ds.map(d => d.getTime())) : 0; if (cu && Date.now() - cu > 14 * 864e5) { PropertiesService.getScriptProperties().setProperty('DA_CHAY_THAT', '1'); ui.alert('Đã có dữ liệu chấm công hơn 14 ngày, nên app coi như đang chạy thật và khóa vĩnh viễn chức năng xóa. Không xóa gì cả.'); onOpen(); return; } } }
  const r = ui.prompt('Xóa dữ liệu chạy thử', 'Thao tác này xóa toàn bộ chấm công, việc ca, bàn giao, lịch, tin nhắn, thưởng phạt, chốt tháng đã thử.\nGiữ nguyên nhân viên, cơ sở, ca, việc mẫu, mật khẩu.\n\nGõ chữ XOA (viết hoa) rồi bấm OK để xóa.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || String(r.getResponseText()).trim() !== 'XOA') { ui.alert('Đã hủy, chưa xóa gì.'); return; }
  const XOA = ['Lịch ca', 'Đăng ký ca', 'Chấm công', 'Việc ca', 'Bàn giao', 'Duyệt', 'Xin nghỉ', 'Tin nhắn', 'Thưởng phạt', 'Chốt tháng', 'Hồ sơ yêu cầu', 'Log lỗi đăng nhập', 'Nhật ký'];
  const ss = ss_(); const kq = [];
  XOA.forEach(n => { const s = ss.getSheetByName(n); if (s && s.getLastRow() > 1) { const k = s.getLastRow() - 1; s.getRange(2, 1, k, s.getLastColumn()).clearContent(); kq.push(n + ': ' + k + ' dòng'); } });
  const tk = ss.getSheetByName('Tài khoản'); if (tk && tk.getLastRow() > 1) { const H = tk.getRange(1, 1, 1, tk.getLastColumn()).getValues()[0]; ['Thiết bị', 'Tên thiết bị', 'Ngày đăng ký máy', 'Máy chờ', 'Tên máy chờ', 'Lý do đổi máy', 'Lúc xin đổi', 'Sai liên tiếp', 'Khóa đến', 'Xác nhận thông tin'].forEach(c => { const i = H.indexOf(c); if (i >= 0) tk.getRange(2, i + 1, tk.getLastRow() - 1, 1).clearContent(); }); kq.push('Tài khoản: xóa thiết bị đã đăng ký'); }
  const P = PropertiesService.getScriptProperties(); Object.keys(P.getProperties()).filter(k => /^FILE_(CHAM_CONG|BANG_LUONG)_/.test(k) || /^tk_/.test(k)).forEach(k => P.deleteProperty(k));
  const cd = ss.getSheetByName('Cài đặt'); if (cd) { const V = cd.getDataRange().getValues(); V.forEach((row, i) => { if (/^FILE_(CHAM_CONG|BANG_LUONG)_/.test(String(row[0]))) cd.getRange(i + 1, 2).clearContent(); }); }
  Object.keys(HDR).forEach(k => delete HDR[k]);
  ui.alert('Đã xóa dữ liệu chạy thử:\n' + kq.join('\n') + '\n\nMọi người cần đăng nhập lại. File báo cáo cũ vẫn nằm trong Drive, chị xóa tay nếu không cần. Tháng sau bấm "Tạo bảng" sẽ ra file mới.');
}

/**
 * Menu: Chốt chạy thật. Sau khi chốt, chức năng xóa dữ liệu chạy thử bị khóa vĩnh viễn và biến mất khỏi menu.
 */
function chotChayThat() {
  const ui = SpreadsheetApp.getUi(); if (daChayThat_()) { ui.alert('App đã chốt chạy thật từ trước.'); return; }
  const r = ui.prompt('Chốt chạy thật', 'Sau khi chốt, nút "Xóa dữ liệu chạy thử" bị gỡ vĩnh viễn để không ai xóa nhầm dữ liệu thật.\nNếu còn muốn xóa dữ liệu thử thì bấm Hủy, xóa trước rồi mới chốt.\n\nGõ CHAY THAT để xác nhận:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || String(r.getResponseText()).trim().toUpperCase() !== 'CHAY THAT') { ui.alert('Đã hủy, chưa chốt.'); return; }
  PropertiesService.getScriptProperties().setProperty('DA_CHAY_THAT', '1');
  nk_('Chủ', 'Chốt chạy thật', 'Khóa vĩnh viễn chức năng xóa dữ liệu chạy thử');
  onOpen(); ui.alert('Đã chốt chạy thật. Nút xóa dữ liệu đã được gỡ khỏi menu (tải lại trang Sheet để thấy menu mới).');
}

/* ===== Nút Tuyến ship: lưu link, khóa, API vào Thuộc tính tập lệnh (không ghi ra Sheet) ===== */
function caiTuyenShip() {
  const ui = SpreadsheetApp.getUi(), P = PropertiesService.getScriptProperties();
  const hoi = (b, cau, cu) => { const r = ui.prompt('Cài nút Tuyến ship (' + b + '/3)', cau + (cu ? '\nĐể trống = giữ giá trị đang có.' : ''), ui.ButtonSet.OK_CANCEL); return r.getSelectedButton() === ui.Button.OK ? r.getResponseText().trim() : null; };
  const link = hoi(1, 'Dán TUYEN_SHIP_LINK: link trang Tuyến ship (giống app Ship).', P.getProperty('TUYEN_SHIP_LINK')); if (link === null) return;
  const khoa = hoi(2, 'Dán TUYEN_SHIP_KHOA: file Tuyến ship → tab CÀI ĐẶT → dòng "Khóa nối app chấm công" (ít nhất 32 ký tự).', P.getProperty('TUYEN_SHIP_KHOA')); if (khoa === null) return;
  const api = hoi(3, 'Dán TUYEN_SHIP_API: link /exec máy chủ Tuyến ship (giống app Ship), dùng để cắt phiên khi nhân viên nghỉ.', P.getProperty('TUYEN_SHIP_API')); if (api === null) return;
  if (link && !/^https:\/\//.test(link)) { ui.alert('Link phải bắt đầu bằng https://'); return; }
  if (khoa && khoa.length < 32) { ui.alert('Khóa quá ngắn, cần ít nhất 32 ký tự.'); return; }
  if (api && !/^https:\/\/script\.google\.com\/.+\/exec/.test(api)) { ui.alert('API phải là link script.google.com …/exec'); return; }
  if (link) P.setProperty('TUYEN_SHIP_LINK', link); if (khoa) P.setProperty('TUYEN_SHIP_KHOA', khoa); if (api) P.setProperty('TUYEN_SHIP_API', api);
  // trình kích hoạt cắt phiên khi đổi Trạng thái, và quét mỗi giờ
  const co = ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction());
  if (co.indexOf('khiSuaSheet') < 0) ScriptApp.newTrigger('khiSuaSheet').forSpreadsheet(ss_()).onEdit().create();
  if (co.indexOf('quetTuyenShip') < 0) ScriptApp.newTrigger('quetTuyenShip').timeBased().everyHours(1).create();
  ui.alert('Đã cài. Nhân viên mở lại app sẽ thấy nút Tuyến ship ở góc dưới bên phải Trang chủ (quản lý, kế toán: trang Hôm nay).');
}
function goTuyenShip() {
  PropertiesService.getScriptProperties().deleteProperty('TUYEN_SHIP_LINK');
  SpreadsheetApp.getUi().alert('Đã gỡ. Mở lại app là nút Tuyến ship ẩn. Khóa và API vẫn giữ, muốn bật lại chỉ cần cài lại link.');
}

/* ===== Đổi mã nhân viên: thay mã cũ bằng mã mới ở MỌI trang (chấm công, lịch, tin nhắn, tài khoản…) để không mất lịch sử ===== */
function doiMaNhanVien() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Đổi mã nhân viên', 'Gõ mã cũ và mã mới, cách nhau bằng dấu cách. Ví dụ:  NV001 BH01\nCó thể đổi nhiều người, mỗi cặp một dòng.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const cap = r.getResponseText().split(/\n+/).map(x => x.trim().split(/\s+/)).filter(x => x.length === 2 && x[0] && x[1]);
  if (!cap.length) { ui.alert('Chưa đúng mẫu. Ví dụ: NV001 BH01'); return; }
  const coSan = rows_(SHEETS.NV).map(x => String(x['Mã']));
  const trung = cap.filter(x => coSan.indexOf(x[1]) >= 0 && coSan.indexOf(x[0]) >= 0);
  if (trung.length) { ui.alert('Mã mới đã có người dùng: ' + trung.map(x => x[1]).join(', ') + '. Chọn mã khác.'); return; }
  const re = cap.map(x => [new RegExp('(^|[^A-Za-z0-9_])' + x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9_])', 'g'), x[1], x[0]]);
  let dem = 0;
  ss_().getSheets().forEach(sh => {
    if (sh.getLastRow() < 1 || sh.getLastColumn() < 1) return;
    const rg = sh.getDataRange(), v = rg.getValues(), f = rg.getFormulas(); let doi = false;
    for (let i = 0; i < v.length; i++) for (let j = 0; j < v[i].length; j++) {
      if (f[i][j] || typeof v[i][j] !== 'string' || !v[i][j]) continue;
      let s = v[i][j]; re.forEach(([e, moi, cu]) => { if (s === cu) s = moi; else s = s.replace(e, (m, a) => a + moi); });
      if (s !== v[i][j]) { v[i][j] = s; doi = true; dem++; }
    }
    if (doi) for (let i = 0; i < v.length; i++) for (let j = 0; j < v[i].length; j++) if (!f[i][j]) { /* giữ công thức */ } else v[i][j] = f[i][j];
    if (doi) rg.setValues(v);
  });
  ui.alert('Đã đổi ' + cap.map(x => x[0] + ' → ' + x[1]).join(', ') + ' ở ' + dem + ' ô. Người được đổi mã cần đăng nhập lại; mật khẩu giữ nguyên.');
}

/* ===== dữ liệu mẫu cho bản demo (chạy trong phạm vi máy chủ) ===== */
function seedDemo_() {
  try {
  add_(SHEETS.KHACH, { 'Tên khách': 'OCTOBER VĂN QUÁN', 'Nhóm': 'VAT', 'Ghi chú': '', 'Ngày thêm': '2026-11-02', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'LUCIFIC 18 HÀNG THÙNG', 'Nhóm': 'VAT', 'Ghi chú': '', 'Ngày thêm': '2026-11-03', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'Bold Eco', 'Nhóm': 'VAT', 'Ghi chú': 'Xuất VAT mọi đơn, gửi email kế toán', 'Ngày thêm': '2026-11-05', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'HANASHI DƯƠNG NỘI', 'Nhóm': '', 'Ghi chú': '', 'Ngày thêm': '2026-11-10', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'FOLDERS', 'Nhóm': '', 'Ghi chú': '', 'Ngày thêm': '2026-11-12', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'PHIIN CF', 'Nhóm': '', 'Ghi chú': '', 'Ngày thêm': '2026-11-20', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'GAMUDA', 'Nhóm': '', 'Ghi chú': 'Thu theo tuần, đơn đầu tiên của tuần mới báo ship thu tổng tiền tuần trước', 'Ngày thêm': '2026-12-20', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'CHINI TEA', 'Nhóm': '', 'Ghi chú': '', 'Ngày thêm': '2026-12-22', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'TÁM 19 HÀNG CHĨNH', 'Nhóm': '', 'Ghi chú': '', 'Ngày thêm': '2026-12-26', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'HAVEN', 'Nhóm': 'VAT', 'Ghi chú': '', 'Ngày thêm': '2026-12-28', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHACH, { 'Tên khách': 'KÉN GIAO LƯU/ ĐẠI MỖ', 'Nhóm': '', 'Ghi chú': '', 'Ngày thêm': '2026-12-30', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHD, { 'Tên khách': 'Bold Eco', 'Ghi VAT trên bill': 'có', 'In phiếu giao hàng': 'có', 'Ghi chú': 'Gửi hóa đơn cho kế toán trong ngày', 'Ngày thêm': '2026-11-05', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHD, { 'Tên khách': 'HANASHI ĐỊNH CÔNG', 'Ghi VAT trên bill': 'có', 'In phiếu giao hàng': 'không', 'Ghi chú': '', 'Ngày thêm': '2026-11-10', 'Hiện cho nhân viên': 'có' });
  add_(SHEETS.KHD, { 'Tên khách': 'LUCIFIC 80 TRẦN NHẬT DUẬT', 'Ghi VAT trên bill': 'không', 'In phiếu giao hàng': 'có', 'Ghi chú': 'Kẹp phiếu giao hàng vào túi', 'Ngày thêm': '2026-12-28', 'Hiện cho nhân viên': 'có' });
  } catch (e) { }
  const t = today_(); const svg = (txt, bg) => 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="' + bg + '"/><rect x="18" y="62" width="124" height="40" rx="6" fill="#fff" opacity=".55"/><text x="80" y="88" font-size="15" text-anchor="middle" fill="#3E2216" font-family="sans-serif">' + txt + '</text></svg>');
  // cơ sở + ảnh mẫu vị trí
  const cs = sh_(SHEETS.COSO); cs.d = [cs.d[0]];
  add_(SHEETS.COSO, { 'Mã': 'DVN', 'Tên ngắn': 'ĐVN', 'Tên đầy đủ': 'Đặng Văn Ngữ', 'Vĩ độ': 21.0115, 'Kinh độ': 105.8307, 'Bán kính (m)': 100, 'Vị trí 1': 'Quầy thu ngân', 'Ảnh vị trí 1': svg('Quầy thu ngân', '#E9C58A'), 'Vị trí 2': 'Tủ bánh', 'Ảnh vị trí 2': svg('Tủ bánh', '#D9B48F'), 'Vị trí 3': 'Cửa ra vào', 'Ảnh vị trí 3': svg('Cửa ra vào', '#C8D6B9') });
  add_(SHEETS.COSO, { 'Mã': 'TC', 'Tên ngắn': 'Trại Cá', 'Tên đầy đủ': 'Trại Cá', 'Vĩ độ': 20.9905, 'Kinh độ': 105.8462, 'Bán kính (m)': 100, 'Vị trí 1': 'Quầy thu ngân', 'Ảnh vị trí 1': svg('Quầy thu ngân', '#E9C58A'), 'Vị trí 2': 'Tủ mát', 'Ảnh vị trí 2': svg('Tủ mát', '#BFD7E6'), 'Vị trí 3': 'Kệ hộp', 'Ảnh vị trí 3': svg('Kệ hộp', '#E6CFC3') });
  // nhân viên
  const nv = sh_(SHEETS.NV); nv.d = [nv.d[0]];
  const NV = [['QL01', 'Nguyễn Thu Hằng', 'Quản lý', '', '2022-05-01', '1990-04-12', '0912000001', '', '', ''], ['KT01', 'Lê Minh Anh', 'Kế toán', '', '2021-09-01', '1992-08-20', '0912000002', '', '', ''],
    ['BH001', 'Phạm Ngọc Mai', 'Nhân viên', 'DVN', '2025-03-15', '2003-12-22', '0912345601', 25000, 'Vietcombank', '0011004455667', 'x'], ['BH002', 'Trần Thu Trang', 'Nhân viên', 'DVN', '2024-01-02', '2001-05-08', '0912345602', 28000, 'Techcombank', '19033445566778', ''],
    ['BH003', 'Vũ Hà My', 'Nhân viên', 'DVN', '2025-08-10', '2004-02-14', '0912345603', 23000, 'MB Bank', '0901234567', ''], ['BH004', 'Đỗ Minh Châu', 'Nhân viên', 'TC', '2024-06-01', '2002-02-02', '0912345604', 26000, 'Vietcombank', '0011009988776', ''],
    ['BH005', 'Hoàng Lan Anh', 'Nhân viên', 'TC', '2025-01-20', '2003-07-30', '0912345605', 24000, 'BIDV', '21510001234567', ''], ['BH006', 'Ngô Thảo Vy', 'Nhân viên', 'TC', '2026-11-25', '', '', 22000, '', '', '']];
  NV.forEach(r => add_(SHEETS.NV, { 'Mã': r[0], 'Họ tên': r[1], 'Vai trò': r[2], 'Cơ sở': r[3], 'Ngày vào làm': r[4], 'Ngày sinh': r[5], 'SĐT': r[6], 'Lương giờ': r[7], 'Ngân hàng': r[8], 'Số tài khoản': r[9], 'Trạng thái': 'Đang làm', 'Xếp ca': r[10] || '' }));
  const PIN = { BH001: '135701', BH002: '135702', BH003: '135703', BH004: '135704', BH005: '135705', BH006: '246810', QL01: '357901', KT01: '468021' };
  NV.forEach(r => datPin_(r[0], PIN[r[0]], r[0] === 'BH006'));
  rows_(SHEETS.TK).forEach(r => { if (r['Mã'] !== 'BH006') set_(SHEETS.TK, r._r, { 'Xác nhận thông tin': addD_(t, -20) + ' 08:00' }); });
  // lịch ca: từ đầu tháng trước đến hết tuần này
  const CA = { A: ['06:00', '12:00'], B: ['12:00', '17:30'], BC: ['12:00', '20:00'], C: ['16:00', '20:00'] };
  const DS = { DVN: ['BH001', 'BH002', 'BH003'], TC: ['BH004', 'BH005', 'BH006'] };
  const dau = (() => { const x = new Date(t + 'T12:00:00+07:00'); x.setMonth(x.getMonth() - 1); return Utilities.formatDate(x, TZ, 'yyyy-MM') + '-01' })();
  const cuoi = addD_(mon_(t), 6); let rnd = 7; const R = n => { rnd = (rnd * 9301 + 49297) % 233280; return Math.floor(rnd / 233280 * n) };
  const hm = m => ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); const toM = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);
  const anhCC = svg('Ảnh chấm công', '#E9C58A'); const anhViec = svg('Ảnh việc', '#D8E8D0');
  for (let d = dau, i = 0; d <= cuoi; d = addD_(d, 1), i++) {
    Object.keys(DS).forEach((st, si) => {
      const s = DS[st]; if (st === 'TC' && d < '2026-11-25' && false) return;
      const xep = [['A', s[i % 3]], ['A', s[(i + 1) % 3]], ['BC', s[(i + 2) % 3]]]; if ((i + si) % 4 === 0) xep.push(['C', s[i % 3]]);
      xep.forEach(([ca, id]) => {
        if (id === 'BH006' && d < '2026-11-25') return;
        add_(SHEETS.LICH, { 'Ngày': d, 'Mã NV': id, 'Cơ sở': st, 'Ca': ca, 'Nguồn': 'xếp', 'Cập nhật': d + ' 08:00' });
        if (d > t) return;
        if (d === t) { const now = toM(hm_()); const s0 = toM(CA[ca][0]); if (now < s0 + 10) return; const vao = s0 - 3 + R(9); const xong = now > toM(CA[ca][1]) + 15;
          add_(SHEETS.CC, { 'Mã dòng': id + '|' + d + (ca === 'C' ? '|2' : ''), 'Ngày': d, 'Mã NV': id, 'Cơ sở': st, 'Ca': ca, 'Vai': 'NV1', 'Giờ vào': hm(vao), 'Giờ ra': xong ? CA[ca][1] : '', 'Muộn (phút)': Math.max(0, vao - s0), 'Sớm (phút)': 0, 'Ảnh vào': anhCC, 'Ảnh ra': xong ? anhCC : '', 'GPS vào': '21.0115,105.8307', 'Vị trí chụp': 'Quầy thu ngân', 'AI vị trí': 'khớp' }); return }
        const vao = toM(CA[ca][0]) - 8 + R(20); const ra = toM(CA[ca][1]) - 2 + (R(6) === 0 ? 25 + R(20) : R(8)); const muon = Math.max(0, vao - toM(CA[ca][0]));
        const k = id + '|' + d + (ca === 'C' ? '|2' : '');
        add_(SHEETS.CC, { 'Mã dòng': k, 'Ngày': d, 'Mã NV': id, 'Cơ sở': st, 'Ca': ca, 'Vai': ca === 'A' ? (s[i % 3] === id ? 'NV1' : 'NV2') : 'NV1', 'Giờ vào': hm(vao), 'Giờ ra': hm(ra), 'Muộn (phút)': muon, 'Sớm (phút)': 0, 'Ảnh vào': anhCC, 'Ảnh ra': anhCC, 'GPS vào': '21.0115,105.8307', 'GPS ra': '21.0115,105.8307', 'Xin bổ sung (phút)': ra - toM(CA[ca][1]) >= 15 ? ra - toM(CA[ca][1]) : '', 'Lý do bổ sung': ra - toM(CA[ca][1]) >= 15 ? ['Khách đặt bánh sinh nhật đến muộn', 'Gói đơn sỉ gấp', 'Kiểm lô hàng nhập cuối ngày'][R(3)] : '', 'Cảnh báo': '', 'Ghi chú': '', 'Vị trí chụp': ['Quầy thu ngân', 'Tủ bánh', 'Cửa ra vào'][R(3)], 'AI vị trí': 'khớp' });
        if (ca !== 'C' && d >= addD_(t, -10)) {
          const viec = ca === 'A' ? ['CV01', 'CV03', 'CV04', 'CV06', 'CV16'] : ['CV06', 'CV07', 'CV16', 'CV08', 'CV21'];
          viec.forEach((v, j) => { if (j % 2 === (i % 2)) upsert_(SHEETS.VC, x => x['Ngày'] === d && x['Cơ sở'] === st && x['Ca'] === ca && x['Mã việc'] === v, { 'Ngày': d, 'Cơ sở': st, 'Ca': ca, 'Mã việc': v, 'Trạng thái': R(9) === 0 ? 'cho' : 'xong', 'Ghi chú': '', 'Người': id, 'Lúc': d + ' ' + hm(vao + 40 + j * 25), 'Ảnh': j === 0 ? anhViec : '', 'AI điểm': j === 0 ? 8 : '', 'AI nhận xét': j === 0 ? 'Ảnh rõ, đúng việc' : '', 'AI trạng thái': j === 0 ? 'xong' : '' }) });
          if (s[i % 3] === id || ca === 'BC') add_(SHEETS.BG, { 'Mã': d + '|' + st + '|' + ca, 'Ngày': d, 'Cơ sở': st, 'Ca': ca, 'Người viết': id, 'Lúc': d + ' ' + hm(ra - 5), 'Nội dung': JSON.stringify(R(3) === 0 ? { 0: '2 đơn sinh nhật khách hẹn lấy 18h, đã để tủ mát', 6: '1 bánh bông lan bị móp do rơi' } : R(2) ? {} : { 5: '1 bill hủy do khách đổi bánh, đã ghi sổ' }), 'Nháp': '', 'Đã đọc': '' });
        }
      });
    });
  }
  // duyệt: phần lớn tháng trước đã duyệt
  rows_(SHEETS.CC).filter(r => r['Ngày'] < addD_(t, -6)).forEach(r => { if (+r['Muộn (phút)'] > 0) add_(SHEETS.DUYET, { 'Loại': 'muon', 'Mã dòng': r['Mã dòng'], 'Mã NV': r['Mã NV'], 'Ngày': r['Ngày'], 'Ca': r['Ca'], 'Số phút': r['Muộn (phút)'], 'Quyết định': 'phat', 'Giá trị': 20000, 'Ghi chú': '', 'Người duyệt': 'QL01', 'Lúc': r['Ngày'] + ' 21:00' }); if (r['Xin bổ sung (phút)']) add_(SHEETS.DUYET, { 'Loại': 'bs', 'Mã dòng': r['Mã dòng'], 'Mã NV': r['Mã NV'], 'Ngày': r['Ngày'], 'Ca': r['Ca'], 'Số phút': r['Xin bổ sung (phút)'], 'Quyết định': 'du', 'Giá trị': r['Xin bổ sung (phút)'], 'Ghi chú': '', 'Người duyệt': 'QL01', 'Lúc': r['Ngày'] + ' 21:00' }) });
  // đăng ký ca tuần sau (BH003, BH005 chưa gửi)
  const nw = addD_(mon_(t), 7);
  ['BH001', 'BH002', 'BH004', 'BH006'].forEach((id, j) => { const st = j < 2 ? 'DVN' : 'TC'; for (let i = 0; i < 7; i++) if ((i + j) % 3 !== 2) add_(SHEETS.DK, { 'Tuần': nw, 'Mã NV': id, 'Ngày': addD_(nw, i), 'Cơ sở': st, 'Ca': (i + j) % 2 ? 'A' : 'BC', 'Ghi chú': i === 0 && j === 0 ? 'Thứ Hai em làm được cả ngày' : '', 'Gửi lúc': addD_(t, -1) + ' 19:30' }) });
  // xin nghỉ chờ duyệt
  add_(SHEETS.XN, { 'Mã': 'XN' + R(9999), 'Mã NV': 'BH002', 'Ngày': addD_(t, 2), 'Ca': 'A', 'Người thay': 'BH003', 'Thay đồng ý': 'x', 'Bù ngày': addD_(t, 5), 'Bù ca': 'C', 'Lý do': 'Em có lịch thi cuối kỳ', 'Gửi lúc': addD_(t, -1) + ' 10:15', 'Trạng thái': '' });
  // tin nhắn
  [['QL01', 'all', 'Thông báo', 'Từ thứ Hai tuần sau, ca A nhận bánh từ bếp lúc 6h15. Cả nhà chú ý giúp chị nhé.', -2], ['QL01', 'BH001', 'Khen', 'Mai sắp xếp tủ bánh hôm qua rất đẹp, khách khen nhiều. Cảm ơn em!', -1], ['BH001', 'QL01', 'Tin', 'Dạ em cảm ơn chị ạ!', -1], ['KT01', 'BH002', 'Thông báo', 'Chị đã cập nhật số tài khoản mới của em.', -3], ['QL01', 'BH004', 'Nhắc nhở', 'Châu nhớ chụp đủ ảnh tủ mát cuối ca nhé.', 0], ['HT', 'BH005', 'Nhắc nhở', 'Bạn chưa check-out ca hôm qua.', -1]]
    .forEach((x, j) => add_(SHEETS.TIN, { 'Mã': 'T' + j + R(9999), 'Lúc': addD_(t, x[4]) + ' ' + ['08:10', '20:05', '20:12', '15:40', '07:05', '20:00'][j], 'Người gửi': x[0], 'Gửi tới': x[1], 'Loại': x[2], 'Nội dung': x[3], 'Ảnh': '', 'Trả lời tin': '', 'Đã đọc': '' }));
  // hồ sơ chờ kế toán
  add_(SHEETS.HS, { 'Mã': 'HS1', 'Mã NV': 'BH005', 'Mục': 'Số tài khoản', 'Nội dung': 'Em đổi sang tài khoản Techcombank 1903 5566 7788', 'Lúc': addD_(t, -1) + ' 09:00', 'Trạng thái': '' });
  setCfg_('SO_TAY_PDF', '[]');
  setCfg_('LIXI_THU', 'x'); setCfg_('LIXI_BAT', 'x'); setCfg_('LIXI_CFG', JSON.stringify({ kieu: 'ngaunhien', muc: [{ v: 50000, n: 2 }, { v: 20000, n: 5 }, { v: 10000, n: 10 }], deu: 0, toiThieu: 10000 }));
}

window.__srv={doPost:doPost,caiDatLanDau:caiDatLanDau,seed:seedDemo_};
})();
/* khởi động kho demo */
document.title='Jerry Bán hàng · DEMO';
(function(){try{var u=location.origin+location.pathname+'?demo';var m={name:'Jerry Bán Hàng · Demo',short_name:'Jerry Demo',start_url:u,scope:location.origin+location.pathname,display:'standalone',background_color:'#F6EBDD',theme_color:'#3E2216',icons:[{src:new URL('icon-192.png',location.href).href,sizes:'192x192',type:'image/png'},{src:new URL('icon-512.png',location.href).href,sizes:'512x512',type:'image/png'}]};var l=document.querySelector('link[rel=manifest]');if(l)l.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(m));var t=document.querySelector('meta[name=apple-mobile-web-app-title]');if(t)t.content='Jerry Demo'}catch(e){}})();
(function(){ if(!__demoNap()) DEMO.khoiTao(__srv.seed); })();
document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent=".dmbar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);z-index:90;color:#F2C14E;font:700 10px/16px 'Be Vietnam Pro',sans-serif;pointer-events:none;white-space:nowrap;padding-bottom:max(0px,calc(env(safe-area-inset-bottom) - 16px))}\n.nav{border-bottom-width:max(18px,env(safe-area-inset-bottom))!important}\n.lgr~.dmbar,body:has(.lgr) .dmbar{display:none}\n.dmo{background:#FFF8E1;border:1.5px dashed #D9A85A;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:12.5px;color:#5C3A22}\n.dmo>b{color:#8A4B10;font-size:13px}\n.dmoc{display:grid;grid-template-columns:1fr 1fr;gap:6px}\n.dmoc button{border:1px solid #E2D3BF;background:#FFFBF5;border-radius:10px;padding:7px 8px;text-align:left;font:500 11.5px 'Be Vietnam Pro',sans-serif;color:#5C3A22;display:flex;flex-direction:column;gap:1px}\n.dmoc button b{font-size:13px;color:#3E2216}\n.dmor{border:0;background:none;color:#A3231A;font:700 12.5px 'Be Vietnam Pro',sans-serif;text-decoration:underline;align-self:center;padding:4px}\n.dmf{position:fixed;inset:0;z-index:200;background:#F6EBDD;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}\n.dmfh{display:flex;justify-content:space-between;align-items:center;background:#3E2216;color:#FBF3E8;padding:12px 14px;font-size:14px}\n.dmfh button{border:0;background:#FBF3E8;color:#3E2216;border-radius:8px;padding:6px 10px;font-weight:700}\n.dmft{display:flex;gap:4px;overflow-x:auto;padding:8px;background:#EADCC8}\n.dmft button{flex:0 0 auto;border:0;border-radius:8px;padding:6px 10px;background:#FFFBF5;font-weight:700;font-size:12px;color:#5C3A22}\n.dmft button.on{background:#3E2216;color:#fff}\n.dmfn{margin:6px 10px;font-size:11.5px;color:#7A6250}\n.dmfb{flex:1;overflow:auto;padding:0 8px 20px}\n.dmfb table{border-collapse:collapse;font-size:11px;background:#fff}\n.dmfb th{background:#3E2216;color:#fff;padding:5px 6px;white-space:nowrap}\n.dmfb td{border:1px solid #E8D9C5;padding:4px 6px;white-space:nowrap}\nbody:has(#ov) .dmbar{display:none}\n";document.head.appendChild(s);var b=document.createElement('div');b.className='dmbar';b.textContent='BẢN DEMO · dữ liệu mẫu, không ảnh hưởng dữ liệu thật';document.body.appendChild(b)});
