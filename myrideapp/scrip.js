/* ============================================================
   VIN-JEA RIDE · MASTER JAVASCRIPT
   Maps 1:1 to the HTML structure & CSS sections (00–20)
   Sections are numbered to match the stylesheet.
   ============================================================ */
'use strict';

/* ------------------------------------------------------------
   01 · CONSTANTS
   ------------------------------------------------------------ */
const PICKUPS = [
  'Ariaria Intl. Market, Gate 2',
  'Aba Tower, Asa Road',
  'Ogbor Hill Junction',
  'Cemetery Road, Aba',
  'Port Harcourt Road, Aba'
];

const MODELS = {
  Go:      { label: 'Vin-Jea Go',      price: 2500 },
  Comfort: { label: 'Vin-Jea Comfort', price: 2980 },
  XL:      { label: 'Vin-Jea XL',      price: 3499 }
};

const ONBOARDING_MS      = 4000;   // each slide
const SPLASH_MS          = 3000;   // splash hold
const DEVIATION_DELAY_MS = 9000;   // demo route alert
const MOCK_ROUTE_MIN     = 14;     // estimated trip minutes
const MOCK_ROUTE_KM      = 6.2;    // estimated trip km

const STORAGE_KEYS = {
  coins:  'vinjea_coins',
  wallet: 'vinjea_wallet'
};

/* ------------------------------------------------------------
   02 · DOM HELPERS
   ------------------------------------------------------------ */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const getScreen = id => document.getElementById(id);
const isActive  = id => getScreen(id)?.classList.contains('active');

/* ------------------------------------------------------------
   03 · APPLICATION STATE
   ------------------------------------------------------------ */
const state = {
  pickup:      PICKUPS[0],
  destination: 'Aba Town Hall, Asa Road',
  model:       'Comfort',
  price:       MODELS.Comfort.price,

  wallet:      readNum(STORAGE_KEYS.wallet, 0),
  coins:       readNum(STORAGE_KEYS.coins, 0),
  ridesToday:  3,       // demo: 3 of 5 completed today
  cashPaid:    3000,
  change:      20,

  rating:      0,
  audioOn:     false,
  micOn:       false,
  changeSent:  false
};

function readNum(key, fallback){
  const raw = localStorage.getItem(key);
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
function writeNum(key, val){
  try { localStorage.setItem(key, String(val)); } catch(_) {}
}

/* ------------------------------------------------------------
   04 · SCREEN ROUTER
   ------------------------------------------------------------ */
const SCREEN_ORDER = [
  'splash','onboard','home','booking',
  'matching','trip','receipt','feedback','saveRoute'
];

function go(id){
  const target = getScreen(id);
  if(!target) return;

  $$('.screen').forEach(s => s.classList.remove('active'));
  target.classList.add('active');
  target.scrollTop = 0;

  // Screen-specific entry hooks
  if(id === 'trip')    startTrip();
  if(id === 'receipt') onReceiptEnter();
}

/* ------------------------------------------------------------
   05 · CLOCK & GREETING
   ------------------------------------------------------------ */
function tickClock(){
  const el = $('#clock');
  if(!el) return;
  const d = new Date();
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  el.textContent = `${h}:${m}`;
}

function setGreeting(){
  const el = $('#greeting');
  if(!el) return;
  const h = new Date().getHours();
  const greeting =
    h < 12 ? 'Good morning' :
    h < 17 ? 'Good afternoon' :
             'Good evening';
  el.textContent = `${greeting}, Chidi`;
}

/* ------------------------------------------------------------
   06 · SPLASH → ONBOARDING (15s sequence)
   ------------------------------------------------------------ */
let obIndex       = 0;
let obTimer       = null;
let flowStarted   = false;
let splashTimer   = null;

function beginSplashSequence(){
  clearTimeout(splashTimer);
  splashTimer = setTimeout(() => {
    if(flowStarted) return;
    go('onboard');
    startOnboardingTimer();
  }, SPLASH_MS);
}

function startOnboardingTimer(){
  clearInterval(obTimer);
  obTimer = setInterval(() => {
    if(obIndex >= 2) endOnboarding();
    else             showSlide(obIndex + 1);
  }, ONBOARDING_MS);
}

function showSlide(i){
  obIndex = i;

  $$('.ob-slide').forEach(slide => {
    slide.classList.toggle('on', Number(slide.dataset.slide) === i);
  });

  $$('#obDots i').forEach((dot, k) => {
    dot.classList.toggle('on', k === i);
  });
}

function nextSlide(manual = false){
  if(manual) clearInterval(obTimer);

  if(obIndex >= 2){
    endOnboarding();
    return;
  }

  showSlide(obIndex + 1);
  if(manual) startOnboardingTimer();
}

function skipOnboarding(){
  endOnboarding();
}

function endOnboarding(){
  if(flowStarted) return;
  flowStarted = true;
  clearInterval(obTimer);
  clearTimeout(splashTimer);
  go('home');
  showHomeBalances();
}

/* ------------------------------------------------------------
   07 · HOME
   ------------------------------------------------------------ */
function showHomeBalances(){
  const coinsEl = $('#homeCoins');
  if(coinsEl) coinsEl.textContent = state.coins;
}

function setPickup(name){
  state.pickup = name;
  const el = $('#pickupVal');
  if(el) el.textContent = name;
  go('booking');
  toast('📍', `Pickup set: ${name}`);
}

function quickBook(destination){
  state.destination = destination.replace(/^.*—\s*/, '');
  const el = $('#destVal');
  if(el) el.textContent = state.destination;
  go('booking');
  toast('⚡', '1-tap route loaded');
}

/* ------------------------------------------------------------
   08 · BOOKING
   ------------------------------------------------------------ */
function cyclePickup(){
  const i = PICKUPS.indexOf(state.pickup);
  state.pickup = PICKUPS[(i + 1) % PICKUPS.length];

  const el = $('#pickupVal');
  if(el) el.textContent = state.pickup;

  toast('📍', state.pickup);
}

function selectModel(card){
  $$('.model').forEach(m => m.classList.remove('sel'));
  card.classList.add('sel');

  const key = card.dataset.model;
  if(!MODELS[key]) return;

  state.model = key;
  state.price = Number(card.dataset.price) || MODELS[key].price;

  const confirmBtn = $('#booking .btn.primary');
  if(confirmBtn){
    confirmBtn.textContent =
      `Confirm ${MODELS[key].label} · ₦${state.price.toLocaleString()}`;
  }
}

function togglePref(el){
  el.classList.toggle('on');
}

function tapChip(el, message){
  el.classList.toggle('on');
  if(el.classList.contains('on')){
    toast('💬', `Preset sent: “${message}”`);
  }
}

function toggleMic(){
  state.micOn = !state.micOn;

  const btn   = $('#micBtn');
  const wave  = $('#wave');
  const label = $('#micLabel');

  if(btn)   btn.classList.toggle('rec',  state.micOn);
  if(wave)  wave.classList.toggle('play', state.micOn);
  if(label){
    label.textContent = state.micOn
      ? 'Recording voice note… tap to stop'
      : 'Hold to record a voice note';
  }

  if(!state.micOn) toast('🎙', 'Voice note sent to Emeka');
}

/* ------------------------------------------------------------
   09 · MATCHING
   ------------------------------------------------------------ */
const MATCH_STEPS = [
  'Scanning drivers around Ariaria Intl. Market, Aba…',
  '3 drivers nearby · checking reliability scores…',
  'Emeka O. accepted · 4.9 ★ · 98% on-time'
];

let matchInterval = null;

function confirmRide(){
  go('matching');

  const sub = $('#matchSub');
  if(sub) sub.textContent = MATCH_STEPS[0];

  clearInterval(matchInterval);
  let i = 0;

  matchInterval = setInterval(() => {
    i++;
    if(i < MATCH_STEPS.length){
      if(sub) sub.textContent = MATCH_STEPS[i];
    } else {
      clearInterval(matchInterval);
      go('trip');
    }
  }, 1300);
}

/* ------------------------------------------------------------
   10 · TRIP · LIVE GPS TRACK ANIMATION
   ------------------------------------------------------------ */
let tripRAF          = null;
let tripProgress     = 0;
let tripRunning      = false;
let deviationTimer   = null;
let tripPathCache    = { path: null, length: 0 };

function startTrip(){
  if(tripRunning) return;
  tripRunning  = true;
  tripProgress = 0;

  const route = $('#routeTrail');
  const halo  = $('#carHalo');
  const dot   = $('#carDot');

  if(!route) return;

  const total = route.getTotalLength();
  tripPathCache = { path: route, length: total };

  route.style.strokeDasharray  = total;
  route.style.strokeDashoffset = total;

  const fill   = $('#tpFill');
  const pct    = $('#tpPct');
  const eta    = $('#tpEta');
  const status = $('#tpStatus');

  function frame(){
    if(!tripRunning) return;

    tripProgress = Math.min(1, tripProgress + 0.0022);

    const pt = route.getPointAtLength(total * tripProgress);

    if(dot)  { dot.setAttribute('cx', pt.x);  dot.setAttribute('cy', pt.y);  }
    if(halo) { halo.setAttribute('cx', pt.x); halo.setAttribute('cy', pt.y); }

    route.style.strokeDashoffset = total * (1 - tripProgress);

    const percent = Math.round(tripProgress * 100);
    if(fill) fill.style.width = percent + '%';
    if(pct)  pct.textContent = percent + '%';

    const minsLeft = Math.max(0, Math.round(MOCK_ROUTE_MIN * (1 - tripProgress)));
    const kmLeft   = (MOCK_ROUTE_KM * (1 - tripProgress)).toFixed(1);

    if(eta){
      eta.textContent = minsLeft > 0
        ? `Arriving in ${minsLeft} min · ${kmLeft} km`
        : 'Arriving now';
    }

    if(status){
      if(tripProgress > 0.12 && tripProgress < 0.9) status.textContent = 'On route · monitored';
      if(tripProgress >= 0.9)                        status.textContent = 'Approaching destination';
    }

    if(tripProgress < 1){
      tripRAF = requestAnimationFrame(frame);
    } else {
      tripRunning = false;
      if(status) status.textContent = 'Arrived';
    }
  }

  cancelAnimationFrame(tripRAF);
  tripRAF = requestAnimationFrame(frame);

  // Demo route-deviation check-in
  clearTimeout(deviationTimer);
  deviationTimer = setTimeout(() => {
    if(isActive('trip')) openDeviation();
  }, DEVIATION_DELAY_MS);
}

function stopTrip(){
  tripRunning = false;
  cancelAnimationFrame(tripRAF);
  clearTimeout(deviationTimer);
  deviationTimer = null;
}

function endTrip(){
  stopTrip();

  // Award RideCoins: ₦2,500–₦3,499 → 10; outside range → 5
  const fare = state.price;
  const earned = (fare >= 2500 && fare <= 3499) ? 10 : 5;

  state.coins += earned;
  writeNum(STORAGE_KEYS.coins, state.coins);

  go('receipt');

  // Update receipt UI
  const fareBig = $('#fareBig');
  if(fareBig) fareBig.textContent = '₦' + fare.toLocaleString();

  const coinTotal = $('#coinTotal');
  if(coinTotal) coinTotal.textContent = state.coins;

  const homeCoins = $('#homeCoins');
  if(homeCoins) homeCoins.textContent = state.coins;

  // Streak counts only trips above ₦3,000
  if(fare > 3000){
    state.ridesToday = Math.min(5, state.ridesToday + 1);
  }

  animateStreak();
}

function animateStreak(){
  setTimeout(() => {
    const pct = (state.ridesToday / 5) * 100;

    const fill = $('#streakFill');
    if(fill) fill.style.width = pct + '%';

    const count = $('#streakCount');
    if(count) count.textContent = `${state.ridesToday} / 5`;

    $$('#streakNodes .snode').forEach((node, i) => {
      node.classList.toggle('done', i < state.ridesToday);
    });
  }, 300);
}

/* ------------------------------------------------------------
   11 · SAFETY FEATURES
   ------------------------------------------------------------ */
function shareWhatsApp(){
  const btn = $('#waBtn');
  if(btn) btn.classList.add('on');
  toast('💬', 'Live link sent — opens in any browser, no app needed');
}

function toggleAudio(){
  state.audioOn = !state.audioOn;

  const audioBtn = $('#audioBtn');
  const recPill  = $('#recPill');

  if(audioBtn) audioBtn.classList.toggle('on', state.audioOn);
  if(recPill)  recPill.classList.toggle('on',  state.audioOn);

  toast('🎙', state.audioOn
    ? 'Encrypted audio recording started (device-only)'
    : 'Audio recording stopped');
}

function simulateDeviation(){
  openDeviation();
}

function openDeviation(){
  $('#deviationOverlay')?.classList.add('show');
}

function closeDeviation(){
  $('#deviationOverlay')?.classList.remove('show');
  toast('✅', 'Thanks — your safety team has been updated');
}

function sosAlert(){
  $('#deviationOverlay')?.classList.remove('show');
  $('#sosOverlay')?.classList.add('show');
}

function closeSos(){
  $('#sosOverlay')?.classList.remove('show');
}

/* ------------------------------------------------------------
   12 · RECEIPT · WALLET CHANGE
   ------------------------------------------------------------ */
function onReceiptEnter(){
  // Refresh wallet display when entering receipt
  const bal = $('#walletBal');
  if(bal) bal.textContent = '₦' + state.wallet;

  // Reset the wallet change button (each trip gets one push)
  state.changeSent = false;

  const btn = $('#walletBtn');
  if(btn){
    btn.disabled = false;
    btn.style.opacity = '1';
    btn.textContent = `Send ₦${state.change} to my wallet`;
  }

  // Animate streak nodes on entry
  animateStreak();
}

function pushChange(){
  const btn = $('#walletBtn');
  if(!btn || state.changeSent) return;

  state.changeSent = true;
  btn.disabled = true;
  btn.textContent = 'Sending…';

  const bal  = $('#walletBal');
  const bal2 = $('#walletBal2');
  const target = state.change;

  let v = 0;
  const step = setInterval(() => {
    v = Math.min(target, v + 1);
    if(bal) bal.textContent = '₦' + v;
    if(v >= target) clearInterval(step);
  }, 28);

  state.wallet += target;
  writeNum(STORAGE_KEYS.wallet, state.wallet);

  if(bal2) bal2.textContent = '₦' + state.wallet;

  setTimeout(() => {
    btn.textContent = `✓ ₦${target} added to wallet`;
    btn.style.opacity = '.75';
    toast('💰', `₦${target} change moved to your Vin-Jea wallet`);
  }, 700);
}

/* ------------------------------------------------------------
   13 · FEEDBACK
   ------------------------------------------------------------ */
function initStars(){
  const stars = $$('#stars .star');
  const label = $('#starLabel');

  stars.forEach(star => {
    star.addEventListener('click', () => {
      state.rating = Number(star.dataset.v);

      stars.forEach(s => {
        s.classList.toggle('on', Number(s.dataset.v) <= state.rating);
      });

      if(label){
        const names = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];
        label.textContent = `${names[state.rating]} · ${state.rating}/5`;
      }
    });
  });
}

function tapFb(el){
  el.classList.toggle('on');
}

function submitFeedback(){
  const tags = $$('.fb-chip.on').length;
  const label = tags
    ? `${tags} tag${tags > 1 ? 's' : ''} sent — thank you!`
    : 'Feedback saved';

  toast('✨', label);
  setTimeout(() => go('saveRoute'), 700);
}

/* ------------------------------------------------------------
   14 · SAVE ROUTE → FINISH
   ------------------------------------------------------------ */
function saveWidget(){
  toast('⚡', 'Route saved as a 1-tap widget');
  setTimeout(finishFlow, 800);
}

function finishFlow(){
  go('home');

  const bal2 = $('#walletBal2');
  if(bal2) bal2.textContent = '₦' + state.wallet;

  const homeCoins = $('#homeCoins');
  if(homeCoins) homeCoins.textContent = state.coins;

  setTimeout(() => toast('🚗', 'Ready when you are, Chidi'), 500);
}

/* ------------------------------------------------------------
   15 · TOAST
   ------------------------------------------------------------ */
let toastTimer = null;

function toast(icon, text){
  const t    = $('#toast');
  const iEl  = $('#toastIcon');
  const tEl  = $('#toastText');
  if(!t) return;

  if(iEl) iEl.textContent = icon;
  if(tEl) tEl.textContent = text;

  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ------------------------------------------------------------
   16 · KEYBOARD SHORTCUTS (dev / demo)
   ------------------------------------------------------------ */
function initKeyboard(){
  document.addEventListener('keydown', e => {
    if(e.key !== 'ArrowRight') return;

    const currentId = $('.screen.active')?.id;
    const index = SCREEN_ORDER.indexOf(currentId);
    if(index > -1 && index < SCREEN_ORDER.length - 1){
      go(SCREEN_ORDER[index + 1]);
    }
  });
}

/* ------------------------------------------------------------
   17 · INIT
   ------------------------------------------------------------ */
function init(){
  tickClock();
  setInterval(tickClock, 30000);

  setGreeting();
  showHomeBalances();
  initStars();
  initKeyboard();

  // Wallet balance on save-route screen
  const bal2 = $('#walletBal2');
  if(bal2) bal2.textContent = '₦' + state.wallet;

  // Wallet balance on receipt
  const bal = $('#walletBal');
  if(bal) bal.textContent = '₦' + state.wallet;

  // Coins display
  const coinTotal = $('#coinTotal');
  if(coinTotal) coinTotal.textContent = state.coins;

  // Kick off splash → onboarding
  beginSplashSequence();
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}