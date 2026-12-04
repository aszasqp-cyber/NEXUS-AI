"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const assetInput = $("assetSymbol");
  const assetClass = $("assetClass");
  const marketType = $("marketType");
  const timeframeSelect = $("timeframe");
  const limitSelect = $("candleLimit");
  const startButton = $("startResearch");
  const statusEl = $("researchStatus");
  const dashboard = $("marketDashboard");
  const suggestions = $("assetSuggestions");

  const intervals = { "15m": 900, "1h": 3600, "4h": 21600 };
  let products = [];
  let productsPromise = null;
  let selectedProduct = "";
  let searchSequence = 0;
  let priceChart = null, volumeChart = null, candleSeries = null, volumeSeries = null;
  let liveSocket = null, candles = [], activeInterval = 900;
  let lastPrice = null;

  const status = (message) => { statusEl.textContent = message; };
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const fmt = (n) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 8 });
  const stopLive = () => {
    if (liveSocket) {
      try { liveSocket.onclose = null; liveSocket.close(); } catch (_) {}
      liveSocket = null;
    }
  };
  const closeSuggestions = () => {
    suggestions.classList.remove("open");
    suggestions.replaceChildren();
  };

  async function loadProducts() {
    if (products.length) return products;
    if (productsPromise) return productsPromise;
    productsPromise = (async () => {
      const response = await fetch("https://api.exchange.coinbase.com/products", {
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) throw new Error(`Coinbase product list returned ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid product list.");
      products = data.filter(p =>
        p.quote_currency === "USD" &&
        p.status === "online" &&
        p.trading_disabled !== true
      ).sort((a,b) => (a.base_currency || "").localeCompare(b.base_currency || ""));
      return products;
    })();
    try { return await productsPromise; }
    finally { productsPromise = null; }
  }

  function renderSuggestions(items, emptyMessage) {
    suggestions.replaceChildren();
    suggestions.classList.add("open");
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "suggestion-item";
      empty.textContent = emptyMessage || "No matching Coinbase USD spot assets.";
      suggestions.appendChild(empty);
      return;
    }
    items.slice(0, 18).forEach(product => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion-item";
      button.setAttribute("role", "option");
      button.dataset.productId = product.product_id;
      const symbol = document.createElement("strong");
      symbol.textContent = product.base_currency || product.product_id;
      const detail = document.createElement("span");
      detail.textContent = `${product.display_name || product.base_currency} · ${product.product_id}`;
      button.append(symbol, detail);
      suggestions.appendChild(button);
    });
  }

  async function searchAssets() {
    const seq = ++searchSequence;
    selectedProduct = "";
    const query = assetInput.value.trim().toLowerCase();
    if (assetClass.value !== "crypto" || marketType.value !== "spot") {
      closeSuggestions();
      status("This market is not connected to the current data provider.");
      return;
    }
    if (!query) { closeSuggestions(); status("Enter an asset name or symbol."); return; }
    status("Searching available Coinbase USD spot assets...");
    try {
      const list = await loadProducts();
      if (seq !== searchSequence) return;
      const matches = list.filter(p => {
        const symbol = (p.base_currency || "").toLowerCase();
        const name = (p.display_name || "").toLowerCase();
        const pair = (p.product_id || "").toLowerCase();
        return symbol.startsWith(query) || name.includes(query) || pair.includes(query);
      });
      renderSuggestions(matches, "No matching assets found.");
      status(`${matches.length} matching Coinbase Spot assets found.`);
    } catch (error) {
      if (seq !== searchSequence) return;
      closeSuggestions();
      status(`Asset search unavailable: ${error.message}`);
    }
  }

  // Delegated selection: robust on mobile browsers and dynamically-created suggestion buttons.
  suggestions.addEventListener("pointerdown", (event) => {
    const option = event.target.closest("button[data-product-id]");
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    const productId = option.dataset.productId;
    const product = products.find(p => p.product_id === productId);
    if (!product) { status("The selected asset is no longer available. Search again."); return; }
    selectedProduct = product.product_id;
    assetInput.value = product.base_currency || product.product_id;
    ++searchSequence;
    closeSuggestions();
    status(`Selected ${selectedProduct}. Press START RESEARCH.`);
  });

  async function fetchCandles(product, timeframe, limit) {
    const granularity = intervals[timeframe];
    const url = new URL(`https://api.exchange.coinbase.com/products/${encodeURIComponent(product)}/candles`);
    url.searchParams.set("granularity", String(granularity));
    const response = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error(`Historical candles unavailable (${response.status}).`);
    const raw = await response.json();
    if (!Array.isArray(raw) || !raw.length) throw new Error("No historical candles returned.");
    const mapped = raw.slice(0, Math.min(limit, 300)).reverse().map(row => ({
      time: Number(row[0]), low: Number(row[1]), high: Number(row[2]),
      open: Number(row[3]), close: Number(row[4]), volume: Number(row[5])
    })).filter(c => Object.values(c).every(Number.isFinite));
    if (mapped.length < 20) throw new Error("Not enough candle history for a reliable educational assessment.");
    return mapped;
  }

  function ema(values, period) {
    if (values.length < period) return null;
    const k = 2 / (period + 1);
    let value = values.slice(0, period).reduce((a,b) => a+b, 0) / period;
    for (let i = period; i < values.length; i++) value = values[i] * k + value * (1-k);
    return value;
  }
  function rsi(values, period = 14) {
    if (values.length <= period) return null;
    let gains = 0, losses = 0;
    for (let i=1; i<=period; i++) {
      const d = values[i]-values[i-1];
      if (d > 0) gains += d; else losses -= d;
    }
    let avgGain = gains/period, avgLoss = losses/period;
    for (let i=period+1; i<values.length; i++) {
      const d = values[i]-values[i-1];
      avgGain = (avgGain*(period-1)+Math.max(d,0))/period;
      avgLoss = (avgLoss*(period-1)+Math.max(-d,0))/period;
    }
    if (avgLoss === 0) return 100;
    return 100 - 100/(1+avgGain/avgLoss);
  }
  function macd(values) {
    if (values.length < 35) return null;
    const fast = ema(values, 12), slow = ema(values, 26);
    if (fast === null || slow === null) return null;
    return fast - slow;
  }
  function analyse(data) {
    const closes = data.map(c => c.close);
    const last = data[data.length-1];
    const e20 = ema(closes,20), e50 = ema(closes,50), r = rsi(closes), m = macd(closes);
    const recent = data.slice(-30);
    const high = Math.max(...recent.map(c=>c.high));
    const low = Math.min(...recent.map(c=>c.low));
    let up = 0, down = 0;
    const evidence = [];
    const add = (name, observation, direction) => {
      evidence.push({name, observation, direction});
      if (direction > 0) up++; else if (direction < 0) down++;
    };
    if (e20 !== null && e50 !== null) add("EMA 20 / 50", e20 > e50 ? "Bullish alignment" : "Bearish alignment", e20 > e50 ? 1 : -1);
    if (r !== null) add("RSI (14)", r >= 55 ? `Positive momentum (${r.toFixed(1)})` : r <= 45 ? `Negative momentum (${r.toFixed(1)})` : `Neutral momentum (${r.toFixed(1)})`, r >= 55 ? 1 : r <= 45 ? -1 : 0);
    if (m !== null) add("MACD (12, 26)", m > 0 ? "Above zero" : "Below zero", m > 0 ? 1 : -1);
    const avgVol = data.slice(-21,-1).reduce((s,c)=>s+c.volume,0)/20;
    const volDirection = last.volume > avgVol*1.15 && last.close > last.open ? 1 : last.volume > avgVol*1.15 && last.close < last.open ? -1 : 0;
    add("Candle volume", volDirection ? (volDirection > 0 ? "Elevated volume on an up candle" : "Elevated volume on a down candle") : "No strong volume expansion", volDirection);
    const priorHigh = Math.max(...data.slice(-21,-1).map(c=>c.high));
    const priorLow = Math.min(...data.slice(-21,-1).map(c=>c.low));
    const structureDirection = last.close > priorHigh ? 1 : last.close < priorLow ? -1 : 0;
    add("Recent price structure", structureDirection > 0 ? "Close above recent range" : structureDirection < 0 ? "Close below recent range" : "Inside recent range", structureDirection);
    const total = evidence.length;
    const score = total ? Math.round(Math.max(up,down)/total*100) : 0;
    const bias = up > down ? "Bullish evidence tilt" : down > up ? "Bearish evidence tilt" : "Mixed / neutral evidence";
    const profileBuckets = new Map();
    data.forEach(c => {
      const typical = (c.high+c.low+c.close)/3;
      const key = typical.toPrecision(7);
      profileBuckets.set(key,(profileBuckets.get(key)||0)+c.volume);
    });
    const rows = [...profileBuckets.entries()];
    const pocRow = rows.reduce((best,row)=>row[1]>best[1]?row:best,rows[0]);
    const topRows = [...rows].sort((a,b)=>b[1]-a[1]).slice(0,Math.max(1,Math.ceil(rows.length*.3)));
    const prices = topRows.map(r=>Number(r[0]));
    return {
      e20,e50,rsi:r,macd:m,up,down,score,bias,evidence,high,low,
      poc:pocRow ? Number(pocRow[0]) : null,
      vah:prices.length ? Math.max(...prices) : null,
      val:prices.length ? Math.min(...prices) : null,
      swing: last.close > high*.999 ? "Near recent range high" : last.close < low*1.001 ? "Near recent range low" : "Within recent range"
    };
  }

  function renderCharts(data) {
    if (!window.LightweightCharts) throw new Error("Chart library failed to load. Check your connection.");
    const pc = $("priceChart"), vc = $("volumeChart");
    if (priceChart) priceChart.remove();
    if (volumeChart) volumeChart.remove();
    priceChart = LightweightCharts.createChart(pc, {
      width: pc.clientWidth, height: pc.clientHeight || 320,
      layout:{background:{color:"#0b1425"},textColor:"#9fb2ce"},
      grid:{vertLines:{color:"#1b2a40"},horzLines:{color:"#1b2a40"}},
      rightPriceScale:{borderColor:"#263750"},
      timeScale:{borderColor:"#263750",timeVisible:true,secondsVisible:false},
      crosshair:{mode:0}
    });
    candleSeries = priceChart.addCandlestickSeries({
      upColor:"#36dfaa",downColor:"#ff668a",borderUpColor:"#36dfaa",
      borderDownColor:"#ff668a",wickUpColor:"#36dfaa",wickDownColor:"#ff668a"
    });
    candleSeries.setData(data.map(c=>({time:c.time,open:c.open,high:c.high,low:c.low,close:c.close})));
    volumeChart = LightweightCharts.createChart(vc,{
      width:vc.clientWidth,height:vc.clientHeight||135,
      layout:{background:{color:"#0b1425"},textColor:"#9fb2ce"},
      grid:{vertLines:{color:"#1b2a40"},horzLines:{color:"#1b2a40"}},
      timeScale:{borderColor:"#263750",timeVisible:true,secondsVisible:false}
    });
    volumeSeries = volumeChart.addHistogramSeries({priceFormat:{type:"volume"},priceScaleId:""});
    volumeSeries.setData(data.map(c=>({time:c.time,value:c.volume,color:c.close>=c.open?"#36dfaa88":"#ff668a88"})));
    priceChart.timeScale().fitContent();
    volumeChart.timeScale().fitContent();
    candles = data.map(c=>({...c}));
    const resize = () => {
      if (priceChart && pc.clientWidth) priceChart.applyOptions({width:pc.clientWidth});
      if (volumeChart && vc.clientWidth) volumeChart.applyOptions({width:vc.clientWidth});
    };
    if (window.ResizeObserver) {
      if (window._nexusResizeObserver) window._nexusResizeObserver.disconnect();
      window._nexusResizeObserver = new ResizeObserver(resize);
      window._nexusResizeObserver.observe(pc);
      window._nexusResizeObserver.observe(vc);
    }
  }

  function renderAssessment(a, product, timeframe) {
    setText("trendResult", a.bias);
    setText("swingResult", a.swing);
    setText("rsiResult", a.rsi === null ? "N/A" : a.rsi.toFixed(1));
    setText("rsiState", a.rsi === null ? "Insufficient history" : a.rsi >= 70 ? "High momentum reading" : a.rsi <= 30 ? "Low momentum reading" : "Mid-range momentum");
    setText("macdResult", a.macd === null ? "N/A" : a.macd > 0 ? "Positive" : "Negative");
    setText("macdState", a.macd === null ? "Insufficient history" : "MACD line relative to zero");
    setText("emaResult", a.e20 === null || a.e50 === null ? "N/A" : a.e20 > a.e50 ? "Bullish" : "Bearish");
    setText("evidenceScore", String(a.score));
    $("scoreBar").style.width = `${a.score}%`;
    setText("biasResult", a.bias);
    setText("evidenceExplanation", `${a.up} bullish, ${a.down} bearish and ${a.evidence.length-a.up-a.down} neutral evidence observations. This alignment score is not a win rate or probability of profit.`);
    setText("pocValue", a.poc ? fmt(a.poc) : "N/A");
    setText("vahValue", a.vah ? fmt(a.vah) : "N/A");
    setText("valValue", a.val ? fmt(a.val) : "N/A");
    const list = $("evidenceList");
    list.replaceChildren();
    a.evidence.forEach(item=>{
      const row=document.createElement("div");row.className="evidence-row";
      const name=document.createElement("span");name.textContent=item.name;
      const val=document.createElement("b");val.textContent=item.observation;
      row.append(name,val);list.appendChild(row);
    });
    setText("researchReport",
`ASSET: ${product}
MARKET: CRYPTO SPOT
DATA PROVIDER: COINBASE EXCHANGE
TIMEFRAME: ${timeframe}
HISTORICAL CANDLES: ${candles.length}

MARKET EVIDENCE
${a.evidence.map(e=>`- ${e.name}: ${e.observation}`).join("\n")}

EVIDENCE ALIGNMENT: ${a.score}/100
BULLISH OBSERVATIONS: ${a.up}
BEARISH OBSERVATIONS: ${a.down}

RECENT RANGE HIGH: ${fmt(a.high)}
RECENT RANGE LOW: ${fmt(a.low)}
APPROXIMATE POC: ${a.poc ? fmt(a.poc) : "N/A"}

LIMITATIONS
This is a descriptive educational assessment based on the selected public spot feed.
The score measures indicator agreement, not probability of profit.
No buy/sell instruction, execution, or personalized trade levels are generated.`);
  }

  function connectLive(product, granularity) {
    stopLive();
    status(`Historical candles loaded. Connecting live Coinbase feed for ${product}...`);
    const socket = new WebSocket("wss://ws-feed.exchange.coinbase.com");
    liveSocket = socket;
    socket.onopen = () => {
      socket.send(JSON.stringify({type:"subscribe",product_ids:[product],channels:["ticker"]}));
      status(`Live feed connected for ${product}. Waiting for market updates...`);
      setText("systemStatus","LIVE FEED CONNECTED");
    };
    socket.onmessage = event => {
      let msg;
      try { msg = JSON.parse(event.data); } catch (_) { return; }
      if (msg.type !== "ticker" || msg.product_id !== product) return;
      const price = Number(msg.price);
      if (!Number.isFinite(price) || !candles.length) return;
      const time = Math.floor(new Date(msg.time).getTime()/1000);
      if (!Number.isFinite(time)) return;
      const bucket = Math.floor(time/granularity)*granularity;
      const last = candles[candles.length-1];
      if (bucket < last.time) return;
      if (bucket > last.time) {
        const next={time:bucket,open:last.close,high:price,low:price,close:price,volume:Number(msg.last_size)||0};
        candles.push(next);
        candleSeries.update({time:next.time,open:next.open,high:next.high,low:next.low,close:next.close});
        volumeSeries.update({time:next.time,value:next.volume,color:"#36dfaa88"});
      } else {
        last.high=Math.max(last.high,price);last.low=Math.min(last.low,price);last.close=price;
        last.volume+=Number(msg.last_size)||0;
        candleSeries.update({time:last.time,open:last.open,high:last.high,low:last.low,close:last.close});
        volumeSeries.update({time:last.time,value:last.volume,color:last.close>=last.open?"#36dfaa88":"#ff668a88"});
      }
      setText("marketPrice",fmt(price));
      if (lastPrice !== null) setText("priceChange",price>=lastPrice?"Price update ↑":"Price update ↓");
      lastPrice=price;
      setText("systemStatus","LIVE DATA STREAM");
      // Refresh descriptive evidence no more than on received trade ticks.
      const assessment=analyse(candles);
      renderAssessment(assessment,product,timeframeSelect.value);
    };
    socket.onerror=()=>{status("Live feed error. Historical chart remains available.");setText("systemStatus","LIVE FEED ERROR");};
    socket.onclose=()=>{if(liveSocket===socket){status("Live feed disconnected. Historical data remains available.");setText("systemStatus","LIVE FEED DISCONNECTED");}};
  }

  async function runResearch() {
    if (assetClass.value !== "crypto" || marketType.value !== "spot") {
      stopLive(); closeSuggestions();
      status(assetClass.value==="stocks"
        ? "Stocks provider is not connected yet. No substitute data will be shown."
        : "Crypto Futures provider is not connected yet. Coinbase Spot data will not be substituted.");
      return;
    }
    if (!selectedProduct) {
      status("Select an asset from the search suggestions first. Type a symbol and tap one of the results.");
      assetInput.focus();
      return;
    }
    const product=selectedProduct;
    const timeframe=timeframeSelect.value||"15m";
    const limit=Math.min(300,Math.max(50,Number(limitSelect.value)||300));
    startButton.disabled=true;stopLive();
    status(`Retrieving ${product} historical candles...`);
    dashboard.hidden=false;
    try {
      const data=await fetchCandles(product,timeframe,limit);
      if (product!==selectedProduct) return;
      renderCharts(data);
      const assessment=analyse(data);
      setText("marketSymbol",product);
      setText("marketPrice",fmt(data[data.length-1].close));
      setText("priceChange","Historical close");
      setText("chartTimeframe",timeframe.toUpperCase());
      setText("systemStatus","HISTORICAL DATA LOADED");
      renderAssessment(assessment,product,timeframe);
      activeInterval=intervals[timeframe];
      connectLive(product,activeInterval);
    } catch(error) {
      status(`Research unavailable: ${error.message}`);
      setText("systemStatus","DATA SOURCE UNAVAILABLE");
      console.error(error);
    } finally {
      startButton.disabled=false;
    }
  }

  assetInput.addEventListener("input",searchAssets);
  $("clearSearch").addEventListener("click",()=>{assetInput.value="";selectedProduct="";closeSuggestions();assetInput.focus();status("Enter an asset name or symbol.");});
  assetClass.addEventListener("change",()=>{selectedProduct="";closeSuggestions();stopLive();status(assetClass.value==="stocks"?"Stocks provider is not connected yet.":"Crypto Spot is available through Coinbase.");});
  marketType.addEventListener("change",()=>{selectedProduct="";closeSuggestions();stopLive();status(marketType.value==="futures"?"Crypto Futures provider is not connected yet. Spot data will not be substituted.":"Crypto Spot selected. Search for an asset.");});
  document.addEventListener("pointerdown",event=>{if(!suggestions.contains(event.target)&&event.target!==assetInput&&!event.target.closest(".search-wrap"))closeSuggestions();});
  startButton.addEventListener("click",runResearch);

  loadProducts().then(list=>{
    const btc=list.find(p=>p.product_id==="BTC-USD");
    if(btc){selectedProduct=btc.product_id;assetInput.value="BTC";status(`${list.length} Coinbase USD Spot assets loaded. BTC-USD is selected. You can search another asset.`);}
    else status(`${list.length} Coinbase USD Spot assets loaded. Search for an asset.`);
    setText("systemStatus","SYSTEM READY");
  }).catch(error=>{status(`Asset list unavailable: ${error.message}`);setText("systemStatus","DATA SOURCE UNAVAILABLE");});

  window.addEventListener("beforeunload",stopLive);
  console.log("NEXUS AI v4.0 research engine initialized.");
});
