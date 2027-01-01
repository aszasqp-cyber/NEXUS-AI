
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const assetInput = $("assetSymbol");
  const assetClass = $("assetClass");
  const marketType = $("marketType");
  const exchangeSelect = $("exchange");
  const timeframeSelect = $("timeframe");
  const limitSelect = $("candleLimit");
  const startButton = $("startResearch");
  const statusEl = $("researchStatus");
  const dashboard = $("marketDashboard");
  const suggestions = $("assetSuggestions");

  if (
    !assetInput || !assetClass || !marketType ||
    !exchangeSelect || !timeframeSelect ||
    !limitSelect || !startButton ||
    !statusEl || !dashboard || !suggestions
  ) {
    console.error("NEXUS AI: Required page elements are missing.");
    return;
  }

  const intervals = {
    "15m": 900,
    "1h": 3600,
    "4h": 21600
  };

  const providers = {
    coinbase: { name: "COINBASE EXCHANGE" },
    kraken: { name: "KRAKEN" }
  };

  const productsCache = {
    coinbase: null,
    kraken: null
  };

  const productsPromises = {
    coinbase: null,
    kraken: null
  };

  let products = [];
  let selectedProduct = "";
  let searchSequence = 0;
  let providerSequence = 0;
  let researchSequence = 0;

  let priceChart = null;
  let volumeChart = null;
  let candleSeries = null;
  let volumeSeries = null;

  let liveSocket = null;
  let candles = [];
  let lastPrice = null;

  const status = message => {
    statusEl.textContent = message;
  };

  const setText = (id, value) => {
    const element = $(id);
    if (element) element.textContent = value;
  };

  const fmt = value => {
    const number = Number(value);
    if (!Number.isFinite(number)) return "N/A";

    return number.toLocaleString("en-US", {
      maximumFractionDigits: 8
    });
  };

  function currentProvider() {
    return exchangeSelect.value;
  }

  function providerName(provider = currentProvider()) {
    return providers[provider]?.name || "UNKNOWN";
  }

  function updateProviderLabel() {
    const label = document.querySelector(".asset-provider");
    if (label) label.textContent = providerName();
  }

  function cleanField(value) {
    if (value === undefined || value === null) return "";

    const cleaned = String(value).trim();

    if (
      !cleaned ||
      cleaned.toLowerCase() === "undefined" ||
      cleaned.toLowerCase() === "null"
    ) {
      return "";
    }

    return cleaned;
  }

  function getProductId(product) {
    return (
      cleanField(product?.product_id) ||
      cleanField(product?.id)
    );
  }

  function getSymbol(product) {
    return (
      cleanField(product?.base_currency) ||
      getProductId(product).split(/[-/]/)[0] ||
      "Unknown"
    );
  }

  function getProductName(product) {
    return (
      cleanField(product?.display_name) ||
      cleanField(product?.name) ||
      getSymbol(product)
    );
  }

  function normalizeKrakenSymbol(value) {
    const symbol = cleanField(value).toUpperCase();
    return symbol === "XBT" ? "BTC" : symbol;
  }

  function stopLive() {
    if (!liveSocket) return;

    try {
      liveSocket.onclose = null;
      liveSocket.close();
    } catch (_) {}

    liveSocket = null;
  }

  function closeSuggestions() {
    suggestions.classList.remove("open");
    suggestions.replaceChildren();
  }

  async function loadCoinbaseProducts() {
    const response = await fetch(
      "https://api.exchange.coinbase.com/products",
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) {
      throw new Error(
        `Coinbase product list returned ${response.status}`
      );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid Coinbase product list.");
    }

    return data
      .map(product => {
        const id = cleanField(product.id || product.product_id);
        const base = cleanField(product.base_currency);
        const quote = cleanField(product.quote_currency);

        if (!id || !base || quote !== "USD") return null;

        if (
          product.status === "offline" ||
          product.trading_disabled === true
        ) {
          return null;
        }

        return {
          ...product,
          product_id: id,
          base_currency: base,
          quote_currency: quote,
          display_name:
            cleanField(product.display_name) || id
        };
      })
      .filter(Boolean)
      .sort((a, b) =>
        getSymbol(a).localeCompare(getSymbol(b))
      );
  }

  async function loadKrakenProducts() {
    const response = await fetch(
      "https://api.kraken.com/0/public/AssetPairs",
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) {
      throw new Error(
        `Kraken pair list returned ${response.status}`
      );
    }

    const data = await response.json();

    if (data.error && data.error.length) {
      throw new Error(data.error.join(", "));
    }

    if (!data.result) {
      throw new Error("Invalid Kraken pair list.");
    }

    return Object.entries(data.result)
      .map(([key, pair]) => {
        const wsname = cleanField(pair.wsname);
        const altname = cleanField(pair.altname);

        if (!wsname || !altname) return null;

        const parts = wsname.split("/");
        if (parts.length !== 2) return null;

        const base = normalizeKrakenSymbol(parts[0]);
        const quote = parts[1].toUpperCase();

        if (quote !== "USD") return null;

        if (pair.status && pair.status !== "online") {
          return null;
        }

        return {
          product_id: `${base}/USD`,
          base_currency: base,
          quote_currency: "USD",
          display_name: `${base}/USD`,
          altname,
          wsname,
          kraken_key: key
        };
      })
      .filter(Boolean)
      .sort((a, b) =>
        getSymbol(a).localeCompare(getSymbol(b))
      );
  }

  async function loadProducts(force = false) {
    const provider = currentProvider();

    if (!providers[provider]) {
      throw new Error("Unsupported data provider.");
    }

    if (force) {
      productsCache[provider] = null;
      productsPromises[provider] = null;
    }

    if (productsCache[provider]) {
      return productsCache[provider];
    }

    if (productsPromises[provider]) {
      return productsPromises[provider];
    }

    const request = (async () => {
      const result = provider === "coinbase"
        ? await loadCoinbaseProducts()
        : await loadKrakenProducts();

      productsCache[provider] = result;
      return result;
    })();

    productsPromises[provider] = request;

    try {
      return await request;
    } finally {
      if (productsPromises[provider] === request) {
        productsPromises[provider] = null;
      }
    }
  }

  function selectDefaultAsset(list, provider, sequence) {
    if (
      provider !== currentProvider() ||
      sequence !== providerSequence
    ) {
      return false;
    }

    products = list;

    const btc = list.find(product => {
      const id = getProductId(product);
      return id === "BTC-USD" || id === "BTC/USD";
    });

    if (btc) {
      selectedProduct = getProductId(btc);
      assetInput.value = getSymbol(btc);

      status(
        `${list.length} ${providerName(provider)} USD Spot assets loaded. BTC is selected. You can search another asset.`
      );
    } else {
      selectedProduct = "";
      assetInput.value = "";

      status(
        `${list.length} ${providerName(provider)} USD Spot assets loaded. Search for an asset.`
      );
    }

    return true;
  }

  function renderSuggestions(items, emptyMessage) {
    suggestions.replaceChildren();
    suggestions.classList.add("open");

    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "suggestion-item";
      empty.textContent =
        emptyMessage || "No matching USD spot assets.";

      suggestions.appendChild(empty);
      return;
    }

    items.slice(0, 30).forEach(product => {
      const productId = getProductId(product);
      const symbolText = getSymbol(product);
      const nameText = getProductName(product);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion-item";
      button.setAttribute("role", "option");
      button.dataset.productId = productId;

      const symbol = document.createElement("strong");
      symbol.textContent = symbolText;

      const detail = document.createElement("span");
      detail.textContent =
        nameText === symbolText
          ? productId
          : `${productId} · ${nameText}`;

      button.append(symbol, detail);
      suggestions.appendChild(button);
    });
  }

  async function searchAssets() {
    const sequence = ++searchSequence;
    const provider = currentProvider();
    const providerAtStart = providerSequence;

    selectedProduct = "";

    const query = assetInput.value.trim().toLowerCase();

    if (
      assetClass.value !== "crypto" ||
      marketType.value !== "spot"
    ) {
      closeSuggestions();
      status("This market is not connected.");
      return;
    }

    if (!query) {
      closeSuggestions();
      status("Enter an asset name or symbol.");
      return;
    }

    status(`Searching ${providerName(provider)} USD Spot assets...`);

    try {
      const list = await loadProducts();

      if (
        sequence !== searchSequence ||
        provider !== currentProvider() ||
        providerAtStart !== providerSequence
      ) {
        return;
      }

      products = list;

      const matches = list.filter(product => {
        const symbol = getSymbol(product).toLowerCase();
        const name = getProductName(product).toLowerCase();
        const id = getProductId(product).toLowerCase();

        return (
          symbol.startsWith(query) ||
          name.includes(query) ||
          id.includes(query)
        );
      });

      renderSuggestions(matches, "No matching assets found.");

      status(
        `${matches.length} matching ${providerName(provider)} Spot assets found.`
      );
    } catch (error) {
      if (
        sequence !== searchSequence ||
        provider !== currentProvider()
      ) {
        return;
      }

      closeSuggestions();
      status(`Asset search unavailable: ${error.message}`);
    }
  }

  suggestions.addEventListener("pointerdown", event => {
    const option = event.target.closest(
      "button[data-product-id]"
    );

    if (!option) return;

    event.preventDefault();
    event.stopPropagation();

    const productId = option.dataset.productId;
    const providerProducts = productsCache[currentProvider()] || [];

    const product = providerProducts.find(
      item => getProductId(item) === productId
    );

    if (!product) {
      status("Selected asset unavailable. Search again.");
      return;
    }

    products = providerProducts;
    selectedProduct = productId;
    assetInput.value = getSymbol(product);

    ++searchSequence;
    closeSuggestions();

    status(`Selected ${productId}. Press START RESEARCH.`);
  });

  async function fetchCoinbaseCandles(product, timeframe, limit) {
    const granularity = intervals[timeframe];

    if (!granularity) {
      throw new Error("Unsupported Coinbase timeframe.");
    }

    const url = new URL(
      `https://api.exchange.coinbase.com/products/${encodeURIComponent(
        getProductId(product)
      )}/candles`
    );

    url.searchParams.set("granularity", String(granularity));

    const response = await fetch(url, {
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(
        `Coinbase candles unavailable (${response.status}).`
      );
    }

    const raw = await response.json();

    if (!Array.isArray(raw) || !raw.length) {
      throw new Error("No Coinbase candles returned.");
    }

    return raw
      .slice(0, Math.min(limit, 300))
      .reverse()
      .map(row => ({
        time: Number(row[0]),
        low: Number(row[1]),
        high: Number(row[2]),
        open: Number(row[3]),
        close: Number(row[4]),
        volume: Number(row[5])
      }))
      .filter(candle =>
        Object.values(candle).every(Number.isFinite)
      );
  }

  async function fetchKrakenCandles(product, timeframe, limit) {
    const intervalMap = {
      "15m": 15,
      "1h": 60,
      "4h": 240
    };

    const interval = intervalMap[timeframe];

    if (!interval) {
      throw new Error("Unsupported Kraken timeframe.");
    }

    const url = new URL(
      "https://api.kraken.com/0/public/OHLC"
    );

    url.searchParams.set("pair", product.altname);
    url.searchParams.set("interval", String(interval));

    const response = await fetch(url, {
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(
        `Kraken candles unavailable (${response.status}).`
      );
    }

    const raw = await response.json();

    if (raw.error && raw.error.length) {
      throw new Error(raw.error.join(", "));
    }

    if (!raw.result) {
      throw new Error("Invalid Kraken candle response.");
    }

    const pairKey = Object.keys(raw.result).find(
      key => key !== "last"
    );

    if (!pairKey || !Array.isArray(raw.result[pairKey])) {
      throw new Error("Kraken returned no candle data.");
    }

    return raw.result[pairKey]
      .slice(-Math.min(limit, 300))
      .map(row => ({
        time: Number(row[0]),
        open: Number(row[1]),
        high: Number(row[2]),
        low: Number(row[3]),
        close: Number(row[4]),
        volume: Number(row[6])
      }))
      .filter(candle =>
        Object.values(candle).every(Number.isFinite)
      );
  }

  async function fetchCandles(product, timeframe, limit, provider) {
    const data = provider === "coinbase"
      ? await fetchCoinbaseCandles(product, timeframe, limit)
      : provider === "kraken"
        ? await fetchKrakenCandles(product, timeframe, limit)
        : null;

    if (!data) {
      throw new Error("Unsupported data provider.");
    }

    if (data.length < 50) {
      throw new Error(
        "Not enough candle history. At least 50 candles are required."
      );
    }

    return data;
  }

  function ema(values, period) {
    if (values.length < period) return null;

    const multiplier = 2 / (period + 1);

    let value =
      values.slice(0, period).reduce((a, b) => a + b, 0) /
      period;

    for (let i = period; i < values.length; i++) {
      value =
        values[i] * multiplier +
        value * (1 - multiplier);
    }

    return value;
  }

  function emaSeries(values, period) {
    if (values.length < period) return [];

    const multiplier = 2 / (period + 1);
    const result = [];

    let value =
      values.slice(0, period).reduce((a, b) => a + b, 0) /
      period;

    result[period - 1] = value;

    for (let i = period; i < values.length; i++) {
      value =
        values[i] * multiplier +
        value * (1 - multiplier);

      result[i] = value;
    }

    return result;
  }

  function rsi(values, period = 14) {
    if (values.length <= period) return null;

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const difference = values[i] - values[i - 1];

      if (difference > 0) gains += difference;
      else losses -= difference;
    }

    let averageGain = gains / period;
    let averageLoss = losses / period;

    for (let i = period + 1; i < values.length; i++) {
      const difference = values[i] - values[i - 1];

      averageGain =
        (averageGain * (period - 1) +
          Math.max(difference, 0)) / period;

      averageLoss =
        (averageLoss * (period - 1) +
          Math.max(-difference, 0)) / period;
    }

    if (averageLoss === 0) {
      return averageGain === 0 ? 50 : 100;
    }

    return 100 - 100 / (1 + averageGain / averageLoss);
  }

  function calculateMACD(values) {
    if (values.length < 35) {
      return {
        line: null,
        signal: null,
        histogram: null
      };
    }

    const fast = emaSeries(values, 12);
    const slow = emaSeries(values, 26);

    const macdValues = [];

    for (let i = 0; i < values.length; i++) {
      if (
        Number.isFinite(fast[i]) &&
        Number.isFinite(slow[i])
      ) {
        macdValues.push(fast[i] - slow[i]);
      }
    }

    if (macdValues.length < 9) {
      return {
        line: null,
        signal: null,
        histogram: null
      };
    }

    const line = macdValues[macdValues.length - 1];
    const signal = ema(macdValues, 9);

    return {
      line,
      signal,
      histogram: signal === null ? null : line - signal
    };
  }

  function calculateVolumeProfile(data, bucketCount = 24) {
    if (!data.length) {
      return {
        poc: null,
        vah: null,
        val: null
      };
    }

    const lowest = Math.min(...data.map(c => c.low));
    const highest = Math.max(...data.map(c => c.high));

    if (!Number.isFinite(lowest) || !Number.isFinite(highest)) {
      return { poc: null, vah: null, val: null };
    }

    if (highest === lowest) {
      return {
        poc: lowest,
        vah: highest,
        val: lowest
      };
    }

    const step = (highest - lowest) / bucketCount;
    const volumes = new Array(bucketCount).fill(0);

    data.forEach(candle => {
      const range = candle.high - candle.low;
      const volume = Math.max(0, candle.volume || 0);

      if (range <= 0) {
        const index = Math.min(
          bucketCount - 1,
          Math.max(0, Math.floor((candle.close - lowest) / step))
        );

        volumes[index] += volume;
        return;
      }

      const first = Math.max(
        0,
        Math.floor((candle.low - lowest) / step)
      );

      const last = Math.min(
        bucketCount - 1,
        Math.floor((candle.high - lowest) / step)
      );

      for (let i = first; i <= last; i++) {
        const bucketLow = lowest + i * step;
        const bucketHigh = bucketLow + step;

        const overlap = Math.max(
          0,
          Math.min(candle.high, bucketHigh) -
          Math.max(candle.low, bucketLow)
        );

        volumes[i] += volume * (overlap / range);
      }
    });

    const totalVolume = volumes.reduce((sum, value) => sum + value, 0);

    if (totalVolume <= 0) {
      return { poc: null, vah: null, val: null };
    }

    let pocIndex = 0;

    for (let i = 1; i < volumes.length; i++) {
      if (volumes[i] > volumes[pocIndex]) {
        pocIndex = i;
      }
    }

    const targetVolume = totalVolume * 0.70;
    let includedVolume = volumes[pocIndex];
    let lowerIndex = pocIndex;
    let upperIndex = pocIndex;

    while (includedVolume < targetVolume) {
      const lowerVolume =
        lowerIndex > 0 ? volumes[lowerIndex - 1] : -1;

      const upperVolume =
        upperIndex < bucketCount - 1
          ? volumes[upperIndex + 1]
          : -1;

      if (lowerVolume < 0 && upperVolume < 0) break;

      if (upperVolume > lowerVolume) {
        upperIndex++;
        includedVolume += volumes[upperIndex];
      } else {
        lowerIndex--;
        includedVolume += volumes[lowerIndex];
      }
    }

    return {
      poc: lowest + (pocIndex + 0.5) * step,
      vah: lowest + (upperIndex + 1) * step,
      val: lowest + lowerIndex * step
    };
  }

  function analyse(data) {
    const closes = data.map(candle => candle.close);
    const last = data[data.length - 1];

    const e20 = ema(closes, 20);
    const e50 = ema(closes, 50);
    const r = rsi(closes);
    const macdData = calculateMACD(closes);

    const recent = data.slice(-30);

    const high = Math.max(...recent.map(c => c.high));
    const low = Math.min(...recent.map(c => c.low));

    let up = 0;
    let down = 0;

    const evidence = [];

    const add = (name, observation, direction) => {
      evidence.push({ name, observation, direction });

      if (direction > 0) up++;
      else if (direction < 0) down++;
    };

    if (e20 !== null && e50 !== null) {
      add(
        "EMA 20 / 50",
        e20 > e50 ? "Bullish alignment" : "Bearish alignment",
        e20 > e50 ? 1 : -1
      );
    }

    if (r !== null) {
      add(
        "RSI (14)",
        r >= 55
          ? `Positive momentum (${r.toFixed(1)})`
          : r <= 45
            ? `Negative momentum (${r.toFixed(1)})`
            : `Neutral momentum (${r.toFixed(1)})`,
        r >= 55 ? 1 : r <= 45 ? -1 : 0
      );
    }

    if (macdData.line !== null) {
      add(
        "MACD line",
        macdData.line > 0 ? "Above zero" : "Below zero",
        macdData.line > 0 ? 1 : -1
      );

      add(
        "MACD histogram",
        macdData.histogram > 0
          ? "MACD above signal line"
          : macdData.histogram < 0
            ? "MACD below signal line"
            : "MACD equal to signal line",
        macdData.histogram > 0
          ? 1
          : macdData.histogram < 0 ? -1 : 0
      );
    }

    const volumeSample = data.slice(-21, -1);

    const avgVolume =
      volumeSample.reduce((sum, c) => sum + c.volume, 0) /
      Math.max(volumeSample.length, 1);

    const volumeDirection =
      last.volume > avgVolume * 1.15 && last.close > last.open
        ? 1
        : last.volume > avgVolume * 1.15 && last.close < last.open
          ? -1
          : 0;

    add(
      "Candle volume",
      volumeDirection > 0
        ? "Elevated volume on an up candle"
        : volumeDirection < 0
          ? "Elevated volume on a down candle"
          : "No strong volume expansion",
      volumeDirection
    );

    const previous = data.slice(-21, -1);

    const previousHigh = Math.max(...previous.map(c => c.high));
    const previousLow = Math.min(...previous.map(c => c.low));

    const structureDirection =
      last.close > previousHigh
        ? 1
        : last.close < previousLow
          ? -1
          : 0;

    add(
      "Recent price structure",
      structureDirection > 0
        ? "Close above recent range"
        : structureDirection < 0
          ? "Close below recent range"
          : "Inside recent range",
      structureDirection
    );

    const total = evidence.length;
    const score = total
      ? Math.round(Math.max(up, down) / total * 100)
      : 0;

    const bias =
      up > down
        ? "Bullish evidence tilt"
        : down > up
          ? "Bearish evidence tilt"
          : "Mixed / neutral evidence";

    const profile = calculateVolumeProfile(data);

    return {
      e20,
      e50,
      rsi: r,
      macd: macdData.line,
      macdSignal: macdData.signal,
      macdHistogram: macdData.histogram,
      up,
      down,
      score,
      bias,
      evidence,
      high,
      low,
      poc: profile.poc,
      vah: profile.vah,
      val: profile.val,
      swing:
        last.close > high * 0.999
          ? "Near recent range high"
          : last.close < low * 1.001
            ? "Near recent range low"
            : "Within recent range"
    };
  }

  function renderCharts(data) {
    if (!window.LightweightCharts) {
      throw new Error(
        "Chart library failed to load. Check your connection."
      );
    }

    const priceContainer = $("priceChart");
    const volumeContainer = $("volumeChart");

    if (!priceContainer || !volumeContainer) {
      throw new Error("Chart containers are missing.");
    }

    if (priceChart) priceChart.remove();
    if (volumeChart) volumeChart.remove();

    priceChart = LightweightCharts.createChart(priceContainer, {
      width: priceContainer.clientWidth,
      height: priceContainer.clientHeight || 320,
      layout: {
        background: { color: "#0b1425" },
        textColor: "#9fb2ce"
      },
      grid: {
        vertLines: { color: "#1b2a40" },
        horzLines: { color: "#1b2a40" }
      },
      rightPriceScale: { borderColor: "#263750" },
      timeScale: {
        borderColor: "#263750",
        timeVisible: true,
        secondsVisible: false
      },
      crosshair: { mode: 0 }
    });

    candleSeries = priceChart.addCandlestickSeries({
      upColor: "#36dfaa",
      downColor: "#ff668a",
      borderUpColor: "#36dfaa",
      borderDownColor: "#ff668a",
      wickUpColor: "#36dfaa",
      wickDownColor: "#ff668a"
    });

    candleSeries.setData(
      data.map(c => ({
        time: c.time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close
      }))
    );

    volumeChart = LightweightCharts.createChart(volumeContainer, {
      width: volumeContainer.clientWidth,
      height: volumeContainer.clientHeight || 135,
      layout: {
        background: { color: "#0b1425" },
        textColor: "#9fb2ce"
      },
      grid: {
        vertLines: { color: "#1b2a40" },
        horzLines: { color: "#1b2a40" }
      },
      timeScale: { borderColor: "#263750" }
    });

    volumeSeries = volumeChart.addHistogramSeries({
      priceFormat: { type: "volume" },
      priceScaleId: ""
    });

    volumeSeries.setData(
      data.map(c => ({
        time: c.time,
        value: c.volume,
        color: c.close >= c.open ? "#36dfaa88" : "#ff668a88"
      }))
    );

    priceChart.timeScale().fitContent();
    volumeChart.timeScale().fitContent();

    candles = data.map(c => ({ ...c }));

    const resize = () => {
      if (priceChart && priceContainer.clientWidth) {
        priceChart.applyOptions({
          width: priceContainer.clientWidth
        });
      }

      if (volumeChart && volumeContainer.clientWidth) {
        volumeChart.applyOptions({
          width: volumeContainer.clientWidth
        });
      }
    };

    if (window.ResizeObserver) {
      if (window._nexusResizeObserver) {
        window._nexusResizeObserver.disconnect();
      }

      window._nexusResizeObserver = new ResizeObserver(resize);
      window._nexusResizeObserver.observe(priceContainer);
      window._nexusResizeObserver.observe(volumeContainer);
    }
  }

  function renderAssessment(assessment, product, timeframe) {
    setText("trendResult", assessment.bias);
    setText("swingResult", assessment.swing);

    setText(
      "rsiResult",
      assessment.rsi === null ? "N/A" : assessment.rsi.toFixed(1)
    );

    setText(
      "rsiState",
      assessment.rsi === null
        ? "Insufficient history"
        : assessment.rsi >= 70
          ? "High momentum reading"
          : assessment.rsi <= 30
            ? "Low momentum reading"
            : "Mid-range momentum"
    );

    setText(
      "macdResult",
      assessment.macd === null
        ? "N/A"
        : assessment.macd > 0 ? "Positive" : "Negative"
    );

    setText(
      "macdState",
      assessment.macd === null
        ? "Insufficient history"
        : `Signal: ${fmt(assessment.macdSignal)} · Histogram: ${fmt(assessment.macdHistogram)}`
    );

    setText(
      "emaResult",
      assessment.e20 === null || assessment.e50 === null
        ? "N/A"
        : assessment.e20 > assessment.e50 ? "Bullish" : "Bearish"
    );

    setText("evidenceScore", String(assessment.score));

    const scoreBar = $("scoreBar");
    if (scoreBar) {
      scoreBar.style.width = `${assessment.score}%`;
    }

    setText("biasResult", assessment.bias);

    setText(
      "evidenceExplanation",
      `${assessment.up} bullish, ${assessment.down} bearish and ${
        assessment.evidence.length - assessment.up - assessment.down
      } neutral evidence observations. Score = larger directional count divided by total observations. It is not a win rate or probability of profit.`
    );

    setText(
      "pocValue",
      assessment.poc !== null ? fmt(assessment.poc) : "N/A"
    );

    setText(
      "vahValue",
      assessment.vah !== null ? fmt(assessment.vah) : "N/A"
    );

    setText(
      "valValue",
      assessment.val !== null ? fmt(assessment.val) : "N/A"
    );

    const list = $("evidenceList");

    if (list) {
      list.replaceChildren();

      assessment.evidence.forEach(item => {
        const row = document.createElement("div");
        row.className = "evidence-row";

        const name = document.createElement("span");
        name.textContent = item.name;

        const value = document.createElement("b");
        value.textContent = item.observation;

        row.append(name, value);
        list.appendChild(row);
      });
    }

    setText(
      "researchReport",
      `ASSET: ${getProductId(product)}
MARKET: CRYPTO SPOT
DATA PROVIDER: ${providerName()}
TIMEFRAME: ${timeframe}
HISTORICAL CANDLES: ${candles.length}

MARKET EVIDENCE
${assessment.evidence.map(item =>
  `- ${item.name}: ${item.observation}`
).join("\n")}

MACD LINE: ${fmt(assessment.macd)}
MACD SIGNAL: ${fmt(assessment.macdSignal)}
MACD HISTOGRAM: ${fmt(assessment.macdHistogram)}

EVIDENCE ALIGNMENT: ${assessment.score}/100
BULLISH OBSERVATIONS: ${assessment.up}
BEARISH OBSERVATIONS: ${assessment.down}

RECENT RANGE HIGH: ${fmt(assessment.high)}
RECENT RANGE LOW: ${fmt(assessment.low)}
APPROXIMATE POC: ${fmt(assessment.poc)}
APPROXIMATE VAH: ${fmt(assessment.vah)}
APPROXIMATE VAL: ${fmt(assessment.val)}

LIMITATIONS
This is a descriptive educational assessment based on public spot market data.
The evidence score measures directional agreement, not probability of profit.
Volume profile is estimated by distributing candle volume across price ranges.
It is not actual trade-by-price data or order-book data.
No buy/sell instruction, trade execution, or personalized trade levels are generated.`
    );
  }

  function currentProductObject() {
    const providerProducts = productsCache[currentProvider()] || [];

    return providerProducts.find(
      product => getProductId(product) === selectedProduct
    );
  }

  function updateLiveCandle(price, volume, time, granularity) {
    if (
      !candles.length ||
      !candleSeries ||
      !volumeSeries ||
      !Number.isFinite(price) ||
      !Number.isFinite(time)
    ) {
      return;
    }

    const bucket = Math.floor(time / granularity) * granularity;
    const last = candles[candles.length - 1];

    if (bucket < last.time) return;

    if (bucket > last.time) {
      const next = {
        time: bucket,
        open: last.close,
        high: price,
        low: price,
        close: price,
        volume: Math.max(0, volume || 0)
      };

      candles.push(next);

      candleSeries.update({
        time: next.time,
        open: next.open,
        high: next.high,
        low: next.low,
        close: next.close
      });

      volumeSeries.update({
        time: next.time,
        value: next.volume,
        color: next.close >= next.open
          ? "#36dfaa88"
          : "#ff668a88"
      });
    } else {
      last.high = Math.max(last.high, price);
      last.low = Math.min(last.low, price);
      last.close = price;
      last.volume += Math.max(0, volume || 0);

      candleSeries.update({
        time: last.time,
        open: last.open,
        high: last.high,
        low: last.low,
        close: last.close
      });

      volumeSeries.update({
        time: last.time,
        value: last.volume,
        color: last.close >= last.open
          ? "#36dfaa88"
          : "#ff668a88"
      });
    }

    setText("marketPrice", fmt(price));

    if (lastPrice !== null) {
      setText(
        "priceChange",
        price >= lastPrice ? "Price update ↑" : "Price update ↓"
      );
    }

    lastPrice = price;
    setText("systemStatus", "LIVE DATA STREAM");

    const product = currentProductObject();

    if (product) {
      renderAssessment(
        analyse(candles),
        product,
        timeframeSelect.value
      );
    }
  }

  function connectCoinbase(product, granularity) {
    const productId = getProductId(product);
    const socket = new WebSocket(
      "wss://ws-feed.exchange.coinbase.com"
    );

    liveSocket = socket;

    socket.onopen = () => {
      if (liveSocket !== socket) return;

      socket.send(JSON.stringify({
        type: "subscribe",
        product_ids: [productId],
        channels: ["ticker"]
      }));

      status(`Coinbase subscription requested for ${productId}.`);
      setText("systemStatus", "CONNECTING COINBASE");
    };

    socket.onmessage = event => {
      if (liveSocket !== socket) return;

      let message;

      try {
        message = JSON.parse(event.data);
      } catch (_) {
        return;
      }

      if (message.type === "subscriptions") {
        status(`Coinbase live subscription confirmed for ${productId}.`);
        setText("systemStatus", "LIVE FEED CONNECTED");
        return;
      }

      if (message.type === "error") {
        status(
          `Coinbase feed error: ${cleanField(message.message) || "Subscription failed."}`
        );
        setText("systemStatus", "LIVE FEED ERROR");
        return;
      }

      if (
        message.type !== "ticker" ||
        message.product_id !== productId
      ) {
        return;
      }

      const price = Number(message.price);
      const time = Math.floor(
        new Date(message.time).getTime() / 1000
      );
      const volume = Number(message.last_size) || 0;

      updateLiveCandle(price, volume, time, granularity);
    };

    socket.onerror = () => {
      if (liveSocket !== socket) return;

      status(
        "Coinbase live feed error. Historical data remains available."
      );
      setText("systemStatus", "LIVE FEED ERROR");
    };

    socket.onclose = () => {
      if (liveSocket === socket) {
        status("Coinbase live feed disconnected.");
        setText("systemStatus", "LIVE FEED DISCONNECTED");
      }
    };
  }

  function connectKraken(product, granularity) {
    const socket = new WebSocket("wss://ws.kraken.com/");
    liveSocket = socket;

    socket.onopen = () => {
      if (liveSocket !== socket) return;

      socket.send(JSON.stringify({
        event: "subscribe",
        pair: [product.wsname],
        subscription: { name: "trade" }
      }));

      status(`Kraken subscription requested for ${product.wsname}.`);
      setText("systemStatus", "CONNECTING KRAKEN");
    };

    socket.onmessage = event => {
      if (liveSocket !== socket) return;

      let message;

      try {
        message = JSON.parse(event.data);
      } catch (_) {
        return;
      }

      // Kraken v1 subscription acknowledgement.
      if (
        message &&
        !Array.isArray(message) &&
        message.event === "subscriptionStatus"
      ) {
        if (
          message.status === "subscribed" &&
          message.subscription?.name === "trade"
        ) {
          status(
            `Kraken live feed connected for ${message.pair || product.wsname}.`
          );
          setText("systemStatus", "LIVE FEED CONNECTED");
          return;
        }

        if (message.status === "error") {
          status(
            `Kraken subscription error: ${message.errorMessage || "Unknown error."}`
          );
          setText("systemStatus", "LIVE FEED ERROR");
          return;
        }
      }

      if (
        message &&
        !Array.isArray(message) &&
        message.event === "error"
      ) {
        status(
          `Kraken feed error: ${message.errorMessage || "Unknown error."}`
        );
        setText("systemStatus", "LIVE FEED ERROR");
        return;
      }

      if (
        !Array.isArray(message) ||
        message[2] !== "trade" ||
        !Array.isArray(message[1])
      ) {
        return;
      }

      message[1].forEach(trade => {
        updateLiveCandle(
          Number(trade[0]),
          Number(trade[1]),
          Math.floor(Number(trade[2])),
          granularity
        );
      });
    };

    socket.onerror = () => {
      if (liveSocket !== socket) return;

      status(
        "Kraken live feed error. Historical data remains available."
      );
      setText("systemStatus", "LIVE FEED ERROR");
    };

    socket.onclose = () => {
      if (liveSocket === socket) {
        status("Kraken live feed disconnected.");
        setText("systemStatus", "LIVE FEED DISCONNECTED");
      }
    };
  }

  function connectLive(product, granularity, provider) {
    stopLive();

    status(
      `Historical candles loaded. Connecting ${providerName(provider)} live feed...`
    );

    try {
      if (provider === "coinbase") {
        connectCoinbase(product, granularity);
      } else if (provider === "kraken") {
        connectKraken(product, granularity);
      } else {
        throw new Error("Unsupported live provider.");
      }
    } catch (error) {
      status(`Live connection unavailable: ${error.message}`);
      setText("systemStatus", "LIVE FEED UNAVAILABLE");
    }
  }

  async function runResearch() {
    if (
      assetClass.value !== "crypto" ||
      marketType.value !== "spot"
    ) {
      stopLive();
      closeSuggestions();

      status(
        assetClass.value === "stocks"
          ? "Stocks provider is not connected. No substitute data will be shown."
          : "Crypto Futures provider is not connected. Spot data will not be substituted."
      );
      return;
    }

    if (!selectedProduct) {
      status("Select an asset from the search suggestions first.");
      assetInput.focus();
      return;
    }

    const providerAtStart = currentProvider();
    const sequenceAtStart = providerSequence;
    const thisResearch = ++researchSequence;

    const providerProducts = productsCache[providerAtStart] || [];

    const product = providerProducts.find(
      item => getProductId(item) === selectedProduct
    );

    if (!product) {
      status("Selected asset unavailable. Search again.");
      return;
    }

    const productId = getProductId(product);
    const timeframe = timeframeSelect.value || "15m";

    const limit = Math.min(
      300,
      Math.max(50, Number(limitSelect.value) || 300)
    );

    startButton.disabled = true;
    stopLive();

    status(`Retrieving ${productId} historical candles...`);
    dashboard.hidden = false;

    try {
      const data = await fetchCandles(
        product,
        timeframe,
        limit,
        providerAtStart
      );

      if (
        providerAtStart !== currentProvider() ||
        sequenceAtStart !== providerSequence ||
        thisResearch !== researchSequence ||
        productId !== selectedProduct
      ) {
        return;
      }

      products = providerProducts;

      renderCharts(data);

      const assessment = analyse(data);

      updateProviderLabel();

      setText("marketSymbol", productId);
      setText("marketPrice", fmt(data[data.length - 1].close));
      setText("priceChange", "Historical close");
      setText("chartTimeframe", timeframe.toUpperCase());
      setText("systemStatus", "HISTORICAL DATA LOADED");

      renderAssessment(assessment, product, timeframe);

      lastPrice = null;

      connectLive(
        product,
        intervals[timeframe],
        providerAtStart
      );
    } catch (error) {
      if (
        providerAtStart !== currentProvider() ||
        thisResearch !== researchSequence
      ) {
        return;
      }

      status(`Research unavailable: ${error.message}`);
      setText("systemStatus", "DATA SOURCE UNAVAILABLE");
      console.error(error);
    } finally {
      if (thisResearch === researchSequence) {
        startButton.disabled = false;
      }
    }
  }

  async function changeProvider() {
    const provider = currentProvider();
    const sequence = ++providerSequence;

    ++searchSequence;
    ++researchSequence;

    selectedProduct = "";
    products = [];

    stopLive();
    closeSuggestions();

    lastPrice = null;
    candles = [];

    updateProviderLabel();

    dashboard.hidden = true;
    assetInput.value = "";

    startButton.disabled = false;

    setText("systemStatus", "LOADING DATA PROVIDER");

    if (!providers[provider]) {
      status("This data provider is not connected.");
      setText("systemStatus", "PROVIDER UNAVAILABLE");
      return;
    }

    status(`Loading ${providerName(provider)} USD Spot assets...`);

    try {
      const list = await loadProducts();

      if (
        provider !== currentProvider() ||
        sequence !== providerSequence
      ) {
        return;
      }

      if (!list.length) {
        throw new Error("No supported USD Spot assets found.");
      }

      selectDefaultAsset(list, provider, sequence);
      setText("systemStatus", "SYSTEM READY");
    } catch (error) {
      if (
        provider !== currentProvider() ||
        sequence !== providerSequence
      ) {
        return;
      }

      status(`Provider unavailable: ${error.message}`);
      setText("systemStatus", "DATA SOURCE UNAVAILABLE");
    }
  }

  assetInput.addEventListener("input", searchAssets);

  const clearButton = $("clearSearch");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      assetInput.value = "";
      selectedProduct = "";

      ++searchSequence;

      closeSuggestions();
      assetInput.focus();

      status("Enter an asset name or symbol.");
    });
  }

  exchangeSelect.addEventListener("change", changeProvider);

  assetClass.addEventListener("change", () => {
    selectedProduct = "";

    ++searchSequence;
    ++researchSequence;

    closeSuggestions();
    stopLive();

    status(
      assetClass.value === "stocks"
        ? "Stocks provider is not connected."
        : "Crypto Spot is available through connected providers."
    );
  });

  marketType.addEventListener("change", () => {
    selectedProduct = "";

    ++searchSequence;
    ++researchSequence;

    closeSuggestions();
    stopLive();

    status(
      marketType.value === "futures"
        ? "Crypto Futures provider is not connected. Spot data will not be substituted."
        : "Crypto Spot selected. Search for an asset."
    );
  });

  document.addEventListener("pointerdown", event => {
    if (
      !suggestions.contains(event.target) &&
      event.target !== assetInput &&
      !event.target.closest(".search-wrap")
    ) {
      closeSuggestions();
    }
  });

  startButton.addEventListener("click", runResearch);

  updateProviderLabel();

  const initialProvider = currentProvider();
  const initialSequence = providerSequence;

  loadProducts()
    .then(list => {
      selectDefaultAsset(
        list,
        initialProvider,
        initialSequence
      );

      if (
        initialProvider === currentProvider() &&
        initialSequence === providerSequence
      ) {
        setText("systemStatus", "SYSTEM READY");
      }
    })
    .catch(error => {
      if (
        initialProvider !== currentProvider() ||
        initialSequence !== providerSequence
      ) {
        return;
      }

      status(`Asset list unavailable: ${error.message}`);
      setText("systemStatus", "DATA SOURCE UNAVAILABLE");
    });

  window.addEventListener("beforeunload", stopLive);

  console.log(
    "NEXUS AI enhanced educational research engine initialized."
  );
});
