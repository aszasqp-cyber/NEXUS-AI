
"use strict";

(() => {
  const translations = {
    "RESEARCH MODE": "وضع البحث",
    "PLATFORM 4.0": "المنصة 4.0",
    "INTELLIGENCE SYSTEM / 01": "نظام المعلومات / 01",
    "See beyond": "انظر إلى ما وراء",
    "the market.": "السوق.",
    "LIVE DATA": "بيانات مباشرة",
    "MULTI-INDICATOR": "متعدد المؤشرات",
    "EDUCATIONAL": "تعليمي",
    "SYSTEM INITIALIZED": "تم تهيئة النظام",
    "PUBLIC DATA · READ ONLY": "بيانات عامة · للقراءة فقط",
    "MODULE / 01": "الوحدة / 01",
    "Market Intelligence": "ذكاء السوق",
    "Search market assets and explore available public data.": "ابحث عن أصول السوق واستكشف البيانات العامة المتاحة.",
    "RESEARCH ENGINE": "محرك البحث",
    "RESEARCH SETTINGS": "إعدادات البحث",
    "Choose asset class, market and timeframe": "اختر فئة الأصول والسوق والإطار الزمني",
    "ASSET CLASS": "فئة الأصول",
    "Cryptocurrency": "العملات الرقمية",
    "Stocks": "الأسهم",
    "MARKET TYPE": "نوع السوق",
    "Spot Market": "السوق الفوري",
    "Futures Market": "سوق العقود الآجلة",
    "ASSET SEARCH": "البحث عن أصل",
    "Search name or symbol...": "ابحث بالاسم أو الرمز...",
    "DATA PROVIDER": "مصدر البيانات",
    "Coinbase Exchange · Connected": "Coinbase · متصل",
    "Binance · Not Connected": "Binance · غير متصل",
    "Kraken · Connected": "Kraken · متصل",
    "OKX · Not Connected": "OKX · غير متصل",
    "Bybit · Not Connected": "Bybit · غير متصل",
    "TIMEFRAME": "الإطار الزمني",
    "15 Minutes": "15 دقيقة",
    "1 Hour": "ساعة واحدة",
    "4 Hours": "4 ساعات",
    "HISTORICAL CANDLES": "الشموع التاريخية",
    "100 Candles": "100 شمعة",
    "300 Candles": "300 شمعة",
    "Provider coverage varies by market. Unsupported markets are identified clearly. Spot data is never substituted for futures data.":
      "يختلف دعم مصادر البيانات حسب السوق. يتم توضيح الأسواق غير المدعومة. لا يتم استبدال بيانات العقود الآجلة ببيانات السوق الفوري.",
    "START RESEARCH": "بدء البحث",
    "Loading available public market data...": "جارٍ تحميل بيانات السوق العامة...",
    "SELECTED ASSET / CRYPTO SPOT": "الأصل المحدد / العملات الرقمية الفورية",
    "LATEST PRICE": "آخر سعر",
    "Waiting for data": "بانتظار البيانات",
    "PRICE ACTION": "حركة السعر",
    "Market Chart": "مخطط السوق",
    "MARKET PARTICIPATION": "نشاط السوق",
    "Volume": "حجم التداول",
    "LIVE UPDATES WHEN AVAILABLE": "تحديثات مباشرة عند توفرها",
    "MODULE / 02": "الوحدة / 02",
    "Intelligence Assessment": "تقييم المؤشرات",
    "EVIDENCE ENGINE": "محرك الأدلة",
    "MARKET STRUCTURE": "هيكل السوق",
    "Swing data pending": "بانتظار بيانات الحركة",
    "Momentum reading": "قراءة الزخم",
    "Momentum relationship": "علاقة الزخم",
    "EMA ALIGNMENT": "توافق المتوسطات",
    "SIGNAL SYNTHESIS": "تجميع الإشارات",
    "Evidence Alignment": "توافق الأدلة",
    "NOT A WIN RATE": "ليس معدل نجاح",
    "Awaiting market data": "بانتظار بيانات السوق",
    "VOLUME PROFILE": "ملف حجم التداول",
    "Price Distribution": "توزيع الأسعار",
    "ESTIMATED": "تقديري",
    "Approximate candle-based volume distribution, not exchange order-book data.":
      "توزيع تقريبي لحجم التداول اعتمادًا على الشموع، وليس بيانات دفتر أوامر المنصة.",
    "MARKET OBSERVATIONS": "ملاحظات السوق",
    "Indicator Evidence": "أدلة المؤشرات",
    "LIVE REASSESSMENT": "إعادة تقييم مباشرة",
    "Evidence will appear after research starts.": "ستظهر الأدلة بعد بدء البحث.",
    "RESEARCH LOG": "سجل البحث",
    "Analysis Report": "تقرير التحليل",
    "Research report will appear here.": "سيظهر تقرير البحث هنا.",
    "Educational Research Mode": "وضع البحث التعليمي",
    "NEXUS AI displays public market data and descriptive indicator analysis. Evidence scores are not probabilities of profit or trading instructions. It does not execute orders or provide personalized trade recommendations. Futures and stock feeds require separate supported data providers.":
      "تعرض NEXUS AI بيانات السوق العامة وتحليلات وصفية للمؤشرات. درجات الأدلة ليست احتمالات للربح ولا تعليمات تداول. لا تنفذ المنصة أوامر ولا تقدم توصيات تداول شخصية. تحتاج بيانات العقود الآجلة والأسهم إلى مصادر بيانات مدعومة بشكل منفصل.",
    "INDEPENDENT MARKET RESEARCH PROJECT": "مشروع مستقل لأبحاث السوق",
    "Bullish": "إيجابي",
    "Bearish": "سلبي",
    "Neutral": "محايد",
    "Connected": "متصل",
    "Disconnected": "غير متصل",
    "Connecting...": "جارٍ الاتصال...",
    "Loading...": "جارٍ التحميل...",
    "No data available": "لا توجد بيانات متاحة",
    "No matching assets found": "لم يتم العثور على أصول مطابقة",
    "Research completed": "اكتمل البحث",
    "Error": "خطأ",
    "Ready": "جاهز",
    "POC": "نقطة التحكم",
    "VAH": "الحد الأعلى للقيمة",
    "VAL": "الحد الأدنى للقيمة"
  };

  const originalNodes = new WeakMap();
  const originalAttributes = new WeakMap();

  let currentLanguage = "en";

  function translateTextNode(node) {
    if (!node || !node.nodeValue) return;

    if (!originalNodes.has(node)) {
      originalNodes.set(node, node.nodeValue);
    }

    const original = originalNodes.get(node);
    const key = original.trim();

    if (currentLanguage === "ar" && translations[key]) {
      const translated = original.replace(key, translations[key]);

      if (node.nodeValue !== translated) {
        node.nodeValue = translated;
      }
    } else if (node.nodeValue !== original) {
      node.nodeValue = original;
    }
  }

  function translateAttributes(root) {
    const elements = [];

    if (root.nodeType === Node.ELEMENT_NODE) {
      elements.push(root);
      elements.push(...root.querySelectorAll("*"));
    }

    elements.forEach(element => {
      ["placeholder", "title", "aria-label"].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;

        let saved = originalAttributes.get(element);

        if (!saved) {
          saved = {};
          originalAttributes.set(element, saved);
        }

        if (!(attribute in saved)) {
          saved[attribute] = element.getAttribute(attribute);
        }

        const original = saved[attribute];
        const translated = currentLanguage === "ar"
          ? (translations[original] || original)
          : original;

        if (element.getAttribute(attribute) !== translated) {
          element.setAttribute(attribute, translated);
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

  function setLanguage(language) {
    currentLanguage = language === "ar" ? "ar" : "en";

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
      currentLanguage === "ar" ? "rtl" : "ltr";

    translatePage();

    const selector = document.getElementById("languageSelect");

    if (selector && selector.value !== currentLanguage) {
      selector.value = currentLanguage;
    }

    try {
      localStorage.setItem("nexus-language", currentLanguage);
    } catch (error) {
      // Language switching still works if storage is unavailable.
    }
  }

  function initialize() {
    const selector = document.getElementById("languageSelect");

    if (!selector) {
      console.error("NEXUS AI: languageSelect was not found.");
      return;
    }

    let savedLanguage = "en";

    try {
      const saved = localStorage.getItem("nexus-language");

      if (saved === "ar" || saved === "en") {
        savedLanguage = saved;
      }
    } catch (error) {
      // Use English if storage is unavailable.
    }

    selector.addEventListener("change", event => {
      setLanguage(event.target.value);
    });

    setLanguage(savedLanguage);

    const observer = new MutationObserver(records => {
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

    window.NEXUSLanguage = {
      setLanguage,
      getLanguage: () => currentLanguage
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
