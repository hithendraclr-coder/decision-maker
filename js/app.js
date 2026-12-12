(function () {
  'use strict';

  /* ========================================================================
     1. PROCEDURAL WEB AUDIO API SOUND ENGINE (Zero External Audio Files)
     ======================================================================== */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playWheelTick(pitchMultiplier = 1) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.035);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    }

    playWinChime() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.58);
      });
    }

    playCoinFlip() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [2450, 3680].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(i === 0 ? 0.14 : 0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
      });
    }

    playDiceRoll() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const offsets = [0, 0.08, 0.17, 0.28, 0.41, 0.56];
      offsets.forEach((offset, idx) => {
        const now = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(260 + (idx % 3) * 75, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.03);
        const vol = Math.max(0.03, 0.15 - idx * 0.02);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
      });
    }

    playPop() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  const sound = new SoundEngine();

  /* ========================================================================
     2. CONFETTI PARTICLE ENGINE
     ======================================================================== */
  const confettiCanvas = document.getElementById('confettiCanvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiAnimId = null;

  function launchConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#e11d48', '#a855f7', '#fde047'];
    confettiParticles = Array.from({ length: 85 }, () => ({
      x: confettiCanvas.width * (0.25 + Math.random() * 0.5),
      y: confettiCanvas.height * 0.45,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 10,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 1
    }));

    if (!confettiAnimId) {
      stepConfetti();
    }
  }

  function stepConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.36; // Gravity
      p.vx *= 0.985;
      p.rotation += p.vRot;
      p.life -= 0.013;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      confettiCtx.restore();
    });

    confettiParticles = confettiParticles.filter((p) => p.life > 0);
    if (confettiParticles.length > 0) {
      confettiAnimId = requestAnimationFrame(stepConfetti);
    } else {
      confettiAnimId = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ========================================================================
     3. PRESETS & LOCALSTORAGE STATE MANAGEMENT
     ======================================================================== */
  const STORAGE_KEY = 'decision_studio_v2';
  const LEGACY_KEY = 'decision_studio_v1';

  const DEFAULT_PRESETS = {
    'Dinner Tonight': [
      { text: 'Masala Dosa', weight: 1 },
      { text: 'Homemade Pulao', weight: 1 },
      { text: 'Paneer Wrap', weight: 1 },
      { text: 'Margherita Pizza', weight: 1 },
      { text: 'Idli & Sambar', weight: 1 },
      { text: 'Veg Hakka Noodles', weight: 1 }
    ],
    'Weekend Movies': [
      { text: 'Sci-Fi Thriller', weight: 1 },
      { text: 'Family Comedy', weight: 1 },
      { text: 'Animated Adventure', weight: 1 },
      { text: 'Classic Mystery', weight: 1 },
      { text: 'Action Blockbuster', weight: 1 }
    ],
    'Study Focus': [
      { text: 'DSA Practice', weight: 2 },
      { text: 'Aptitude Drills', weight: 2 },
      { text: 'Core CS Revision', weight: 1 },
      { text: 'Mock Interview', weight: 1 },
      { text: 'Mini Project Build', weight: 1 }
    ],
    'Family Chores': [
      { text: 'Water Plants', weight: 1 },
      { text: 'Clear Dinner Table', weight: 1 },
      { text: 'Fold Laundry', weight: 1 },
      { text: 'Organize Shelf', weight: 1 },
      { text: 'Take Out Trash', weight: 1 }
    ]
  };

  const WHEEL_PALETTE = [
    '#e11d48', '#d97706', '#059669', '#2563eb',
    '#7c3aed', '#db2777', '#0d9488', '#ea580c',
    '#4f46e5', '#16a34a', '#ca8a04', '#9333ea'
  ];

  function normalizeSliceList(list) {
    if (!Array.isArray(list)) return [];
    return list
      .map((item) => {
        if (typeof item === 'string') {
          return { text: item.trim(), weight: 1 };
        }
        if (item && typeof item.text === 'string') {
          const w = Math.max(1, Math.min(5, Number(item.weight) || 1));
          return { text: item.text.trim(), weight: w };
        }
        return null;
      })
      .filter((item) => item && item.text.length > 0);
  }

  function createDefaultProfileData(name) {
    return {
      name,
      wheelItems: DEFAULT_PRESETS['Dinner Tonight'].map((x) => ({ ...x })),
      customPresets: {},
      wheelHistory: [],
      coinStats: { heads: 0, tails: 0, streak: 0, lastSide: null },
      diceCount: 2,
      diceHistory: [],
      players: ['Aarav', 'Diya', 'Rohan', 'Meera'],
      oracleHistory: []
    };
  }

  function loadAppState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.profiles && parsed.activeProfileId) {
          Object.values(parsed.profiles).forEach((prof) => {
            prof.wheelItems = normalizeSliceList(prof.wheelItems);
            prof.customPresets = prof.customPresets || {};
            Object.keys(prof.customPresets).forEach((k) => {
              prof.customPresets[k] = normalizeSliceList(prof.customPresets[k]);
            });
            prof.coinStats = { heads: 0, tails: 0, streak: 0, lastSide: null, ...(prof.coinStats || {}) };
            prof.diceCount = Math.max(1, Math.min(6, Number(prof.diceCount) || 2));
            prof.diceHistory = Array.isArray(prof.diceHistory) ? prof.diceHistory : [];
            prof.players = Array.isArray(prof.players) ? prof.players : [];
            prof.wheelHistory = Array.isArray(prof.wheelHistory) ? prof.wheelHistory : [];
            prof.oracleHistory = Array.isArray(prof.oracleHistory) ? prof.oracleHistory : [];
          });
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Resetting state:', err);
    }

    const defaultId = 'profile_family';
    return {
      theme: 'dark',
      soundEnabled: true,
      activeProfileId: defaultId,
      profiles: {
        [defaultId]: createDefaultProfileData('Family Hub')
      }
    };
  }

  let appState = loadAppState();

  function saveAppState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (err) {
      console.warn('Could not persist state:', err);
    }
  }

  function getCurrentProfile() {
    if (!appState.profiles[appState.activeProfileId]) {
      appState.activeProfileId = Object.keys(appState.profiles)[0];
    }
    return appState.profiles[appState.activeProfileId];
  }

  /* ========================================================================
     4. UI HELPERS (Toast, Theme, Sound, Navigation & Shortcuts)
     ======================================================================== */
  let toastTimer = null;
  function showToast(msg) {
    const banner = document.getElementById('toastBanner');
    document.getElementById('toastMessage').textContent = msg;
    banner.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      banner.classList.remove('show');
    }, 2300);
  }

  function applyTheme() {
    const isDark = appState.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.getElementById('sunIcon').classList.toggle('hidden', !isDark);
    document.getElementById('moonIcon').classList.toggle('hidden', isDark);
  }

  function applySoundState() {
    sound.enabled = appState.soundEnabled;
    document.getElementById('soundOnIcon').classList.toggle('hidden', !sound.enabled);
    document.getElementById('soundOffIcon').classList.toggle('hidden', sound.enabled);
  }

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    drawWheel();
    saveAppState();
  });

  document.getElementById('soundToggleBtn').addEventListener('click', () => {
    appState.soundEnabled = !appState.soundEnabled;
    applySoundState();
    saveAppState();
    if (appState.soundEnabled) sound.playPop();
    showToast(appState.soundEnabled ? 'Sound FX Enabled' : 'Sound FX Muted');
  });

  let activeTabName = 'wheel';
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabPanels = document.querySelectorAll('.tab-panel');

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      activeTabName = target;
      navTabs.forEach((t) => t.classList.toggle('active-tab', t === btn));
      tabPanels.forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `tab-${target}`);
      });
      sound.playPop();
      if (target === 'wheel') resizeWheelCanvas();
    });
  });

  // Spacebar shortcut for active tool when not typing in a field
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return;
    if (!document.getElementById('profileModal').classList.contains('hidden')) return;

    e.preventDefault();
    if (activeTabName === 'wheel') triggerWheelSpin();
    else if (activeTabName === 'dice-coin') flipCoin();
    else if (activeTabName === 'teams') document.getElementById('generateTeamsBtn').click();
    else if (activeTabName === 'oracle') consultOracle();
  });

  /* ========================================================================
     5. MULTI-USER PROFILES & JSON BACKUP MODAL
     ======================================================================== */
  const profileModal = document.getElementById('profileModal');

  function renderProfileUI() {
    const active = getCurrentProfile();
    document.getElementById('activeProfileName').textContent = active.name;
    document.getElementById('activeProfileAvatar').textContent = active.name.charAt(0).toUpperCase();

    const listEl = document.getElementById('profileListContainer');
    listEl.innerHTML = '';

    Object.entries(appState.profiles).forEach(([id, prof]) => {
      const isCurrent = id === appState.activeProfileId;
      const row = document.createElement('div');
      row.className = `profile-row ${isCurrent ? 'active-prof' : ''}`;

      const left = document.createElement('div');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.style.gap = '0.7rem';
      left.style.flex = '1';
      left.innerHTML = `
        <span class="profile-avatar" style="width:30px;height:30px;">${escapeHTML(prof.name.charAt(0))}</span>
        <div>
          <p style="font-size:0.88rem;font-weight:700;">${escapeHTML(prof.name)}</p>
          <p class="card-sub">${prof.wheelItems.length} wheel slices &bull; ${prof.players.length} players</p>
        </div>
      `;
      left.addEventListener('click', () => {
        appState.activeProfileId = id;
        eliminatedStack = [];
        saveAppState();
        syncAllViewsFromProfile();
        profileModal.classList.add('hidden');
        sound.playPop();
        showToast(`Switched to ${prof.name}`);
      });

      row.appendChild(left);

      if (Object.keys(appState.profiles).length > 1) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-link text-rose';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          delete appState.profiles[id];
          if (appState.activeProfileId === id) {
            appState.activeProfileId = Object.keys(appState.profiles)[0];
          }
          saveAppState();
          syncAllViewsFromProfile();
          renderProfileUI();
        });
        row.appendChild(delBtn);
      }

      listEl.appendChild(row);
    });
  }

  document.getElementById('openProfileModalBtn').addEventListener('click', () => {
    renderProfileUI();
    profileModal.classList.remove('hidden');
  });

  document.getElementById('closeProfileModalBtn').addEventListener('click', () => {
    profileModal.classList.add('hidden');
  });

  profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) profileModal.classList.add('hidden');
  });

  document.getElementById('createProfileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newProfileNameInput');
    const name = input.value.trim();
    if (!name) return;
    const newId = 'profile_' + Date.now();
    appState.profiles[newId] = createDefaultProfileData(name);
    appState.activeProfileId = newId;
    eliminatedStack = [];
    input.value = '';
    saveAppState();
    syncAllViewsFromProfile();
    renderProfileUI();
    sound.playWinChime();
    showToast(`Created "${name}"`);
  });

  // Export & Import JSON Backup
  document.getElementById('exportDataBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decision-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported');
  });

  document.getElementById('importDataInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !parsed.profiles || !parsed.activeProfileId) {
          throw new Error('Invalid backup structure');
        }
        appState = parsed;
        saveAppState();
        applyTheme();
        applySoundState();
        syncAllViewsFromProfile();
        renderProfileUI();
        sound.playWinChime();
        showToast('Backup restored successfully');
      } catch (err) {
        showToast('Invalid JSON backup file');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  /* ========================================================================
     6. TAB 1: WEIGHTED CANVAS DECISION WHEEL
     ======================================================================== */
  const wheelCanvas = document.getElementById('wheelCanvas');
  const wheelCtx = wheelCanvas.getContext('2d');
  let wheelAngle = 0;
  let wheelVelocity = 0;
  let isWheelSpinning = false;
  let lastTickSliceIndex = -1;
  let pointerDeflection = 0;
  let eliminatedStack = [];

  function getSliceAngles(items) {
    const totalWeight = items.reduce((acc, item) => acc + (item.weight || 1), 0);
    let cursor = 0;
    return items.map((item, idx) => {
      const w = item.weight || 1;
      const span = totalWeight > 0 ? (w / totalWeight) * Math.PI * 2 : 0;
      const entry = {
        index: idx,
        item,
        start: cursor,
        end: cursor + span,
        pct: totalWeight > 0 ? Math.round((w / totalWeight) * 100) : 0
      };
      cursor += span;
      return entry;
    });
  }

  function resizeWheelCanvas() {
    const wrapper = document.getElementById('wheelCanvasWrapper');
    if (!wrapper) return;
    const size = wrapper.clientWidth || 380;
    const dpr = window.devicePixelRatio || 1;
    wheelCanvas.width = size * dpr;
    wheelCanvas.height = size * dpr;
    wheelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWheel();
  }

  function drawWheel() {
    const items = getCurrentProfile().wheelItems;
    const size = wheelCanvas.clientWidth || 380;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size * 0.46;
    const innerRadius = outerRadius * 0.91;

    wheelCtx.clearRect(0, 0, size, size);

    // Outer Metallic Bezel
    wheelCtx.save();
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    wheelCtx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    wheelCtx.shadowBlur = 18;
    wheelCtx.shadowOffsetY = 8;
    const bezelGrad = wheelCtx.createLinearGradient(0, cy - outerRadius, size, cy + outerRadius);
    bezelGrad.addColorStop(0, '#334155');
    bezelGrad.addColorStop(0.5, '#0f172a');
    bezelGrad.addColorStop(1, '#1e293b');
    wheelCtx.fillStyle = bezelGrad;
    wheelCtx.fill();
    wheelCtx.restore();

    // Gold inner ring
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, innerRadius + 2, 0, Math.PI * 2);
    wheelCtx.strokeStyle = '#f59e0b';
    wheelCtx.lineWidth = 2.5;
    wheelCtx.stroke();

    const slices = getSliceAngles(items);

    if (slices.length === 0) {
      wheelCtx.beginPath();
      wheelCtx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
      wheelCtx.fillStyle = '#1e293b';
      wheelCtx.fill();
      wheelCtx.fillStyle = '#94a3b8';
      wheelCtx.font = '600 14px system-ui, sans-serif';
      wheelCtx.textAlign = 'center';
      wheelCtx.fillText('Add options on the right', cx, cy + 5);
    } else {
      slices.forEach((s) => {
        const startAngle = wheelAngle + s.start;
        const endAngle = wheelAngle + s.end;
        const midAngle = (startAngle + endAngle) / 2;
        const sliceColor = WHEEL_PALETTE[s.index % WHEEL_PALETTE.length];

        wheelCtx.save();
        wheelCtx.beginPath();
        wheelCtx.moveTo(cx, cy);
        wheelCtx.arc(cx, cy, innerRadius, startAngle, endAngle);
        wheelCtx.closePath();

        const sliceGrad = wheelCtx.createRadialGradient(cx, cy, 12, cx, cy, innerRadius);
        sliceGrad.addColorStop(0, sliceColor);
        sliceGrad.addColorStop(1, shadeHexColor(sliceColor, -22));
        wheelCtx.fillStyle = sliceGrad;
        wheelCtx.fill();

        wheelCtx.strokeStyle = 'rgba(255,255,255,0.24)';
        wheelCtx.lineWidth = 1.5;
        wheelCtx.stroke();

        // Label
        wheelCtx.translate(cx, cy);
        wheelCtx.rotate(midAngle);
        wheelCtx.textAlign = 'right';
        wheelCtx.fillStyle = '#ffffff';
        const fontSize = slices.length > 12 ? 11 : slices.length > 8 ? 12.5 : 14;
        wheelCtx.font = `700 ${fontSize}px system-ui, sans-serif`;
        wheelCtx.shadowColor = 'rgba(0,0,0,0.55)';
        wheelCtx.shadowBlur = 4;

        const suffix = s.item.weight > 1 ? ` (${s.item.weight}x)` : '';
        const rawText = s.item.text + suffix;
        const label = rawText.length > 20 ? rawText.slice(0, 18) + '...' : rawText;
        wheelCtx.fillText(label, innerRadius - 18, fontSize / 3);
        wheelCtx.restore();
      });
    }

    // Rim Studs at slice boundaries
    const pegRadius = (outerRadius + innerRadius) / 2 + 1;
    const pegAngles = slices.length > 0 ? slices.map((s) => wheelAngle + s.start) : [0];
    pegAngles.forEach((pegAngle) => {
      const px = cx + Math.cos(pegAngle) * pegRadius;
      const py = cy + Math.sin(pegAngle) * pegRadius;
      wheelCtx.beginPath();
      wheelCtx.arc(px, py, 3.6, 0, Math.PI * 2);
      wheelCtx.fillStyle = '#fde68a';
      wheelCtx.fill();
      wheelCtx.strokeStyle = '#78350f';
      wheelCtx.lineWidth = 1;
      wheelCtx.stroke();
    });

    // Top Pointer
    wheelCtx.save();
    wheelCtx.translate(cx, cy - outerRadius - 2);
    wheelCtx.rotate(pointerDeflection);
    wheelCtx.beginPath();
    wheelCtx.moveTo(-13, -10);
    wheelCtx.lineTo(13, -10);
    wheelCtx.lineTo(0, 22);
    wheelCtx.closePath();

    const ptrGrad = wheelCtx.createLinearGradient(-13, -10, 13, 22);
    ptrGrad.addColorStop(0, '#fef08a');
    ptrGrad.addColorStop(0.5, '#f59e0b');
    ptrGrad.addColorStop(1, '#b45309');
    wheelCtx.fillStyle = ptrGrad;
    wheelCtx.shadowColor = 'rgba(0,0,0,0.55)';
    wheelCtx.shadowBlur = 6;
    wheelCtx.fill();
    wheelCtx.strokeStyle = '#ffffff';
    wheelCtx.lineWidth = 1.5;
    wheelCtx.stroke();

    wheelCtx.beginPath();
    wheelCtx.arc(0, -4, 4, 0, Math.PI * 2);
    wheelCtx.fillStyle = '#1e293b';
    wheelCtx.fill();
    wheelCtx.restore();
  }

  function shadeHexColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, Math.min(255, (num >> 16) + amt));
    const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }

  function getCurrentPointerSliceIndex() {
    const items = getCurrentProfile().wheelItems;
    if (items.length === 0) return -1;
    const slices = getSliceAngles(items);
    const pointerAngle = (Math.PI * 1.5 - (wheelAngle % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
    const hit = slices.find((s) => pointerAngle >= s.start && pointerAngle < s.end);
    return hit ? hit.index : slices[slices.length - 1].index;
  }

  function triggerWheelSpin() {
    const profile = getCurrentProfile();
    if (isWheelSpinning) return;
    if (profile.wheelItems.length < 2) {
      showToast('Add at least 2 options to spin');
      return;
    }
    isWheelSpinning = true;
    wheelVelocity = 0.38 + Math.random() * 0.24;
    lastTickSliceIndex = getCurrentPointerSliceIndex();
    document.getElementById('wheelWinnerText').textContent = 'Spinning...';
    document.getElementById('wheelWinnerSub').textContent = 'Good luck!';
    requestAnimationFrame(stepWheelAnimation);
  }

  function stepWheelAnimation() {
    if (!isWheelSpinning) return;
    wheelAngle = (wheelAngle + wheelVelocity) % (Math.PI * 2);
    wheelVelocity *= 0.986;

    const currentSlice = getCurrentPointerSliceIndex();
    if (currentSlice !== lastTickSliceIndex && currentSlice !== -1) {
      lastTickSliceIndex = currentSlice;
      pointerDeflection = -0.38;
      sound.playWheelTick(0.92 + Math.min(0.4, wheelVelocity));
    }
    pointerDeflection *= 0.78;

    drawWheel();

    if (wheelVelocity < 0.0018) {
      isWheelSpinning = false;
      wheelVelocity = 0;
      pointerDeflection = 0;
      drawWheel();
      finalizeWheelWinner();
    } else {
      requestAnimationFrame(stepWheelAnimation);
    }
  }

  function finalizeWheelWinner() {
    const profile = getCurrentProfile();
    const winIdx = getCurrentPointerSliceIndex();
    if (winIdx < 0 || !profile.wheelItems[winIdx]) return;

    const slices = getSliceAngles(profile.wheelItems);
    const winSlice = slices[winIdx];
    const winner = winSlice.item;

    document.getElementById('wheelWinnerText').textContent = winner.text;
    document.getElementById('wheelWinnerSub').textContent =
      winner.weight > 1 ? `Weighted ${winner.weight}x (${winSlice.pct}% odds)` : `Selected (${winSlice.pct}% odds)`;

    sound.playWinChime();
    launchConfetti();
    if (navigator.vibrate) navigator.vibrate([40, 30, 60]);

    profile.wheelHistory.unshift({
      text: winner.text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    if (profile.wheelHistory.length > 20) profile.wheelHistory.pop();

    if (document.getElementById('eliminateWinnerToggle').checked) {
      const [removed] = profile.wheelItems.splice(winIdx, 1);
      eliminatedStack.push(removed);
      showToast(`Eliminated "${winner.text}"`);
    }

    saveAppState();
    renderWheelControls();
    drawWheel();
  }

  function renderWheelControls() {
    const profile = getCurrentProfile();
    const items = profile.wheelItems;
    const slices = getSliceAngles(items);

    document.getElementById('wheelItemCount').textContent = items.length;

    // Restore Eliminated button visibility
    const restoreBtn = document.getElementById('restoreEliminatedBtn');
    document.getElementById('eliminatedCountText').textContent = eliminatedStack.length;
    restoreBtn.classList.toggle('hidden', eliminatedStack.length === 0);

    // Preset Chips
    const presetBar = document.getElementById('wheelPresetBar');
    presetBar.innerHTML = '';

    Object.entries(DEFAULT_PRESETS).forEach(([presetName, list]) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'preset-chip';
      chip.textContent = presetName;
      chip.addEventListener('click', () => {
        if (isWheelSpinning) return;
        profile.wheelItems = list.map((x) => ({ ...x }));
        eliminatedStack = [];
        saveAppState();
        renderWheelControls();
        drawWheel();
        sound.playPop();
        showToast(`Loaded "${presetName}"`);
      });
      presetBar.appendChild(chip);
    });

    Object.entries(profile.customPresets).forEach(([presetName, list]) => {
      const chip = document.createElement('div');
      chip.className = 'preset-chip';

      const loadSpan = document.createElement('span');
      loadSpan.textContent = presetName;
      loadSpan.addEventListener('click', () => {
        if (isWheelSpinning) return;
        profile.wheelItems = normalizeSliceList(list);
        eliminatedStack = [];
        saveAppState();
        renderWheelControls();
        drawWheel();
        sound.playPop();
        showToast(`Loaded "${presetName}"`);
      });

      const delSpan = document.createElement('span');
      delSpan.className = 'preset-del';
      delSpan.textContent = '×';
      delSpan.title = 'Delete custom preset';
      delSpan.addEventListener('click', (e) => {
        e.stopPropagation();
        delete profile.customPresets[presetName];
        saveAppState();
        renderWheelControls();
        showToast(`Deleted "${presetName}"`);
      });

      chip.appendChild(loadSpan);
      chip.appendChild(delSpan);
      presetBar.appendChild(chip);
    });

    // Slices List
    const listEl = document.getElementById('wheelItemsList');
    listEl.innerHTML = '';
    slices.forEach((s) => {
      const li = document.createElement('li');
      li.className = 'slice-item';
      const colorDot = WHEEL_PALETTE[s.index % WHEEL_PALETTE.length];

      const left = document.createElement('div');
      left.className = 'slice-left';
      left.innerHTML = `
        <span class="slice-dot" style="background:${colorDot}"></span>
        <span class="slice-name">${escapeHTML(s.item.text)}</span>
      `;

      const right = document.createElement('div');
      right.className = 'slice-right';

      const weightBtn = document.createElement('button');
      weightBtn.type = 'button';
      weightBtn.className = 'weight-pill';
      weightBtn.textContent = `${s.item.weight}x`;
      weightBtn.title = 'Cycle weight (1x to 5x)';
      weightBtn.addEventListener('click', () => {
        if (isWheelSpinning) return;
        s.item.weight = (s.item.weight % 5) + 1;
        saveAppState();
        renderWheelControls();
        drawWheel();
        sound.playPop();
      });

      const pctSpan = document.createElement('span');
      pctSpan.className = 'pct-tag';
      pctSpan.textContent = `${s.pct}%`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-x';
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => {
        if (isWheelSpinning) return;
        profile.wheelItems.splice(s.index, 1);
        saveAppState();
        renderWheelControls();
        drawWheel();
      });

      right.appendChild(weightBtn);
      right.appendChild(pctSpan);
      right.appendChild(removeBtn);

      li.appendChild(left);
      li.appendChild(right);
      listEl.appendChild(li);
    });

    // Sync bulk textarea
    document.getElementById('bulkWheelTextarea').value = items
      .map((item) => (item.weight > 1 ? `${item.text} *${item.weight}` : item.text))
      .join('\n');

    // History List
    const histEl = document.getElementById('wheelHistoryList');
    histEl.innerHTML = '';
    if (profile.wheelHistory.length === 0) {
      histEl.innerHTML = '<li class="card-sub">No spins recorded yet.</li>';
    } else {
      profile.wheelHistory.forEach((entry) => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `<span style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHTML(entry.text)}</span><span class="card-sub" style="flex-shrink:0;">${entry.time}</span>`;
        histEl.appendChild(li);
      });
    }
  }

  document.getElementById('addWheelItemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (isWheelSpinning) return;
    const input = document.getElementById('newWheelItemInput');
    const weight = Number(document.getElementById('newWheelWeightSelect').value) || 1;
    const val = input.value.trim();
    if (!val) return;
    getCurrentProfile().wheelItems.push({ text: val, weight });
    input.value = '';
    document.getElementById('newWheelWeightSelect').value = '1';
    saveAppState();
    renderWheelControls();
    drawWheel();
    sound.playPop();
  });

  document.getElementById('toggleBulkWheelBtn').addEventListener('click', () => {
    document.getElementById('bulkWheelBox').classList.toggle('hidden');
  });

  document.getElementById('applyBulkWheelBtn').addEventListener('click', () => {
    if (isWheelSpinning) return;
    const lines = document.getElementById('bulkWheelTextarea').value
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const match = line.match(/^(.*?)\s*\*([1-5])$/);
        if (match) {
          return { text: match[1].trim(), weight: Number(match[2]) };
        }
        return { text: line, weight: 1 };
      });
    getCurrentProfile().wheelItems = lines;
    eliminatedStack = [];
    saveAppState();
    renderWheelControls();
    drawWheel();
    sound.playPop();
    showToast(`Updated ${lines.length} slices`);
  });

  document.getElementById('restoreEliminatedBtn').addEventListener('click', () => {
    if (isWheelSpinning || eliminatedStack.length === 0) return;
    const profile = getCurrentProfile();
    profile.wheelItems.push(...eliminatedStack);
    const count = eliminatedStack.length;
    eliminatedStack = [];
    saveAppState();
    renderWheelControls();
    drawWheel();
    sound.playPop();
    showToast(`Restored ${count} eliminated option(s)`);
  });

  document.getElementById('shuffleWheelItemsBtn').addEventListener('click', () => {
    if (isWheelSpinning) return;
    fisherYatesShuffle(getCurrentProfile().wheelItems);
    saveAppState();
    renderWheelControls();
    drawWheel();
    sound.playPop();
  });

  document.getElementById('clearWheelItemsBtn').addEventListener('click', () => {
    if (isWheelSpinning) return;
    getCurrentProfile().wheelItems = [];
    eliminatedStack = [];
    saveAppState();
    renderWheelControls();
    drawWheel();
  });

  document.getElementById('saveCustomPresetBtn').addEventListener('click', () => {
    const profile = getCurrentProfile();
    if (profile.wheelItems.length === 0) {
      showToast('Add options before saving a preset');
      return;
    }
    const presetName = `My Wheel ${Object.keys(profile.customPresets).length + 1}`;
    profile.customPresets[presetName] = profile.wheelItems.map((x) => ({ ...x }));
    saveAppState();
    renderWheelControls();
    showToast(`Saved "${presetName}"`);
  });

  document.getElementById('clearWheelHistoryBtn').addEventListener('click', () => {
    getCurrentProfile().wheelHistory = [];
    saveAppState();
    renderWheelControls();
  });

  document.getElementById('wheelSpinCenterBtn').addEventListener('click', triggerWheelSpin);
  document.getElementById('spinWheelMainBtn').addEventListener('click', triggerWheelSpin);
  wheelCanvas.addEventListener('click', triggerWheelSpin);

  /* ========================================================================
     7. TAB 2: 3D COIN, 3D DICE, RANDOM NUMBER & POLYHEDRAL DICE
     ======================================================================== */
  let coinRotationY = 0;
  let isCoinFlipping = false;

  function flipCoin() {
    if (isCoinFlipping) return;
    isCoinFlipping = true;
    sound.playCoinFlip();

    const coinEl = document.getElementById('coinObject');
    const labelEl = document.getElementById('coinResultLabel');
    labelEl.textContent = 'Flipping...';

    coinEl.classList.remove('coin-hopping');
    void coinEl.offsetWidth;
    coinEl.classList.add('coin-hopping');

    const isHeads = Math.random() < 0.5;
    const baseSpins = 1800;
    const currentMod = coinRotationY % 360;
    const targetOffset = isHeads ? (360 - currentMod) % 360 : (540 - currentMod) % 360;
    coinRotationY += baseSpins + targetOffset;
    coinEl.style.transform = `rotateY(${coinRotationY}deg)`;

    setTimeout(() => {
      isCoinFlipping = false;
      const stats = getCurrentProfile().coinStats;
      const side = isHeads ? 'HEADS' : 'TAILS';
      if (stats.lastSide === side) {
        stats.streak = (stats.streak || 0) + 1;
      } else {
        stats.streak = 1;
        stats.lastSide = side;
      }

      if (isHeads) {
        stats.heads += 1;
        labelEl.textContent = 'HEADS (Gold)';
      } else {
        stats.tails += 1;
        labelEl.textContent = 'TAILS (Silver)';
      }
      saveAppState();
      renderCoinStats();
    }, 1580);
  }

  function renderCoinStats() {
    const stats = getCurrentProfile().coinStats;
    document.getElementById('headsCountText').textContent = stats.heads;
    document.getElementById('tailsCountText').textContent = stats.tails;
    const streakLabel = stats.lastSide ? `${stats.streak}x ${stats.lastSide}` : '0';
    document.getElementById('coinStreakText').textContent = `Current Streak: ${streakLabel}`;
  }

  document.getElementById('flipCoinBtn').addEventListener('click', flipCoin);
  document.getElementById('coinObject').addEventListener('click', flipCoin);
  document.getElementById('resetCoinStatsBtn').addEventListener('click', () => {
    getCurrentProfile().coinStats = { heads: 0, tails: 0, streak: 0, lastSide: null };
    saveAppState();
    renderCoinStats();
    document.getElementById('coinResultLabel').textContent = 'Ready to Flip';
  });

  /* --- 3D IVORY DICE --- */
  const DICE_PIP_LAYOUTS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  const DICE_FACE_ROTATIONS = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: -90 },
    3: { x: -90, y: 0 },
    4: { x: 90, y: 0 },
    5: { x: 0, y: 90 },
    6: { x: 0, y: 180 }
  };

  let diceSpinsAccumulator = [0, 0, 0, 0, 0, 0];

  function buildDiceFaceHTML(faceNum) {
    const activeCells = DICE_PIP_LAYOUTS[faceNum];
    let gridHTML = '';
    for (let cell = 0; cell < 9; cell++) {
      if (activeCells.includes(cell)) {
        const redClass = faceNum === 1 ? 'pip-red' : '';
        gridHTML += `<span class="pip ${redClass}"></span>`;
      } else {
        gridHTML += '<span></span>';
      }
    }
    return `<div class="dice-face face-${faceNum}">${gridHTML}</div>`;
  }

  function renderDiceArena(values = null) {
    const profile = getCurrentProfile();
    const count = profile.diceCount || 2;
    const arena = document.getElementById('diceArena');

    document.querySelectorAll('.dice-count-btn').forEach((btn) => {
      const btnCount = Number(btn.getAttribute('data-dice-count'));
      btn.classList.toggle('active-dice', btnCount === count);
    });

    if (arena.children.length !== count) {
      arena.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const stage = document.createElement('div');
        stage.className = 'dice-stage';
        const cube = document.createElement('div');
        cube.className = 'dice-cube';
        cube.innerHTML = [1, 2, 3, 4, 5, 6].map(buildDiceFaceHTML).join('');
        stage.appendChild(cube);
        arena.appendChild(stage);
      }
    }

    const currentValues = values || Array(count).fill(6);
    let sum = 0;

    Array.from(arena.children).forEach((stage, idx) => {
      const val = currentValues[idx] || 6;
      sum += val;
      const cube = stage.querySelector('.dice-cube');
      const rot = DICE_FACE_ROTATIONS[val];
      if (values) {
        diceSpinsAccumulator[idx] += 720;
        stage.classList.remove('dice-bouncing');
        void stage.offsetWidth;
        stage.classList.add('dice-bouncing');
      }
      const extra = diceSpinsAccumulator[idx];
      cube.style.transform = `rotateX(${rot.x + extra}deg) rotateY(${rot.y + extra}deg)`;
    });

    document.getElementById('diceTotalText').textContent = sum;
    renderDiceHistory();
  }

  function rollDice() {
    const profile = getCurrentProfile();
    const count = profile.diceCount || 2;
    sound.playDiceRoll();

    const rolled = [];
    for (let i = 0; i < count; i++) {
      rolled.push(Math.floor(Math.random() * 6) + 1);
    }

    renderDiceArena(rolled);
    const sum = rolled.reduce((a, b) => a + b, 0);
    profile.diceHistory.unshift(`[${rolled.join(' + ')}] = ${sum}`);
    if (profile.diceHistory.length > 10) profile.diceHistory.pop();
    saveAppState();
    renderDiceHistory();
  }

  function renderDiceHistory() {
    const hist = getCurrentProfile().diceHistory || [];
    const container = document.getElementById('diceHistoryList');
    container.innerHTML = '';
    if (hist.length === 0) {
      container.innerHTML = '<span class="card-sub">No rolls yet.</span>';
      return;
    }
    hist.forEach((item) => {
      const badge = document.createElement('span');
      badge.className = 'roll-badge';
      badge.textContent = item;
      container.appendChild(badge);
    });
  }

  document.querySelectorAll('.dice-count-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      getCurrentProfile().diceCount = Number(btn.getAttribute('data-dice-count'));
      saveAppState();
      renderDiceArena();
      sound.playPop();
    });
  });

  document.getElementById('rollDiceBtn').addEventListener('click', rollDice);
  document.getElementById('clearDiceHistoryBtn').addEventListener('click', () => {
    getCurrentProfile().diceHistory = [];
    saveAppState();
    renderDiceHistory();
  });

  /* --- RANDOM NUMBER RANGE & POLYHEDRAL DICE --- */
  let rngDrawnSet = new Set();

  function getRngRange() {
    let min = Math.floor(Number(document.getElementById('rngMinInput').value));
    let max = Math.floor(Number(document.getElementById('rngMaxInput').value));
    if (Number.isNaN(min)) min = 1;
    if (Number.isNaN(max)) max = 100;
    if (min > max) [min, max] = [max, min];
    return { min, max, total: max - min + 1 };
  }

  function updateRngRemaining() {
    const { min, max, total } = getRngRange();
    if (total > 10000) {
      document.getElementById('rngRemainingText').textContent = 'Large range';
      return;
    }
    let used = 0;
    rngDrawnSet.forEach((n) => {
      if (n >= min && n <= max) used++;
    });
    document.getElementById('rngRemainingText').textContent = `${Math.max(0, total - used)} left`;
  }

  document.getElementById('rngMinInput').addEventListener('change', () => {
    rngDrawnSet.clear();
    updateRngRemaining();
  });

  document.getElementById('rngMaxInput').addEventListener('change', () => {
    rngDrawnSet.clear();
    updateRngRemaining();
  });

  document.getElementById('rngResetPoolBtn').addEventListener('click', () => {
    rngDrawnSet.clear();
    document.getElementById('rngResultText').textContent = '—';
    updateRngRemaining();
    sound.playPop();
    showToast('Number pool reset');
  });

  document.getElementById('rngDrawBtn').addEventListener('click', () => {
    const { min, max, total } = getRngRange();
    const noRepeat = document.getElementById('rngNoRepeatToggle').checked;

    if (noRepeat && total <= 10000) {
      const available = [];
      for (let n = min; n <= max; n++) {
        if (!rngDrawnSet.has(n)) available.push(n);
      }
      if (available.length === 0) {
        showToast('All numbers drawn! Tap Reset Pool');
        return;
      }
      const picked = available[Math.floor(Math.random() * available.length)];
      rngDrawnSet.add(picked);
      document.getElementById('rngResultText').textContent = picked;
    } else {
      const picked = Math.floor(Math.random() * total) + min;
      document.getElementById('rngResultText').textContent = picked;
    }

    updateRngRemaining();
    sound.playPop();
  });

  document.querySelectorAll('.poly-dice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sides = Number(btn.getAttribute('data-sides'));
      const roll = Math.floor(Math.random() * sides) + 1;
      document.getElementById('polyResultText').textContent = roll;
      const tag = roll === sides ? ' (MAX!)' : roll === 1 ? ' (Min)' : '';
      document.getElementById('polyDetailText').textContent = `Rolled D${sides}: ${roll}${tag}`;
      sound.playDiceRoll();
    });
  });

  /* ========================================================================
     8. TAB 3: TEAMS, TURN ORDER & INTERACTIVE KNOCKOUT BRACKET
     ======================================================================== */
  let teamMode = 'teams'; // 'teams' | 'turns' | 'bracket'
  let lastGeneratedResultText = '';
  let bracketRounds = [];

  const TEAM_COLORS = [
    { name: 'Crimson Squad', bg: '#e11d48' },
    { name: 'Amber Squad', bg: '#d97706' },
    { name: 'Emerald Squad', bg: '#059669' },
    { name: 'Cobalt Squad', bg: '#2563eb' },
    { name: 'Violet Squad', bg: '#7c3aed' },
    { name: 'Teal Squad', bg: '#0d9488' }
  ];

  function renderPlayersRoster() {
    const players = getCurrentProfile().players;
    document.getElementById('playerCountText').textContent = players.length;
    const container = document.getElementById('playersChipContainer');
    container.innerHTML = '';

    if (players.length === 0) {
      container.innerHTML = '<span class="card-sub">No players added yet.</span>';
      return;
    }

    players.forEach((name, idx) => {
      const chip = document.createElement('span');
      chip.className = 'player-chip';
      chip.innerHTML = `<span>${escapeHTML(name)}</span>`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'remove-x';
      del.textContent = '×';
      del.addEventListener('click', () => {
        players.splice(idx, 1);
        saveAppState();
        renderPlayersRoster();
      });
      chip.appendChild(del);
      container.appendChild(chip);
    });
  }

  document.getElementById('addPlayerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newPlayerInput');
    const val = input.value.trim();
    if (!val) return;
    getCurrentProfile().players.push(val);
    input.value = '';
    saveAppState();
    renderPlayersRoster();
    sound.playPop();
  });

  document.getElementById('loadSamplePlayersBtn').addEventListener('click', () => {
    getCurrentProfile().players = ['Aarav', 'Diya', 'Rohan', 'Meera', 'Kabir', 'Ananya'];
    saveAppState();
    renderPlayersRoster();
    sound.playPop();
  });

  document.getElementById('clearPlayersBtn').addEventListener('click', () => {
    getCurrentProfile().players = [];
    saveAppState();
    renderPlayersRoster();
  });

  document.querySelectorAll('.team-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      teamMode = btn.getAttribute('data-team-mode');
      document.querySelectorAll('.team-mode-btn').forEach((b) => {
        b.classList.toggle('active-mode', b.getAttribute('data-team-mode') === teamMode);
      });
      document.getElementById('teamOptionsGroup').classList.toggle('hidden', teamMode !== 'teams');
      sound.playPop();
    });
  });

  function buildInitialBracket(shuffledPlayers) {
    bracketRounds = [];
    const round1 = [];
    for (let i = 0; i < shuffledPlayers.length; i += 2) {
      const p1 = shuffledPlayers[i];
      const p2 = shuffledPlayers[i + 1] || null;
      round1.push({
        p1,
        p2,
        winner: p2 === null ? p1 : null
      });
    }
    bracketRounds.push(round1);
    advanceBracketIfReady();
  }

  function advanceBracketIfReady() {
    const currentRound = bracketRounds[bracketRounds.length - 1];
    if (!currentRound) return;
    const allDecided = currentRound.every((m) => m.winner !== null);
    if (!allDecided || currentRound.length <= 1) return;

    const winners = currentRound.map((m) => m.winner);
    const nextRound = [];
    for (let i = 0; i < winners.length; i += 2) {
      const p1 = winners[i];
      const p2 = winners[i + 1] || null;
      nextRound.push({
        p1,
        p2,
        winner: p2 === null ? p1 : null
      });
    }
    bracketRounds.push(nextRound);
    advanceBracketIfReady();
  }

  function renderBracket() {
    const container = document.getElementById('teamResultsContainer');
    container.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'bracket-wrap';

    const lines = ['Knockout Bracket:'];

    bracketRounds.forEach((matches, rIdx) => {
      const roundBox = document.createElement('div');
      roundBox.className = 'bracket-round';
      const isFinal = matches.length === 1 && bracketRounds.length > 1;
      const title = isFinal ? 'Championship Final' : `Round ${rIdx + 1}`;
      lines.push(`-- ${title} --`);

      roundBox.innerHTML = `<span class="section-label">${title}</span>`;
      const grid = document.createElement('div');
      grid.className = 'bracket-matches';

      matches.forEach((match) => {
        const box = document.createElement('div');
        box.className = 'match-box';

        const isLatestRound = rIdx === bracketRounds.length - 1;
        [match.p1, match.p2].forEach((player) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'match-player-btn';

          if (!player) {
            btn.textContent = 'BYE (Auto-Advance)';
            btn.disabled = true;
          } else {
            const isWin = match.winner === player;
            if (isWin) btn.classList.add('match-winner');
            btn.innerHTML = `<span>${escapeHTML(player)}</span><span>${isWin ? 'WIN' : ''}</span>`;
            btn.disabled = !isLatestRound || match.p2 === null;

            btn.addEventListener('click', () => {
              match.winner = player;
              sound.playPop();
              advanceBracketIfReady();
              renderBracket();
            });
          }
          box.appendChild(btn);
        });

        lines.push(`${match.p1} vs ${match.p2 || 'BYE'} -> Winner: ${match.winner || 'TBD'}`);
        grid.appendChild(box);
      });

      roundBox.appendChild(grid);
      wrap.appendChild(roundBox);
    });

    const lastRound = bracketRounds[bracketRounds.length - 1];
    if (lastRound && lastRound.length === 1 && lastRound[0].winner) {
      const champ = lastRound[0].winner;
      const banner = document.createElement('div');
      banner.className = 'champion-banner';
      banner.innerHTML = `
        <span class="section-label">Tournament Champion</span>
        <p class="winner-text">${escapeHTML(champ)}</p>
      `;
      wrap.appendChild(banner);
      lines.push(`Champion: ${champ}`);
      sound.playWinChime();
      launchConfetti();
    }

    lastGeneratedResultText = lines.join('\n');
    container.appendChild(wrap);
  }

  document.getElementById('generateTeamsBtn').addEventListener('click', () => {
    const players = [...getCurrentProfile().players];
    if (players.length < 2) {
      showToast('Add at least 2 players first');
      return;
    }
    fisherYatesShuffle(players);
    sound.playWinChime();

    const container = document.getElementById('teamResultsContainer');
    const heading = document.getElementById('teamResultsHeading');
    const sub = document.getElementById('teamResultsSub');
    container.innerHTML = '';

    if (teamMode === 'bracket') {
      heading.textContent = '1v1 Knockout Bracket';
      sub.textContent = 'Tap a player in each match to advance the winner';
      buildInitialBracket(players);
      renderBracket();
      return;
    }

    if (teamMode === 'turns') {
      heading.textContent = 'Random Turn Sequence';
      sub.textContent = 'Fair Fisher-Yates order';
      const lines = [];
      players.forEach((player, idx) => {
        lines.push(`#${idx + 1} - ${player}`);
        const card = document.createElement('div');
        card.className = 'turn-card';
        card.innerHTML = `
          <span class="turn-rank">${idx + 1}</span>
          <span style="font-weight:700;font-size:0.9rem;">${escapeHTML(player)}</span>
        `;
        container.appendChild(card);
      });
      lastGeneratedResultText = 'Turn Order:\n' + lines.join('\n');
    } else {
      const numTeams = Math.min(Number(document.getElementById('numTeamsSelect').value), players.length);
      const withCaptains = document.getElementById('assignCaptainsToggle').checked;
      heading.textContent = `${numTeams} Balanced Teams`;
      sub.textContent = withCaptains ? 'First member crowned Team Captain' : 'Fair Fisher-Yates shuffle';

      const buckets = Array.from({ length: numTeams }, () => []);
      players.forEach((player, idx) => {
        buckets[idx % numTeams].push(player);
      });

      const textSummary = [];
      buckets.forEach((members, tIdx) => {
        const theme = TEAM_COLORS[tIdx % TEAM_COLORS.length];
        textSummary.push(`${theme.name}: ${members.join(', ')}`);

        const card = document.createElement('div');
        card.className = 'team-card';
        card.style.borderColor = theme.bg;
        card.innerHTML = `
          <div class="card-header-row" style="margin-bottom:0;">
            <span class="team-badge" style="background:${theme.bg}">${theme.name}</span>
            <span class="card-sub">${members.length} members</span>
          </div>
          <ul class="team-member-list">
            ${members
              .map(
                (m, mIdx) => `
              <li class="team-member-row">
                <span>${escapeHTML(m)}</span>
                ${withCaptains && mIdx === 0 ? '<span class="captain-tag">Captain</span>' : ''}
              </li>`
              )
              .join('')}
          </ul>
        `;
        container.appendChild(card);
      });
      lastGeneratedResultText = textSummary.join('\n');
    }
  });

  document.getElementById('copyTeamsBtn').addEventListener('click', () => {
    if (!lastGeneratedResultText) {
      showToast('Generate a lineup first');
      return;
    }
    const temp = document.createElement('textarea');
    temp.value = lastGeneratedResultText;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    showToast('Copied results to clipboard');
  });

  /* ========================================================================
     9. TAB 4: YES / NO / MAYBE DECISION ORACLE
     ======================================================================== */
  let oracleMode = 'classic';
  let isOracleFlipping = false;

  const ORACLE_RESPONSES = {
    classic: [
      { answer: 'YES', sub: 'Clear green light — go ahead.' },
      { answer: 'NO', sub: 'Hold off for now and reconsider.' },
      { answer: 'MAYBE', sub: 'Gather one more detail before deciding.' },
      { answer: 'DEFINITELY YES', sub: 'Strong momentum in your favor.' },
      { answer: 'NOT TODAY', sub: 'Better timing is just around the corner.' }
    ],
    detailed: [
      { answer: 'GO FOR IT NOW', sub: 'Taking action right away beats overthinking.' },
      { answer: 'SLEEP ON IT', sub: 'Revisit this choice tomorrow morning.' },
      { answer: 'ASK FAMILY FIRST', sub: 'A quick second opinion will make it easy.' },
      { answer: 'TAKE THE SIMPLE OPTION', sub: 'Keep things stress-free and straightforward.' },
      { answer: 'FLIP A COIN TO TEST', sub: 'Notice what you hope for while it spins.' },
      { answer: 'SAVE YOUR ENERGY', sub: 'Skip it today and focus on what matters.' }
    ]
  };

  function consultOracle() {
    if (isOracleFlipping) return;
    isOracleFlipping = true;
    sound.playPop();

    const card = document.getElementById('oracleCard');
    const question = document.getElementById('oracleQuestionInput').value.trim();
    card.classList.remove('flipped');

    setTimeout(() => {
      const pool = ORACLE_RESPONSES[oracleMode];
      const pick = pool[Math.floor(Math.random() * pool.length)];

      document.getElementById('oracleAnswerText').textContent = pick.answer;
      document.getElementById('oracleSubtext').textContent = pick.sub;
      card.classList.add('flipped');
      sound.playWinChime();

      const profile = getCurrentProfile();
      profile.oracleHistory.unshift({
        question: question || 'General Decision',
        answer: pick.answer
      });
      if (profile.oracleHistory.length > 15) profile.oracleHistory.pop();
      saveAppState();
      renderOracleHistory();
      isOracleFlipping = false;
    }, 260);
  }

  function renderOracleHistory() {
    const list = getCurrentProfile().oracleHistory || [];
    const ul = document.getElementById('oracleHistoryList');
    ul.innerHTML = '';
    if (list.length === 0) {
      ul.innerHTML = '<li class="card-sub">No questions asked yet.</li>';
      return;
    }
    list.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'history-item';
      li.innerHTML = `
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHTML(item.question)}</span>
        <span class="oracle-pill-tag">${escapeHTML(item.answer)}</span>
      `;
      ul.appendChild(li);
    });
  }

  document.querySelectorAll('.oracle-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      oracleMode = btn.getAttribute('data-oracle-mode');
      document.querySelectorAll('.oracle-mode-btn').forEach((b) => {
        b.classList.toggle('active-mode', b.getAttribute('data-oracle-mode') === oracleMode);
      });
      document.getElementById('oracleCard').classList.remove('flipped');
      sound.playPop();
    });
  });

  document.getElementById('askOracleBtn').addEventListener('click', consultOracle);
  document.getElementById('oracleCard').addEventListener('click', consultOracle);
  document.getElementById('clearOracleHistoryBtn').addEventListener('click', () => {
    getCurrentProfile().oracleHistory = [];
    saveAppState();
    renderOracleHistory();
  });

  /* ========================================================================
     10. UTILITIES & BOOTSTRAP
     ======================================================================== */
  function fisherYatesShuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncAllViewsFromProfile() {
    const active = getCurrentProfile();
    document.getElementById('activeProfileName').textContent = active.name;
    document.getElementById('activeProfileAvatar').textContent = active.name.charAt(0).toUpperCase();
    renderWheelControls();
    drawWheel();
    renderCoinStats();
    renderDiceArena();
    updateRngRemaining();
    renderPlayersRoster();
    renderOracleHistory();
  }

  window.addEventListener('resize', resizeWheelCanvas);

  window.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    applySoundState();
    syncAllViewsFromProfile();
    resizeWheelCanvas();
  });
})();
