
const translations = {
  en: {
    button: "عربي",
    eyebrow: "INTELLIGENCE SYSTEM / 01",
    title: "See Beyond The Market.",
    welcome: "A research workspace for understanding market structure, liquidity and volume behavior.",
    status: "SYSTEM INITIALIZED",
    modules: "INTELLIGENCE MODULES",
    noticeTitle: "Research Mode",
    noticeText: "No live trading signals. Analysis and historical research only.",
    cards: [
      ["Market Structure", "Trend, BOS, CHOCH and price structure."],
      ["Liquidity Analysis", "Liquidity levels and price reactions."],
      ["Volume Intelligence", "Volume Profile and value areas."],
      ["Multi-Timeframe", "Comparative timeframe research."]
    ]
  },
  ar: {
    button: "English",
    eyebrow: "نظام الاستخبارات / 01",
    title: "انظر إلى ما وراء السوق.",
    welcome: "مساحة بحثية لفهم هيكل السوق والسيولة وسلوك أحجام التداول.",
    status: "تم تشغيل النظام",
    modules: "وحدات التحليل الذكي",
    noticeTitle: "وضع البحث",
    noticeText: "لا توجد إشارات تداول مباشرة. التحليل والبحث التاريخي فقط.",
    cards: [
      ["هيكل السوق", "الاتجاه وBOS وCHOCH وبنية السعر."],
      ["تحليل السيولة", "مستويات السيولة وردود فعل السعر."],
      ["ذكاء أحجام التداول", "ملف الحجم ومناطق القيمة."],
      ["تحليل الأطر الزمنية", "دراسة ومقارنة الأطر الزمنية."]
    ]
  }
};

let currentLanguage = "en";

const languageToggle = document.getElementById("languageToggle");

function updateLanguage() {
  const content = translations[currentLanguage];
  const isArabic = currentLanguage === "ar";

  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";

  document.getElementById("eyebrow").textContent = content.eyebrow;
  document.getElementById("welcomeTitle").textContent = content.title;
  document.getElementById("welcomeText").textContent = content.welcome;
  document.getElementById("systemStatus").textContent = content.status;
  document.getElementById("modulesTitle").textContent = content.modules;
  document.getElementById("noticeTitle").textContent = content.noticeTitle;
  document.getElementById("noticeText").textContent = content.noticeText;

  document.querySelectorAll(".module").forEach((module, index) => {
    module.querySelector("h4").textContent = content.cards[index][0];
    module.querySelector("p").textContent = content.cards[index][1];
  });

  languageToggle.textContent = content.button;
}

languageToggle.addEventListener("click", () => {
  currentLanguage = currentLanguage === "en" ? "ar" : "en";
  updateLanguage();
});

updateLanguage();
