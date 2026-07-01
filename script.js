// ---------- Web3Forms notification ----------
// Get a free access key at https://web3forms.com/ (no login, just your email)
// and paste it below so the final screen can email you her picks.
const WEB3FORMS_ACCESS_KEY = '196ac7d4-93f0-4396-b0be-6efc964d763a';

function sendNotification() {
  if (!WEB3FORMS_ACCESS_KEY) return;
  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: 'She picked a date! 💌',
      from_name: 'Date Planner',
      message: `Date: ${formatDate(state.date)}\nTime: ${state.timeLabel}\nVibe: ${state.mood}`,
    }),
  })
    .then((res) => res.json())
    .then((data) => console.log('Web3Forms response:', data))
    .catch((err) => console.error('Notification failed:', err));
}

// ---------- floating hearts background ----------
(function heartsBackground() {
  const canvas = document.getElementById('hearts-canvas');
  const ctx = canvas.getContext('2d');
  let hearts = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function spawnHeart() {
    hearts.push({
      x: Math.random() * canvas.width,
      y: canvas.height + 30,
      size: 12 + Math.random() * 18,
      speed: 0.4 + Math.random() * 0.8,
      drift: (Math.random() - 0.5) * 0.6,
      opacity: 0.25 + Math.random() * 0.4,
      angle: Math.random() * Math.PI * 2,
    });
  }

  function drawHeart(h) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(Math.sin(h.angle) * 0.15);
    ctx.globalAlpha = h.opacity;
    ctx.fillStyle = '#ff8fb3';
    const s = h.size;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(-s, -s * 0.6, -s * 1.6, s * 0.5, 0, s * 1.3);
    ctx.bezierCurveTo(s * 1.6, s * 0.5, s, -s * 0.6, 0, s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  setInterval(() => {
    if (hearts.length < 26) spawnHeart();
  }, 450);

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hearts.forEach((h) => {
      h.y -= h.speed;
      h.x += h.drift;
      h.angle += 0.02;
      drawHeart(h);
    });
    hearts = hearts.filter((h) => h.y > -40);
    requestAnimationFrame(tick);
  }
  tick();
})();

// ---------- emoji burst fx ----------
const fxLayer = document.getElementById('fx-layer');
function spawnBurst(x, y, emojis, count = 8) {
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.className = 'fx-emoji';
    span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 90;
    span.style.left = `${x}px`;
    span.style.top = `${y}px`;
    span.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    span.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`);
    span.style.setProperty('--rot', `${(Math.random() - 0.5) * 200}deg`);
    fxLayer.appendChild(span);
    setTimeout(() => span.remove(), 950);
  }
}

// ---------- screen navigation ----------
function showScreen(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ---------- the runaway "No" button ----------
(function dodgingNoButton() {
  const noBtn = document.getElementById('btn-no');
  const yesBtn = document.getElementById('btn-yes');
  const taunt = document.getElementById('dodge-taunt');
  const taunts = [
    "the no button is shy 🙈",
    "it really doesn't want to be clicked 😂",
    "okay it's basically just hiding now 👀",
    "give up, it's faster than you 💨",
  ];

  const threshold = 110;
  let isFixed = false;
  let lastMove = 0;
  let dodgeCount = 0;

  function placeAtRandom(awayFrom) {
    // keep margins relative to the viewport so this never produces a
    // negative placement range (and an off-screen button) on small screens
    const margin = Math.min(60, window.innerWidth * 0.12, window.innerHeight * 0.12);
    const w = noBtn.offsetWidth || 90;
    const h = noBtn.offsetHeight || 46;
    const availW = Math.max(window.innerWidth - w - margin * 2, 0);
    const availH = Math.max(window.innerHeight - h - margin * 2, 0);
    let x, y, attempts = 0;

    do {
      x = margin + Math.random() * availW;
      y = margin + Math.random() * availH;
      attempts++;
    } while (
      awayFrom &&
      attempts < 12 &&
      Math.hypot(x - awayFrom.x, y - awayFrom.y) < threshold * 1.5
    );

    const prevRect = noBtn.getBoundingClientRect();

    if (!isFixed) {
      // re-parent to <body> so it always paints above the card, even though
      // the card's backdrop-filter creates its own stacking context
      document.body.appendChild(noBtn);
      noBtn.classList.add('dodging');
      isFixed = true;
    }
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;

    if (awayFrom) {
      dodgeCount++;
      spawnBurst(prevRect.left + prevRect.width / 2, prevRect.top + prevRect.height / 2, ['😂', '🙈', '💨'], 5);
      const grow = Math.min(1 + dodgeCount * 0.04, 1.3);
      yesBtn.style.setProperty('--grow', grow);
      if (dodgeCount >= 3) {
        taunt.textContent = taunts[Math.min(dodgeCount - 3, taunts.length - 1)];
        taunt.classList.add('visible');
      }
    }
  }

  document.addEventListener('mousemove', (e) => {
    if (!document.getElementById('screen-1').classList.contains('active')) return;
    const now = performance.now();
    if (now - lastMove < 220) return;
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (dist < threshold) {
      lastMove = now;
      placeAtRandom({ x: e.clientX, y: e.clientY });
    }
  });

  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    placeAtRandom({ x: touch.clientX, y: touch.clientY });
  }, { passive: false });

  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    placeAtRandom({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  });
})();

// ---------- screen 1 -> 2 ----------
document.getElementById('btn-yes').addEventListener('click', () => {
  // the No button gets re-parented to <body> once it starts dodging, so it
  // lives outside any .screen and won't be hidden by showScreen() on its own
  document.getElementById('btn-no').style.display = 'none';
  showScreen('screen-2');
  setTimeout(() => {
    spawnBurst(window.innerWidth / 2, window.innerHeight * 0.25, ['🎉', '💖', '✨', '💕'], 16);
  }, 150);
});

// ---------- screen 2 -> 3 ----------
document.getElementById('btn-okay').addEventListener('click', () => {
  showScreen('screen-3');
});

// ---------- shared booking state ----------
const state = { date: '', time: '', timeLabel: '', mood: '' };

// ---------- screen 3: time slot picker (12:00 PM - 8:00 PM) ----------
function generateTimeSlots() {
  const slots = [];
  for (let mins = 12 * 60; mins <= 20 * 60; mins += 30) {
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const value = `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const period = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    const label = `${h12}:${String(m).padStart(2, '0')} ${period}`;
    slots.push({ value, label });
  }
  return slots;
}

const timeSlotsContainer = document.getElementById('time-slots');
const dateInput = document.getElementById('date-input');
const lockedPreview = document.getElementById('locked-preview');

(function setMinDate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;
})();

function updateLockedPreview() {
  if (dateInput.value && state.time) {
    lockedPreview.textContent = `📍 Locked in: ${formatDate(dateInput.value)} at ${state.timeLabel}`;
    lockedPreview.classList.remove('show');
    void lockedPreview.offsetWidth; // restart the pop-in animation
    lockedPreview.classList.add('show');
  } else {
    lockedPreview.classList.remove('show');
  }
}

generateTimeSlots().forEach((slot) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'time-slot';
  btn.textContent = slot.label;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.time-slot').forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.time = slot.value;
    state.timeLabel = slot.label;
    updateLockedPreview();
  });
  timeSlotsContainer.appendChild(btn);
});

dateInput.addEventListener('change', updateLockedPreview);

// ---------- screen 3 -> 4 ----------
document.getElementById('btn-set-date').addEventListener('click', () => {
  const errorEl = document.getElementById('datetime-error');
  if (!dateInput.value || !state.time) {
    errorEl.classList.add('visible');
    return;
  }
  errorEl.classList.remove('visible');
  state.date = dateInput.value;
  showScreen('screen-4');
});

// ---------- screen 4 mood selection ----------
const moodCaptions = {
  'Coffee date ☕': 'Coffee dates are the best icebreakers ☕💕',
  'Dinner 🍝': 'Nothing says romance like good food 🍝✨',
  'Movie 🎬': 'Popcorn, cozy seats, and you 🎬🍿',
  'Lunch 🥪': 'A little midday date sounds perfect 🥪😋',
  'Sunset walk 🌅': 'Golden hour with you sounds perfect 🌅💛',
  'Surprise me 🎉': 'Ooh, a mystery date — I love it 🎉🔮',
};

const moodItems = document.querySelectorAll('.mood-item');
const moodCaption = document.getElementById('mood-caption');
const confirmMoodBtn = document.getElementById('btn-confirm-mood');

moodItems.forEach((item) => {
  item.addEventListener('click', () => {
    moodItems.forEach((i) => i.classList.remove('selected'));
    item.classList.add('selected');
    state.mood = item.dataset.mood;
    confirmMoodBtn.disabled = false;

    moodCaption.textContent = moodCaptions[state.mood] || '';
    moodCaption.classList.remove('show');
    void moodCaption.offsetWidth;
    moodCaption.classList.add('show');

    const rect = item.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['💖', '✨', '🎊'], 6);
  });
});

// ---------- screen 4 -> 5 ----------
let countdownInterval = null;

confirmMoodBtn.addEventListener('click', () => {
  document.getElementById('summary-date').textContent = formatDate(state.date);
  document.getElementById('summary-time').textContent = state.timeLabel;
  document.getElementById('summary-mood').textContent = state.mood;
  showScreen('screen-5');
  setTimeout(() => {
    spawnBurst(window.innerWidth / 2, window.innerHeight * 0.2, ['🎉', '💖', '✨', '🎊', '💕'], 22);
  }, 150);
  startCountdown();
  sendNotification();
});

function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  const [year, month, day] = state.date.split('-').map(Number);
  const [hour, minute] = state.time.split(':').map(Number);
  const target = new Date(year, month - 1, day, hour, minute);
  const el = document.getElementById('countdown');

  function tick() {
    const diff = target - new Date();
    if (diff <= 0) {
      el.textContent = "💖 It's time!";
      clearInterval(countdownInterval);
      return;
    }
    const totalMinutes = Math.floor(diff / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    const parts = [];
    if (days) parts.push(`${days}d`);
    if (days || hours) parts.push(`${hours}h`);
    parts.push(`${minutes}m`);
    el.textContent = `⏳ ${parts.join(' ')} until our date`;
  }
  tick();
  countdownInterval = setInterval(tick, 30000);
}

function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}
