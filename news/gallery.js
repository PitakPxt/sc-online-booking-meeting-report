const campaigns = [
  {
    title: 'MU-X "THE NEXT PEAK" รุ่น RS ดอกเบี้ยพิเศษ 1.79%',
    image: "imgMedia.png",
    terms: [
      "แคมเปญสำหรับอีซูซุมิว-เอ็กซ์ รุ่น RS ในช่วงวันที่ 1–30 กันยายน 2569",
      "ตามตัวอย่างแคมเปญ อัตราดอกเบี้ยพิเศษ 1.79% ใช้กับเงินดาวน์ 25% และระยะผ่อน 48 เดือน โดยเป็นไปตามเงื่อนไขของสถาบันการเงินที่ร่วมรายการ",
    ]
  },
  { title: "MU-X รุ่น ULTIMATE, รุ่น ELEGANT และรุ่น ACTIVE ดอกเบี้ยพิเศษ 0.99% หรือผ่อนเริ่มต้น 11,xxx บาท/เดือน (สำหรับปีแรก)", image: "imgMedia1.png" },
  { title: "ใหม่! อีซูซุ ดีแมคซ์ ไฮแลนเดอร์ 2 ประตู ผ่อนเริ่มต้น 8,xxx บาท/เดือน (สำหรับปีแรก)", image: "imgMedia2.png" },
  { title: "NEW! ISUZU X-SERIES ผ่อนเริ่มต้น 8,xxx บาท/เดือน (สำหรับปีแรก)", image: "imgMedia3.png" },
  { title: "ใหม่! อีซูซุ ดีแมคซ์ สปาร์ค 4x4 ผ่อนเริ่มต้น 7,xxx บาท/เดือน (สำหรับปีแรก)", image: "imgMedia4.png" },
  { title: "ใหม่! อีซูซุ ดีแมคซ์ แค็บโฟร์ ดอกเบี้ยเริ่มต้น 0.89% หรือผ่อนเริ่มต้นเพียง 8,xxx บาท/เดือน (สำหรับปีแรก)", image: "imgMedia5.png" }
];
const campaignPeriod = {
  start: "2026-09-01",
  end: "2026-09-30",
  label: "01/09/2569 – 30/09/2569"
};

const companyNews = [
  {
    title: "แจ้งรอบอบรมการใช้งาน SC Online Booking สำหรับทีมขาย",
    category: "อบรม",
    date: "2026-12-09",
    image: "news-sales-training.jpg",
    body: [
      "เปิดรอบอบรมสำหรับที่ปรึกษาการขายวันที่ 16 ธันวาคม 2569 เวลา 10.00–11.00 น. เพื่อทบทวนการสร้างใบจอง การติดตามสถานะ และการเตรียมเอกสารก่อนส่งมอบรถยนต์",
      "ผู้เข้าร่วมสามารถแจ้งชื่อกับผู้ประสานงานสาขาและเตรียมบัญชีบริษัทสำหรับทดลองทำรายการในช่วงอบรม"
    ]
  },
  {
    title: "สรุปเอกสารที่ต้องตรวจสอบก่อนส่งมอบรถยนต์",
    category: "ประกาศ",
    date: "2026-12-04",
    image: "news-delivery-documents.jpg",
    body: [
      "ทีมปฏิบัติการรวบรวมรายการเอกสารสำหรับตรวจสอบก่อนวันนัดส่งมอบ ได้แก่ ใบจองที่ลงนามแล้ว หลักฐานเงินจอง และเอกสารประกอบตามประเภทการซื้อ",
      "กรุณาตรวจสอบชื่อผู้รับรถและรายการอุปกรณ์ตกแต่งให้ตรงกับใบจองก่อนประสานนัดหมาย"
    ]
  },
  {
    title: "เชิญทีมขายเข้าร่วมกิจกรรมแนะนำรถยนต์รุ่นใหม่",
    category: "กิจกรรม",
    date: "2026-12-01",
    image: "news-vehicle-introduction.jpg",
    body: [
      "ขอเชิญที่ปรึกษาการขายเข้าร่วมกิจกรรมแนะนำรถยนต์รุ่นใหม่ ช่วงเช้าจะเป็นการแนะนำรุ่นย่อยและอุปกรณ์มาตรฐาน ช่วงบ่ายเป็นการทดลองใช้งานระบบเลือกรุ่นในหน้าสร้างใบจอง",
      "ทีมสาขาสามารถส่งคำถามเกี่ยวกับรุ่นย่อยและการเลือกอุปกรณ์ให้ผู้ประสานงานก่อนวันกิจกรรม"
    ]
  },
  {
    title: "ช่องทางประสานงานสำหรับติดตามสถานะใบจองและการส่งมอบระหว่างสาขา",
    category: "ประกาศ",
    date: "2026-11-25",
    image: "news-branch-coordination.jpg",
    body: [
      "เมื่อต้องตรวจสอบสถานะใบจองระหว่างสาขา ให้เตรียมเลขที่ใบจองและชื่อสาขาที่รับผิดชอบ เพื่อให้ผู้ประสานงานตรวจสอบรายการได้เร็วขึ้น",
      "หากเป็นเรื่องกำหนดส่งมอบ ให้แนบวันที่คาดว่าจะออกรถและระบุรายการที่ต้องการติดตาม"
    ]
  }
];

const app = document.querySelector("#app");
const home = document.querySelector("#home-screen");
const homeNews = document.querySelector("#company-news");
const newsList = document.querySelector("#news-list-screen");
const newsListTitle = document.querySelector("#news-list-title");
const article = document.querySelector("#article-screen");
const appFooter = app.querySelector(".app-footer");
const homeTab = document.querySelector("#home-tab");
const newsTab = document.querySelector("#news-tab");
const newsTabItem = document.querySelector("#news-tab-item");
const layoutOptions = document.querySelectorAll(".layout-options button");
const navigation = [];
let currentScreen = home;

const title = document.querySelector("#article-title");
const articleSection = document.querySelector("#article-section");
const articleMeta = document.querySelector("#article-meta");
const articleDate = document.querySelector("#article-date");
const articleImage = document.querySelector("#article-image");
const articleSubheading = document.querySelector("#article-subheading");
const articleBody = document.querySelector("#article-body");
const dateFormat = new Intl.DateTimeFormat("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" });
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function formatDate(value) {
  return dateFormat.format(new Date(value));
}

function keepAppInView() {
  const bounds = app.getBoundingClientRect();
  if (bounds.top < 0 || bounds.top > window.innerHeight / 3) {
    app.scrollIntoView({ block: "start" });
  }
}

function showScreen(screen, focus, scrollPosition = 0) {
  currentScreen.hidden = true;
  currentScreen = screen;
  screen.hidden = false;
  appFooter.hidden = screen === article;
  homeTab.removeAttribute("aria-current");
  newsTab.removeAttribute("aria-current");
  if (screen === home) homeTab.setAttribute("aria-current", "page");
  if (screen === newsList) newsTab.setAttribute("aria-current", "page");
  screen.querySelector(".app-scroll").scrollTop = scrollPosition;
  if (focus) {
    keepAppInView();
    focus.focus({ preventScroll: true });
  }
}

function openScreen(screen, opener, heading) {
  navigation.push({
    screen: currentScreen,
    opener,
    scrollPosition: currentScreen.querySelector(".app-scroll").scrollTop,
    carouselPositions: [...currentScreen.querySelectorAll("[data-track]")].map(track => ({
      track,
      left: track.scrollLeft
    }))
  });
  showScreen(screen, heading);
}

function goBack() {
  const previous = navigation.pop();
  if (!previous) return;
  showScreen(previous.screen, previous.opener, previous.scrollPosition);
  for (const { track, left } of previous.carouselPositions) track.scrollLeft = left;
}

function openArticle(item, kind, opener) {
  const isCampaign = kind === "campaign";
  article.dataset.kind = kind;
  title.textContent = item.title;
  articleSection.textContent = isCampaign ? "รายละเอียดแคมเปญ" : "ข่าวสาร";
  articleMeta.hidden = isCampaign;
  articleMeta.textContent = isCampaign ? "" : item.category + " · ข่าวตัวอย่าง";
  articleDate.replaceChildren();
  if (isCampaign) {
    const start = document.createElement("time");
    start.dateTime = campaignPeriod.start;
    start.textContent = campaignPeriod.label.split(" – ")[0];
    const end = document.createElement("time");
    end.dateTime = campaignPeriod.end;
    end.textContent = campaignPeriod.label.split(" – ")[1];
    articleDate.append(start, " – ", end);
    articleImage.src = "assets/" + item.image;
    articleImage.alt = "ภาพแคมเปญ " + item.title;
  } else {
    const date = document.createElement("time");
    date.dateTime = item.date;
    date.textContent = formatDate(item.date);
    articleDate.append(date);
    articleImage.removeAttribute("src");
  }
  articleImage.hidden = !isCampaign;
  articleSubheading.hidden = !isCampaign;

  const paragraphs = isCampaign
    ? item.terms ?? ["ดูข้อเสนอและช่วงเวลาจากภาพแคมเปญตัวอย่าง เงื่อนไขการเข้าร่วมเป็นไปตามรายละเอียดของแต่ละรายการ"]
    : item.body;
  articleBody.replaceChildren(...paragraphs.map(text => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    return paragraph;
  }));
  openScreen(article, opener, title);
}

function renderArticleCards(target, items, kind) {
  for (const item of items) {
    const listItem = document.createElement("li");
    listItem.innerHTML = `
      <button type="button" class="article-card">
        <img alt="">
        <span class="article-card-copy">
          <strong class="article-card-title"></strong>
        </span>
      </button>`;
    const card = listItem.querySelector("button");
    card.querySelector("img").src = "assets/" + item.image;
    card.querySelector("strong").textContent = item.title;
    const date = document.createElement(item.date ? "time" : "span");
    date.className = "article-card-date";
    if (item.date) date.dateTime = item.date;
    date.textContent = item.date ? formatDate(item.date) : campaignPeriod.label;
    card.querySelector(".article-card-copy").append(date);
    card.addEventListener("click", () => openArticle(item, kind, card));
    target.append(listItem);
  }
}

function connectCarousel(carousel) {
  const track = carousel.querySelector("[data-track]");
  const slides = [...track.querySelectorAll("[data-slide]")];
  const pagination = carousel.querySelector("[data-pagination]");
  const indicatorFiles = pagination.dataset.indicators.split(",");
  const indicator = document.createElement("img");

  let current = -1;
  let pendingFrame = 0;
  let positions = [];
  let dots = [];

  indicator.alt = "";
  indicator.width = 38;
  indicator.height = 8;

  function measurePositions() {
    if (!track.clientWidth) return;
    const end = track.scrollWidth - track.clientWidth;
    positions = [...new Set(slides.map(slide => Math.min(slide.offsetLeft, end)))];
    if (dots.length !== positions.length) {
      const focusedDot = dots.indexOf(document.activeElement);
      current = -1;
      dots = positions.map((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "ภาพโชว์รูม " + (index + 1) + " จาก " + positions.length);
        dot.setAttribute("aria-controls", track.id);
        dot.addEventListener("click", () => moveTo(index));
        return dot;
      });
      pagination.replaceChildren(...dots, indicator);
      if (focusedDot >= 0) dots[Math.min(focusedDot, dots.length - 1)].focus({ preventScroll: true });
    }
    updateFromScroll();
  }

  function setCurrent(index) {
    if (index === current) return;
    dots[current]?.removeAttribute("aria-current");
    dots[index].setAttribute("aria-current", "true");
    indicator.src = "assets/" + indicatorFiles[index];
    current = index;
  }

  function moveTo(index) {
    if (index < 0 || index >= positions.length) return;
    track.scrollTo({
      left: positions[index],
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  }

  function updateFromScroll() {
    pendingFrame = 0;
    if (!track.clientWidth) return;
    const closest = positions.reduce((best, position, index) => (
      Math.abs(position - track.scrollLeft) < Math.abs(positions[best] - track.scrollLeft)
        ? index : best
    ), 0);
    setCurrent(closest);
  }

  track.addEventListener("scroll", () => {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(updateFromScroll);
  }, { passive: true });
  carousel.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveTo(current + (event.key === "ArrowRight" ? 1 : -1));
    }
  });

  measurePositions();
  new ResizeObserver(measurePositions).observe(track);
}

renderArticleCards(document.querySelector("#home-campaigns"), campaigns, "campaign");
renderArticleCards(document.querySelector("#latest-news"), companyNews.slice(0, 2), "news");
renderArticleCards(document.querySelector("#all-news"), companyNews, "news");
document.querySelectorAll("[data-carousel]").forEach(connectCarousel);

layoutOptions.forEach(button => {
  button.addEventListener("click", () => {
    const layout = button.dataset.newsLayout;
    if (app.dataset.newsLayout === layout) return;
    const newsInMenu = layout === "menu";
    layoutOptions.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    app.dataset.newsLayout = layout;
    homeNews.hidden = newsInMenu;
    newsTabItem.hidden = !newsInMenu;
    homeTab.disabled = !newsInMenu;
    navigation.length = 0;
    showScreen(home);
  });
});

function openNewsList() {
  if (currentScreen === newsList) {
    keepAppInView();
    newsListTitle.focus({ preventScroll: true });
    return;
  }
  openScreen(newsList, newsTab, newsListTitle);
}

newsTab.addEventListener("click", openNewsList);
homeTab.addEventListener("click", () => {
  if (currentScreen === newsList) goBack();
  homeTab.focus({ preventScroll: true });
});

app.querySelectorAll("[data-back]").forEach(button => button.addEventListener("click", goBack));
app.addEventListener("keydown", event => {
  if (event.key === "Escape" && currentScreen !== home) goBack();
});
