
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const assetInput = $("assetSymbol");
  const assetClass = $("assetClass");
  const marketType = $("marketType");
  const timeframeSelect = $("timeframe");
  const limitSelect = $("candleLimit");
  const button = $("startResearch");
  const status = $("researchStatus");
  const dashboard = $("marketDashboard");
  const suggestions = $("assetSuggestions");

  let priceChart = null;
  let volumeChart = null;
  let availableProducts = [];
  let selectedProduct = "BTC-USD";

  const intervals = {
    "15m": 900,
    "1h": 3600,
    "4h": 21600
  };

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function hideSuggestions() {
    if (suggestions) suggestions.innerHTML = "";
  }

  function showSuggestions(items) {
    if (!suggestions) return;

    suggestions.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "suggestion-item";
      empty.textContent = "No matching assets found.";
      suggestions.appendChild(empty);
      return;
    }

    items.slice(0, 12).forEach((product) => {
      const item = document.createElement("button");

      item.type = "button";
      item.className = "suggestion-item";

      const name = document.createElement("strong");
      name.textContent = product.base_currency;

      const detail = document.createElement("span");
      detail.textContent =
        `${product.display_name || product.base_currency} · ${product.product_id}`;

      item.appendChild(name);
      item.appendChild(detail);

      item.addEventListener("click", () => {
        selectedProduct = product.product_id;
        assetInput.value = product.base_currency;
        hideSuggestions();
        setStatus(`Selected ${product.product_id}. Press START RESEARCH.`);
      });

      suggestions.appendChild(item);
    });
  }

  async function loadProducts() {
    if (availableProducts.length) return availableProducts;

    setStatus("Loading available Coinbase assets...");

    const response = await fetch(
      "https://api.exchange.coinbase.com/products",
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) {
      throw new Error(`Asset list unavailable: ${response.status}`);
    }

    const data = await response.json();

    availableProducts = data.filter((product) =>
      product.quote_currency === "USD" &&
      product.status === "online" &&
      product.trading_disabled !== true
    );

    availableProducts.sort((a, b) =>
      a.base_currency.localeCompare(b.base_currency)
    );

    return availableProducts;
  }

  async function searchAssets() {
    const query = assetInput.value.trim().toLowerCase();

    if (assetClass.value !== "crypto" || marketType.value !== "spot") {
      hideSuggestions();
      setStatus(
        "This market is not connected to the current data provider."
      );
      return;
    }

    if (!query) {
      hideSuggestions();
      return;
    }

    try {
      const products = await loadProducts();

      const matches = products.filter((product) => {
        const symbol = product.base_currency.toLowerCase();
        const name = (product.display_name || "").toLowerCase();
        const pair = product.product_id.toLowerCase();

        return (
          symbol.includes(query) ||
          name.includes(query) ||
          pair.includes(query)
        );
      });

      showSuggestions(matches);
      setStatus(`${matches.length} matching assets found.`);
    } catch (error) {
      hideSuggestions();
      setStatus(`Asset search unavailable: ${error.message}`);
    }
  }

  function updateMarketOptions() {
    hideSuggestions();

    const isCrypto = assetClass.value === "crypto";

    if (!isCrypto) {
      setStatus(
        "Stocks are not connected yet. A stock market data provider is required."
      );
      return;
    }

    if (marketType.value === "futures") {
      setStatus(
        "Crypto futures data is not connected yet. No spot data will be substituted."
      );
      return;
    }

    setStatus("Crypto Spot selected. Search available Coinbase assets.");
  }

  async function fetchCandles(product, interval, limit) {
    const granularity = intervals[interval];

    if (!granularity) {
      throw new Error("Unsupported timeframe.");
    }

    const url = new URL(
      `https://api.exchange.coinbase.com/products/${encodeURIComponent(product)}/candles`
    );

    url.searchParams.set("granularity", granularity);

    const response = await fetch(url.toString(), {
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Coinbase candle error: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("No candle data returned for this asset.");
    }

    return data.slice(0, Math.min(limit, 300)).reverse().map((candle) => ({
      time: candle[0],
      low: candle[1],
      high: candle[2],
      open: candle[3],
      close: candle[4],
      volume: candle[5]
    }));
  }

  function calculateStructure(candles) {
    const highs = [];
    const lows = [];

    for (let i = 2; i < candles.length - 2; i++) {
      const current = candles[i];

      if (
        current.high > candles[i - 1].high &&
        current.high > candles[i - 2].high &&
        current.high > candles[i + 1].high &&
        current.high > candles[i + 2].high
      ) {
        highs.push({ index: i, price: current.high });
      }

      if (
        current.low < candles[i - 1].low &&
        current.low < candles[i - 2].low &&
        current.low < candles[i + 1].low &&
        current.low < candles[i + 2].low
      ) {
        lows.push({ index: i, price: current.low });
      }
    }

    const last = candles[candles.length - 1];
    const previous = candles[candles.length - 2];

    const lastHigh = highs[highs.length - 1];
    const previousHigh = highs[highs.length - 2];
    const lastLow = lows[lows.length - 1];
    const previousLow = lows[lows.length - 2];

    let trend = "Insufficient structure";
    let swing = "Not enough swing data";
    let bos = "Not detected";
    let choch = "Not detected";

    if (lastHigh && previousHigh && lastLow && previousLow) {
      const bullish =
        lastHigh.price > previousHigh.price &&
        lastLow.price > previousLow.price;

      const bearish =
        lastHigh.price < previousHigh.price &&
        lastLow.price < previousLow.price;

      if (bullish) {
        trend = "Bullish structure";
        swing = "HH / HL";
      } else if (bearish) {
        trend = "Bearish structure";
        swing = "LH / LL";
      } else {
        trend = "Mixed / Range structure";
        swing = "Mixed swings";
      }

      if (last.close > previousHigh.price) {
        bos = "Possible bullish BOS";
      }

      if (last.close < previousLow.price) {
        bos = "Possible bearish BOS";
      }

      if (
        previous.close < previousLow.price &&
        last.close > previousLow.price
      ) {
        choch = "Possible bullish CHOCH";
      } else if (
        previous.close > previousHigh.price &&
        last.close < previousHigh.price
      ) {
        choch = "Possible bearish CHOCH";
      }
    }

    return { trend, swing, bos, choch };
  }

  function calculateProfile(candles) {
    const buckets = new Map();
    let totalVolume = 0;

    for (const candle of candles) {
      const typicalPrice =
        (candle.high + candle.low + candle.close) / 3;

      const key = typicalPrice.toFixed(2);

      buckets.set(
        key,
        (buckets.get(key) || 0) + candle.volume
      );

      totalVolume += candle.volume;
    }

    const rows = [...buckets.entries()].sort(
      (a, b) => Number(a[0]) - Number(b[0])
    );

    if (!rows.length || totalVolume <= 0) {
      return { poc: "N/A", vah: "N/A", val: "N/A" };
    }

    const poc = rows.reduce((best, row) =>
      row[1] > best[1] ? row : best
    );

    const selected = [...rows]
      .sort((a, b) => b[1] - a[1])
      .slice(0, Math.max(1, Math.ceil(rows.length * 0.3)));

    const lower = Math.min(
      ...selected.map((row) => Number(row[0]))
    );

    const upper = Math.max(
      ...selected.map((row) => Number(row[0]))
    );

    return {
      poc: Number(poc[0]).toFixed(2),
      vah: upper.toFixed(2),
      val: lower.toFixed(2)
    };
  }

  function renderCharts(candles) {
    if (typeof LightweightCharts === "undefined") {
      throw new Error("Chart library did not load.");
    }

    const priceContainer = $("priceChart");
    const volumeContainer = $("volumeChart");

    if (!priceContainer || !volumeContainer) return;

    if (priceChart) priceChart.remove();
    if (volumeChart) volumeChart.remove();

    priceChart = LightweightCharts.createChart(priceContainer, {
      width: priceContainer.clientWidth,
      height: 320,
      layout: {
        background: { color: "#10141d" },
        textColor: "#d1d5db"
      },
      grid: {
        vertLines: { color: "#202938" },
        horzLines: { color: "#202938" }
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false
      }
    });

    const priceSeries = priceChart.addCandlestickSeries();

    priceSeries.setData(candles.map((candle) => ({
      time: candle.time,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close
    })));

    volumeChart = LightweightCharts.createChart(volumeContainer, {
      width: volumeContainer.clientWidth,
      height: 150,
      layout: {
        background: { color: "#10141d" },
        textColor: "#d1d5db"
      },
      grid: {
        vertLines: { color: "#202938" },
        horzLines: { color: "#202938" }
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false
      }
    });

    const volumeSeries = volumeChart.addHistogramSeries({
      priceFormat: { type: "volume" },
      priceScaleId: ""
    });

    volumeSeries.setData(candles.map((candle) => ({
      time: candle.time,
      value: candle.volume,
      color: candle.close >= candle.open ? "#16a34a" : "#dc2626"
    })));

    priceChart.timeScale().fitContent();
    volumeChart.timeScale().fitContent();
  }

  async function runResearch() {
    if (assetClass.value !== "crypto") {
      setStatus(
        "Research unavailable: Stocks data provider is not connected."
      );
      return;
    }

    if (marketType.value !== "spot") {
      setStatus(
        "Research unavailable: Futures data is not connected. Spot data will not be used as a substitute."
      );
      return;
    }

    const interval = timeframeSelect.value || "15m";
    const limit = Math.min(
      300,
      Math.max(20, Number(limitSelect.value || 100))
    );

    if (!selectedProduct) {
      setStatus("Select an asset from the search suggestions first.");
      return;
    }

    button.disabled = true;
    setStatus("Retrieving Coinbase Spot market data...");

    if (dashboard) dashboard.hidden = false;

    try {
      const candles = await fetchCandles(
        selectedProduct,
        interval,
        limit
      );

      const structure = calculateStructure(candles);
      const profile = calculateProfile(candles);
      const latest = candles[candles.length - 1];

      setText("marketSymbol", selectedProduct);
      setText("marketPrice", latest.close.toFixed(4));
      setText("chartTimeframe", interval.toUpperCase());

      setText("trendResult", structure.trend);
      setText("swingResult", structure.swing);
      setText("bosResult", structure.bos);
      setText("chochResult", structure.choch);

      setText("pocValue", profile.poc);
      setText("vahValue", profile.vah);
      setText("valValue", profile.val);

      renderCharts(candles);

      setText(
        "researchReport",
        `Asset: ${selectedProduct}
Market: Crypto Spot
Data Provider: Coinbase
Timeframe: ${interval}
Candles analyzed: ${candles.length}
Latest close: ${latest.close}

Structure: ${structure.trend}
Swing classification: ${structure.swing}
BOS observation: ${structure.bos}
CHOCH observation: ${structure.choch}

Approximate volume profile:
POC: ${profile.poc}
VAH: ${profile.vah}
VAL: ${profile.val}

This is historical market research, not a live trading signal or instruction.`
      );

      setStatus("Research completed successfully.");
      setText("systemStatus", "SYSTEM ONLINE");
    } catch (error) {
      setStatus(`Research unavailable: ${error.message}`);
      setText("systemStatus", "DATA SOURCE UNAVAILABLE");
      console.error(error);
    } finally {
      button.disabled = false;
    }
  }

  assetInput.addEventListener("input", () => {
    selectedProduct = "";
    searchAssets();
  });

  assetClass.addEventListener("change", updateMarketOptions);
  marketType.addEventListener("change", updateMarketOptions);

  document.addEventListener("click", (event) => {
    if (
      suggestions &&
      !suggestions.contains(event.target) &&
      event.target !== assetInput
    ) {
      hideSuggestions();
    }
  });

  button.addEventListener("click", runResearch);

  loadProducts()
    .then((products) => {
      const btc = products.find(
        (product) => product.product_id === "BTC-USD"
      );

      if (btc) {
        selectedProduct = btc.product_id;
        setStatus(
          `${products.length} Coinbase Spot assets loaded. Search by name or symbol.`
        );
      } else {
        setStatus("Asset list loaded. Search for an available asset.");
      }
    })
    .catch((error) => {
      setStatus(`Asset list unavailable: ${error.message}`);
    });

  console.log("NEXUS AI Research Engine initialized.");
});
