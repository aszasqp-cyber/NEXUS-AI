
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const assetInput = document.getElementById("assetSymbol");
  const timeframeSelect = document.getElementById("timeframe");
  const researchButton = document.getElementById("startResearch");
  const researchStatus = document.getElementById("researchStatus");

  if (!assetInput || !timeframeSelect || !researchButton || !researchStatus) {
    console.error("NEXUS AI: Market Structure elements were not found.");
    return;
  }

  researchButton.addEventListener("click", () => {
    const asset = assetInput.value.trim().toUpperCase();
    const timeframe = timeframeSelect.value;

    if (!asset) {
      researchStatus.textContent = "Please enter an asset symbol first.";
      assetInput.focus();
      return;
    }

    if (!/^[A-Z0-9._-]{2,20}$/.test(asset)) {
      researchStatus.textContent = "Please enter a valid symbol using letters or numbers.";
      assetInput.focus();
      return;
    }

    researchStatus.textContent =
      `Research workspace prepared for ${asset} on the ${timeframe} timeframe. No live market data is connected yet.`;

    console.log("NEXUS AI research settings:", {
      asset: asset,
      timeframe: timeframe
    });
  });

  console.log("NEXUS AI Market Structure module initialized.");
});
