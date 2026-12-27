/* Game App – Home screen (Telegram Mini App). Vanilla JS, no build step. */
(function () {
  'use strict';

  /* =====================================================================
   * TELEGRAM INTEGRATION — body supplied by another agent.
   * Called once on DOMContentLoaded. window.Telegram.WebApp is loaded by
   * telegram-web-app.js in index.html (may be undefined outside Telegram).
   * ===================================================================== */
  function initTelegram() {
    if (typeof window.initTelegram === "function" && window.initTelegram !== initTelegram) window.initTelegram();
  }

  /* ---------- small UI helpers (visual only) ---------- */
  function haptic(kind) {
    var tg = window.Telegram && window.Telegram.WebApp;
    try { if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(kind || 'light'); } catch (e) {}
  }

  function initUI() {
    // Tabs are visual only: Home stays active; give tactile feedback.
    document.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { haptic('light'); });
    });

    // Allow vertical mouse-wheel to scroll the horizontal row on desktop.
    var row = document.getElementById('continueRow');
    if (row) {
      row.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) {
          row.scrollLeft += e.deltaY; e.preventDefault();
        }
      }, { passive: false });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTelegram();
    initUI();
  });

})();
