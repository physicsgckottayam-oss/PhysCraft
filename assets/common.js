/* Shared PWA installation and offline status; no tracking or external services. */
(() => {
  let installPrompt = null;
  let workerReady = false;
  let registration = null;
  let cancelCheck = null;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const el = id => document.getElementById(id);
  const status = text => { const node = el('offline'); if (node) node.textContent = text; };
  function refreshInstall() {
    const banner = el('install-banner');
    if (!banner) return;
    banner.hidden = standalone() || !workerReady || !(installPrompt || isIOS);
    if (banner.hidden && el('ios-install')) el('ios-install').hidden = true;
  }
  window.addEventListener('beforeinstallprompt', event => {
    // Leave the browser's normal install UI alone on experiment/subject pages.
    if (!el('install-banner')) return;
    event.preventDefault();
    installPrompt = event;
    refreshInstall();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    refreshInstall();
    if (el('install-banner')) el('install-banner').hidden = true;
  });
  document.addEventListener('click', async event => {
    if (!event.target.closest || !event.target.closest('#install-app')) return;
    if (!workerReady || standalone()) return;
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null; // A native prompt can only be used once.
      try { await prompt.prompt(); await prompt.userChoice; } catch (_) { /* browser can offer again */ }
      refreshInstall();
    } else if (isIOS) {
      const help = el('ios-install');
      if (help) help.hidden = !help.hidden;
    }
  });

  function checkOffline() {
    if (cancelCheck || !registration || !registration.active || !el('offline')) return;
    const channel = new MessageChannel();
    const timeout = setTimeout(() => {
      cancelCheck = null;
      channel.port1.close();
      status('Offline preparation is not confirmed yet. Reload while online to check again.');
    }, 15000);
    cancelCheck = () => { clearTimeout(timeout); channel.port1.close(); cancelCheck = null; };
    channel.port1.onmessage = event => {
      cancelCheck();
      const { count, total } = event.data || {};
      if (total === 16 && count === total) status('All 16 experiments are saved for offline use on this device.');
      else if (total === 16 && Number.isInteger(count)) status(`${count} of 16 experiments saved. Reconnect or reload to finish offline preparation.`);
      else status('Offline preparation could not be confirmed. Reload while online to check again.');
    };
    try { registration.active.postMessage({ type: 'cache-experiments' }, [channel.port2]); }
    catch (_) { cancelCheck(); status('Offline preparation could not be confirmed. Reload while online.'); }
  }
  window.addEventListener('online', checkOffline);
  function start() {
    refreshInstall();
    if (!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)) {
      status('Use the HTTPS website to install PhysCraft and save experiments for offline use.');
      return;
    }
    status('Preparing offline access…');
    // Register before any experiment downloads are requested; readiness gates the install button.
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
      registration = reg;
      workerReady = true;
      refreshInstall();
      checkOffline();
    }).catch(() => status('Offline preparation unavailable. Open the HTTPS website and try again.'));
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (cancelCheck) cancelCheck();
      navigator.serviceWorker.ready.then(reg => { registration = reg; workerReady = true; refreshInstall(); checkOffline(); });
    });
  }
  start();
})();
