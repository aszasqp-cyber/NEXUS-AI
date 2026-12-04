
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
  let candleSeries = null;
  let volumeSeries = null;

  const API = "https://api.binance.com/api/v3/klines";

  function setStatus(message) {
    status.textContent = message;
  }

  function formatPrice(value) {
    if (!Number.isFinite(value)) return "--";

    return value.toLocaleString("en-US", {
      maximumFractionDigits: value < 1 ? 8 : 4
    });
  }

  function validateSymbol(symbol) {
    return /^[A-Z0-9]{5,20}$/.test(symbol);
  }

  async function fetchCandles(symbol, interval, limit) {
    const url = new URL(API);

    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", interval);
    url.searchParams.set("limit", limit);

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(
        `Market data request failed (${response.status}).`
      );
    }

    const rows = await response.json();

    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("No candle data was returned.");
    }

    return rows.map(row => ({
      time: Math.floor(row[0] / 1000),
      open: Number(row[1]),
      high: Number(row[2]),
      low: Number(row[3]),
      close: Number(row[4]),
      volume: Number(row[5])
    }));
  }

  function initializeCharts() {
    if (!window.LightweightCharts) {
      throw new Error("Chart library could not be loaded.");
    }

    const chartOptions = {
      layout: {
        background: { color: "#111a2b" },
        textColor: "#8c9bb5"
      },
      grid: {
        vertLines: { color: "#1b2940" },
        horzLines: { color: "#1b2940" }
      },
      rightPriceScale: {
        borderColor: "#263650"
      },
      timeScale: {
        borderColor: "#263650",
        timeVisible: true
      },
      width: $("priceChart").clientWidth
    };

    if (!priceChart) {
      priceChart = LightweightCharts.createChart(
        $("priceChart"),
        {
          ...chartOptions,
          height: 380
        }
      );

      candleSeries = priceChart.addCandlestickSeries({
        upColor: "#45d6a0",
        downColor: "#ff7185",
        borderUpColor: "#45d6a0",
        borderDownColor: "#ff7185",
        wickUpColor: "#45d6a0",
        wickDownColor: "#ff7185"
      });
    }

    if (!volumeChart) {
      volumeChart = LightweightCharts.createChart(
        $("volumeChart"),
        {
          ...chartOptions,
          height: 180
        }
      );

      volumeSeries = volumeChart.addHistogramSeries({
        priceFormat: { type: "volume" },
        priceScaleId: "",
        color: "#638cff"
      });

      volumeChart.priceScale("").applyOptions({
        scaleMargins: {
          top: 0.1,
          bottom: 0
        }
      });
    }
  }

  function updateCharts(candles) {
    initializeCharts();

    candleSeries.setData(
      candles.map(c => ({
        time: c.time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close
      }))
    );

    volumeSeries.setData(
      candles.map(c => ({
        time: c.time,
        value: c.volume,
        color: c.close >= c.open
          ? "rgba(69,214,160,0.55)"
          : "rgba(255,113,133,0.55)"
      }))
    );

    priceChart.timeScale().fitContent();
    volumeChart.timeScale().fitContent();
  }

  function findSwings(candles) {
    const highs = [];
    const lows = [];

    for (let i = 2; i < candles.length - 2; i++) {
      const current = candles[i];

      const isHigh =
        current.high > candles[i - 1].high &&
        current.high > candles[i - 2].high &&
        current.high > candles[i + 1].high &&
        current.high > candles[i + 2].high;

      const isLow =
        current.low < candles[i - 1].low &&
        current.low < candles[i - 2].low &&
        current.low < candles[i + 1].low &&
        current.low < candles[i + 2].low;

      if (isHigh) {
        highs.push({
          price: current.high,
          time: current.time
        });
      }

      if (isLow) {
        lows.push({
          price: current.low,
          time: current.time
        });
      }
    }

    return { highs, lows };
  }

  function analyzeStructure(candles) {
    const swings = findSwings(candles);

    const highs = swings.highs;
    const lows = swings.lows;

    const last = candles[candles.length - 1];

    if (highs.length < 2 || lows.length < 2) {
      return {
        trend: "Insufficient swing data",
        swings: "Not enough confirmed pivots",
        bos: "Not established",
        choch: "Not established",
        explanation:
          "More historical candles are needed to study market structure."
      };
    }

    const previousHigh = highs[highs.length - 2].price;
    const latestHigh = highs[highs.length - 1].price;

    const previousLow = lows[lows.length - 2].price;
    const latestLow = lows[lows.length - 1].price;

    const higherHigh = latestHigh > previousHigh;
    const higherLow = latestLow > previousLow;

    const lowerHigh = latestHigh < previousHigh;
    const lowerLow = latestLow < previousLow;

    let trend = "Mixed Structure";

    if (higherHigh && higherLow) {
      trend = "Higher Highs / Higher Lows";
    } else if (lowerHigh && lowerLow) {
      trend = "Lower Highs / Lower Lows";
    }

    let bos = "No confirmed break";

    if (last.close > latestHigh) {
      bos = "Close above latest swing high";
    } else if (last.close < latestLow) {
      bos = "Close below latest swing low";
    }

    let choch = "No opposing break observed";

    if (higherHigh && higherLow && last.close < latestLow) {
      choch = "Potential bearish structural change";
    } else if (lowerHigh && lowerLow && last.close > latestHigh) {
      choch = "Potential bullish structural change";
    }

    return {
      trend,
      swings: `HH: ${higherHigh ? "Yes" : "No"} | HL: ${higherLow ? "Yes" : "No"} | LH: ${lowerHigh ? "Yes" : "No"} | LL: ${lowerLow ? "Yes" : "No"}`,
      bos,
      choch,
      explanation:
        "Swing points are identified using a two-candle confirmation on each side. The latest candle close is compared with confirmed swing levels."
    };
  }

  function calculateVolumeProfile(candles) {
    const binsCount = 48;

    const lowest = Math.min(...candles.map(c => c.low));
    const highest = Math.max(...candles.map(c => c.high));

    if (highest <= lowest) {
      return null;
    }

    const step = (highest - lowest) / binsCount;
    const bins = Array(binsCount).fill(0);

    for (const candle of candles) {
      const first = Math.max(
        0,
        Math.floor((candle.low - lowest) / step)
      );

      const last = Math.min(
        binsCount - 1,
        Math.floor((candle.high - lowest) / step)
      );

      const count = last - first + 1;
      const allocation = candle.volume / count;

      for (let i = first; i <= last; i++) {
        bins[i] += allocation;
      }
    }

    const totalVolume = bins.reduce((sum, v) => sum + v, 0);
    const pocIndex = bins.indexOf(Math.max(...bins));

    let left = pocIndex;
    let right = pocIndex;
    let accumulated = bins[pocIndex];

    const target = totalVolume * 0.70;

    while (
      accumulated < target &&
      (left > 0 || right < binsCount - 1)
    ) {
      const leftVolume = left > 0 ? bins[left - 1] : -1;
      const rightVolume =
        right < binsCount - 1 ? bins[right + 1] : -1;

      if (rightVolume > leftVolume) {
        right++;
        accumulated += bins[right];
      } else if (left > 0) {
        left--;
        accumulated += bins[left];
      } else {
        break;
      }
    }

    return {
      poc: lowest + (pocIndex + 0.5) * step,
      vah: lowest + (right + 1) * step,
      val: lowest + left * step
    };
  }

  function createTimeframeCard(interval, analysis, close) {
    const card = document.createElement("div");
    card.className = "timeframe-item";

    const heading = document.createElement("span");
    heading.textContent = interval.toUpperCase();

    const trend = document.createElement("strong");
    trend.textContent = analysis.trend;

    const price = document.createElement("p");
    price.textContent = `Latest close: ${formatPrice(close)}`;

    card.append(heading, trend, price);

    return card;
  }

  function displayReport(symbol, interval, candles, structure, profile) {
    const report = $("researchReport");
    report.replaceChildren();

    const items = [
      ["Asset", symbol],
      ["Primary timeframe", interval],
      ["Candles examined", String(candles.length)],
      ["Latest close", formatPrice(candles[candles.length - 1].close)],
      ["Structural observation", structure.trend],
      ["BOS observation", structure.bos],
      ["CHOCH observation", structure.choch],
      ["Method", structure.explanation],
      [
        "Volume profile",
        profile
          ? "Estimated from candle ranges and volume."
          : "Could not be calculated."
      ],
      [
        "Limitations",
        "Historical observations only. Pivot confirmation is delayed. No predictive certainty."
      ]
    ];

    for (const [label, value] of items) {
      const p = document.createElement("p");
      const strong = document.createElement("strong");

      strong.textContent = `${label}: `;
      p.append(strong, document.createTextNode(value));
      report.appendChild(p);
    }
  }

  async function runResearch() {
    const symbol = assetInput.value.trim().toUpperCase();
    const interval = timeframeSelect.value;
    const limit = Number(limitSelect.value);

    if (!validateSymbol(symbol)) {
      setStatus("Enter a valid symbol, for example BTCUSDT.");
      return;
    }

    button.disabled = true;
    dashboard.hidden = true;
    setStatus("Connecting to public market data...");

    try {
      const candles = await fetchCandles(symbol, interval, limit);

      const structure = analyzeStructure(candles);
      const profile = calculateVolumeProfile(candles);

      updateCharts(candles);

      $("marketSymbol").textContent = symbol;
      $("marketPrice").textContent =
        formatPrice(candles[candles.length - 1].close);

      $("chartTimeframe").textContent = interval.toUpperCase();

      $("trendResult").textContent = structure.trend;
      $("swingResult").textContent = structure.swings;
      $("bosResult").textContent = structure.bos;
      $("chochResult").textContent = structure.choch;

      $("pocValue").textContent =
        profile ? formatPrice(profile.poc) : "--";

      $("vahValue").textContent =
        profile ? formatPrice(profile.vah) : "--";

      $("valValue").textContent =
        profile ? formatPrice(profile.val) : "--";

      const timeframeContainer = $("timeframeResults");
      timeframeContainer.replaceChildren();

      const intervals = ["15m", "1h", "4h"];

      setStatus("Comparing research timeframes...");

      const results = await Promise.all(
        intervals.map(async tf => {
          if (tf === interval) {
            return {
              interval: tf,
              candles
            };
          }

          return {
            interval: tf,
            candles: await fetchCandles(symbol, tf, 200)
          };
        })
      );

      for (const result of results) {
        const analysis = analyzeStructure(result.candles);

        timeframeContainer.appendChild(
          createTimeframeCard(
            result.interval,
            analysis,
            result.candles[result.candles.length - 1].close
          )
        );
      }

      displayReport(
        symbol,
        interval,
        candles,
        structure,
        profile
      );

      dashboard.hidden = false;
      $("systemStatus").textContent = "MARKET DATA RECEIVED";

      setStatus(
        `Research completed. Retrieved ${candles.length} candles for ${symbol}.`
      );

      dashboard.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    } catch (error) {
      console.error("NEXUS AI research error:", error);

      setStatus(
        `Research unavailable: ${error.message} Check the symbol or try again later.`
      );
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener("click", runResearch);

  window.addEventListener("resize", () => {
    if (priceChart && volumeChart) {
      const width = $("priceChart").clientWidth;

      priceChart.applyOptions({ width });
      volumeChart.applyOptions({
        width: $("volumeChart").clientWidth
      });
    }
  });

  console.log("NEXUS AI Research Engine initialized.");

  alert("NEXUS AI ENGINE IS RUNNING");
});
