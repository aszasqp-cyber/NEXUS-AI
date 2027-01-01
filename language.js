"use strict";

(() => {
  const translations = {
    "RESEARCH MODE PLATFORM": "منصة وضع البحث",
    "LIVE DATA MULTI-INDICATOR EDUCATIONAL": "بيانات مباشرة · مؤشرات متعددة · تعليمية",
    "PUBLIC DATA · READ ONLY": "بيانات عامة · للقراءة فقط",
    "SYSTEM READY": "النظام جاهز",
    "A live market research workspace for exploring price action, market structure and indicator alignment.":
      "مساحة بحث سوقية مباشرة لاستكشاف حركة الأسعار وهيكل السوق وتوافق المؤشرات.",
    "Market Settings": "إعدادات السوق",
    "Asset Class": "فئة الأصول",
    "Market Type": "نوع السوق",
    "Asset / Symbol": "الأصل / الرمز",
    "Search asset...": "ابحث عن أصل...",
    "Exchange": "منصة التداول",
    "Timeframe": "الإطار الزمني",
    "Candle Limit": "عدد الشموع",
    "Start Research": "بدء البحث",
    "Clear": "مسح",
    "Market Dashboard": "لوحة السوق",
    "Indicator Assessment": "تقييم المؤشرات",
    "Evidence Alignment": "توافق الأدلة",
    "Volume Profile": "ملف حجم التداول",
    "Research Report": "تقرير البحث",
    "Educational Notice": "تنبيه تعليمي",
    "Price": "السعر",
    "Trend": "الاتجاه",
    "Swing Structure": "هيكل الحركة",
    "RSI": "مؤشر القوة النسبية",
    "MACD": "مؤشر MACD",
    "EMA": "المتوسطات المتحركة",
    "Bullish": "إيجابي",
    "Bearish": "سلبي",
    "Neutral": "محايد",
    "Bullish Evidence": "أدلة إيجابية",
    "Bearish Evidence": "أدلة سلبية",
    "Neutral Evidence": "أدلة محايدة",
    "POC": "نقطة التحكم",
    "VAH": "الحد الأعلى للقيمة",
    "VAL": "الحد الأدنى للقيمة",
    "Loading...": "جارٍ التحميل...",
    "Loading assets...": "جارٍ تحميل الأصول...",
    "Connecting...": "جارٍ الاتصال...",
    "Connected": "متصل",
    "Disconnected": "غير متصل",
    "Live": "مباشر",
    "Ready": "جاهز",
    "Error": "خطأ",
    "No data available": "لا توجد بيانات متاحة",
    "No matching assets found": "لم يتم العثور على أصول مطابقة",
    "Research completed": "اكتمل البحث",
    "Start a research session to view market data.": "ابدأ جلسة بحث لعرض بيانات السوق.",
    "Educational research only. Not financial advice.": "للبحث والتعلم فقط، وليس نصيحة مالية.",
    "This platform provides educational market data and indicator analysis only. It does not provide financial advice or execute trades.":
      "توفر هذه المنصة بيانات السوق وتحليل المؤشرات لأغراض تعليمية فقط. ولا تقدم نصائح مالية أو تنفذ عمليات تداول.",
    "Crypto": "العملات الرقمية",
    "Spot": "فوري",
    "Stocks": "الأسهم",
    "15 Minutes": "15 دقيقة",
    "1 Hour": "ساعة واحدة",
    "4 Hours": "4 ساعات",
    "System Ready": "النظام جاهز",
    "Research Mode": "وضع البحث",
    "Price Action": "حركة السعر",
    "Market Structure": "هيكل السوق",
    "Indicator Alignment": "توافق المؤشرات",
    "Evidence Score": "درجة توافق الأدلة",
    "Latest Price": "آخر سعر",
    "Price Chart": "مخطط السعر",
    "Volume Chart": "مخطط الحجم",
    "Report": "التقرير",
    "Disclaimer": "إخلاء المسؤولية"
  };

  const originalText = new WeakMap();
  let currentLanguage = "en";
  let observer = null;

  function translateTextNode(node) {
    if (!node || !node.nodeValue || !node.nodeValue.trim()) return;

    if (!originalText.has(node)) {
      originalText.set(node, node.nodeValue);
    }

    const original = originalText.get(node);
    const key = original.trim();

    if (currentLanguage === "ar") {
      if (translations[key]) {
        node.nodeValue = original.replace(key, translations[key]);
      }
    } else {
      node.nodeValue = original;
    }
  }

  function translateAttributes(root) {
    const elements = [root, ...root.querySelectorAll("*")];

    elements.forEach(element => {
      ["placeholder", "title", "aria-label"].forEach(attribute => {
        if (!element.hasAttribute || !element.hasAttribute(attribute)) return;

        const current = element.getAttribute(attribute);
        const storageKey = "original-" + attribute;

        if (!element.hasAttribute("data-" + storageKey)) {
          element.setAttribute("data-" + storageKey, current);
        }

        const original = element.getAttribute("data-" + storageKey);

        if (currentLanguage === "ar") {
          element.setAttribute(attribute, translations[original] || original);
        } else {
          element.setAttribute(attribute, original);
        }
      });
    });
  }

  function translatePage() {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );

    let node;
    while ((node = walker.nextNode())) {
      translateTextNode(node);
    }

    translateAttributes(document.body);
  }

  function addLanguageControl() {
    const topbar = document.querySelector(".topbar-right");
    if (!topbar || document.getElementById("languageSelect")) return;

    const wrapper = document.createElement("div");
    wrapper.className = "language-control";

    const select = document.createElement("select");
    select.id = "languageSelect";
    select.className = "language-select";
    select.setAttribute("aria-label", "Choose language");

    select.innerHTML = `
      <option value="en">English</option>
      <option value="ar">العربية</option>
    `;

    select.value = currentLanguage;

    select.addEventListener("change", () => {
      setLanguage(select.value);
    });

    wrapper.appendChild(select);
    topbar.prepend(wrapper);
  }

  function addLanguageStyles() {
    if (document.getElementById("languageStyles")) return;

    const style = document.createElement("style");
    style.id = "languageStyles";

    style.textContent = `
      .language-control {
        display: flex;
        align-items: center;
        margin-right: 10px;
      }

      .language-select {
        background: #101a2d;
        color: #e8f2ff;
        border: 1px solid rgba(115,155,205,.35);
        border-radius: 8px;
        padding: 8px 10px;
        font: 600 13px Inter, sans-serif;
        outline: none;
        cursor: pointer;
        max-width: 120px;
      }

      .language-select option {
        background: #101a2d;
        color: #ffffff;
      }

      html[dir="rtl"] body {
        direction: rtl;
        text-align: right;
        font-family: Tahoma, Arial, sans-serif;
      }

      html[dir="rtl"] .topbar,
      html[dir="rtl"] .topbar-right,
      html[dir="rtl"] .topbar-left {
        direction: rtl;
      }

      html[dir="rtl"] .topbar-right {
        flex-direction: row-reverse;
      }

      html[dir="rtl"] input,
      html[dir="rtl"] select,
      html[dir="rtl"] textarea {
        text-align: right;
      }

      html[dir="rtl"] .language-control {
        margin-right: 0;
        margin-left: 10px;
      }

      html[dir="rtl"] .language-select {
        font-family: Tahoma, Arial, sans-serif;
      }

      html[dir="rtl"] .asset-suggestions {
        text-align: right;
      }

      html[dir="rtl"] .panel,
      html[dir="rtl"] .dashboard-card {
        text-align: right;
      }

      html[dir="ltr"] body {
        direction: ltr;
        text-align: left;
      }
    `;

    document.head.appendChild(style);
  }

  function setLanguage(language) {
    currentLanguage = language === "ar" ? "ar" : "en";

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
      currentLanguage === "ar" ? "rtl" : "ltr";

    translatePage();

    const select = document.getElementById("languageSelect");
    if (select) select.value = currentLanguage;

    try {
      localStorage.setItem("nexus-language", currentLanguage);
    } catch (_) {}
  }

  function start() {
    try {
      const saved = localStorage.getItem("nexus-language");
      if (saved === "ar" || saved === "en") {
        currentLanguage = saved;
      }
    } catch (_) {}

    addLanguageStyles();
    addLanguageControl();
    setLanguage(currentLanguage);

    observer = new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) {
            translateTextNode(node);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            const walker = document.createTreeWalker(
              node,
              NodeFilter.SHOW_TEXT
            );

            let textNode;
            while ((textNode = walker.nextNode())) {
              translateTextNode(textNode);
            }

            translateAttributes(node);
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
