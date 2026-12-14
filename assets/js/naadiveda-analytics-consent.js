/* NAADIVEDA privacy-first Google Analytics consent */
(function () {
  'use strict';
  var KEY = 'naadiveda_analytics_consent_v1';
  var MEASUREMENT_ID = 'G-T37CJEGYS5';
  var stored = null;
  try { stored = window.localStorage.getItem(KEY); } catch (e) {}
  var analyticsAllowed = stored === 'granted';
  var analyticsDisabled = document.documentElement.getAttribute('data-analytics') === 'off';

  function loadAnalytics() {
    if (!analyticsAllowed || analyticsDisabled || window.__naadivedaGaLoaded) return;
    window.__naadivedaGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(tag);
  }

  function saveChoice(choice) {
    try { window.localStorage.setItem(KEY, choice); } catch (e) {}
    analyticsAllowed = choice === 'granted';
    if (analyticsAllowed) loadAnalytics();
    var panel = document.getElementById('naadiveda-consent-panel');
    if (panel) panel.hidden = true;
    var launcher = document.getElementById('naadiveda-privacy-launcher');
    if (launcher) launcher.hidden = false;
  }

  function render() {
    if (!document.body || document.getElementById('naadiveda-consent-panel')) return;
    var launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.id = 'naadiveda-privacy-launcher';
    launcher.className = 'naadiveda-privacy-launcher';
    launcher.textContent = 'Privacy settings';
    launcher.setAttribute('aria-label', 'Open privacy and analytics settings');
    launcher.hidden = stored === null;
    launcher.addEventListener('click', function () {
      var panel = document.getElementById('naadiveda-consent-panel');
      if (panel) panel.hidden = false;
    });

    var panel = document.createElement('section');
    panel.id = 'naadiveda-consent-panel';
    panel.className = 'naadiveda-consent-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'naadiveda-consent-title');
    panel.hidden = stored !== null;
    panel.innerHTML =
      '<div class="naadiveda-consent-copy">' +
      '<strong id="naadiveda-consent-title">Your privacy choices</strong>' +
      '<p>NAADIVEDA uses Google Analytics only if you allow optional analytics. This helps us understand website visits and improve the site. You can reject analytics and still use the website. Read our <a href="/privacy.html">Privacy Policy</a>.</p>' +
      '</div>' +
      '<div class="naadiveda-consent-actions">' +
      '<button type="button" data-choice="granted" class="naadiveda-consent-accept">Allow analytics</button>' +
      '<button type="button" data-choice="denied" class="naadiveda-consent-reject">Reject optional</button>' +
      '</div>';
    panel.addEventListener('click', function (event) {
      var choice = event.target && event.target.getAttribute('data-choice');
      if (choice === 'granted' || choice === 'denied') saveChoice(choice);
    });
    document.body.appendChild(panel);
    document.body.appendChild(launcher);
  }

  if (analyticsAllowed) loadAnalytics();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
