"use strict";

const gifts = [
  ["rustproof", "พ่นกันสนิม"], ["paint", "เคลือบสี"], ["film", "ฟิล์ม"],
  ["visor", "กันสาด"], ["seat", "เบาะแค็บ"], ["plate", "กรอบป้าย"],
  ["mat", "ผ้ายาง"], ["liner", "ไลเนอร์"], ["gift-set", "ของที่ระลึก (Gift Set)"],
  ["insurance", "ประกันภัยรถยนต์"], ["ctpl", "พ.ร.บ."],
  ["fog-light", "ไฟท้ายตัดหมอก"], ["cargo-tray", "ถาดรองท้าย"], ["carpet", "พรมกระดุม"],
  ["floor-mat", "พรมปูพื้นรถยนต์เข้ารูป 6D"], ["mirror", "พับกระจกไฟฟ้า"],
  ["push-start", "พุชสตาร์ทพร้อมไฟตัดหมอก"], ["foot-light", "ไฟติดใต้เท้า"],
  ["sunshade", "ม่านบังแดด"], ["memory", "เมมโมรี่การ์ด"], ["wheels", "ยางพร้อมล้อแม็กซ์"],
  ["roof-rack", "ราวหลังคา"], ["tech-lock", "ล็อคเทค"], ["double-lock", "ล็อคเทคพร้อมล็อคยาง"],
  ["tailgate", "ล็อคฝาท้าย"], ["spare-lock", "ล็อคยางอะไหล่"]
].map(([id, name]) => ({ id, name }));

const screens = {
  step: { title: "สร้างใบจอง", photo: "step-3", node: "40008146-553006", caption: "ขั้นตอน 3 · อุปกรณ์ตกแต่ง" },
  picker: { title: "เพิ่มของแถม", photo: "picker", node: "40008146-474481", caption: "หน้าค้นหาและเลือกของแถม" },
  summary: { title: "สร้างใบจอง", photo: "summary", node: "40008888-18481", caption: "ขั้นตอน 5 · หน้าสรุปเดิมแสดงจำนวนของแถม" },
  list: { title: "รายการจองทั้งหมด", photo: "detail", node: "40008888-19620", caption: "ภาพเทียบหน้ารายละเอียดที่เปิดจากรายการจอง" },
  detail: { title: "รายละเอียด", photo: "detail", node: "40008888-19620", caption: "หน้ารายละเอียดของแถมและอุปกรณ์" }
};

const selected = new Set(gifts.slice(0, 9).map(gift => gift.id));
const visibleOnStep = new Set(gifts.slice(0, 11).map(gift => gift.id));
const memos = new Map();

let current;
let pickerSelection;
let savedBooking;
let detailFrom;
let editingGift;
let statusTimeout;
let deletedMemo;
let noteLayout = "icon";

const get = id => document.getElementById(id);
const screen = get("screen");
const title = get("screen-title");
const action = get("action");
const back = get("back");
const dialog = get("memo-dialog");
const memoValue = get("memo-value");
const noteManager = get("note-manager");
const prototype = document.querySelector(".prototype");
const noteIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h10A2.5 2.5 0 0 1 19.5 6v12a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18V6A2.5 2.5 0 0 1 7 3.5Z"/><path d="M8.5 8.5h7m-7 3.5h7m-7 3.5h4"/></svg>';

function countText(size) {
  return "ของแถมทั้งหมด (" + size + " รายการ)";
}

function positionNoteSheet(sheet) {
  const bounds = prototype.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportTop = viewport?.offsetTop ?? 0;
  const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
  const top = Math.max(viewportTop, bounds.top);
  const bottom = Math.min(viewportBottom, bounds.bottom);
  sheet.style.setProperty("--sheet-left", bounds.left + bounds.width / 2 + "px");
  sheet.style.setProperty("--sheet-width", bounds.width + "px");
  sheet.style.setProperty("--sheet-bottom", Math.max(0, window.innerHeight - bottom) + "px");
  sheet.style.setProperty("--sheet-height", Math.max(0, bottom - top) + "px");
}

function updateOpenNoteSheet() {
  const sheet = document.querySelector(".note-sheet[open]");
  if (sheet) positionNoteSheet(sheet);
}

window.addEventListener("resize", updateOpenNoteSheet);
window.addEventListener("scroll", updateOpenNoteSheet, { passive: true });
window.visualViewport?.addEventListener("resize", updateOpenNoteSheet);
window.visualViewport?.addEventListener("scroll", updateOpenNoteSheet);

function openNoteSheet(sheet) {
  positionNoteSheet(sheet);
  sheet.showModal();
}

function announce(message, undo = null) {
  clearTimeout(statusTimeout);
  deletedMemo = undo;
  get("status-toast").hidden = false;
  get("undo-memo").hidden = !undo;
  get("status").textContent = message;
  statusTimeout = setTimeout(() => {
    deletedMemo = null;
    get("status-toast").hidden = true;
    get("status").textContent = "";
  }, undo ? 10000 : 2200);
}

function showReference(photo = screens[current].photo) {
  const reference = screens[current];
  const node = photo === "picker-selected" ? "40008146-479010" : reference.node;
  get("reference-link").href = "https://www.figma.com/design/BHbjDWZUiS41dJLQFLq2tU/SC-Online-Booking?node-id=" + node;
  get("reference-caption").textContent = reference.caption;
  get("picker-references").hidden = current !== "picker";
  document.querySelectorAll("[data-reference]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.reference === photo));
  });
}

function go(next, focus = true) {
  if (next === "picker" && current !== "picker") pickerSelection = new Set(selected);
  if (next === "detail" && current !== "detail") {
    detailFrom = current === "summary" || current === "list" ? current : "step";
  }
  current = next;
  title.textContent = screens[next].title;
  back.hidden = false;
  back.disabled = next === "step";
  document.querySelector(".prototype").dataset.screen = next;
  screen.classList.toggle("picker", next === "picker");
  const step = { step: 3, summary: 5 }[next];
  get("steps").hidden = !step;
  get("steps").querySelectorAll("li").forEach((item, index) => {
    item.classList.toggle("complete", index + 1 < step);
    if (index + 1 === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  document.querySelectorAll("[data-go]").forEach(button => {
    if (button.dataset.go === next) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });

  if (next === "step") renderStep();
  if (next === "picker") renderPicker();
  if (next === "summary" || next === "detail") renderReview();
  if (next === "list") renderBookingList();
  showReference();

  if (focus) {
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: "start" });
  }
}

function giftCard(gift, mode, selection, notes = memos) {
  const active = selection.has(gift.id);
  const card = document.createElement("div");
  card.className = "gift";
  card.dataset.selected = String(active);
  const memo = active && notes.get(gift.id);

  if (mode === "read") {
    const name = document.createElement("p");
    name.className = "gift-name";
    name.innerHTML = '<img class="gift-check" src="assets/checkbox-on.svg" alt="">';
    name.append(gift.name);
    card.append(name);
  } else {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = mode + "-" + gift.id;
    checkbox.checked = active;
    checkbox.dataset.gift = gift.id;
    if (mode === "edit") {
      const row = document.createElement("div");
      row.className = "gift-edit-row";
      label.className = "gift-toggle";
      checkbox.setAttribute("aria-label", "เลือก " + gift.name);
      label.append(checkbox);
      row.append(label);

      const inlineAction = active && noteLayout === "inline";
      const name = document.createElement(inlineAction ? "button" : "span");
      name.className = "gift-item-name";
      if (inlineAction) {
        name.type = "button";
        name.dataset.memo = gift.id;
        name.setAttribute("aria-haspopup", "dialog");
        name.setAttribute("aria-label", gift.name + (memo ? " แก้ไขหมายเหตุ" : " เพิ่มหมายเหตุ"));
      }
      const title = document.createElement("span");
      title.textContent = gift.name;
      const heading = document.createElement("span");
      heading.className = "gift-item-heading";
      heading.append(title);
      if (inlineAction) {
        const noteLabel = document.createElement("span");
        noteLabel.className = "gift-note-label";
        noteLabel.dataset.saved = String(Boolean(memo));
        noteLabel.textContent = memo ? "มีหมายเหตุ" : "หมายเหตุ";
        noteLabel.setAttribute("aria-hidden", "true");
        heading.append(noteLabel);
      }
      name.append(heading);
      if (memo) {
        const preview = document.createElement("span");
        preview.className = "gift-note-preview";
        preview.textContent = memo;
        preview.id = "note-" + gift.id;
        if (inlineAction) name.setAttribute("aria-describedby", preview.id);
        name.append(preview);
      }
      row.append(name);
      if (active && noteLayout === "icon") {
        row.classList.add("with-note-icon");
        const noteButton = document.createElement("button");
        noteButton.type = "button";
        noteButton.className = "gift-note-icon";
        noteButton.dataset.memo = gift.id;
        noteButton.innerHTML = noteIcon;
        noteButton.setAttribute("aria-label", (memo ? "แก้ไขหมายเหตุ " : "เพิ่มหมายเหตุ ") + gift.name);
        noteButton.setAttribute("aria-haspopup", "dialog");
        if (memo) noteButton.setAttribute("aria-describedby", "note-" + gift.id);
        row.append(noteButton);
      }
      card.append(row);
    } else {
      label.append(checkbox, gift.name);
      card.append(label);
    }
  }

  if (memo && mode === "read") {
    const note = document.createElement("p");
    note.className = "gift-note-preview gift-note-read";
    note.textContent = memo;
    card.append(note);
  }
  return card;
}

function fillGrid(grid, items, mode, selection, notes, emptyText) {
  grid.replaceChildren(...items.map(gift => giftCard(gift, mode, selection, notes)));
  grid.hidden = items.length === 0;
  const message = grid.nextElementSibling;
  message.textContent = emptyText || "";
  message.hidden = items.length > 0 || !emptyText;
}

const vehicle = `
  <div class="vehicle">
    <img class="vehicle-logo" src="assets/logo.png" alt="MU-X">
    <img class="vehicle-car" src="assets/vehicle.png" alt="รถ MU-X สีเงิน">
    <strong>MU-X 4x2 2.2 Active 2027</strong>
    <div class="vehicle-meta">
      <span>UUA20-MU000</span><img src="assets/paint.svg" alt=""> สีเงินโบฮีเมียน เมทัลลิก (BOS)
    </div>
    <dl class="price-bar">
      <div><dt>ราคารถต่อคัน</dt><dd>฿ 1,194,000</dd></div>
      <div><dt>จำนวน</dt><dd>1 คัน</dd></div>
      <div><dt>ราคาทั้งหมด</dt><dd>฿ 1,194,000</dd></div>
    </dl>
  </div>`;

const accessoryOverview = `
  <section class="panel">
    <h3 class="panel-title">อุปกรณ์ตกแต่ง</h3>
    <div class="panel-body"><p class="muted">ยังไม่มีอุปกรณ์ตกแต่งในใบจองตัวอย่าง</p></div>
    <p class="count">อุปกรณ์ตกแต่งรวมต่อคัน (0 รายการ) <span>฿0</span></p>
  </section>`;

const customerOverview = `
  <section class="panel">
    <h3 class="panel-title">ข้อมูลลูกค้า</h3>
    <dl class="review-fields">
      <dt>ประเภทลูกค้า</dt><dd>บุคคลธรรมดา</dd>
      <dt>สัญชาติ</dt><dd>ไทย</dd>
      <dt>ชื่อ-นามสกุล</dt><dd>ลูกค้าตัวอย่าง</dd>
      <dt>อาชีพ</dt><dd>พนักงานประจำ</dd>
    </dl>
  </section>`;

const depositOverview = `
  <section class="panel">
    <h3 class="panel-title">รายการชำระเงินจอง</h3>
    <dl class="review-fields"><dt>วิธีชำระเงิน</dt><dd>เงินโอน</dd></dl>
    <p class="count">รวมเงินจองทั้งหมด (1 รายการ) <span>฿ 3,000</span></p>
  </section>`;

function renderStep() {
  screen.innerHTML = vehicle + `
    <section class="panel" aria-labelledby="gift-title">
      <h3 id="gift-title" class="panel-title">ของแถม</h3>
      <div class="panel-body">
        ${noteLayout === "manager"
          ? '<div class="note-manager-bar"><button type="button" id="open-note-manager" aria-haspopup="dialog">จัดการหมายเหตุ</button></div>'
          : ""}
        <div class="gift-grid" id="step-gifts"></div><p class="empty" hidden></p>
        <button type="button" class="outline full" data-go="picker"><img src="assets/add.svg" alt=""> เพิ่มของแถม</button>
      </div>
      <p id="total" class="count" aria-live="polite"></p>
    </section>` + accessoryOverview;
  fillGrid(get("step-gifts"), gifts.filter(gift => visibleOnStep.has(gift.id)), "edit", selected);
  get("total").textContent = countText(selected.size);
  updateNoteManagerAction();
  action.textContent = "ดูสรุปรายการจอง";
}

function renderPicker() {
  screen.innerHTML = `
    <label for="query">ค้นหาของแถม</label>
    <div class="search-row">
      <input id="query" type="search" placeholder="ค้นหาชื่อของแถม" autocomplete="off">
      <button type="button" id="clear-query" hidden>ล้าง</button>
    </div>
    <div class="picker-block">
      <h3 id="selected-count" aria-live="polite"></h3>
      <div class="picker-results" tabindex="0" role="region" aria-labelledby="selected-count">
        <div class="gift-grid" id="chosen"></div><p class="empty" hidden></p>
      </div>
    </div>
    <div class="picker-block">
      <h3 id="available-title">เลือกรายการของแถม</h3>
      <div class="picker-results" tabindex="0" role="region" aria-labelledby="available-title">
        <div class="gift-grid" id="available"></div><p class="empty" role="status" hidden></p>
      </div>
    </div>`;
  updatePicker();
}

function updatePicker() {
  const query = get("query").value.trim().toLocaleLowerCase("th");
  const matches = gifts.filter(gift => gift.name.toLocaleLowerCase("th").includes(query));
  get("clear-query").hidden = !get("query").value;
  get("selected-count").textContent = "เลือกแล้ว " + pickerSelection.size + " รายการ";
  fillGrid(get("chosen"), matches.filter(gift => pickerSelection.has(gift.id)), "pick", pickerSelection, memos,
    query ? "ไม่มีรายการที่เลือกตรงกับคำค้น" : "ยังไม่ได้เลือกของแถม");
  fillGrid(get("available"), matches.filter(gift => !pickerSelection.has(gift.id)), "pick", pickerSelection, memos,
    query ? "ไม่พบของแถมเพิ่มเติมที่ตรงกับคำค้น" : "เลือกของแถมครบทุกตัวเลือก");
  action.textContent = "บันทึก (" + pickerSelection.size + ")";
}

function renderReview() {
  const booking = current === "detail" && detailFrom !== "summary" && savedBooking;
  const selection = booking ? booking.selection : selected;
  const notes = booking ? booking.notes : memos;
  const summary = current === "summary";
  screen.innerHTML = (summary ? vehicle + customerOverview : depositOverview) + `
    <section class="panel" aria-labelledby="review-title">
      <header class="panel-title">
        <h3 id="review-title">${summary ? "รายละเอียดการจอง" : "ของแถม"}</h3>
        ${summary ? '<button type="button" data-go="detail">ดูรายละเอียด</button>' : ""}
      </header>
      ${summary ? `<dl class="review-fields">
        <dt>ประเภทการขาย</dt><dd>ไฟแนนซ์</dd>
        <dt>วันที่คาดว่าจะออกรถ</dt><dd>15/02/2569</dd>
        <dt>จำนวนเงินจอง</dt><dd>฿ 3,000</dd>
      </dl>` : ""}
      ${summary ? "" : `<div class="panel-body">
        <div class="gift-grid" id="review-gifts"></div><p class="empty" hidden></p>
      </div>
      <p class="count">${countText(selection.size)}</p>`}
    </section>` + (summary ? "" : accessoryOverview);
  if (!summary) {
    fillGrid(get("review-gifts"), gifts.filter(gift => selection.has(gift.id)), "read", selection, notes, "ไม่มีของแถมในใบจองนี้");
  }
  action.textContent = current === "summary" ? "ยืนยันใบจองตัวอย่าง" : "ย้อนกลับ";
}

function renderBookingList() {
  screen.innerHTML = `<section class="panel">
    <h3 class="panel-title">ใบจองตัวอย่าง</h3>
    <div class="panel-body">
      <p><strong>SC-DEMO-001</strong> · MU-X 4x2 2.2 Active 2027</p>
      <p>${countText(savedBooking.selection.size)}</p>
      <button type="button" class="outline full" data-go="detail">เปิดรายละเอียดใบจอง</button>
    </div>
  </section>`;
  action.textContent = "กลับไปอุปกรณ์ตกแต่ง";
}

document.addEventListener("click", event => {
  const navigation = event.target.closest("[data-go]");
  const reference = event.target.closest("[data-reference]");
  const memo = event.target.closest("[data-memo]");
  const layout = event.target.closest("[data-note-layout]");
  if (layout) {
    noteLayout = layout.dataset.noteLayout;
    document.querySelectorAll("[data-note-layout]").forEach(button => {
      button.setAttribute("aria-pressed", String(button === layout));
    });
    go("step", false);
  } else if (event.target.id === "open-note-manager") {
    openNoteManager();
  } else if (navigation) {
    go(navigation.dataset.go);
  } else if (reference) {
    showReference(reference.dataset.reference);
  } else if (memo) {
    if (noteManager.open) noteManager.close();
    editingGift = gifts.find(gift => gift.id === memo.dataset.memo);
    const existing = memos.get(editingGift.id) || "";
    get("memo-heading").textContent = existing ? "แก้ไขหมายเหตุของแถม" : "เพิ่มหมายเหตุของแถม";
    get("memo-item").textContent = editingGift.name;
    memoValue.value = existing;
    updateMemoAction();
    openNoteSheet(dialog);
    memoValue.focus({ preventScroll: true });
  } else if (event.target.id === "clear-query") {
    get("query").value = "";
    updatePicker();
    get("query").focus();
  }
});

screen.addEventListener("input", event => {
  if (event.target.id === "query") updatePicker();
});

screen.addEventListener("change", event => {
  const checkbox = event.target;
  if (!checkbox.dataset.gift) return;
  const id = checkbox.dataset.gift;
  const selection = current === "picker" ? pickerSelection : selected;
  if (checkbox.checked) selection.add(id);
  else selection.delete(id);
  if (current === "picker") {
    updatePicker();
    get("pick-" + id).focus();
  } else {
    const gift = gifts.find(item => item.id === id);
    checkbox.closest(".gift").replaceWith(giftCard(gift, "edit", selected));
    get("edit-" + id).focus();
    get("total").textContent = countText(selected.size);
    updateNoteManagerAction();
  }
});

function updateMemoAction() {
  if (memoValue.value.length > memoValue.maxLength) {
    // Avoid leaving half of an emoji when truncating a programmatically filled value.
    memoValue.value = memoValue.value.slice(0, memoValue.maxLength).replace(/[\uD800-\uDBFF]$/, "");
  }
  get("remark-count").textContent = memoValue.value.length + "/" + memoValue.maxLength;
  get("clear-remark").hidden = memoValue.value.length === 0;
}

function updateNoteManagerAction() {
  const button = get("open-note-manager");
  if (!button) return;
  const count = [...selected].filter(id => memos.has(id)).length;
  button.textContent = count ? "จัดการหมายเหตุ (" + count + ")" : "จัดการหมายเหตุ";
  button.disabled = selected.size === 0;
}

function openNoteManager() {
  const buttons = gifts.filter(gift => selected.has(gift.id)).map(gift => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "note-manager-item";
    button.dataset.memo = gift.id;
    const name = document.createElement("strong");
    name.textContent = gift.name;
    const detail = document.createElement("span");
    detail.textContent = memos.get(gift.id) || "เพิ่มหมายเหตุ";
    button.append(name, detail);
    return button;
  });
  get("note-manager-list").replaceChildren(...buttons);
  openNoteSheet(noteManager);
}

memoValue.addEventListener("input", updateMemoAction);
get("clear-remark").addEventListener("click", () => {
  memoValue.value = "";
  updateMemoAction();
  memoValue.focus({ preventScroll: true });
});
get("cancel-memo").addEventListener("click", () => dialog.close());
get("close-note-manager").addEventListener("click", () => noteManager.close());
dialog.addEventListener("close", () => {
  if (noteLayout === "manager") get("open-note-manager")?.focus({ preventScroll: true });
});

function refreshEditedGift(gift) {
  if (current === "step") {
    const checkbox = get("edit-" + gift.id);
    checkbox.closest(".gift").replaceWith(giftCard(gift, "edit", selected));
    updateNoteManagerAction();
    const target = screen.querySelector('[data-memo="' + gift.id + '"]') || get("open-note-manager");
    target?.focus({ preventScroll: true });
  } else if (current === "summary" || current === "detail") {
    renderReview();
    title.focus({ preventScroll: true });
  }
}

get("memo-form").addEventListener("submit", event => {
  event.preventDefault();
  const gift = editingGift;
  const draft = memoValue.value.trim();
  const note = memos.get(gift.id) || "";
  if (draft === note) {
    dialog.close();
    return;
  }
  if (draft) memos.set(gift.id, draft);
  else memos.delete(gift.id);
  dialog.close();
  refreshEditedGift(gift);
  if (draft) announce("บันทึกหมายเหตุแล้ว");
  else announce("ลบหมายเหตุแล้ว", { gift, note });
});

get("undo-memo").addEventListener("click", () => {
  if (!deletedMemo) return;
  const { gift, note } = deletedMemo;
  memos.set(gift.id, note);
  refreshEditedGift(gift);
  announce("คืนหมายเหตุแล้ว");
});

function goBack() {
  if (current === "picker") {
    go("step");
    screen.querySelector('[data-go="picker"]').focus();
  } else {
    go(current === "detail" ? detailFrom : "step");
  }
}

back.addEventListener("click", goBack);
action.addEventListener("click", () => {
  if (current === "picker") {
    for (const id of pickerSelection) visibleOnStep.add(id);
    selected.clear();
    for (const id of pickerSelection) selected.add(id);
    goBack();
    announce("บันทึกรายการของแถมแล้ว");
  } else if (current === "summary") {
    savedBooking = {
      selection: new Set(selected),
      notes: new Map([...memos].filter(([id]) => selected.has(id)))
    };
    go("list");
    announce("สร้างใบจองตัวอย่างแล้ว");
  } else if (current === "step") {
    go("summary");
  } else {
    goBack();
  }
});

go("step", false);
