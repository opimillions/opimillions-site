/*
 * OPI Millions — tracking layer
 * ------------------------------------------------------------
 * Paste your IDs below. Nothing loads until an ID is set AND the
 * visitor accepts the cookie notice. Both IDs are public by design
 * (they appear in every site's page source) — no secrets belong here.
 *
 *  GA4:        Admin > Data streams > Web > Measurement ID  (G-XXXXXXXXXX)
 *  Meta Pixel: Events Manager > Data sources > Pixel ID      (15–16 digits)
 *
 * Events sent (GA4 name / Meta name):
 *   cta_click        / (none)           — any button marked data-track="cta"
 *   begin_checkout   / InitiateCheckout — click to Gumroad checkout (NOT a sale)
 *   generate_lead    / Lead             — free checklist signup
 * Confirmed purchases are recorded by Gumroad itself — see README-TRACKING.md.
 */
(function () {
  'use strict';
  var CONFIG = {
    GA4_ID: '',          // e.g. 'G-ABC123XYZ9'
    META_PIXEL_ID: '',   // e.g. '1234567890123456'
    COURSE_VALUE: 497,
    CURRENCY: 'USD'
  };

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  };

  // ---- 1. Campaign attribution (first-party, this tab session only, no personal data)
  function captureUtms() {
    var params = new URLSearchParams(window.location.search);
    var found = {};
    UTM_KEYS.forEach(function (k) { var v = params.get(k); if (v) found[k] = v.slice(0, 100); });
    if (Object.keys(found).length) {
      store.set('opi_utm', JSON.stringify(found), true);
    }
  }
  function getUtms() {
    try { return JSON.parse(store.get('opi_utm', true) || '{}'); } catch (e) { return {}; }
  }
  captureUtms();

  // ---- 2. Consent + loading third-party tags
  var hasTrackers = !!(CONFIG.GA4_ID || CONFIG.META_PIXEL_ID);
  var consent = store.get('opi_consent'); // 'granted' | 'denied' | null
  var loaded = false;

  function loadTrackers() {
    if (loaded || !hasTrackers) return;
    loaded = true;
    if (CONFIG.GA4_ID) {
      var s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.GA4_ID;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', CONFIG.GA4_ID, { anonymize_ip: true });
    }
    if (CONFIG.META_PIXEL_ID) {
      /* Meta Pixel base code */
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', CONFIG.META_PIXEL_ID);
      window.fbq('track', 'PageView');
    }
  }

  function showBanner() {
    var b = document.createElement('div');
    b.className = 'consent-banner'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie preferences');
    b.innerHTML = '<p>We use analytics and advertising cookies to understand which posts and ads bring visitors here. You can say no and the site works the same. <a href="/privacy/">Privacy Policy</a></p>' +
      '<div class="row"><button type="button" class="btn btn-ghost" data-c="denied">No thanks</button>' +
      '<button type="button" class="btn btn-gold" data-c="granted">Accept</button></div>';
    b.addEventListener('click', function (e) {
      var c = e.target && e.target.getAttribute('data-c');
      if (!c) return;
      store.set('opi_consent', c); consent = c;
      if (c === 'granted') loadTrackers();
      b.remove();
    });
    document.body.appendChild(b);
  }

  if (hasTrackers) {
    if (consent === 'granted') loadTrackers();
    else if (consent !== 'denied') document.addEventListener('DOMContentLoaded', showBanner);
  }

  // ---- 3. Event helper (safe no-op when trackers are off)
  function track(name, params) {
    params = Object.assign({}, getUtms(), params || {});
    if (window.gtag && CONFIG.GA4_ID) window.gtag('event', name, params);
    if (window.fbq && CONFIG.META_PIXEL_ID) {
      if (name === 'begin_checkout') window.fbq('track', 'InitiateCheckout', { value: CONFIG.COURSE_VALUE, currency: CONFIG.CURRENCY });
      if (name === 'generate_lead') window.fbq('track', 'Lead');
    }
  }
  window.opiTrack = track;

  // ---- 4. Click tracking + pass campaign tags through to Gumroad
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button');
    if (!a) return;
    var where = a.getAttribute('data-loc') || '';
    var href = a.getAttribute('href') || '';
    if (href.indexOf('gumroad.com') !== -1) {
      // Same checkout product; UTM tags are added so Gumroad's own analytics can attribute the sale.
      var utms = getUtms();
      if (Object.keys(utms).length) {
        try {
          var u = new URL(a.href);
          Object.keys(utms).forEach(function (k) { if (!u.searchParams.has(k)) u.searchParams.set(k, utms[k]); });
          a.href = u.toString();
        } catch (err) {}
      }
      track('begin_checkout', { currency: CONFIG.CURRENCY, value: CONFIG.COURSE_VALUE, cta_location: where, items: [{ item_id: 'trvwm', item_name: 'OPI Millions Complete Course', price: CONFIG.COURSE_VALUE }] });
    } else if (a.getAttribute('data-track') === 'cta') {
      track('cta_click', { cta_location: where, cta_text: (a.textContent || '').trim().slice(0, 60) });
    }
  }, true);
})();
