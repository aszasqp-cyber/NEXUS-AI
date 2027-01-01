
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
    "START RESEARCH": "بدء البحث",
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
    "RSI (14)": "مؤشر القوة النسبية (14)",
    "MACD": "مؤشر MACD",
    "EMA ALIGNMENT": "توافق المتوسطات",
    "Momentum reading": "قراءة الزخم",
    "Momentum relationship": "علاقة الزخم",
    "SIGNAL SYNTHESIS": "تجميع الإشارات",
    "Evidence Alignment": "توافق الأدلة",
    "NOT A WIN RATE": "ليس معدل نجاح",
    "Awaiting market data": "بانتظار بيانات السوق",
    "VOLUME PROFILE": "ملف حجم التداول",
    "Price Distribution": "توزيع الأسعار",
    "ESTIMATED": "تقديري",
    "MARKET OBSERVATIONS": "ملاحظات السوق",
    "Indicator Evidence": "أدلة المؤشرات",
    "LIVE REASSESSMENT": "إعادة تقييم مباشرة",
    "Evidence will appear after research starts.": "ستظهر الأدلة بعد بدء البحث.",
    "RESEARCH LOG": "سجل البحث",
    "Analysis Report": "تقرير التحليل",
    "Research report will appear here.": "سيظهر تقرير البحث هنا.",
    "Educational Research Mode": "وضع البحث التعليمي",
    "INDEPENDENT MARKET RESEARCH PROJECT": "مشروع مستقل لأبحاث السوق",

    "Bullish": "إيجابي",
    "Bearish": "سلبي",
    "Neutral": "محايد",
    "Positive": "إيجابي",
    "Negative": "سلبي",
    "Connected": "متصل",
    "Disconnected": "غير متصل",
    "Connecting...": "جارٍ الاتصال...",
    "Loading...": "جارٍ التحميل...",
    "No data available": "لا توجد بيانات متاحة",
    "No matching assets found": "لم يتم العثور على أصول مطابقة",
    "Research completed": "اكتمل البحث",
    "Error": "خطأ",
    "Ready": "جاهز",
    "N/A": "غير متاح",
    "Unknown": "غير معروف",
    "POC": "نقطة التحكم",
    "VAH": "الحد الأعلى للقيمة",
    "VAL": "الحد الأدنى للقيمة",

    "Bullish evidence tilt": "ميل الأدلة نحو الإيجابية",
    "Bearish evidence tilt": "ميل الأدلة نحو السلبية",
    "Mixed / neutral evidence": "أدلة مختلطة / محايدة",
    "Bullish alignment": "توافق إيجابي",
    "Bearish alignment": "توافق سلبي",
    "Positive momentum": "زخم إيجابي",
    "Negative momentum": "زخم سلبي",
    "Neutral momentum": "زخم محايد",
    "Above zero": "فوق الصفر",
    "Below zero": "تحت الصفر",
    "MACD above signal line": "MACD أعلى خط الإشارة",
    "MACD below signal line": "MACD أسفل خط الإشارة",
    "MACD equal to signal line": "MACD يساوي خط الإشارة",
    "Elevated volume on an up candle": "حجم تداول مرتفع مع شمعة صاعدة",
    "Elevated volume on a down candle": "حجم تداول مرتفع مع شمعة هابطة",
    "No strong volume expansion": "لا يوجد توسع قوي في حجم التداول",
    "Close above recent range": "الإغلاق أعلى النطاق الأخير",
    "Close below recent range": "الإغلاق أسفل النطاق الأخير",
    "Inside recent range": "داخل النطاق الأخير",
    "Near recent range high": "بالقرب من أعلى النطاق الأخير",
    "Near recent range low": "بالقرب من أدنى النطاق الأخير",
    "Within recent range": "ضمن النطاق الأخير",
    "High momentum reading": "قراءة زخم مرتفعة",
    "Low momentum reading": "قراءة زخم منخفضة",
    "Mid-range momentum": "زخم متوسط",
    "Insufficient history": "بيانات تاريخية غير كافية",
    "Historical close": "سعر الإغلاق التاريخي",
    "Price update ↑": "تحديث السعر ↑",
    "Price update ↓": "تحديث السعر ↓",

    "Enter an asset name or symbol.": "أدخل اسم الأصل أو رمزه.",
    "This market is not connected.": "هذا السوق غير متصل.",
    "Select an asset from the search suggestions first.": "اختر أصلاً من قائمة نتائج البحث أولاً.",
    "Selected asset unavailable. Search again.": "الأصل المحدد غير متاح. أعد البحث.",
    "Crypto Spot selected. Search for an asset.": "تم اختيار السوق الفوري للعملات الرقمية. ابحث عن أصل.",
    "Crypto Spot is available through connected providers.": "السوق الفوري للعملات الرقمية متاح عبر مصادر البيانات المتصلة.",
    "Stocks provider is not connected.": "مصدر بيانات الأسهم غير متصل.",
    "Crypto Futures provider is not connected. Spot data will not be substituted.": "مصدر بيانات العقود الآجلة غير متصل. لن يتم استبدالها ببيانات السوق الفوري.",
    "No supported USD Spot assets found.": "لم يتم العثور على أصول مدعومة مقابل الدولار في السوق الفوري.",
    "This data provider is not connected.": "مصدر البيانات هذا غير متصل.",
    "Unsupported data provider.": "مصدر بيانات غير مدعوم.",
    "Invalid Coinbase product list.": "قائمة أصول Coinbase غير صالحة.",
    "Invalid Kraken pair list.": "قائمة أزواج Kraken غير صالحة.",
    "No Coinbase candles returned.": "لم يتم استلام شموع من Coinbase.",
    "Invalid Kraken candle response.": "استجابة شموع Kraken غير صالحة.",
    "Kraken returned no candle data.": "لم تُرجع Kraken بيانات الشموع.",
    "Not enough candle history. At least 50 candles are required.": "البيانات التاريخية غير كافية. يلزم توفر 50 شمعة على الأقل.",
    "Chart containers are missing.": "حاويات المخططات غير موجودة.",

    "LIVE DATA STREAM": "تدفق بيانات مباشر",
    "LIVE FEED CONNECTED": "تم الاتصال بالتدفق المباشر",
    "LIVE FEED ERROR": "خطأ في التدفق المباشر",
    "LIVE FEED DISCONNECTED": "انقطع التدفق المباشر",
    "LIVE FEED UNAVAILABLE": "التدفق المباشر غير متاح",
    "HISTORICAL DATA LOADED": "تم تحميل البيانات التاريخية",
    "DATA SOURCE UNAVAILABLE": "مصدر البيانات غير متاح",
    "LOADING DATA PROVIDER": "جارٍ تحميل مصدر البيانات",
    "PROVIDER UNAVAILABLE": "مصدر البيانات غير متاح",
    "SYSTEM READY": "النظام جاهز",
    "CONNECTING COINBASE": "جارٍ الاتصال بـ Coinbase",
    "CONNECTING KRAKEN": "جارٍ الاتصال بـ Kraken",

    "ASSET:": "الأصل:",
    "MARKET:": "السوق:",
    "DATA PROVIDER:": "مصدر البيانات:",
    "TIMEFRAME:": "الإطار الزمني:",
    "HISTORICAL CANDLES:": "الشموع التاريخية:",
    "MARKET EVIDENCE": "أدلة السوق",
    "MACD LINE:": "خط MACD:",
    "MACD SIGNAL:": "خط إشارة MACD:",
    "MACD HISTOGRAM:": "مدرج MACD:",
    "EVIDENCE ALIGNMENT:": "توافق الأدلة:",
    "BULLISH OBSERVATIONS:": "الملاحظات الإيجابية:",
    "BEARISH OBSERVATIONS:": "الملاحظات السلبية:",
    "RECENT RANGE HIGH:": "أعلى النطاق الأخير:",
    "RECENT RANGE LOW:": "أدنى النطاق الأخير:",
    "APPROXIMATE POC:": "نقطة التحكم التقريبية:",
    "APPROXIMATE VAH:": "الحد الأعلى التقريبي للقيمة:",
    "APPROXIMATE VAL:": "الحد الأدنى التقريبي للقيمة:",
    "LIMITATIONS": "القيود",
    "CRYPTO SPOT": "السوق الفوري للعملات الرقمية",
    "COINBASE EXCHANGE": "منصة Coinbase",
    "KRAKEN": "منصة Kraken",
    "Candle volume": "حجم الشموع",
    "Recent price structure": "هيكل السعر الأخير",
    "EMA 20 / 50": "المتوسطان الأسيان 20 / 50",
    "MACD line": "خط MACD",
    "MACD histogram": "مدرج MACD",
    "This is a descriptive educational assessment based on public spot market data.": "هذا تقييم تعليمي وصفي يستند إلى بيانات السوق الفوري العامة.",
    "The evidence score measures directional agreement, not probability of profit.": "تقيس درجة الأدلة مدى توافق الاتجاهات، ولا تمثل احتمال تحقيق ربح.",
    "Volume profile is estimated by distributing candle volume across price ranges.": "يتم تقدير ملف حجم التداول بتوزيع حجم الشموع على نطاقات الأسعار.",
    "It is not actual trade-by-price data or order-book data.": "هذه ليست بيانات فعلية للتداول حسب السعر أو بيانات دفتر الأوامر.",
    "No buy/sell instruction, trade execution, or personalized trade levels are generated.": "لا يتم إنشاء تعليمات شراء أو بيع أو تنفيذ صفقات أو مستويات تداول شخصية.",
    "The score summarizes agreement among available educational indicators. It is not a probability of profit.": "تلخص الدرجة مدى توافق المؤشرات التعليمية المتاحة. وهي ليست احتمالاً لتحقيق الربح.",
    "NEXUS AI displays public market data and descriptive indicator analysis. Evidence scores are not probabilities of profit or trading instructions. It does not execute orders or provide personalized trade recommendations. Futures and stock feeds require separate supported data providers.": "تعرض NEXUS AI بيانات السوق العامة وتحليلات وصفية للمؤشرات. درجات الأدلة ليست احتمالات للربح ولا تعليمات تداول. لا تنفذ المنصة أوامر ولا تقدم توصيات تداول شخصية. تحتاج بيانات العقود الآجلة والأسهم إلى مصادر بيانات مدعومة بشكل منفصل."
  };

  const replacements = [
    ["matching", "مطابقة"],
    ["assets found.", "أصول تم العثور عليها."],
    ["assets loaded.", "أصل تم تحميلها."],
    ["USD Spot", "السوق الفوري مقابل الدولار"],
    ["Spot assets", "أصول السوق الفوري"],
    ["historical candles...", "الشموع التاريخية..."],
    ["historical candles.", "الشموع التاريخية."],
    ["live feed", "التدفق المباشر"],
    ["Live feed", "التدفق المباشر"],
    ["subscription requested for", "تم طلب الاشتراك لـ"],
    ["live subscription confirmed for", "تم تأكيد الاشتراك المباشر لـ"],
    ["live feed connected for", "تم الاتصال بالتدفق المباشر لـ"],
    ["live feed disconnected.", "انقطع التدفق المباشر."],
    ["Historical candles loaded.", "تم تحميل الشموع التاريخية."],
    ["Connecting", "جارٍ الاتصال"],
    ["Loading", "جارٍ تحميل"],
    ["Searching", "جارٍ البحث عن"],
    ["Selected", "تم اختيار"],
    ["Press START RESEARCH.", "اضغط على بدء البحث."],
    ["No matching assets found.", "لم يتم العثور على أصول مطابقة."],
    ["No matching USD spot assets.", "لم يتم العثور على أصول مطابقة في السوق الفوري مقابل الدولار."],
    ["Search for an asset.", "ابحث عن أصل."],
    ["You can search another asset.", "يمكنك البحث عن أصل آخر."],
    ["BTC is selected.", "تم اختيار BTC."],
    ["Enter an asset name or symbol.", "أدخل اسم الأصل أو رمزه."],
    ["Price update", "تحديث السعر"],
    ["Signal:", "الإشارة:"],
    ["Histogram:", "المدرج:"],
    ["bullish,", "إيجابي،"],
    ["bearish and", "سلبي و"],
    ["neutral evidence observations.", "ملاحظات أدلة محايدة."],
    ["Score =", "الدرجة ="],
    ["larger directional count divided by total observations.", "عدد الملاحظات ذات الاتجاه الأكبر مقسوماً على إجمالي الملاحظات."],
    ["It is not a win rate or probability of profit.", "وهي ليست معدل نجاح أو احتمالاً لتحقيق الربح."],
    ["Asset search unavailable:", "البحث عن الأصول غير متاح:"],
    ["Research unavailable:", "البحث غير متاح:"],
    ["Provider unavailable:", "مصدر البيانات غير متاح:"],
    ["Live connection unavailable:", "الاتصال المباشر غير متاح:"],
    ["Coinbase live feed error.", "حدث خطأ في تدفق Coinbase المباشر."],
    ["Kraken live feed error.", "حدث خطأ في تدفق Kraken المباشر."],
    ["Historical data remains available.", "البيانات التاريخية ما زالت متاحة."],
    ["Stocks provider is not connected.", "مصدر بيانات الأسهم غير متصل."],
    ["No substitute data will be shown.", "لن يتم عرض بيانات بديلة."],
    ["Spot data will not be substituted.", "لن يتم استبدالها ببيانات السوق الفوري."],

    ["MARKET EVIDENCE", "أدلة السوق"],
    ["EVIDENCE ALIGNMENT", "توافق الأدلة"],
    ["BULLISH OBSERVATIONS", "الملاحظات الإيجابية"],
    ["BEARISH OBSERVATIONS", "الملاحظات السلبية"],
    ["RECENT RANGE HIGH", "أعلى النطاق الأخير"],
    ["RECENT RANGE LOW", "أدنى النطاق الأخير"],
    ["APPROXIMATE POC", "نقطة التحكم التقريبية"],
    ["APPROXIMATE VAH", "الحد الأعلى التقريبي للقيمة"],
    ["APPROXIMATE VAL", "الحد الأدنى التقريبي للقيمة"],
    ["LIMITATIONS", "القيود"],
    ["ASSET", "الأصل"],
    ["MARKET", "السوق"],
    ["DATA PROVIDER", "مصدر البيانات"],
    ["TIMEFRAME", "الإطار الزمني"],
    ["HISTORICAL CANDLES", "الشموع التاريخية"],
    ["MACD LINE", "خط MACD"],
    ["MACD SIGNAL", "خط إشارة MACD"],
    ["MACD HISTOGRAM", "مدرج MACD"],
    ["CRYPTO SPOT", "السوق الفوري للعملات الرقمية"],
    ["COINBASE EXCHANGE", "منصة Coinbase"],
    ["KRAKEN", "منصة Kraken"],
    ["Candle volume", "حجم الشموع"],
    ["Recent price structure", "هيكل السعر الأخير"],
    ["EMA 20 / 50", "المتوسطان الأسيان 20 / 50"],
    ["MACD line", "خط MACD"],
    ["MACD histogram", "مدرج MACD"],
    ["Bearish alignment", "توافق سلبي"],
    ["Bullish alignment", "توافق إيجابي"],
    ["Positive momentum", "زخم إيجابي"],
    ["Negative momentum", "زخم سلبي"],
    ["Neutral momentum", "زخم محايد"],
    ["Below zero", "تحت الصفر"],
    ["Above zero", "فوق الصفر"],
    ["MACD below signal line", "MACD أسفل خط الإشارة"],
    ["MACD above signal line", "MACD أعلى خط الإشارة"],
    ["MACD equal to signal line", "MACD يساوي خط الإشارة"],
    ["No strong volume expansion", "لا يوجد توسع قوي في حجم التداول"],
    ["Inside recent range", "داخل النطاق الأخير"],
    ["Close above recent range", "الإغلاق أعلى النطاق الأخير"],
    ["Close below recent range", "الإغلاق أسفل النطاق الأخير"],
    ["Near recent range high", "بالقرب من أعلى النطاق الأخير"],
    ["Near recent range low", "بالقرب من أدنى النطاق الأخير"],
    ["Within recent range", "ضمن النطاق الأخير"],
    ["High momentum reading", "قراءة زخم مرتفعة"],
    ["Low momentum reading", "قراءة زخم منخفضة"],
    ["Mid-range momentum", "زخم متوسط"],
    ["Insufficient history", "بيانات تاريخية غير كافية"],
    ["This is a descriptive educational assessment based on public spot market data.", "هذا تقييم تعليمي وصفي يستند إلى بيانات السوق الفوري العامة."],
    ["The evidence score measures directional agreement, not probability of profit.", "تقيس درجة الأدلة مدى توافق الاتجاهات، ولا تمثل احتمال تحقيق ربح."],
    ["Volume profile is estimated by distributing candle volume across price ranges.", "يتم تقدير ملف حجم التداول بتوزيع حجم الشموع على نطاقات الأسعار."],
    ["It is not actual trade-by-price data or order-book data.", "هذه ليست بيانات فعلية للتداول حسب السعر أو بيانات دفتر الأوامر."],
    ["No buy/sell instruction, trade execution, or personalized trade levels are generated.", "لا يتم إنشاء تعليمات شراء أو بيع أو تنفيذ صفقات أو مستويات تداول شخصية."]
  ];

  const originalNodes = new WeakMap();
  const lastRendered = new WeakMap();
  const originalAttributes = new WeakMap();
  const lastAttributes = new WeakMap();

  let currentLanguage = "en";
  let observer = null;

  function translateString(value) {
    if (!value || currentLanguage !== "ar") return value;

    const trimmed = value.trim();

    if (translations[trimmed]) {
      return value.replace(trimmed, translations[trimmed]);
    }

    let result = value;

    for (const [english, arabic] of replacements) {
      result = result.split(english).join(arabic);
    }

    return result;
  }

  function translateTextNode(node) {
    if (!node || !node.nodeValue) return;

    const current = node.nodeValue;

    if (!originalNodes.has(node)) {
      originalNodes.set(node, current);
    } else if (
      lastRendered.has(node) &&
      current !== lastRendered.get(node)
    ) {
      originalNodes.set(node, current);
    }

    const original = originalNodes.get(node);
    const translated = currentLanguage === "ar"
      ? translateString(original)
      : original;

    if (current !== translated) {
      node.nodeValue = translated;
    }

    lastRendered.set(node, translated);
  }

  function translateAttributes(root) {
    if (!root || root.nodeType !== Node.ELEMENT_NODE) return;

    const elements = [root, ...root.querySelectorAll("*")];

    elements.forEach(element => {
      ["placeholder", "title", "aria-label"].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;

        let saved = originalAttributes.get(element);

        if (!saved) {
          saved = {};
          originalAttributes.set(element, saved);
        }

        let rendered = lastAttributes.get(element);

        if (!rendered) {
          rendered = {};
          lastAttributes.set(element, rendered);
        }

        const current = element.getAttribute(attribute);

        if (!(attribute in saved)) {
          saved[attribute] = current;
        } else if (
          attribute in rendered &&
          current !== rendered[attribute]
        ) {
          saved[attribute] = current;
        }

        const original = saved[attribute];
        const translated = currentLanguage === "ar"
          ? translateString(original)
          : original;

        if (current !== translated) {
          element.setAttribute(attribute, translated);
        }

        rendered[attribute] = translated;
      });
    });
  }

  function translateTree(root) {
    if (!root) return;

    if (root.nodeType === Node.TEXT_NODE) {
      translateTextNode(root);
      return;
    }

    if (
      root.nodeType !== Node.ELEMENT_NODE &&
      root.nodeType !== Node.DOCUMENT_NODE
    ) {
      return;
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT
    );

    let node;

    while ((node = walker.nextNode())) {
      translateTextNode(node);
    }

    if (root.nodeType === Node.ELEMENT_NODE) {
      translateAttributes(root);
    }
  }

  function setLanguage(language) {
    currentLanguage = language === "ar" ? "ar" : "en";

    document.documentElement.lang = currentLanguage;
    document.documentElement.dir =
      currentLanguage === "ar" ? "rtl" : "ltr";

    document.body.classList.toggle(
      "nexus-arabic",
      currentLanguage === "ar"
    );

    translateTree(document.body);

    const selector = document.getElementById("languageSelect");

    if (selector && selector.value !== currentLanguage) {
      selector.value = currentLanguage;
    }

    try {
      localStorage.setItem("nexus-language", currentLanguage);
    } catch (_) {}
  }

  function watchDynamicContent() {
    if (observer) observer.disconnect();

    observer = new MutationObserver(records => {
      records.forEach(record => {
        if (record.type === "characterData") {
          translateTextNode(record.target);
          return;
        }

        record.addedNodes.forEach(node => {
          translateTree(node);
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true
    });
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
    } catch (_) {}

    selector.addEventListener("change", event => {
      setLanguage(event.target.value);
    });

    setLanguage(savedLanguage);
    watchDynamicContent();

    window.NEXUSLanguage = {
      setLanguage,
      getLanguage: () => currentLanguage,
      translate: translateString
    };

    console.log("NEXUS AI language system initialized.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
