"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const assetInput = document.getElementById("assetSymbol");
  const timeframeSelect = document.getElementById("timeframe");
  const researchButton = document.getElementById("startResearch");
  const researchStatus = document.getElementById("researchStatus");

  if (!assetInput || !timeframeSelect || !researchButton || !researchStatus) {
    console.error("NEXUS AI: Required elements not found.");
    return;
  }

  researchButton.addEventListener("click", () => {
    const asset = assetInput.value.trim().toUpperCase();
    const timeframe = timeframeSelect.value;

    if (!asset) {
      researchStatus.textContent = "Please enter an asset symbol.";
      return;
    }

    if (!/^[A-Z0-9._-]{2,20}$/.test(asset)) {
      researchStatus.textContent = "Invalid asset symbol.";
      return;
    }

    researchStatus.textContent = "Preparing educational research for " + asset + "...";

    const report = {
      asset: asset,
      timeframe: timeframe,
      status: "Awaiting market data",
      sections: [
        "Market Trend",
        "Higher Highs (HH)",
        "Higher Lows (HL)",
        "Lower Highs (LH)",
        "Lower Lows (LL)",
        "Break of Structure (BOS)",
        "Change of Character (CHOCH)",
        "Swing Highs and Swing Lows"
      ]
    };

    let output = document.getElementById("researchResults");

    if (!output) {
      output = document.createElement("section");
      output.id = "researchResults";
      output.className = "input-panel";
      researchStatus.parentNode.insertAdjacentElement("afterend", output);
    }

    output.innerHTML = `
      <h3>RESEARCH REPORT</h3>
      <p><strong>Asset:</strong> ${report.asset}</p>
      <p><strong>Timeframe:</strong> ${report.timeframe}</p>
      <p><strong>Status:</strong> ${report.status}</p>
      <h4>RESEARCH SECTIONS</h4>
      <ul>
        ${report.sections.map(item => `<li>${item}</li>`).join("")}
      </ul>
      <p>This is an educational research outline. No live data or trading signals are generated.</p>
    `;

    researchStatus.textContent = "Research report created successfully.";
  });

  console.log("NEXUS AI Research Engine initialized.");
});