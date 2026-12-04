
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const assetInput = $("assetSymbol");
  const timeframeSelect = $("timeframe");
  const limitSelect = $("candleLimit");
  const button = $("startResearch");
  const status = $("researchStatus");
  const dashboard = $("marketDashboard");

  let priceChart = null;
  let volumeChart = null;

  const products = {
    BTC: "BTC-USD",
    ETH: "ETH-USD",
    SOL: "SOL-USD",
    XRP: "XRP-USD",
    ADA: "ADA-USD",
    DOGE: "DOGE-USD",
    LTC: "LTC-USD",
    AVAX: "AVAX-USD",
    LINK: "LINK-USD",
    DOT: "DOT-USD"
  };

  const intervals = {
    "15m": 900,
    "1h": 3600,
    "4h": 21600
  };

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function getProduct(symbol) {
    const clean = symbol.trim().toUpperCase().replace(/USDT$/, "").replace(/USD$/, "");
    return products[clean] || `${clean}-USD`;
  }

  async function fetchCandles(product, interval, limit) {
    const granularity = intervals[interval];

    const url = new URL(
      `https://api.exchange.coinbase.com/products/${product}/candles`
    );

    url.searchParams.set("granularity", granularity);

    const response = await fetch(url.toString(), {
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Coinbase error: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("No candle data returned for this asset.");
    }

    return data.slice(0, limit).reverse().map((candle) => ({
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
      ) highs.push({ index: i, price: current.high });

      if (
        current.low < candles[i - 1].low &&
        current.low < candles[i - 2].low &&
        current.low < candles[i + 1].low &&
        current.low < candles[i + 2].low
      ) lows.push({ index: i, price: current.low });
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
      const bullish = lastHigh.price > previousHigh.price &&
                      lastLow.price > previousLow.price;
      const bearish = lastHigh.price < previousHigh.price &&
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

      if (last.close > previousHigh.price) bos = "Possible bullish BOS";
      if (last.close < previousLow.price) bos = "Possible bearish BOS";

      if (previous.close < previousLow.price && last.close > previousLow.price) {
        choch = "Possible bullish CHOCH";
      } else if (previous.close > previousHigh.price && last.close < previousHigh.price) {
        choch = "Possible bearish CHOCH";
      }
    }

    return { trend, swing, bos, choch };
  }

  function calculateProfile(candles) {
    const buckets = new Map();
    let totalVolume = 0;

    for (const candle of candles) {
      const typicalPrice = (candle.high + candle.low + candle.close) / 3;
      const key = typicalPrice.toFixed(2);

      buckets.set(key, (buckets.get(key) || 0) + candle.volume);
      totalVolume += candle.volume;
    }

    const rows = [...buckets.entries()].sort(
      (a, b) => Number(a[0]) - Number(b[0])
    );

    if (!rows.length) return { poc: "N/A", vah: "N/A", val: "N/A" };

    const poc = rows.reduce((best, row) =>
      row[1] > best[1] ? row : best
    );

    let accumulated = 0;
    let lower = Number(rows[0][0]);
    let upper = Number(rows[rows.length - 1][0]);

    for (const row of [...rows].sort((a, b) => b[1] - a[1])) {
      accumulated += row[1];
      if (accumulated >= totalVolume * 0.7) break;
    }

    const selected = [...rows]
      .sort((a, b) => b[1] - a[1])
      .slice(0, Math.max(1, Math.ceil(rows.length * 0.3)));

    if (selected.length) {
      lower = Math.min(...selected.map((r) => Number(r[0])));
      upper = Math.max(...selected.map((r) => Number(r[0])));
    }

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
      timeScale: { timeVisible: true, secondsVisible: false }
    });

    const series = priceChart.addCandlestickSeries();
    series.setData(candles.map(c => ({
      time: c.time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close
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
      timeScale: { timeVisible: true, secondsVisible: false }
    });

    const volumeSeries = volumeChart.addHistogramSeries({
      priceFormat: { type: "volume" },
      priceScaleId: ""
    });

    volumeSeries.setData(candles.map(c => ({
      time: c.time,
      value: c.volume,
      color: c.close >= c.open ? "#16a34a" : "#dc2626"
    })));

    priceChart.timeScale().fitContent();
    volumeChart.timeScale().fitContent();
  }

  async function runResearch() {
    const symbol = assetInput?.value || "BTCUSDT";
    const interval = timeframeSelect?.value || "15m";
    const limit = Math.min(
      300,
      Math.max(20, Number(limitSelect?.value || 100))
    );

    button.disabled = true;
    if (status) status.textContent = "Retrieving public Coinbase market data...";
    if (dashboard) dashboard.style.display = "block";

    try {
      const product = getProduct(symbol);
      const candles = await fetchCandles(product, interval, limit);

      const structure = calculateStructure(candles);
      const profile = calculateProfile(candles);
      const latest = candles[candles.length - 1];

      setText("marketSymbol", product);
      setText("marketPrice", latest.close.toFixed(4));
      setText("chartTimeframe", interval);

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
        `Asset: ${product}\nTimeframe: ${interval}\nCandles analyzed: ${candles.length}\nLatest close: ${latest.close}\n\nStructure: ${structure.trend}\nSwing classification: ${structure.swing}\nBOS observation: ${structure.bos}\nCHOCH observation: ${structure.choch}\n\nApproximate volume profile:\nPOC: ${profile.poc}\nVAH: ${profile.vah}\nVAL: ${profile.val}\n\nEducational research only. These observations do not predict future prices.`
      );

      if (status) status.textContent = "Research completed successfully.";
      setText("systemStatus", "SYSTEM ONLINE");
    } catch (error) {
      if (status) {
        status.textContent = `Research unavailable: ${error.message}`;
      }
      setText("systemStatus", "DATA SOURCE UNAVAILABLE");
      console.error(error);
    } finally {
      button.disabled = false;
    }
  }

  if (button) button.addEventListener("click", runResearch);

  console.log("NEXUS AI Research Engine initialized.");
});
