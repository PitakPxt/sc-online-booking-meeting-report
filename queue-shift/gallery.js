// SC Online Booking · wireframe: queue shift on save
// All vehicles, prices and queue numbers below are MOCK DATA for the prototype.
(() => {
  const VEHICLE = {
    title: 'MU-X 4x2 2.2 Active A/T 2026',
    paint: 'สีเงินโบฮีเมียน เมทัลลิก (BOS)',
    code: 'UUA', variant: '2.2 Active 2026', price: 1194000,
    equip: 'MU000', equipName: 'MU-X (LCV)',
  };
  const QUEUE_START = 8;        // mock: first queue number shown in step 1
  const OTHER_BOOKINGS = 2;     // mock: cars saved by other salespeople meanwhile
  const STEP_TITLES = ['เลือกรถยนต์', 'ข้อมูลลูกค้า', 'อุปกรณ์ตกแต่ง', 'รายละเอียดการจอง', 'สรุปรายการจอง'];

  const baht = n => '฿ ' + new Intl.NumberFormat('th-TH').format(n);
  const $ = s => document.querySelector(s);

  const fresh = () => ({
    screen: 'sub',
    qty: 2,
    start: 'wait',
    shown: { ready: false, n: QUEUE_START },   // queue the salesperson saw
    server: null,                              // queue backend returns on save
    raced: false,                              // other bookings already saved?
    previous: null,                            // queue label before the shift (for step 1 banner)
    saving: false,
    sheet: null,
    final: null,
  });
  let S = fresh();
  let scenario = 'shift';
  let lastFocus = null;

  const qLabel = (q, qty = S.qty) => q.ready ? 'รับรถทันที'
    : qty > 1 ? `คิวที่ ${q.n} - ${q.n + qty - 1}` : `คิวที่ ${q.n}`;
  const sameQueue = (a, b) => a.ready === b.ready && (a.ready || a.n === b.n);

  const icon = {
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    queue: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5L22 20H2L12 3.5z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.3"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    dot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  };

  /* ---------- server simulation ---------- */
  function serverQueueOnSave() {
    if (S.raced) return S.server;              // other bookings only race once per run
    S.raced = true;
    const shown = S.shown;
    if (scenario === 'shift' && !shown.ready) return { ready: false, n: shown.n + OTHER_BOOKINGS };
    if (scenario === 'lost' && shown.ready) return { ready: false, n: 1 };
    // 'same', and 'partial' (stock covers only some cars → still รับรถทันที)
    return { ...shown };
  }

  /* ---------- screens ---------- */
  function renderSub() {
    const updated = !!S.previous;
    return `
      ${updated ? `<div class="banner" role="status">${icon.alert}<div><b>ลำดับคิวอัปเดตเป็นค่าล่าสุดแล้ว</b><br>คิวเดิม ${S.previous} มีใบจองอื่นบันทึกก่อน แก้รุ่นย่อย สี หรือจำนวนได้ ข้อมูลลูกค้าและขั้นอื่นยังอยู่ครบ</div></div>` : ''}
      <div class="hero" ${updated ? 'style="margin-top:12px"' : ''}>
        <img class="logo" src="assets/mu-x-logo.webp" alt="MU-X">
        <img class="car" src="assets/mu-x.webp" alt="">
        <div class="name"><h3>${VEHICLE.title}</h3><p>${VEHICLE.paint}</p></div>
        <div class="swatches" aria-hidden="true"><span class="on"></span><span class="w"></span></div>
      </div>
      <div class="form-card">
        <span class="field-label">รุ่นย่อย</span>
        <div class="select"><span class="chip">${VEHICLE.code}</span><span class="grow">${VEHICLE.variant}</span><b>${baht(VEHICLE.price)}</b>${icon.chevron}</div>
        <span class="field-label">อุปกรณ์ติดตั้งพิเศษ</span>
        <div class="select"><span class="chip">${VEHICLE.equip}</span><span class="grow">${VEHICLE.equipName}</span>${icon.chevron}</div>
        <span class="field-label" id="qty-label">จำนวน (คัน)</span>
        <div class="stepper" role="group" aria-labelledby="qty-label">
          <button type="button" data-qty="-1" aria-label="ลดจำนวนรถ" ${S.qty <= 1 ? 'disabled' : ''}>−</button>
          <output aria-live="polite">${S.qty}</output>
          <button type="button" data-qty="1" aria-label="เพิ่มจำนวนรถ">+</button>
        </div>
        <div class="queue-panel ${updated ? 'updated' : ''}" aria-live="polite">
          <b>ลำดับคิว</b>
          <div class="q">${qLabel(S.shown)}${updated ? `<span class="was">เดิม <s>${S.previous}</s></span>` : ''}</div>
          <small>${S.shown.ready
            ? '*รถยนต์ตามรายการจองของท่านพร้อมสำหรับการส่งมอบเมื่อกระบวนการซื้อขายเสร็จสิ้น ที่ปรึกษาการขาย จะติดต่อท่านเพื่อนัดหมายในลำดับต่อไป'
            : '* ลำดับคิวการจองเป็นการประมาณการ ณ วันที่แสดงผลเท่านั้น อาจเปลี่ยนแปลงได้ตามเงื่อนไขของบริษัทฯ'}</small>
        </div>
      </div>`;
  }

  function renderSummary() {
    return `<div class="pad">
      <div class="card">
        <h3>รถยนต์</h3>
        <div class="kv"><span>รุ่น</span><b>${VEHICLE.title}</b></div>
        <div class="kv"><span>สี</span><b>${VEHICLE.paint}</b></div>
        <div class="kv"><span>จำนวน</span><b>${S.qty} คัน</b></div>
        <div class="kv"><span>ลำดับคิว (ประมาณการ)</span><b class="q">${qLabel(S.shown)}</b></div>
        <div class="kv"><span>ราคารวมทั้งหมด</span><b>${baht(VEHICLE.price * S.qty)}</b></div>
      </div>
      <div class="card">
        <h3>ลูกค้า</h3>
        <div class="kv"><span>ชื่อ-นามสกุล</span><b>นายสมชาย ใจดี (ข้อมูลจำลอง)</b></div>
        <div class="kv"><span>ประเภทการซื้อ</span><b>ไฟแนนซ์</b></div>
        <div class="kv"><span>เงินจอง</span><b>${baht(20000 * S.qty)}</b></div>
      </div>
      <p class="skipped">ขั้นที่ 2–4 ข้ามไว้ในต้นแบบนี้ (ข้อมูลจำลองถูกกรอกครบแล้ว) เพื่อโฟกัสจังหวะกดบันทึก</p>
    </div>`;
  }

  function renderContract() {
    const pages = [1, 2, 3].map(p => `<div class="page" aria-label="หน้า ${p} จาก 3">
      ${p === 1 ? `<h3>สัญญาจองรถยนต์</h3><p class="sub">บริษัท อีซูซุ สยามซิตี้ (ข้อมูลจำลอง)</p>
        <div class="line"></div><div class="line m"></div>
        <div class="hl"><span>${VEHICLE.title} × ${S.qty}</span><b>${baht(VEHICLE.price * S.qty)}</b></div>
        <div class="hl"><span>ลำดับคิว</span><b>${qLabel(S.shown)}</b></div>` : ''}
      <div class="line"></div><div class="line m"></div><div class="line s"></div><div class="line"></div><div class="line m"></div>
      <div class="line"></div><div class="line s"></div><div class="line m"></div><div class="line"></div>
      <span class="pg">หน้า ${p}/3</span></div>`).join('');
    return `<div class="contract">${pages}</div>`;
  }

  function renderDone() {
    return `<div class="result">
      <div class="ok">${icon.check}</div>
      <h3>บันทึกใบจองแล้ว</h3>
      <p>เลขที่ใบจอง BK-2569-000128 (ข้อมูลจำลอง)</p>
      <span class="q-final">${qLabel(S.final)}</span>
      <div class="choose">
        <button type="button" data-toast="ไปหน้าเซ็นสัญญา (นอกขอบเขตต้นแบบนี้)"><b>เซ็นทันที</b><span>ลูกค้าเซ็นบนแท็บเล็ตเครื่องนี้</span></button>
        <button type="button" data-toast="แสดง QR/ลิงก์ (นอกขอบเขตต้นแบบนี้)"><b>แชร์ให้ลูกค้าเซ็น</b><span>ส่ง QR หรือลิงก์ ลูกค้ายืนยันวันเกิด</span></button>
      </div>
    </div>`;
  }

  const SCREENS = {
    sub: { step: 0, title: 'สร้างใบจอง', render: renderSub, back: null },
    summary: { step: 4, title: 'สร้างใบจอง', render: renderSummary, back: 'sub' },
    contract: { step: null, title: 'สัญญาจอง', render: renderContract, back: 'summary' },
    done: { step: null, title: 'สร้างใบจอง', render: renderDone, back: null },
  };

  function footer() {
    const total = `<div class="totals"><div><span>ราคารวมต่อคัน</span><b>${baht(VEHICLE.price)}</b></div>
      <div><span>ราคารวมทั้งหมด</span><b>${baht(VEHICLE.price * S.qty)}</b> <small>(ราคารวมภาษีมูลค่าเพิ่ม)</small></div></div>`;
    if (S.screen === 'sub') return `${total}<button type="button" class="btn primary" data-go="summary">ถัดไป</button>`;
    if (S.screen === 'summary') return `<button type="button" class="btn primary" data-go="contract">ดูสัญญาจอง</button>`;
    if (S.screen === 'contract') return S.saving
      ? `<button type="button" class="btn primary" id="save" disabled aria-busy="true"><span class="spin" aria-hidden="true"></span>กำลังบันทึกและตรวจสอบคิว…</button>`
      : `<button type="button" class="btn primary" id="save">บันทึก</button>`;
    return '';
  }

  function render(focus = false) {
    const cfg = SCREENS[S.screen];
    $('#app-title').textContent = cfg.title;
    $('#back').hidden = !cfg.back;
    const steps = $('#steps');
    steps.hidden = cfg.step === null;
    [...steps.children].forEach((li, i) => {
      li.className = i < cfg.step ? 'done' : i === cfg.step ? 'on' : '';
      if (i === cfg.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#screen').innerHTML = cfg.render();
    $('#footer').innerHTML = footer();
    document.querySelectorAll('.jump [data-go]').forEach(b => {
      if (b.dataset.go === S.screen) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    syncControls();
    if (focus) { $('#screen').scrollTop = 0; $('#screen').focus({ preventScroll: true }); }
  }

  function go(screen) {
    if (!SCREENS[screen]) return;
    S.screen = screen;
    render(true);
  }

  /* ---------- save + sheet ---------- */
  function save() {
    if (S.saving) return;
    S.saving = true; render();
    setTimeout(() => {
      S.saving = false;
      S.server = serverQueueOnSave();
      if (sameQueue(S.server, S.shown)) return commit(S.shown);
      openSheet(S.shown.ready && !S.server.ready ? 'lost' : 'shift');
    }, 900);
  }

  function commit(queue) {
    S.final = { ...queue };
    S.previous = null;
    S.screen = 'done';
    render(true);
  }

  function sheetHTML(kind) {
    const oldQ = qLabel(S.shown), newQ = qLabel(S.server);
    const I = n => `<svg class="sc-icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
    const lost = kind === 'lost';
    const head = lost
      ? `<div class="qs-icon">${I('warning-2-bold')}</div><div class="qs-head-text"><h2 class="sc-sheet__title" id="sheet-title">รถพร้อมส่งมอบถูกจองหมดแล้ว</h2>
         <p class="sc-sheet__desc" id="sheet-desc">ระหว่างกรอกข้อมูล มีใบจองอื่นบันทึกก่อน ใบจองนี้จึงต้องเข้าคิวรอ ใบจองยังไม่ถูกบันทึก</p></div>`
      : `<div class="qs-icon">${I('warning-2-bold')}</div><div class="qs-head-text"><h2 class="sc-sheet__title" id="sheet-title">ลำดับคิวเปลี่ยนแล้ว</h2>
         <p class="sc-sheet__desc" id="sheet-desc">ระหว่างกรอกข้อมูล มีใบจองรุ่นเดียวกันบันทึกก่อน ${OTHER_BOOKINGS} คัน ใบจองนี้ยังไม่ถูกบันทึก</p></div>`;
    const compare = `
      <div class="qs-compare">
        <div class="qs-box old"><span class="qs-label">ตอนเลือกรถ</span><b>${oldQ}</b></div>
        <div class="qs-arrow" aria-hidden="true">${I('arrow-right')}</div>
        <div class="qs-box new"><span class="qs-label">คิวล่าสุด</span><b>${newQ}</b></div>
      </div>`;
    return `
      <div class="sc-sheet__header">${head}</div>
      ${compare}
      <div class="sc-sheet__cta">
        <button type="button" class="sc-btn sc-btn--l sc-btn--primary sc-btn--block" id="accept"><span>บันทึก</span></button>
        <button type="button" class="sc-btn sc-btn--l sc-btn--grey-outline sc-btn--block" id="edit"><span>กลับไปแก้ไขรถ</span></button>
      </div>`;
  }

  function openSheet(kind) {
    S.sheet = kind;
    render();
    lastFocus = document.activeElement;
    const sheet = $('#sheet'), scrim = $('#scrim');
    sheet.className = 'sheet sc-sheet' + (kind === 'lost' ? ' warn' : '');
    sheet.setAttribute('aria-describedby', 'sheet-desc');
    $('#sheet-body').innerHTML = sheetHTML(kind);
    sheet.hidden = false; scrim.hidden = false;
    $('#screen').inert = true; $('#footer').inert = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { sheet.classList.add('show'); scrim.classList.add('show'); }));
    setTimeout(() => $('#accept').focus(), 60);
  }

  function closeSheet(after) {
    const sheet = $('#sheet'), scrim = $('#scrim');
    sheet.classList.remove('show'); scrim.classList.remove('show');
    $('#screen').inert = false; $('#footer').inert = false;
    S.sheet = null;
    const done = () => { sheet.hidden = true; scrim.hidden = true; after && after(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done(); else setTimeout(done, 380);
  }

  function dismissSheet() {
    closeSheet(() => { render(); $('#save')?.focus(); toast('ยังไม่ได้บันทึกใบจอง'); });
  }

  function toast(msg) {
    const t = $('#toast');
    t.className = 'toast sc-toast sc-toast--solid-grey';
    t.innerHTML = '<svg class="sc-icon" aria-hidden="true"><use href="#i-info-circle-bold"/></svg><span></span>';
    t.querySelector('span').textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600);
  }

  /* ---------- gallery controls ---------- */
  function syncControls() {
    document.querySelectorAll('[data-start]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.start === (S.shown.ready ? 'ready' : 'wait'))));
    const hint = {
      same: 'คิวตอนบันทึกตรงกับที่เห็น',
      shift: S.shown.ready ? 'เลือก “รอคิว” เพื่อดูคิวขยับ' : `ตอนบันทึกคิวจะเลื่อนไป ${OTHER_BOOKINGS} คัน`,
      lost: S.shown.ready ? 'ตอนบันทึกสต็อกจะหมด' : 'เลือก “รับรถทันที” เพื่อดูกรณีนี้',
      partial: S.shown.ready ? `จอง ${S.qty} คัน สต็อกเหลือ 1 คัน → ยังรับรถทันที` : 'เลือก “รับรถทันที” เพื่อดูกรณีนี้',
    }[scenario];
    $('#start-hint').textContent = (S.raced ? 'รอบนี้ใบจองอื่นบันทึกไปแล้ว กด “เริ่มใหม่” เพื่อจำลองซ้ำ · ' : '') + hint;
  }

  function setStart(start) {
    S.shown = start === 'ready' ? { ready: true, n: 0 } : { ready: false, n: QUEUE_START };
    S.previous = null;
    render();
  }

  function reset() {
    if (S.sheet) closeSheet();
    S = fresh();
    setStart(scenario === 'lost' || scenario === 'partial' ? 'ready' : 'wait');
    go('sub');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.qty) { S.qty = Math.max(1, S.qty + Number(t.dataset.qty)); return render(); }
    if (t.dataset.start) return setStart(t.dataset.start);
    if (t.dataset.toast) return toast(t.dataset.toast);
    if (t.dataset.ref) return setRef(t.dataset.ref);
    switch (t.id) {
      case 'back': return go(SCREENS[S.screen].back);
      case 'save': return save();
      case 'reset': return reset();
      case 'accept': {
        const q = { ...S.server };
        return closeSheet(() => commit(q));
      }
      case 'edit': {
        S.previous = qLabel(S.shown);
        S.shown = { ...S.server };
        return closeSheet(() => go('sub'));
      }
    }
  });
  document.addEventListener('change', e => {
    if (e.target.name === 'scenario') {
      scenario = e.target.value;
      reset();
    }
  });
  $('#scrim').addEventListener('click', dismissSheet);
  document.addEventListener('keydown', e => {
    if (!S.sheet) return;
    if (e.key === 'Escape') { e.preventDefault(); dismissSheet(); }
    if (e.key === 'Tab') {   // keep focus inside the sheet
      const f = [...$('#sheet').querySelectorAll('button:not(:disabled), input')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- reference panel ---------- */
  const REFS = {
    range: { src: 'references/step1-queue-range.png', alt: 'Figma: หน้ารุ่นย่อย แสดงลำดับคิว คิวที่ 8 - 9', node: '40008393-17927' },
    ready: { src: 'references/step1-queue-ready.png', alt: 'Figma: หน้ารุ่นย่อย แสดงลำดับคิว รับรถทันที', node: '40008393-18135' },
  };
  function setRef(key) {
    const r = REFS[key];
    $('#ref-img').src = r.src; $('#ref-img').alt = r.alt;
    $('#ref-link').href = `https://www.figma.com/design/BHbjDWZUiS41dJLQFLq2tU/SC-Online-Booking?node-id=${r.node}`;
    document.querySelectorAll('[data-ref]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.ref === key)));
  }

  /* ---------- fit device to column ---------- */
  const device = $('#device');
  const fit = () => {
    const w = device.parentElement.clientWidth - 24;
    device.style.setProperty('--s', Math.min(1, w / 744).toFixed(4));
  };
  new ResizeObserver(fit).observe(device.parentElement);

  render();
})();
