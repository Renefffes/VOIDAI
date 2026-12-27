/*
 * telegram.js — Telegram Mini App integration layer.
 * Load AFTER https://telegram.org/js/telegram-web-app.js and call initTelegram()
 * (it also auto-runs on DOMContentLoaded, and is safe to call twice).
 * Works in a normal browser: every Telegram call is guarded.
 *
 * Publishes on :root
 *   --tg-safe-top        device safe area + Telegram content safe area (top), px
 *   --tg-safe-bottom     device safe area + Telegram content safe area (bottom), px
 *   --tg-viewport-height viewportStableHeight, px (falls back to 100dvh/innerHeight)
 * and on <html>: class "tg-app" inside Telegram, "tg-fullscreen" while fullscreen,
 *   data-tg-platform="ios|android|tdesktop|weba|..."
 *
 * Haptics: window.tgHaptic(type)  type = 'light'|'medium'|'heavy'|'rigid'|'soft'
 *   (impactOccurred) | 'selection' (selectionChanged) | 'success'|'warning'|'error'
 *   (notificationOccurred). Any element with data-haptic="light" (or empty) fires it on click.
 */
(function () {
  'use strict';

  // Fallback top inset used only if a client reports fullscreen but no
  // contentSafeAreaInset (Telegram's floating Close / "..." buttons ≈ 46px tall row).
  var FULLSCREEN_BUTTONS_FALLBACK = 46;

  var initialized = false;

  function getWA() {
    return (window.Telegram && window.Telegram.WebApp) || null;
  }

  function supports(wa, version) {
    try { return !!(wa && wa.isVersionAtLeast && wa.isVersionAtLeast(version)); }
    catch (e) { return false; }
  }

  function safeCall(fn) {
    try { fn(); } catch (e) { /* unsupported on this client — ignore */ }
  }

  function num(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }

  function isMobile(wa) {
    var p = wa && wa.platform;
    return p === 'ios' || p === 'android' || p === 'android_x';
  }

  function updateInsets() {
    var wa = getWA();
    var root = document.documentElement;
    var style = root.style;

    if (!wa) {
      style.setProperty('--tg-safe-top', 'env(safe-area-inset-top, 0px)');
      style.setProperty('--tg-safe-bottom', 'env(safe-area-inset-bottom, 0px)');
      style.setProperty('--tg-viewport-height', window.innerHeight + 'px');
      return;
    }

    var sa = wa.safeAreaInset || {};
    var csa = wa.contentSafeAreaInset || {};
    var hasInsetApi = supports(wa, '8.0') && (wa.safeAreaInset || wa.contentSafeAreaInset);

    if (hasInsetApi) {
      var contentTop = num(csa.top);
      if (wa.isFullscreen && contentTop === 0) contentTop = FULLSCREEN_BUTTONS_FALLBACK;
      var top = num(sa.top) + contentTop;
      var bottom = num(sa.bottom) + num(csa.bottom);
      // Never go below the browser's own env() insets.
      style.setProperty('--tg-safe-top', 'max(' + top + 'px, env(safe-area-inset-top, 0px))');
      style.setProperty('--tg-safe-bottom', 'max(' + bottom + 'px, env(safe-area-inset-bottom, 0px))');
    } else {
      style.setProperty('--tg-safe-top', 'env(safe-area-inset-top, 0px)');
      style.setProperty('--tg-safe-bottom', 'env(safe-area-inset-bottom, 0px)');
    }

    var vh = num(wa.viewportStableHeight) || num(wa.viewportHeight) || window.innerHeight;
    style.setProperty('--tg-viewport-height', vh + 'px');

    root.classList.toggle('tg-fullscreen', !!wa.isFullscreen);
  }

  function tgHaptic(type) {
    var wa = getWA();
    var h = wa && supports(wa, '6.1') && wa.HapticFeedback;
    if (!h) return;
    type = (type || 'light').toLowerCase();
    safeCall(function () {
      if (type === 'selection') h.selectionChanged();
      else if (type === 'success' || type === 'warning' || type === 'error') h.notificationOccurred(type);
      else h.impactOccurred(/^(light|medium|heavy|rigid|soft)$/.test(type) ? type : 'light');
    });
  }

  function bindHaptics() {
    // Delegated, so elements added later (re-rendered tabs, cards) are covered too.
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest && e.target.closest('[data-haptic]');
      if (el) tgHaptic(el.getAttribute('data-haptic') || 'light');
    }, { passive: true });
  }

  function initTelegram() {
    if (initialized) return getWA();
    initialized = true;

    bindHaptics();
    var wa = getWA();
    var root = document.documentElement;

    if (!wa || !wa.initData && !wa.platform || wa.platform === 'unknown') {
      // Plain browser (the SDK sets platform "unknown" outside Telegram).
      updateInsets();
      window.addEventListener('resize', updateInsets);
      return wa;
    }

    root.classList.add('tg-app');
    root.setAttribute('data-tg-platform', wa.platform);

    safeCall(function () { wa.ready(); });
    safeCall(function () { wa.expand(); });

    if (supports(wa, '7.7') && typeof wa.disableVerticalSwipes === 'function') {
      safeCall(function () { wa.disableVerticalSwipes(); });
    }
    if (supports(wa, '6.1')) {
      safeCall(function () { wa.setHeaderColor('#000000'); });
      safeCall(function () { wa.setBackgroundColor('#000000'); });
    }
    if (supports(wa, '7.10') && typeof wa.setBottomBarColor === 'function') {
      safeCall(function () { wa.setBottomBarColor('#000000'); });
    }
    if (supports(wa, '6.2') && typeof wa.disableClosingConfirmation === 'function') {
      safeCall(function () { wa.disableClosingConfirmation(); });
    }
    if (isMobile(wa) && supports(wa, '8.0')) {
      if (typeof wa.requestFullscreen === 'function' && !wa.isFullscreen) {
        safeCall(function () { wa.requestFullscreen(); });
      }
      if (typeof wa.lockOrientation === 'function') {
        safeCall(function () { wa.lockOrientation(); });
      }
    }

    if (typeof wa.onEvent === 'function') {
      ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged',
        'fullscreenFailed', 'viewportChanged'].forEach(function (ev) {
        safeCall(function () { wa.onEvent(ev, updateInsets); });
      });
    }
    window.addEventListener('resize', updateInsets);

    updateInsets();
    // Some clients deliver insets a beat after ready()/requestFullscreen().
    setTimeout(updateInsets, 150);
    setTimeout(updateInsets, 600);
    return wa;
  }

  window.initTelegram = initTelegram;
  window.tgHaptic = tgHaptic;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTelegram);
  } else {
    initTelegram();
  }
})();
