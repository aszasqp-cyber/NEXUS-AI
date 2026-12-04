
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  console.log("NEXUS AI initialized successfully.");

  const modules = document.querySelectorAll(".module");

  modules.forEach((module, index) => {
    module.dataset.module = String(index + 1);
  });
});
