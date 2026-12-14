"use strict";

const $ = (id) => document.getElementById(id);
function hud(life, z, level) {
  $("life").textContent = life + " %";
  $("health").value = life;
  $("dist").textContent =
    "Nivel " +
    (level + 1) +
    "/2 · " +
    Math.min(122, Math.round(Math.max(0, -z))) +
    " / 122 m · " +
    levels[level].name;
}
function panel(h, msg, button) {
  $("panel").hidden = false;
  $("title").textContent = h;
  $("info").textContent = msg;
  $("go").textContent = button;
}
