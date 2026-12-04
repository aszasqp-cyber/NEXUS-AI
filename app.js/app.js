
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

  let availableProducts = [];
  let productsPromise = null;
  let selectedProduct = "BTC-USD";

  let priceChart = null;
  let volumeChart = null;
  let priceSeries = null;
  let volumeSeries = null;
  let liveSocket = null;
  let activeCandles = [];
  let activeGranularity = 900;
  let searchRequest = 0;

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

  function stopLiveConnection() {
    if (liveSocket) {
      liveSocket.onclose = null;
      liveSocket.close();
      liveSocket = null;
    }
  }

  function formatPrice(value) {
    if (!Number.isFinite(value)) return "N/A";

    return value.toLocaleString("en-US", {
      maximumFractionDigits: 8
    });
  }

  async function loadProducts() {
    if (availableProducts.length) return availableProducts;

    if (productsPromise) return productsPromise;

    productsPromise = (async () => {
      const response = await fetch(
        "https://api.exchange.coinbase.com/products",
        {
          headers: { Accept: "application/json" }
        }
      );

      if (!response.ok) {
        throw new Error(
          `Coinbase asset list error: ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid asset list received.");
      }

      availableProducts = data.filter((product) =>
        product.quote_currency === "USD" &&
        product.status === "online" &&
        product.trading_disabled !== true
      );

      availableProducts.sort((a, b) =>
        a.base_currency.localeCompare(b.base_currency)
      );

      return availableProducts;
    })();

    try {
      return await productsPromise;
    } finally {
      productsPromise = null;
    }
  }

  function showSuggestions(items, message = "") {
    if (!suggestions) return;

    suggestions.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "suggestion-item";
      empty.textContent = message || "No matching assets found.";
      suggestions.appendChild(empty);
      return;
    }

    items.slice(0, 15).forEach((product) => {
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

        setStatus(
          `Selected ${product.product_id}. Press START RESEARCH.`
        );
      });

      suggestions.appendChild(item);
    });
  }

  async function searchAssets() {
    const requestId = ++searchRequest;
    const query = assetInput.value.trim().toLowerCase();

    if (assetClass.value !== "crypto" ||
        marketType.value !== "spot") {
      hideSuggestions();
      return;
    }

    if (!query) {
      hideSuggestions();
      return;
    }

    try {
      setStatus("Searching Coinbase assets...");

      const products = await loadProducts();

      if (requestId !== searchRequest) return;

      const matches = products.filter((product) => {
        const symbol = (product.base_currency || "").toLowerCase();
        const name = (product.display_name || "").toLowerCase();
        const pair = (product.product_id || "").toLowerCase();

        return (
          symbol.startsWith(query) ||
          name.includes(query) ||
          pair.includes(query)
        );
      });

      showSuggestions(matches);

      setStatus(
        `${matches.length} matching Coinbase Spot assets found.`
      );
    } catch (error) {
      if (requestId !== searchRequest) return;

      showSuggestions(
        [],
        "Asset search unavailable. Check your connection and try again."
      );

      setStatus(`Asset search unavailable: ${error.message}`);
      console.error(error);
    }
  }

  function updateMarketOptions() {
    selectedProduct = "";
    hideSuggestions();
    stopLiveConnection();

    if (assetClass.value === "stocks") {
      setStatus(
        "Stocks data is not connected. A stock data provider is required."
      );
      return;
    }

    if (marketType.value === "futures") {
      setStatus(
        "Crypto Futures data is not connected. Spot data will not be substituted."
      );
      return;
    }

    setStatus(
      "Crypto Spot selected. Search by asset name or symbol."
    );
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
      throw new Error("No candle data returned.");
    }

    return data
      .slice(0, Math.min(limit, 300))
      .reverse()
      .map((candle) => ({
        time: Number(candle[0]),
        low: Number(candle[1]),
        high: Number(candle[2]),
        open: Number(candle[3]),
        close: Number(candle[4]),
        volume: Number(candle[5])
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
        highs.push(current.high);
      }

      if (
        current.low < candles[i - 1].low &&
        current.low < candles[i - 2].low &&
        current.low < candles[i + 1].low &&
        current.low < candles[i + 2].low
      ) {
        lows.push(current.low);
      }
    }

    const last = candles[candles.length - 1];

    const lastHigh = highs[highs.length - 1];
    const previousHigh = highs[highs.length - 2];
    const lastLow = lows[lows.length - 1];
    const previousLow = lows[lows.length - 2];

    let trend = "Insufficient structure";
    let swing = "Not enough swing data";
    let bos = "Not detected";
    let choch = "Not detected";

    if (lastHigh && previousHigh && lastLow && previousLow) {
      if (
        lastHigh > previousHigh &&
        lastLow > previousLow
      ) {
        trend = "Bullish structure";
        swing = "HH / HL";
      } else if (
        lastHigh < previousHigh &&
        lastLow < previousLow
      ) {
        trend = "Bearish structure";
        swing = "LH / LL";
      } else {
        trend = "Mixed / Range structure";
        swing = "Mixed swings";
      }

      if (last.close > lastHigh) {
        bos = "Possible bullish BOS";
      } else if (last.close < lastLow) {
        bos = "Possible bearish BOS";
      }
    }

    return { trend, swing, bos, choch };
  }

  function calculateProfile(candles) {
    const buckets = new Map();
    let totalVolume = 0;

    candles.forEach((candle) => {
      const price =
        (candle.high + candle.low + candle.close) / 3;

      const key = price.toFixed(2);

      buckets.set(
        key,
        (buckets.get(key) || 0) + candle.volume
      );

      totalVolume += candle.volume;
    });

    const rows = [...buckets.entries()];

    if (!rows.length || totalVolume <= 0) {
      return { poc: "N/A", vah: "N/A", val: "N/A" };
    }

    const poc = rows.reduce((best, row) =>
      row[1] > best[1] ? row : best
    );

    const selected = [...rows]
      .sort((a, b) => b[1] - a[1])
      .slice(0, Math.max(1, Math.ceil(rows.length * 0.3)));

    const prices = selected.map((row) => Number(row[0]));

    return {
      poc: Number(poc[0]).toFixed(2),
      vah: Math.max(...prices).toFixed(2),
      val: Math.min(...prices).toFixed(2)
    };
  }

  function renderCharts(candles) {
    if (typeof LightweightCharts === "undefined") {
      throw new Error("Chart library did not load.");
    }

    const priceContainer = $("priceChart");
    const volumeContainer = $("volumeChart");

    if (!priceContainer || !volumeContainer) {
      throw new Error("Chart containers were not found.");
    }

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

    priceSeries = priceChart.addCandlestickSeries();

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

    volumeSeries = volumeChart.addHistogramSeries({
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

    activeCandles = candles.map((candle) => ({ ...candle }));
  }

  function connectLiveData(product, granularity) {
    stopLiveConnection();

    setStatus(
      `Historical data loaded. Connecting live feed for ${product}...`
    );

    const socket = new WebSocket(
      "wss://ws-feed.exchange.coinbase.com"
    );

    liveSocket = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: "subscribe",
        product_ids: [product],
        channels: ["ticker"]
      }));

      setStatus(
        `Live connection active. Waiting for ${product} market updates...`
      );
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (
          message.type !== "ticker" ||
          message.product_id !== product ||
          !message.price
        ) {
          return;
        }

        const price = Number(message.price);
        const tradeSize = Number(message.last_size || 0);

        if (!Number.isFinite(price) || !activeCandles.length) {
          return;
        }

        const timestamp = Math.floor(
          new Date(message.time).getTime() / 1000
        );

        if (!Number.isFinite(timestamp)) return;

        const candleTime =
          Math.floor(timestamp / granularity) * granularity;

        const last =
          activeCandles[activeCandles.length - 1];

        if (candleTime < last.time) return;

        if (candleTime > last.time) {
          const next = {
            time: candleTime,
            open: last.close,
            high: price,
            low: price,
            close: price,
            volume: tradeSize
          };

          activeCandles.push(next);

          if (activeCandles.length > 300) {
            activeCandles.shift();
            priceSeries.setData(activeCandles.map((c) => ({
              time: c.time,
              open: c.open,
              high: c.high,
              low: c.low,
              close: c.close
            })));

            volumeSeries.setData(activeCandles.map((c) => ({
              time: c.time,
              value: c.volume,
              color: c.close >= c.open ? "#16a34a" : "#dc2626"
            })));
          } else {
            priceSeries.update({
              time: next.time,
              open: next.open,
              high: next.high,
              low: next.low,
              close: next.close
            });

            volumeSeries.update({
              time: next.time,
              value: next.volume,
              color: next.close >= next.open ? "#16a34a" : "#dc2626"
            });
          }
        } else {
          last.high = Math.max(last.high, price);
          last.low = Math.min(last.low, price);
          last.close = price;
          last.volume += tradeSize;

          priceSeries.update({
            time: last.time,
            open: last.open,
            high: last.high,
            low: last.low,
            close: last.close
          });

          volumeSeries.update({
            time: last.time,
            value: last.volume,
            color: last.close >= last.open ? "#16a34a" : "#dc2626"
          });
        }

        setText("marketPrice", formatPrice(price));
        setText("systemStatus", "LIVE DATA");

      } catch (error) {
        console.error("Live update error:", error);
      }
    };

    socket.onerror = () => {
      setStatus(
        "Live feed connection error. Historical chart remains available."
      );
      setText("systemStatus", "LIVE FEED ERROR");
    };

    socket.onclose = () => {
      if (liveSocket === socket) {
        setStatus(
          "Live feed disconnected. Historical data remains available."
        );
        setText("systemStatus", "LIVE FEED DISCONNECTED");
      }
    };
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

    if (!selectedProduct) {
      setStatus(
        "Select an asset from the search suggestions first."
      );
      return;
    }

    const interval = timeframeSelect.value || "15m";
    const limit = Math.min(
      300,
      Math.max(20, Number(limitSelect.value || 100))
    );

    button.disabled = true;
    stopLiveConnection();

    setStatus("Retrieving Coinbase Spot market data...");

    if (dashboard) dashboard.hidden = false;

    try {
      const candles = await fetchCandles(
        selectedProduct,
        interval,
        limit
      );

      activeGranularity = intervals[interval];

      const structure = calculateStructure(candles);
      const profile = calculateProfile(candles);
      const latest = candles[candles.length - 1];

      setText("marketSymbol", selectedProduct);
      setText("marketPrice", formatPrice(latest.close));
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
Historical candles: ${candles.length}
Latest historical close: ${latest.close}

Structure: ${structure.trend}
Swing classification: ${structure.swing}
BOS observation: ${structure.bos}
CHOCH observation: ${structure.choch}

Approximate volume profile:
POC: ${profile.poc}
VAH: ${profile.vah}
VAL: ${profile.val}

Live ticker connection is being started.

This is educational market research, not a trading recommendation or instruction.`
      );

      connectLiveData(selectedProduct, activeGranularity);

      setText("systemStatus", "CONNECTING LIVE DATA");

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
        setStatus(
          "Asset list loaded. Search for an available asset."
        );
      }
    })
    .catch((error) => {
      setStatus(`Asset list unavailable: ${error.message}`);
      console.error(error);
    });

  console.log("NEXUS AI Research Engine initialized.");
});
