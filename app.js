// app.js — Energiedashboard
// De data wordt gesimuleerd (zoals een P1-meter) in simuleerData().
// Enkel toonData() past de pagina aan.

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(() => console.log('Service Worker geregistreerd'))
    .catch((err) => console.error('Fout bij registreren Service Worker:', err));
}
// Dagtotaal in kWh (we starten met een willekeurige beginwaarde)
let dagtotaal = 3 + Math.random() * 2;

// Hoe vaak er nieuwe data komt (in milliseconden)
const INTERVAL = 3000;

// ===== Simulatie van de meter =====
// Maakt één set gesimuleerde meetwaarden (zoals een P1-meter)
function maakMeting() {
  // Verbruik van de woning: tussen 200 W en 3000 W
  const verbruik = Math.round(200 + Math.random() * 2800);

  // Opbrengst zonnepanelen: hangt af van het uur (piek rond 13u)
  const uur = new Date().getHours() + new Date().getMinutes() / 60;
  let opbrengst = 0;
  if (uur > 6 && uur < 20) {
    // Sinusvorm tussen 6u en 20u, maximaal ongeveer 4000 W
    const zonFactor = Math.sin(((uur - 6) / 14) * Math.PI);
    opbrengst = Math.round(zonFactor * 4000 * (0.7 + Math.random() * 0.3));
  }

  // Verbruik van de laatste 3 seconden optellen bij het dagtotaal
  // energie (kWh) = vermogen (W) × tijd (h) / 1000
  dagtotaal += (verbruik * (INTERVAL / 1000 / 3600)) / 1000;

  // Netvermogen: positief = afnemen van het net, negatief = terugleveren
  const netvermogen = verbruik - opbrengst;

  // Alle waarden samen teruggeven als één object
  return {
    verbruik: verbruik,
    opbrengst: opbrengst,
    dagtotaal: dagtotaal,
    netvermogen: netvermogen,
    terugleveren: netvermogen < 0
  };
}

// Roept elke 3 seconden toonData() op met nieuwe gesimuleerde data
function simuleerData() {
  toonData(maakMeting());               // meteen eerste waarden tonen
  setInterval(() => {
    toonData(maakMeting());
  }, INTERVAL);
}

// ===== Data tonen op de pagina =====
function toonData(data) {
  document.getElementById('verbruik').textContent = data.verbruik;
  document.getElementById('opbrengst').textContent = data.opbrengst;
  document.getElementById('dagtotaal').textContent = data.dagtotaal.toFixed(2);

  // Netvermogen altijd positief tonen; de tekst zegt de richting
  document.getElementById('netvermogen').textContent = Math.abs(data.netvermogen);

  const netKaart = document.getElementById('netKaart');
  const richting = document.getElementById('richting');

  if (data.terugleveren) {
    richting.textContent = '⬆ Terugleveren aan het net';
    netKaart.classList.add('terugleveren');
    netKaart.classList.remove('afnemen');
  } else {
    richting.textContent = '⬇ Afnemen van het net';
    netKaart.classList.add('afnemen');
    netKaart.classList.remove('terugleveren');
  }

// ===== Online/offline-indicator =====
const statusEl = document.getElementById('status');

// Past de badge aan volgens de huidige verbinding
function toonStatus() {
  if (navigator.onLine) {
    statusEl.textContent = 'online';
    statusEl.classList.add('online');
  } else {
    statusEl.textContent = 'offline';
    statusEl.classList.remove('online');
  }
}

toonStatus();                                   // beginstatus bij het laden
window.addEventListener('online', toonStatus);  // verbinding terug
window.addEventListener('offline', toonStatus); // verbinding weg

  // Tijdstip van de laatste update
  document.getElementById('tijd').textContent = new Date().toLocaleTimeString('nl-BE');
}

// ===== Installatieknop (Android / desktop) =====
let installPrompt = null;
const installBtn = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();          // standaard pop-up tegenhouden
  installPrompt = e;           // event bijhouden voor later
  installBtn.hidden = false;   // onze eigen knop tonen
});

installBtn.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();                          // installatievenster tonen
  const { outcome } = await installPrompt.userChoice;
  console.log('Keuze gebruiker:', outcome);        // 'accepted' of 'dismissed'
  installPrompt = null;                            // event kan maar 1 keer gebruikt worden
  installBtn.hidden = true;
});

// Knop ook verbergen als de app via het browsermenu geïnstalleerd wordt
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installBtn.hidden = true;
});

// ===== Uitleg voor iPhone =====
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.navigator.standalone === true;

if (isIOS && !isStandalone) {
  document.getElementById('iosTip').hidden = false;
}

// ===== Starten =====
simuleerData(); // ← in les 2 vervangen door MQTT
