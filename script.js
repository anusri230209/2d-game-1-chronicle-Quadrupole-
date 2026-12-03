(() => {
  'use strict';

  const canvas = document.querySelector('#particle-field');
  const context = canvas?.getContext('2d');
  const shell = document.querySelector('.game-shell');
  const gameStage = document.querySelector('.game-stage');
  const introView = document.querySelector('#intro-view');
  const menuView = document.querySelector('#menu-view');
  const screens = [...document.querySelectorAll('.screen-view')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const settingsKey = 'illuminated-quadarpole-settings';
  const progressKey = 'illuminated-quadarpole-progress';
  const TOTAL_LEVELS = 7;
  const levelNames = {
    1: 'NEON AWAKENING',
    2: 'CRYSTAL CAVERN',
    3: 'ELECTRIC MAZE',
    4: 'GRAVITY SHIFT',
    5: 'LASER STORM',
    6: 'QUANTUM CHAOS',
    7: 'FINAL DIMENSION'
  };
  const achievementCatalog = [
    { id: 'first-signal', icon: '✦', title: 'FIRST SIGNAL', desc: 'Complete Level 1' },
    { id: 'crystal-seeker', icon: '◈', title: 'CRYSTAL MASTER', desc: 'Collect every crystal in a level' },
    { id: 'untouched', icon: '♥', title: 'PURE RESONANCE', desc: 'Complete a level with all 3 lives' },
    { id: 'dash-flow', icon: '⚡', title: 'VELOCITY SURGE', desc: 'Use Dash during a completed level' },
    { id: 'midpoint', icon: '◎', title: 'GRAVITY BREAKER', desc: 'Unlock Level 4' },
    { id: 'storm-breaker', icon: '★', title: 'STORM SURVIVOR', desc: 'Complete Level 5' },
    { id: 'campaign-master', icon: '♛', title: 'QUADARPOLE LEGEND', desc: 'Complete all 7 levels' }
  ];
  const tutorialSteps = [
    {
      kicker: '01 · FOUR-POLE FIELDS',
      title: 'Alternate Quadrupole Fields',
      description: 'Click any Parchment-Seal Quadrupole (or press Q) to alternate its four-pole electric field (+ / -). Focused fields pull drifting ions tightly down the winding tube.',
      visual: 'controls',
      subtitle: 'Watch the live dotted trajectory bend when poles flip.'
    },
    {
      kicker: '02 · MIRROR SWITCHES',
      title: 'Rotate Mirrors 45 Degrees',
      description: 'Click any Mirror Switch (or press E) to rotate linked mirror panels by 45 degrees and reflect glowing ions smoothly around bends in the manuscript tube.',
      visual: 'goal',
      subtitle: 'Align mirrors to steer ions down every corridor turn.'
    },
    {
      kicker: '03 · MARGINALIA INK',
      title: 'Avoid Fading Marginalia Ink',
      description: 'Dark crimson marginalia ink pulses along the tube margins—wait for it to fade translucent (or Shift Phase-Boost) before your ion crosses, and keep inside the glass tube walls.',
      visual: 'obstacles',
      subtitle: 'Fading ink clears safely when its contour dims.'
    },
    {
      kicker: '04 · FOCUS & RESTORE',
      title: 'Collect Crystals & Seal the Tube',
      description: 'Focus ions through glowing Resonance Crystals into the Collector Seal to reach 100% Signal across 7 chambers. In Level 7, channel focused ions into the Hyperion Core!',
      visual: 'energy',
      subtitle: 'Complete all 7 illuminated chambers to win.'
    }
  ];
  const levelHints = {
    1: ['Flip the Parchment Seal to Q+ to focus the ion straight toward the corner.', 'Toggle the Mirror Switch once (45°) so the rightward ion bounces straight down to the Collector.'],
    2: ['Set Q1 to Q+ to steady the first turn, then rotate Switch A once (90° → 135°) to bounce UP and RIGHT.', 'Wait for the middle marginalia ink blot to fade before pulsing across to Q2.'],
    3: ['Guide the ion across the top lane into M1 (45°), then toggle Switch B (135° / 45°) to bounce down into the lower seal.', 'Alternate Q2 polarity so the S-bend curves cleanly away from the dark marginalia ink.'],
    4: ['The emitter fires downward: align Switch A to 45° so M1 sends the ion right and M2 sends it down.', 'Flip Q2 to Q+ along the bottom corridor and time the ink fade into the Collector.'],
    5: ['Couple Switch A (135°) for the upper-left ascent, then Switch B to turn right-then-down around the spiral.', 'Alternate all three quadrupole seals so each leg stays centered inside the narrow glass tube.'],
    6: ['Thread both U-bends cleanly: Switch A rotates M1 & M2 to 45°, while Switch B aligns M3 & M4 to 135°.', 'Wait for the pulsing ink margins along the vertical shafts to fade before each ion passes.'],
    7: ['Align Switch A (M1 135°, M2 45°) and Switch B (M3 135°) to channel focused ions upward into the Hyperion Core.', 'Focus 3 resonance ion strikes into the boss seal while dodging ink waves with Shift Phase-Boost!']
  };
  const obstacleLayouts = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
  const chamberLayouts = {
    1: {
      ionsRequired: 2,
      tubeRadiusPct: 14,
      emitter: { x: 14, y: 28, dirX: 1, dirY: 0 },
      collector: { x: 64, y: 80 },
      tubeWaypoints: [{ x: 14, y: 28 }, { x: 64, y: 28 }, { x: 64, y: 80 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 36, y: 28, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.0 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 76, y: 18, mirrorIds: ['M1'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 64, y: 28, angleDeg: 0 }
      ],
      inkZones: [
        { id: 'INK1', x: 64, y: 54, radiusPct: 6.2, speed: 1.5, phase: 0.4 }
      ]
    },
    2: {
      ionsRequired: 2,
      tubeRadiusPct: 13.5,
      emitter: { x: 14, y: 74, dirX: 1, dirY: 0 },
      collector: { x: 86, y: 24 },
      tubeWaypoints: [{ x: 14, y: 74 }, { x: 48, y: 74 }, { x: 48, y: 24 }, { x: 86, y: 24 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 30, y: 74, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.05 },
        { id: 'Q2', label: 'SEAL II', x: 68, y: 24, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.05 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 34, y: 48, mirrorIds: ['M1', 'M2'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 48, y: 74, angleDeg: 90 },
        { id: 'M2', switchId: 'SW1', x: 48, y: 24, angleDeg: 90 }
      ],
      inkZones: [
        { id: 'INK1', x: 48, y: 49, radiusPct: 6.8, speed: 1.8, phase: 0 }
      ]
    },
    3: {
      ionsRequired: 3,
      tubeRadiusPct: 13,
      emitter: { x: 14, y: 24, dirX: 1, dirY: 0 },
      collector: { x: 26, y: 84 },
      tubeWaypoints: [{ x: 14, y: 24 }, { x: 80, y: 24 }, { x: 80, y: 56 }, { x: 26, y: 56 }, { x: 26, y: 84 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 44, y: 24, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.1 },
        { id: 'Q2', label: 'SEAL II', x: 54, y: 56, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.1 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 88, y: 15, mirrorIds: ['M1'] },
        { id: 'SW2', label: 'SWITCH B', x: 14, y: 56, mirrorIds: ['M2', 'M3'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 80, y: 24, angleDeg: 0 },
        { id: 'M2', switchId: 'SW2', x: 80, y: 56, angleDeg: 90 },
        { id: 'M3', switchId: 'SW2', x: 26, y: 56, angleDeg: 0 }
      ],
      inkZones: [
        { id: 'INK1', x: 62, y: 24, radiusPct: 6.4, speed: 1.9, phase: 0.2 },
        { id: 'INK2', x: 38, y: 56, radiusPct: 6.4, speed: 2.0, phase: 2.5 }
      ]
    },
    4: {
      ionsRequired: 3,
      tubeRadiusPct: 12.5,
      emitter: { x: 50, y: 16, dirX: 0, dirY: 1 },
      collector: { x: 22, y: 82 },
      tubeWaypoints: [{ x: 50, y: 16 }, { x: 50, y: 48 }, { x: 84, y: 48 }, { x: 84, y: 82 }, { x: 22, y: 82 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 50, y: 31, axisDeg: 90, polarity: -1, targetPolarity: 1, strength: 1.15 },
        { id: 'Q2', label: 'SEAL II', x: 54, y: 82, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.15 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 68, y: 30, mirrorIds: ['M1', 'M2'] },
        { id: 'SW2', label: 'SWITCH B', x: 91, y: 74, mirrorIds: ['M3'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 50, y: 48, angleDeg: 0 },
        { id: 'M2', switchId: 'SW1', x: 84, y: 48, angleDeg: 0 },
        { id: 'M3', switchId: 'SW2', x: 84, y: 82, angleDeg: 90 }
      ],
      inkZones: [
        { id: 'INK1', x: 67, y: 48, radiusPct: 6.6, speed: 2.1, phase: 0.5 },
        { id: 'INK2', x: 68, y: 82, radiusPct: 6.6, speed: 2.2, phase: 3.1 }
      ]
    },
    5: {
      ionsRequired: 3,
      tubeRadiusPct: 12,
      emitter: { x: 14, y: 52, dirX: 1, dirY: 0 },
      collector: { x: 42, y: 78 },
      tubeWaypoints: [{ x: 14, y: 52 }, { x: 40, y: 52 }, { x: 40, y: 22 }, { x: 74, y: 22 }, { x: 74, y: 78 }, { x: 42, y: 78 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 26, y: 52, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.2 },
        { id: 'Q2', label: 'SEAL II', x: 57, y: 22, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.2 },
        { id: 'Q3', label: 'SEAL III', x: 74, y: 50, axisDeg: 90, polarity: -1, targetPolarity: 1, strength: 1.2 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 24, y: 28, mirrorIds: ['M1', 'M2'] },
        { id: 'SW2', label: 'SWITCH B', x: 88, y: 50, mirrorIds: ['M3', 'M4'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 40, y: 52, angleDeg: 90 },
        { id: 'M2', switchId: 'SW1', x: 40, y: 22, angleDeg: 90 },
        { id: 'M3', switchId: 'SW2', x: 74, y: 22, angleDeg: 0 },
        { id: 'M4', switchId: 'SW2', x: 74, y: 78, angleDeg: 90 }
      ],
      inkZones: [
        { id: 'INK1', x: 40, y: 37, radiusPct: 6.2, speed: 2.3, phase: 0 },
        { id: 'INK2', x: 74, y: 38, radiusPct: 6.2, speed: 2.4, phase: 2.1 },
        { id: 'INK3', x: 58, y: 78, radiusPct: 6.2, speed: 2.3, phase: 4.2 }
      ]
    },
    6: {
      ionsRequired: 3,
      tubeRadiusPct: 11.8,
      emitter: { x: 14, y: 24, dirX: 1, dirY: 0 },
      collector: { x: 88, y: 26 },
      tubeWaypoints: [{ x: 14, y: 24 }, { x: 38, y: 24 }, { x: 38, y: 76 }, { x: 68, y: 76 }, { x: 68, y: 26 }, { x: 88, y: 26 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 26, y: 24, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.25 },
        { id: 'Q2', label: 'SEAL II', x: 38, y: 50, axisDeg: 90, polarity: -1, targetPolarity: 1, strength: 1.25 },
        { id: 'Q3', label: 'SEAL III', x: 68, y: 50, axisDeg: 90, polarity: -1, targetPolarity: 1, strength: 1.25 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 20, y: 52, mirrorIds: ['M1', 'M2'] },
        { id: 'SW2', label: 'SWITCH B', x: 53, y: 48, mirrorIds: ['M3', 'M4'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 38, y: 24, angleDeg: 0 },
        { id: 'M2', switchId: 'SW1', x: 38, y: 76, angleDeg: 0 },
        { id: 'M3', switchId: 'SW2', x: 68, y: 76, angleDeg: 90 },
        { id: 'M4', switchId: 'SW2', x: 68, y: 26, angleDeg: 90 }
      ],
      inkZones: [
        { id: 'INK1', x: 38, y: 37, radiusPct: 6.2, speed: 2.5, phase: 0.4 },
        { id: 'INK2', x: 53, y: 76, radiusPct: 6.4, speed: 2.6, phase: 2.4 },
        { id: 'INK3', x: 68, y: 38, radiusPct: 6.2, speed: 2.5, phase: 4.5 }
      ]
    },
    7: {
      ionsRequired: 3,
      tubeRadiusPct: 12.5,
      emitter: { x: 14, y: 78, dirX: 1, dirY: 0 },
      collector: { x: 50, y: 24 },
      tubeWaypoints: [{ x: 14, y: 78 }, { x: 84, y: 78 }, { x: 84, y: 48 }, { x: 50, y: 48 }, { x: 50, y: 24 }],
      quadrupoles: [
        { id: 'Q1', label: 'SEAL I', x: 34, y: 78, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.3 },
        { id: 'Q2', label: 'SEAL II', x: 64, y: 78, axisDeg: 0, polarity: -1, targetPolarity: 1, strength: 1.3 },
        { id: 'Q3', label: 'SEAL III', x: 50, y: 38, axisDeg: 90, polarity: -1, targetPolarity: 1, strength: 1.35 }
      ],
      switches: [
        { id: 'SW1', label: 'SWITCH A', x: 91, y: 63, mirrorIds: ['M1', 'M2'] },
        { id: 'SW2', label: 'SWITCH B', x: 34, y: 48, mirrorIds: ['M3'] }
      ],
      mirrors: [
        { id: 'M1', switchId: 'SW1', x: 84, y: 78, angleDeg: 90 },
        { id: 'M2', switchId: 'SW1', x: 84, y: 48, angleDeg: 0 },
        { id: 'M3', switchId: 'SW2', x: 50, y: 48, angleDeg: 90 }
      ],
      inkZones: [
        { id: 'INK1', x: 48, y: 78, radiusPct: 6.2, speed: 2.6, phase: 0.7 },
        { id: 'INK2', x: 67, y: 48, radiusPct: 6.2, speed: 2.7, phase: 3.1 }
      ]
    }
  };
  const crystalLayouts = {
    1: [
      { x: 26, y: 31, color: 'cyan', shape: 'shard', points: 100 },
      { x: 48, y: 28, color: 'pink', shape: 'diamond', points: 150 },
      { x: 64, y: 66, color: 'green', shape: 'hex', points: 100 }
    ],
    2: [
      { x: 38, y: 74, color: 'gold', shape: 'diamond', points: 100 },
      { x: 48, y: 38, color: 'purple', shape: 'shard', points: 150 },
      { x: 76, y: 24, color: 'cyan', shape: 'hex', points: 100 }
    ],
    3: [
      { x: 34, y: 24, color: 'green', shape: 'hex', points: 100 },
      { x: 80, y: 40, color: 'pink', shape: 'shard', points: 150 },
      { x: 46, y: 56, color: 'gold', shape: 'diamond', points: 200 }
    ],
    4: [
      { x: 50, y: 39, color: 'cyan', shape: 'diamond', points: 100 },
      { x: 84, y: 65, color: 'purple', shape: 'hex', points: 150 },
      { x: 38, y: 82, color: 'pink', shape: 'shard', points: 200 }
    ],
    5: [
      { x: 32, y: 52, color: 'gold', shape: 'hex', points: 100 },
      { x: 50, y: 22, color: 'green', shape: 'diamond', points: 150 },
      { x: 74, y: 60, color: 'cyan', shape: 'shard', points: 150 },
      { x: 52, y: 78, color: 'pink', shape: 'hex', points: 200 }
    ],
    6: [
      { x: 26, y: 24, color: 'pink', shape: 'shard', points: 100 },
      { x: 38, y: 62, color: 'gold', shape: 'diamond', points: 150 },
      { x: 58, y: 76, color: 'purple', shape: 'hex', points: 200 },
      { x: 78, y: 26, color: 'green', shape: 'shard', points: 200 }
    ],
    7: [
      { x: 34, y: 78, color: 'cyan', shape: 'diamond', points: 150 },
      { x: 84, y: 63, color: 'gold', shape: 'hex', points: 200 },
      { x: 64, y: 48, color: 'purple', shape: 'shard', points: 200 },
      { x: 50, y: 36, color: 'green', shape: 'diamond', points: 250 }
    ]
  };
  const levelAtmospheres = {
    1: { subtitle: 'Flip the parchment seal to Q+ and rotate Mirror A by 45° to focus drifting ions.', challenge: 0.14 },
    2: { subtitle: 'Alternate twin quadrupole seals and time the fading marginalia ink blot.', challenge: 0.28 },
    3: { subtitle: 'Steer drifting ions through the S-bend using Switch A & B 45° mirror panels.', challenge: 0.42 },
    4: { subtitle: 'Channel vertical ion drift around the lower loop while dodging ink surges.', challenge: 0.56 },
    5: { subtitle: 'Focus ions across a 3-seal spiral manifold and staggered fading ink zones.', challenge: 0.70 },
    6: { subtitle: 'Master dual coupled mirror switches through the double-U quadrupole tube.', challenge: 0.86 },
    7: { subtitle: 'Focus Resonance Ions up the final manifold to shatter the Hyperion Core!', challenge: 1 }
  };
  let tutorialStep = 0;
  const defaultSettings = {
    music: true,
    soundEffects: true,
    volume: 35,
    musicVolume: 70,
    effectsVolume: 75,
    vibration: true,
    screenShake: true,
    brightness: 100,
    particles: true,
    motion: !reducedMotion.matches
  };
  let settings = { ...defaultSettings };
  let animationsEnabled = settings.motion && !reducedMotion.matches;
  let introTimer;
  let audioContext = null;
  let musicBus = null;
  let musicTimer = null;
  let musicNoteIndex = 0;
  let activeMusicNotes = new Set();
  let levelCompletionPlayed = false;
  let shakeTimer = 0;
  let damageFlashTimer = 0;
  let hintTimer = 0;
  let lifeLossLocked = false;
  let gameOver = false;
  let isPaused = false;
  let pausedAt = 0;
  let instructionsReturnTarget = 'menu';
  let feedbackToastTimer = 0;
  let quickTipTimer = 0;
  const activeCollisions = new Set();
  const overlappingObstacles = new Set();
  const damagedObstacleContacts = new Set();
  let obstaclePreviousPositions = new WeakMap();
  let feedbackTimer = 0;
  let animationFrame = 0;
  let movementFrame = 0;
  let movementLastTime = 0;
  let worldMotionClock = performance.now();
  let slowMotionUntil = 0;
  let cinematicTimer = 0;
  let levelTransitionTimer = 0;
  let levelAdvanceTimer = 0;
  let scoreCountFrame = 0;
  let victoryFireworksTimer = 0;
  let victoryExitTimer = 0;
  let dashReadyAt = 0;
  let lastDashLabel = '';
  let runScoreAtLevelStart = 0;
  const movementKeys = new Set();
  const touchInput = { x: 0, y: 0, active: false, pointerId: null };
  let cachedObstacles = [];
  let cachedCrystals = [];
  const arenaMetrics = {
    width: 420,
    height: 310,
    playerHalfW: 20,
    playerHalfH: 20,
    playerRadius: 12
  };
  const playerMotion = { x: 0, y: 0, vx: 0, vy: 0, facingX: 1, facingY: 0, dashUntil: 0 };
  const chamberState = {
    level: 1,
    ionsFocused: 0,
    ionsRequired: 2,
    tubeRadiusPct: 14,
    emitter: { x: 14, y: 28, dirX: 1, dirY: 0 },
    collector: { x: 64, y: 80 },
    tubeWaypoints: [],
    quadrupoles: [],
    switches: [],
    mirrors: [],
    inkZones: [],
    ionTrail: [],
    reemitTimer: 0,
    activeSwitchIndex: 0
  };
  const gameState = {
    level: 1,
    score: 0,
    lives: 3,
    hints: 2,
    progress: 0,
    crystalsCollected: 0,
    totalCrystals: 3,
    crystalPointsEarned: 0,
    usedDashInLevel: false
  };
  const vibrationSupported = typeof navigator.vibrate === 'function';

  function createDefaultProgress() {
    return {
      unlockedLevel: 1,
      completedLevels: [],
      bestScores: {},
      bestTotalScore: 0,
      levelStars: {},
      levelCrystals: {},
      achievements: [],
      hasStarted: false,
      seenInstructions: false
    };
  }

  function sanitizeProgress(raw) {
    const base = createDefaultProgress();
    if (!raw || typeof raw !== 'object') return base;

    const validCompleted = Array.isArray(raw.completedLevels)
      ? [...new Set(raw.completedLevels.map((n) => Math.floor(Number(n))).filter((n) => n >= 1 && n <= TOTAL_LEVELS))].sort((a, b) => a - b)
      : [];
    // Never allow a level > 1 to be unlocked unless the preceding level(s) are completed.
    let contiguousCompleted = 0;
    for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl += 1) {
      if (validCompleted.includes(lvl)) contiguousCompleted = lvl;
      else break;
    }
    const maxAllowedUnlock = Math.min(TOTAL_LEVELS, contiguousCompleted + 1);
    const requestedUnlock = Math.floor(Number(raw.unlockedLevel) || 1);
    base.completedLevels = validCompleted.filter((n) => n <= contiguousCompleted);
    base.unlockedLevel = Math.min(maxAllowedUnlock, Math.max(1, requestedUnlock));
    base.hasStarted = Boolean(raw.hasStarted) || base.completedLevels.length > 0 || base.unlockedLevel > 1;
    base.seenInstructions = Boolean(raw.seenInstructions) || base.completedLevels.length > 0 || base.unlockedLevel > 1;
    base.bestTotalScore = Number.isFinite(raw.bestTotalScore) && raw.bestTotalScore > 0 ? Math.floor(raw.bestTotalScore) : 0;

    if (raw.bestScores && typeof raw.bestScores === 'object') {
      for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl += 1) {
        const val = Number(raw.bestScores[String(lvl)]);
        if (Number.isFinite(val) && val > 0) base.bestScores[String(lvl)] = Math.floor(val);
      }
    }
    if (raw.levelStars && typeof raw.levelStars === 'object') {
      for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl += 1) {
        const val = Math.floor(Number(raw.levelStars[String(lvl)]) || 0);
        if (val >= 1 && val <= 3 && base.completedLevels.includes(lvl)) base.levelStars[String(lvl)] = val;
      }
    }
    if (raw.levelCrystals && typeof raw.levelCrystals === 'object') {
      for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl += 1) {
        const val = Math.floor(Number(raw.levelCrystals[String(lvl)]) || 0);
        if (val >= 0 && base.completedLevels.includes(lvl)) base.levelCrystals[String(lvl)] = val;
      }
    }
    const validBadgeIds = new Set(achievementCatalog.map((item) => item.id));
    if (Array.isArray(raw.achievements)) {
      base.achievements = [...new Set(raw.achievements.filter((id) => validBadgeIds.has(id)))];
    }
    return base;
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey) || 'null');
      return sanitizeProgress(saved);
    } catch {
      return createDefaultProgress();
    }
  }

  let progressData = loadProgress();

  function saveProgress() {
    try {
      localStorage.setItem(progressKey, JSON.stringify(progressData));
    } catch {
      // Progression still functions for this session if storage is unavailable.
    }
  }

  function isLevelUnlocked(level) {
    const n = Math.floor(Number(level) || 1);
    return n >= 1 && n <= TOTAL_LEVELS && (n === 1 || n <= progressData.unlockedLevel);
  }

  try {
    const savedSettings = JSON.parse(localStorage.getItem(settingsKey) || '{}');
    settings = { ...defaultSettings };
    for (const key of ['music', 'soundEffects', 'vibration', 'screenShake', 'particles', 'motion']) {
      if (typeof savedSettings[key] === 'boolean') settings[key] = savedSettings[key];
    }
    if (Number.isFinite(savedSettings.volume)) settings.volume = Math.min(100, Math.max(0, savedSettings.volume));
    if (Number.isFinite(savedSettings.musicVolume)) settings.musicVolume = Math.min(100, Math.max(0, savedSettings.musicVolume));
    if (Number.isFinite(savedSettings.effectsVolume)) settings.effectsVolume = Math.min(100, Math.max(0, savedSettings.effectsVolume));
    if (Number.isFinite(savedSettings.brightness)) settings.brightness = Math.min(130, Math.max(70, savedSettings.brightness));
  } catch {
    settings = { ...defaultSettings };
  }

  animationsEnabled = settings.motion && !reducedMotion.matches;
  shell?.classList.toggle('motion-reduced', !animationsEnabled);
  shell?.style.setProperty('--game-brightness', String(settings.brightness / 100));

  function getAudioContext() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return null;

    try {
      audioContext ||= new AudioContextConstructor();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      return audioContext;
    } catch {
      return null;
    }
  }

  function playMusicNote() {
    if (!audioContext || !musicBus || !settings.music || document.hidden) return;
    const notes = [220, 261.63, 329.63, 392, 329.63, 293.66, 196, 293.66, 246.94, 329.63, 440, 369.99];
    const now = audioContext.currentTime;
    const beat = musicNoteIndex % notes.length;
    const root = notes[beat];
    const duration = 0.58;
    const playVoice = (frequency, type, peak, endAt, detune = 0) => {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.detune.setValueAtTime(detune, now);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(peak, now + 0.055);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + endAt);
      oscillator.connect(envelope);
      envelope.connect(musicBus);
      oscillator.onended = () => {
        activeMusicNotes.delete(oscillator);
        oscillator.disconnect();
        envelope.disconnect();
      };
      activeMusicNotes.add(oscillator);
      oscillator.start(now);
      oscillator.stop(now + endAt + 0.015);
    };

    playVoice(root, 'sine', 0.25, duration);
    playVoice(root * 1.5, 'triangle', 0.055, duration * 0.78, -4);
    if (beat % 4 === 0) playVoice(root / 2, 'sine', 0.075, 1.15);
    musicNoteIndex += 1;
  }

  function startMusic() {
    if (!settings.music || document.hidden) return;
    const audio = getAudioContext();
    if (!audio) return;
    if (!musicBus) {
      musicBus = audio.createGain();
      musicBus.connect(audio.destination);
    }
    musicBus.gain.setTargetAtTime((settings.volume / 100) * (settings.musicVolume / 100) * 0.5, audio.currentTime, 0.12);
    if (!musicTimer) {
      playMusicNote();
      musicTimer = window.setInterval(playMusicNote, 640);
    }
  }

  function stopMusic() {
    window.clearInterval(musicTimer);
    musicTimer = null;
    for (const note of activeMusicNotes) {
      try { note.stop(); } catch { /* The note may already have ended. */ }
    }
    activeMusicNotes.clear();
    if (musicBus && audioContext) {
      musicBus.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.04);
    }
  }

  function getEffectsGain(scale = 1) {
    return (settings.volume / 100) * (settings.effectsVolume / 100) * scale;
  }

  function playToneSequence(notes, scale = 0.3) {
    if (!settings.soundEffects || settings.volume <= 0 || settings.effectsVolume <= 0) return;
    const audio = getAudioContext();
    if (!audio) return;
    const now = audio.currentTime;
    const bus = audio.createGain();
    bus.gain.setValueAtTime(getEffectsGain(scale), now);
    bus.connect(audio.destination);
    let longestNote = 0;

    notes.forEach(([frequency, offset, duration, level = 0.2, type = 'sine']) => {
      const start = now + offset;
      longestNote = Math.max(longestNote, offset + duration);
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency * 1.08), start + duration);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(level, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope);
      envelope.connect(bus);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    });
    window.setTimeout(() => bus.disconnect(), (longestNote + 0.12) * 1000);
  }

  function playUiSound(action, button) {
    if (!settings.soundEffects) return;
    if (action === 'request-hint' || action === 'dismiss-hint' || action === 'tutorial-hint') return;
    if (button?.classList.contains('level-card')) {
      playToneSequence([[520, 0, 0.07, 0.15], [780, 0.045, 0.085, 0.11]], 0.24);
      return;
    }
    if (['confirm-setup', 'restart-game', 'start-game', 'new-game', 'continue-game', 'next-level', 'replay-level', 'play-again'].includes(action)) {
      playToneSequence([[392, 0, 0.11, 0.16], [587.33, 0.08, 0.13, 0.14], [783.99, 0.17, 0.2, 0.12]], 0.28);
      return;
    }
    if (['back-menu', 'arena-setup', 'arena-menu', 'game-over-menu', 'tutorial-back', 'victory-menu'].includes(action)) {
      playToneSequence([[460, 0, 0.08, 0.13], [320, 0.055, 0.11, 0.11]], 0.22);
      return;
    }
    if (['tutorial-next', 'tutorial-hint'].includes(action)) {
      playToneSequence([[550, 0, 0.07, 0.12], [690, 0.055, 0.1, 0.1]], 0.2);
      return;
    }
    if (action === 'open-settings' || action === 'reset-settings' || button?.dataset.setting) {
      playToneSequence([[420, 0, 0.075, 0.11], [530, 0.035, 0.08, 0.09]], 0.18);
      return;
    }
    if (action === 'open-setup' || action === 'open-instructions') {
      playToneSequence([[440, 0, 0.08, 0.12], [660, 0.06, 0.12, 0.1]], 0.22);
      return;
    }
    playSoundEffect();
  }

  function playHintSound() {
    playToneSequence([[523.25, 0, 0.16, 0.14], [783.99, 0.09, 0.2, 0.13], [1046.5, 0.19, 0.26, 0.09]], 0.24);
  }

  const BOSS_MAX_HP = 120;
  const BOSS_CRYSTAL_DAMAGE = 20;
  const bossState = {
    active: false,
    hp: BOSS_MAX_HP,
    maxHp: BOSS_MAX_HP,
    phase: 1,
    defeated: false,
    xPercent: 50,
    yPercent: 24,
    attackMode: 'idle',
    attackType: null,
    nextAttackAt: 0,
    warningEndsAt: 0,
    patternIndex: 0,
    pendingAngles: [],
    waveSpawnedWave2: false,
    projectiles: [],
    waves: [],
    telegraphs: [],
    hitTimer: 0,
    attackTimer: 0,
    waveSpawnTimer: 0
  };
  let bossDefeatSequenceTimers = [];

  function playBossWarningSound() {
    playToneSequence([[330, 0, 0.14, 0.12, 'triangle'], [495, 0.12, 0.18, 0.13, 'triangle']], 0.22);
  }

  function playBossAttackSound(type = 'energy-wave') {
    if (type === 'energy-wave') {
      playToneSequence([[220, 0, 0.24, 0.16, 'sawtooth'], [140, 0.08, 0.3, 0.12, 'triangle']], 0.24);
    } else if (type === 'projectile-fan') {
      playToneSequence([[540, 0, 0.12, 0.14, 'triangle'], [720, 0.05, 0.14, 0.12, 'sine']], 0.22);
    } else {
      playToneSequence([[410, 0, 0.15, 0.13, 'sine'], [615, 0.06, 0.16, 0.11, 'triangle']], 0.22);
    }
  }

  function playBossHitSound() {
    playToneSequence([[280, 0, 0.12, 0.18, 'sawtooth'], [520, 0.04, 0.16, 0.15, 'triangle'], [860, 0.09, 0.22, 0.13, 'sine']], 0.28);
  }

  function playBossDefeatSound() {
    playToneSequence([
      [260, 0, 0.28, 0.18, 'sawtooth'],
      [392, 0.14, 0.3, 0.16, 'triangle'],
      [523.25, 0.28, 0.36, 0.16, 'sine'],
      [783.99, 0.44, 0.55, 0.15, 'sine']
    ], 0.32);
  }

  function playGrandVictoryFanfare() {
    playToneSequence([
      [392, 0, 0.22, 0.16, 'triangle'],
      [493.88, 0.12, 0.22, 0.15, 'triangle'],
      [587.33, 0.24, 0.24, 0.16, 'sine'],
      [783.99, 0.36, 0.34, 0.18, 'sine'],
      [987.77, 0.52, 0.38, 0.15, 'triangle'],
      [1174.66, 0.7, 0.65, 0.16, 'sine']
    ], 0.34);
  }

  function playLevelCompleteSound() {
    playToneSequence([[392, 0, 0.2, 0.16], [493.88, 0.13, 0.22, 0.16], [587.33, 0.27, 0.25, 0.17], [783.99, 0.42, 0.48, 0.13]], 0.32);
  }

  function playSoundEffect() {
    if (!settings.soundEffects || settings.volume <= 0 || settings.effectsVolume <= 0) return;
    const audio = getAudioContext();
    if (!audio) return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(480, now);
    oscillator.frequency.exponentialRampToValueAtTime(720, now + 0.065);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(getEffectsGain(0.055), now + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    oscillator.connect(envelope);
    envelope.connect(audio.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  }

  function playCrystalSound(comboStep = 1) {
    if (!settings.soundEffects || settings.volume <= 0 || settings.effectsVolume <= 0) return;
    const audio = getAudioContext();
    if (!audio) return;
    const now = audio.currentTime;
    const master = audio.createGain();
    master.gain.setValueAtTime(getEffectsGain(0.36), now);
    master.connect(audio.destination);
    const pitchScale = 1 + Math.min(4, Math.max(0, Number(comboStep) - 1)) * 0.085;
    const notes = [
      [523.25 * pitchScale, 0, 0.16, 'triangle', 0.18],
      [783.99 * pitchScale, 0.035, 0.2, 'sine', 0.2],
      [1046.5 * pitchScale, 0.075, 0.24, 'sine', 0.22],
      [1567.98 * pitchScale, 0.115, 0.3, 'sine', 0.14]
    ];

    for (const [frequency, offset, duration, waveType, peakGain] of notes) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      const start = now + offset;
      oscillator.type = waveType;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.12, start + duration);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(peakGain, start + 0.01);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + duration + 0.015);
    }
    window.setTimeout(() => master.disconnect(), 540);
  }

  function playImpactSound(obstacleType = 'barrier') {
    if (!settings.soundEffects || settings.volume <= 0 || settings.effectsVolume <= 0) return;
    const audio = getAudioContext();
    if (!audio) return;
    const now = audio.currentTime;
    const master = audio.createGain();
    master.gain.setValueAtTime(getEffectsGain(0.22), now);
    master.connect(audio.destination);
    const baseFrequency = obstacleType === 'laser' ? 170 : obstacleType === 'ring' ? 245 : obstacleType === 'orb' ? 310 : 205;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = obstacleType === 'laser' ? 'sawtooth' : 'triangle';
    oscillator.frequency.setValueAtTime(baseFrequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 0.38, now + 0.24);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.24, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      master.disconnect();
    };
    oscillator.start(now);
    oscillator.stop(now + 0.3);
  }

  function spawnImpactEffect(collisionId, obstacleType = 'barrier') {
    const platform = document.querySelector('.arena-platform');
    const player = document.querySelector('#arena-player');
    const layer = document.querySelector('#impact-effects');
    if (!platform || !player || !layer) return;

    const obstacle = [...document.querySelectorAll('#obstacle-field .arena-obstacle')]
      .find((item) => item.dataset.obstacleId === String(collisionId));
    const collisionStyle = obstacle ? window.getComputedStyle(obstacle) : null;
    const color = collisionStyle?.getPropertyValue('--hazard-rgb').trim() || '255, 91, 188';
    const effect = document.createElement('span');
    const effectType = ['laser', 'ring', 'barrier', 'block', 'orb', 'platform'].includes(obstacleType) ? obstacleType : 'barrier';
    effect.className = `impact-burst impact-burst--${effectType}`;
    effect.style.setProperty('--impact-rgb', color);
    effect.style.left = `${playerMotion.x}px`;
    effect.style.top = `${playerMotion.y}px`;

    const shockwave = document.createElement('i');
    shockwave.className = 'impact-shockwave impact-shockwave--one';
    const secondWave = document.createElement('i');
    secondWave.className = 'impact-shockwave impact-shockwave--two';
    const core = document.createElement('i');
    core.className = 'impact-core';
    const damageFloat = document.createElement('span');
    damageFloat.className = 'impact-damage-float';
    damageFloat.textContent = '-1 ♥ HIT!';
    const fragments = document.createDocumentFragment();
    const fragmentCount = 10;
    for (let index = 0; index < fragmentCount; index += 1) {
      const fragment = document.createElement('i');
      const angle = (Math.PI * 2 * index / fragmentCount) + (Math.random() - 0.5) * 0.38;
      const distance = 24 + Math.random() * 32;
      fragment.className = `impact-fragment${index % 3 === 0 ? ' impact-fragment--spark' : ''}`;
      fragment.style.setProperty('--fragment-x', `${Math.cos(angle) * distance}px`);
      fragment.style.setProperty('--fragment-y', `${Math.sin(angle) * distance}px`);
      fragment.style.setProperty('--fragment-delay', `${Math.random() * 70}ms`);
      fragments.append(fragment);
    }
    effect.append(shockwave, secondWave, core, damageFloat, fragments);

    while (layer.children.length >= 4) layer.firstElementChild.remove();
    layer.append(effect);
    window.setTimeout(() => effect.remove(), 850);
  }

  function spawnCinematicLightning(count = 1) {
    if (!animationsEnabled) return;
    const layer = document.querySelector('#cinematic-effects');
    if (!layer) return;
    const colors = ['cyan', 'pink', 'purple', 'gold'];
    for (let index = 0; index < count; index += 1) {
      const bolt = document.createElement('span');
      bolt.className = `cinematic-lightning cinematic-lightning--${colors[(Math.random() * colors.length) | 0]}`;
      bolt.style.left = `${15 + Math.random() * 70}%`;
      bolt.style.top = `${16 + Math.random() * 68}%`;
      bolt.style.setProperty('--bolt-rotation', `${-32 + Math.random() * 64}deg`);
      layer.append(bolt);
      window.setTimeout(() => bolt.remove(), 360);
    }
  }

  function spawnRainbowBurst(originX = playerMotion.x, originY = playerMotion.y, pointsAwarded = 0) {
    if (!animationsEnabled) return;
    const layer = document.querySelector('#impact-effects');
    if (!layer) return;
    const burst = document.createElement('span');
    burst.className = 'impact-burst impact-burst--crystal';
    burst.style.left = `${originX}px`;
    burst.style.top = `${originY}px`;
    const wave = document.createElement('i');
    wave.className = 'impact-shockwave impact-shockwave--one';
    const innerWave = document.createElement('i');
    innerWave.className = 'impact-shockwave impact-shockwave--two';
    burst.append(wave, innerWave);

    if (pointsAwarded > 0) {
      const floatScore = document.createElement('span');
      floatScore.className = 'crystal-score-float';
      floatScore.textContent = `+${Math.floor(pointsAwarded)}`;
      burst.append(floatScore);
    }

    const fragments = document.createDocumentFragment();
    for (let index = 0; index < 16; index += 1) {
      const fragment = document.createElement('i');
      const angle = (Math.PI * 2 * index / 16) + (Math.random() - 0.5) * 0.25;
      const distance = 28 + Math.random() * 40;
      fragment.className = 'impact-fragment impact-fragment--magic';
      fragment.style.setProperty('--fragment-x', `${Math.cos(angle) * distance}px`);
      fragment.style.setProperty('--fragment-y', `${Math.sin(angle) * distance}px`);
      fragment.style.setProperty('--fragment-hue', `${index * 23}deg`);
      fragment.style.setProperty('--fragment-delay', `${Math.random() * 55}ms`);
      fragments.append(fragment);
    }
    burst.append(fragments);
    while (layer.children.length >= 6) layer.firstElementChild.remove();
    layer.append(burst);
    window.setTimeout(() => burst.remove(), 900);
  }

  function triggerCinematicMoment(kind = 'impact') {
    if (!animationsEnabled) return;
    const arena = document.querySelector('#arena-screen');
    if (!arena || arena.hidden) return;
    arena.classList.remove('is-cinematic-zoom', 'is-cinematic-impact', 'is-cinematic-collect', 'is-cinematic-complete', 'is-slow-motion');
    void arena.offsetWidth;
    const cinematicClass = kind === 'collect' ? 'is-cinematic-collect' : kind === 'complete' ? 'is-cinematic-complete' : 'is-cinematic-impact';
    arena.classList.add('is-cinematic-zoom', cinematicClass);
    if (kind === 'complete') arena.classList.add('is-slow-motion');
    window.clearTimeout(cinematicTimer);
    cinematicTimer = window.setTimeout(() => {
      arena.classList.remove('is-cinematic-zoom', 'is-cinematic-impact', 'is-cinematic-collect', 'is-cinematic-complete', 'is-slow-motion');
    }, kind === 'complete' ? 950 : kind === 'collect' ? 320 : 480);
    if (kind === 'complete') {
      slowMotionUntil = Math.max(slowMotionUntil, performance.now() + 480);
      spawnCinematicLightning(2);
    }
  }

  function playGameOverSound() {
    if (!settings.soundEffects || settings.volume <= 0 || settings.effectsVolume <= 0) return;
    const audio = getAudioContext();
    if (!audio) return;
    const now = audio.currentTime;
    const master = audio.createGain();
    master.gain.setValueAtTime(getEffectsGain(0.16), now);
    master.connect(audio.destination);

    for (const [frequency, type, duration, level] of [[330, 'sawtooth', 0.72, 0.16], [220, 'triangle', 0.9, 0.12]]) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(58, now + duration);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(level, now + 0.025);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    }
    window.setTimeout(() => master.disconnect(), 1050);
  }

  function triggerVibration() {
    if (!settings.vibration || !vibrationSupported) return;
    try { navigator.vibrate(12); } catch { /* Unsupported implementations should not block play. */ }
  }

  function triggerScreenShake() {
    if (!settings.screenShake || !animationsEnabled) return;
    const stage = document.querySelector('.game-stage');
    if (!stage) return;
    window.clearTimeout(shakeTimer);
    stage.classList.remove('is-shaking');
    void stage.offsetWidth;
    stage.classList.add('is-shaking');
    shakeTimer = window.setTimeout(() => stage.classList.remove('is-shaking'), 380);
  }

  function showSettingsFeedback(message = 'SETTINGS SAVED AUTOMATICALLY') {
    const feedback = document.querySelector('#settings-saved');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.remove('is-confirmed');
    void feedback.offsetWidth;
    feedback.classList.add('is-confirmed');
    window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => feedback.classList.remove('is-confirmed'), 700);
  }

  function persistSettings() {
    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings));
    } catch {
      // Settings still work for this session when storage is unavailable.
    }
  }

  function syncProgressionUi() {
    const continueBtn = document.querySelector('#menu-continue-btn');
    const continueMeta = document.querySelector('#menu-continue-meta');
    const setupContinueBtn = document.querySelector('#setup-continue-btn');
    const hasSavedRun = progressData.hasStarted || progressData.unlockedLevel > 1 || progressData.completedLevels.length > 0;
    const latestLevel = Math.min(TOTAL_LEVELS, Math.max(1, progressData.unlockedLevel));
    const latestName = levelNames[latestLevel] || levelNames[1];

    if (continueBtn) {
      continueBtn.disabled = !hasSavedRun;
      continueBtn.setAttribute('aria-label', hasSavedRun
        ? `Continue from Level ${latestLevel}: ${latestName}`
        : 'Continue unavailable until a new game is started');
    }
    if (continueMeta) {
      continueMeta.textContent = hasSavedRun
        ? `LVL ${String(latestLevel).padStart(2, '0')} · ${latestName}`
        : 'NO SAVED SIGNAL';
    }
    if (setupContinueBtn) {
      setupContinueBtn.hidden = !hasSavedRun;
      setupContinueBtn.textContent = `CONTINUE LVL ${String(latestLevel).padStart(2, '0')} ↗`;
    }

    const totalStars = Object.values(progressData.levelStars).reduce((sum, count) => sum + (Number(count) || 0), 0);
    const unlockedCountEl = document.querySelector('#setup-unlocked-count');
    const starsCountEl = document.querySelector('#setup-stars-count');
    const badgesCountEl = document.querySelector('#setup-badges-count');
    const bestScoreEl = document.querySelector('#setup-best-score');
    if (unlockedCountEl) unlockedCountEl.textContent = `${progressData.unlockedLevel} / ${TOTAL_LEVELS}`;
    if (starsCountEl) starsCountEl.textContent = `${totalStars} / ${TOTAL_LEVELS * 3} ★`;
    if (badgesCountEl) badgesCountEl.textContent = `${progressData.achievements.length} / ${achievementCatalog.length}`;
    if (bestScoreEl) bestScoreEl.textContent = String(progressData.bestTotalScore).padStart(6, '0');

    const cards = [...document.querySelectorAll('.level-card')];
    let selectedLevel = Number(document.querySelector('.level-card.is-selected')?.dataset.level || gameState.level || 1);
    if (!isLevelUnlocked(selectedLevel)) selectedLevel = latestLevel;

    cards.forEach((card) => {
      const lvl = Number(card.dataset.level);
      const unlocked = isLevelUnlocked(lvl);
      const completed = progressData.completedLevels.includes(lvl);
      const selected = unlocked && lvl === selectedLevel;
      const stars = progressData.levelStars[String(lvl)] || 0;
      const best = progressData.bestScores[String(lvl)] || 0;

      card.disabled = !unlocked;
      card.classList.toggle('is-locked', !unlocked);
      card.classList.toggle('is-completed', completed);
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', String(selected));
      card.setAttribute('aria-disabled', String(!unlocked));

      const starsEl = card.querySelector('.level-card__stars');
      if (starsEl) starsEl.textContent = unlocked ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '🔒';

      const statusEl = card.querySelector('.level-card__status');
      if (statusEl) {
        statusEl.textContent = !unlocked ? 'LOCKED' : selected ? 'SELECTED' : completed ? 'COMPLETED' : 'UNLOCKED';
      }
      const bestEl = card.querySelector('.level-card__best');
      if (bestEl) bestEl.textContent = best > 0 ? `BEST ${String(best).padStart(6, '0')}` : '';
    });

    const selectionNote = document.querySelector('#selection-note');
    if (selectionNote && isLevelUnlocked(selectedLevel)) {
      const best = progressData.bestScores[String(selectedLevel)] || 0;
      selectionNote.textContent = best > 0
        ? `${levelNames[selectedLevel]} selected · Best ${String(best).padStart(6, '0')}`
        : `${levelNames[selectedLevel]} selected`;
    }

    const achievementsGrid = document.querySelector('#setup-achievements-grid');
    if (achievementsGrid) {
      achievementsGrid.replaceChildren(...achievementCatalog.map((badge) => {
        const unlocked = progressData.achievements.includes(badge.id);
        const chip = document.createElement('span');
        chip.className = `achievement-chip${unlocked ? ' is-unlocked' : ''}`;
        chip.title = `${badge.title}: ${badge.desc}`;
        chip.innerHTML = `<span class="achievement-chip__icon" aria-hidden="true">${badge.icon}</span><span>${badge.title}</span>`;
        return chip;
      }));
    }
  }

  function updateGameHud() {
    const levelNumber = document.querySelector('#hud-level-number');
    const levelName = document.querySelector('#hud-level-name');
    const scoreValue = document.querySelector('#hud-score-value');
    const hearts = document.querySelector('#hud-hearts');
    const hintsValue = document.querySelector('#hud-hints-value');
    const hintButton = document.querySelector('#hud-hint-button');
    const progressTrack = document.querySelector('#hud-progress-track');
    const progressFill = document.querySelector('#hud-progress-fill');
    const progressValue = document.querySelector('#hud-progress-value');
    const progressCaption = document.querySelector('#hud-progress-caption');
    const crystalCountEl = document.querySelector('#arena-crystal-count');
    const crystalPipsEl = document.querySelector('#arena-crystal-pips');
    const currentLevelName = levelNames[gameState.level] || 'NEON AWAKENING';

    if (levelNumber) levelNumber.textContent = String(gameState.level).padStart(2, '0');
    if (levelName) levelName.textContent = currentLevelName;
    if (scoreValue) scoreValue.textContent = String(gameState.score).padStart(6, '0');
    if (hintsValue) hintsValue.textContent = String(gameState.hints).padStart(2, '0');
    if (hintButton) {
      hintButton.disabled = gameState.hints <= 0;
      hintButton.setAttribute('aria-label', `Use a hint. ${gameState.hints} remaining`);
    }
    if (hearts) {
      [...hearts.children].forEach((heart, index) => {
        const alive = index < gameState.lives;
        heart.classList.toggle('is-alive', alive);
        heart.classList.toggle('is-lost', !alive);
      });
      hearts.setAttribute('aria-label', `${gameState.lives} ${gameState.lives === 1 ? 'life' : 'lives'}`);
    }
    if (crystalCountEl) crystalCountEl.textContent = `${gameState.crystalsCollected} / ${gameState.totalCrystals}`;
    if (crystalPipsEl) {
      crystalPipsEl.replaceChildren(...Array.from({ length: gameState.totalCrystals }, (_, index) => {
        const pip = document.createElement('span');
        pip.className = `crystal-pip${index < gameState.crystalsCollected ? ' is-collected' : ''}`;
        return pip;
      }));
    }
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(gameState.progress));
    if (progressFill) progressFill.style.width = `${gameState.progress}%`;
    if (progressValue) progressValue.textContent = `${gameState.progress}%`;
    if (progressCaption) {
      if (gameState.level === 7 && bossState.active) {
        progressCaption.textContent = bossState.defeated
          ? 'HYPERION CORE DEFEATED'
          : `BOSS HP ${bossState.hp} / ${bossState.maxHp}`;
      } else {
        progressCaption.textContent = gameState.progress >= 100
          ? 'CHAMBER SEALED'
          : `IONS ${chamberState.ionsFocused}/${chamberState.ionsRequired} · CRYSTALS ${gameState.crystalsCollected}/${gameState.totalCrystals}`;
      }
    }
    const pauseSummary = document.querySelector('#pause-stats-summary');
    if (pauseSummary) {
      pauseSummary.textContent = `LEVEL ${String(gameState.level).padStart(2, '0')} · CRYSTALS ${gameState.crystalsCollected} / ${gameState.totalCrystals} · SCORE ${String(gameState.score).padStart(6, '0')}`;
    }
  }

  function awardScore(points) {
    if (!Number.isFinite(points) || points <= 0) return;
    gameState.score += Math.floor(points);
    const scoreModule = document.querySelector('.hud-score');
    const scorePop = document.querySelector('#hud-score-pop');
    updateGameHud();
    if (scoreModule) {
      scoreModule.classList.remove('is-scoring');
      void scoreModule.offsetWidth;
      scoreModule.classList.add('is-scoring');
    }
    if (scorePop) {
      scorePop.textContent = `+${Math.floor(points)}`;
      scorePop.classList.remove('is-visible');
      void scorePop.offsetWidth;
      scorePop.classList.add('is-visible');
    }
  }

  function sanitizeObstaclePlacement(level, rawLayout) {
    const spawnX = 50;
    const spawnY = level === TOTAL_LEVELS ? 76 : 31;
    const minSpawnDist = 23;
    const minObstacleDist = 23;
    const placed = [];

    for (const item of rawLayout) {
      let x = Math.min(88, Math.max(12, item.x));
      let y = Math.min(86, Math.max(14, item.y));
      const requiredSpawnDist = item.type === 'laser' ? 20 : minSpawnDist;

      for (let pass = 0; pass < 8; pass += 1) {
        const sdx = x - spawnX;
        const sdy = y - spawnY;
        const sDist = Math.hypot(sdx, sdy);
        if (sDist < requiredSpawnDist) {
          const pushAngle = sDist > 0.01 ? Math.atan2(sdy, sdx) : Math.PI * 0.5;
          x = Math.min(88, Math.max(12, spawnX + Math.cos(pushAngle) * requiredSpawnDist));
          y = Math.min(86, Math.max(14, spawnY + Math.sin(pushAngle) * requiredSpawnDist));
        }
        for (const prev of placed) {
          const pdx = x - prev.x;
          const pdy = y - prev.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < minObstacleDist) {
            const pushAngle = pDist > 0.01 ? Math.atan2(pdy, pdx) : (placed.length * 1.1);
            x = Math.min(88, Math.max(12, prev.x + Math.cos(pushAngle) * minObstacleDist));
            y = Math.min(86, Math.max(14, prev.y + Math.sin(pushAngle) * minObstacleDist));
          }
        }
      }

      placed.push({ ...item, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
    }
    return placed;
  }

  function playFieldToggleSound(polarity = 1) {
    const base = polarity > 0 ? 520 : 390;
    const alt = polarity > 0 ? 780 : 540;
    playToneSequence([[base, 0, 0.08, 0.16], [alt, 0.04, 0.11, 0.14]], 0.18, 'triangle');
  }

  function playMirrorRotateSound() {
    playToneSequence([[640, 0, 0.07, 0.15], [880, 0.035, 0.09, 0.13]], 0.16, 'sine');
  }

  function playMirrorBounceSound() {
    playToneSequence([[980, 0, 0.07, 0.16], [1460, 0.025, 0.11, 0.13]], 0.18, 'sine');
  }

  function playIonFocusSound() {
    playToneSequence([[587.33, 0, 0.14, 0.2], [880, 0.05, 0.18, 0.18], [1174.66, 0.1, 0.24, 0.16]], 0.22, 'sine');
  }

  function renderLevelObstacles(level) {
    const field = document.querySelector('#obstacle-field');
    if (field) field.replaceChildren();
    overlappingObstacles.clear();
    activeCollisions.clear();
    damagedObstacleContacts.clear();
    obstaclePreviousPositions = new WeakMap();
    cachedObstacles = [];
    initChamberForLevel(level);
    refreshArenaMetrics();
  }

  function syncPhysicsControlBadges() {
    const poleBtn = document.querySelector('#physics-pole-btn');
    const poleState = document.querySelector('#physics-pole-state');
    const mirrorState = document.querySelector('#physics-mirror-state');
    const ionState = document.querySelector('#physics-ion-state');
    const firstSeal = chamberState.quadrupoles[0];
    const allPositive = chamberState.quadrupoles.every((q) => q.polarity > 0);
    if (poleBtn) poleBtn.classList.toggle('is-alt', firstSeal ? firstSeal.polarity < 0 : false);
    if (poleState) {
      poleState.textContent = chamberState.quadrupoles.length > 1
        ? chamberState.quadrupoles.map((q) => (q.polarity > 0 ? '+' : '-')).join('/')
        : (allPositive ? 'Q+' : 'Q-');
    }
    if (mirrorState) {
      const firstMirror = chamberState.mirrors[0];
      mirrorState.textContent = firstMirror ? `${((firstMirror.angleDeg % 180) + 180) % 180}°` : '0°';
    }
    if (ionState) {
      ionState.textContent = `${chamberState.ionsFocused} / ${chamberState.ionsRequired}`;
    }
  }

  function initChamberForLevel(level) {
    const tpl = chamberLayouts[level] || chamberLayouts[1];
    window.clearTimeout(chamberState.reemitTimer);
    chamberState.level = level;
    chamberState.ionsFocused = 0;
    chamberState.ionsRequired = tpl.ionsRequired || 2;
    chamberState.tubeRadiusPct = tpl.tubeRadiusPct || 13;
    chamberState.emitter = { ...tpl.emitter };
    chamberState.collector = { ...tpl.collector };
    chamberState.tubeWaypoints = tpl.tubeWaypoints.map((pt) => ({ ...pt }));
    chamberState.quadrupoles = tpl.quadrupoles.map((q) => ({ ...q }));
    chamberState.switches = tpl.switches.map((s) => ({ ...s, mirrorIds: [...s.mirrorIds], toggledCount: 0 }));
    chamberState.mirrors = tpl.mirrors.map((m) => ({
      ...m,
      visualAngleDeg: m.angleDeg,
      targetVisualAngleDeg: m.angleDeg,
      cooldownUntil: 0
    }));
    chamberState.inkZones = tpl.inkZones.map((ink) => ({ ...ink, currentAlpha: 0.5 }));
    chamberState.ionTrail = [];
    chamberState.activeSwitchIndex = 0;
    emitNewIon(false);
    syncPhysicsControlBadges();
  }

  function emitNewIon(playTone = false) {
    const { platform } = getMovementElements();
    const width = arenaMetrics.width || platform?.clientWidth || 420;
    const height = arenaMetrics.height || platform?.clientHeight || 310;
    const speed0 = Math.max(118, Math.min(220, Math.min(width, height) * 0.34));
    playerMotion.x = (chamberState.emitter.x / 100) * width;
    playerMotion.y = (chamberState.emitter.y / 100) * height;
    playerMotion.vx = (chamberState.emitter.dirX || 1) * speed0;
    playerMotion.vy = (chamberState.emitter.dirY || 0) * speed0;
    playerMotion.facingX = chamberState.emitter.dirX || 1;
    playerMotion.facingY = chamberState.emitter.dirY || 0;
    chamberState.ionTrail = [];
    clampPlayerPosition();
    if (playTone) playSoundEffect();
  }

  function alternateQuadrupole(sealId = null) {
    if (gameOver || isPaused) return null;
    const targets = sealId
      ? chamberState.quadrupoles.filter((q) => q.id === sealId)
      : chamberState.quadrupoles;
    if (targets.length === 0) return null;
    for (const q of targets) q.polarity = q.polarity > 0 ? -1 : 1;
    playFieldToggleSound(targets[0].polarity);
    syncPhysicsControlBadges();
    renderPhysicsChamber(worldMotionClock);
    return targets.map((q) => q.polarity);
  }

  function toggleMirrorSwitch(switchId = null) {
    if (gameOver || isPaused) return null;
    const targets = switchId
      ? chamberState.switches.filter((s) => s.id === switchId)
      : chamberState.switches;
    if (targets.length === 0) return null;
    const updatedAngles = [];
    for (const sw of targets) {
      sw.toggledCount += 1;
      for (const mirrorId of sw.mirrorIds) {
        const m = chamberState.mirrors.find((item) => item.id === mirrorId);
        if (m) {
          m.angleDeg = (m.angleDeg + 45) % 180;
          m.targetVisualAngleDeg += 45;
          updatedAngles.push(m.angleDeg);
        }
      }
    }
    playMirrorRotateSound();
    syncPhysicsControlBadges();
    renderPhysicsChamber(worldMotionClock);
    return updatedAngles;
  }

  function computeQuadrupoleAcceleration(xPx, yPx, width, height, seals) {
    let ax = 0;
    let ay = 0;
    const influenceRadius = Math.min(width, height) * 0.25;
    const radiusSq = influenceRadius * influenceRadius;
    for (const seal of seals) {
      const qx = (seal.x / 100) * width;
      const qy = (seal.y / 100) * height;
      const dx = xPx - qx;
      const dy = yPx - qy;
      const distSq = dx * dx + dy * dy;
      if (distSq >= radiusSq) continue;
      const rad = ((seal.axisDeg || 0) * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const u = dx * cos + dy * sin;
      const v = -dx * sin + dy * cos;
      const falloff = 1 - (distSq / radiusSq);
      const strength = seal.strength || 1;
      let au = 0;
      let av = 0;
      if (seal.polarity > 0) {
        // Focusing quadrupole lens: pulls perpendicular offset v toward center axis, sustains drift along +u
        av = -strength * 6.4 * v * falloff;
        au = strength * 82 * falloff;
      } else {
        // Defocusing saddle polarity: pushes off-axis away from tube centerline & opposes longitudinal flow
        const signV = v === 0 ? 1 : Math.sign(v);
        av = strength * (5.2 * v + signV * 58) * falloff;
        au = -strength * 42 * falloff;
      }
      ax += au * cos - av * sin;
      ay += au * sin + av * cos;
    }
    return { ax, ay };
  }

  function distancePointToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    const t = lenSq > 0.0001 ? Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq)) : 0;
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    return { dist: Math.hypot(px - cx, py - cy), cx, cy };
  }

  function minDistanceToTube(px, py, width, height) {
    const pts = chamberState.tubeWaypoints;
    let best = { dist: Infinity, cx: px, cy: py };
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const res = distancePointToSegment(
        px,
        py,
        (a.x / 100) * width,
        (a.y / 100) * height,
        (b.x / 100) * width,
        (b.y / 100) * height
      );
      if (res.dist < best.dist) best = res;
    }
    return best;
  }

  function updateMovingObstacles(dtSec = 0.016) {
    // Frame-rate independent smooth mirror rotation toward exact 45-degree targets and fading ink pulse.
    const smoothFactor = animationsEnabled ? (1 - Math.exp(-18 * Math.max(0.001, Math.min(dtSec, 0.05)))) : 1;
    for (const mirror of chamberState.mirrors) {
      mirror.visualAngleDeg += (mirror.targetVisualAngleDeg - mirror.visualAngleDeg) * smoothFactor;
      if (Math.abs(mirror.targetVisualAngleDeg - mirror.visualAngleDeg) < 0.08) {
        mirror.visualAngleDeg = mirror.targetVisualAngleDeg;
      }
    }
    const clockSec = (animationsEnabled ? worldMotionClock : 0) * 0.001;
    for (const ink of chamberState.inkZones) {
      ink.currentAlpha = 0.52 + 0.44 * Math.sin(clockSec * (ink.speed || 1.8) + (ink.phase || 0));
    }
  }

  function createCrystalElement(crystal, level, index) {
    const element = document.createElement('span');
    element.className = `energy-crystal energy-crystal--${crystal.shape} crystal-color--${crystal.color}`;
    element.dataset.crystalId = `level-${level}-crystal-${index + 1}`;
    element.dataset.points = String(crystal.points);
    element.dataset.xPercent = String(crystal.x);
    element.dataset.yPercent = String(crystal.y);
    element.style.left = `${crystal.x}%`;
    element.style.top = `${crystal.y}%`;

    const halo = document.createElement('span');
    halo.className = 'crystal-halo';
    const gem = document.createElement('span');
    gem.className = 'crystal-gem';
    const particles = ['one', 'two', 'three', 'four'].map((name) => {
      const spark = document.createElement('i');
      spark.className = `crystal-spark crystal-spark--${name}`;
      spark.setAttribute('aria-hidden', 'true');
      return spark;
    });
    element.append(halo, gem, ...particles);
    return element;
  }

  function renderLevelCrystals(level) {
    const field = document.querySelector('#crystal-field');
    if (!field) return;
    const placements = crystalLayouts[level] || crystalLayouts[1];
    field.replaceChildren(...placements.map((crystal, index) => createCrystalElement(crystal, level, index)));
    cachedCrystals = [...field.children];
    refreshArenaMetrics();
  }

  function clearBossTimersAndLayers() {
    window.clearTimeout(bossState.hitTimer);
    window.clearTimeout(bossState.attackTimer);
    window.clearTimeout(bossState.waveSpawnTimer);
    bossDefeatSequenceTimers.forEach((id) => window.clearTimeout(id));
    bossDefeatSequenceTimers = [];
    bossState.hitTimer = 0;
    bossState.attackTimer = 0;
    bossState.waveSpawnTimer = 0;
    bossState.projectiles = [];
    bossState.waves = [];
    bossState.telegraphs = [];
    const layer = document.querySelector('#boss-attack-layer');
    if (layer) layer.replaceChildren();
  }

  function clearBossTelegraphs() {
    bossState.telegraphs.forEach((el) => el.remove());
    bossState.telegraphs = [];
  }

  function getBossCenterPx() {
    const platform = document.querySelector('.arena-platform');
    if (!platform) return { x: 210, y: 74, width: 420, height: 310 };
    const width = platform.clientWidth || 420;
    const height = platform.clientHeight || 310;
    return {
      x: (bossState.xPercent / 100) * width,
      y: (bossState.yPercent / 100) * height,
      width,
      height
    };
  }

  function updateBossElementPosition() {
    const bossEl = document.querySelector('#boss-entity');
    if (!bossEl) return;
    bossEl.style.left = `${bossState.xPercent}%`;
    bossEl.style.top = `${bossState.yPercent}%`;
  }

  function updateBossHud(wasHit = false) {
    const bossHud = document.querySelector('#boss-hud');
    const hpText = document.querySelector('#boss-hp-text');
    const hpFill = document.querySelector('#boss-hp-fill');
    const hpTrail = document.querySelector('#boss-hp-trail');
    const hpTrack = document.querySelector('#boss-hp-track');
    const phaseLabel = document.querySelector('#boss-phase-label');
    const bossEl = document.querySelector('#boss-entity');
    const isBossLevel = gameState.level === TOTAL_LEVELS && (bossState.active || bossState.defeated);

    if (bossHud) {
      bossHud.hidden = !isBossLevel;
      bossHud.classList.toggle('is-phase-two', bossState.phase === 2);
      if (wasHit) {
        bossHud.classList.remove('is-hit');
        void bossHud.offsetWidth;
        bossHud.classList.add('is-hit');
      }
    }
    if (bossEl) {
      bossEl.hidden = !isBossLevel;
      bossEl.classList.toggle('is-phase-two', bossState.phase === 2);
    }
    const pct = Math.max(0, Math.min(100, (bossState.hp / Math.max(1, bossState.maxHp)) * 100));
    if (hpText) hpText.textContent = `${bossState.hp} / ${bossState.maxHp}`;
    if (hpFill) hpFill.style.width = `${pct}%`;
    if (hpTrail) hpTrail.style.width = `${pct}%`;
    if (hpTrack) hpTrack.setAttribute('aria-valuenow', String(bossState.hp));
    if (phaseLabel) phaseLabel.textContent = bossState.phase === 2 ? 'PHASE II · OVERDRIVE' : 'PHASE I';
  }

  function resetBossState() {
    clearBossTimersAndLayers();
    bossState.active = false;
    bossState.hp = BOSS_MAX_HP;
    bossState.maxHp = BOSS_MAX_HP;
    bossState.phase = 1;
    bossState.defeated = false;
    bossState.xPercent = 50;
    bossState.yPercent = 24;
    bossState.attackMode = 'idle';
    bossState.attackType = null;
    bossState.nextAttackAt = 0;
    bossState.warningEndsAt = 0;
    bossState.patternIndex = 0;
    bossState.pendingAngles = [];
    bossState.waveSpawnedWave2 = false;

    const bossEl = document.querySelector('#boss-entity');
    if (bossEl) {
      bossEl.hidden = true;
      bossEl.classList.remove('is-warning', 'is-attacking', 'is-hit', 'is-phase-two', 'is-defeated');
    }
    const bossHud = document.querySelector('#boss-hud');
    if (bossHud) {
      bossHud.hidden = true;
      bossHud.classList.remove('is-phase-two', 'is-hit');
    }
  }

  function initBossForLevel7() {
    resetBossState();
    bossState.active = true;
    bossState.hp = BOSS_MAX_HP;
    bossState.maxHp = BOSS_MAX_HP;
    bossState.phase = 1;
    bossState.defeated = false;
    bossState.nextAttackAt = worldMotionClock + 1500;
    gameState.totalCrystals = 6;
    updateBossElementPosition();
    updateBossHud(false);
    updateGameHud();
  }

  function spawnBossStrikeBeam(fromX, fromY, toX, toY) {
    const layer = document.querySelector('#boss-attack-layer');
    if (!layer) return;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const distance = Math.max(12, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const beam = document.createElement('span');
    beam.className = 'boss-strike-beam';
    beam.style.left = `${fromX}px`;
    beam.style.top = `${fromY}px`;
    beam.style.width = `${distance}px`;
    beam.style.setProperty('--beam-angle', `${angle}deg`);
    layer.append(beam);
    window.setTimeout(() => beam.remove(), 500);
  }

  function spawnBossDamageExplosion(x, y, isFatal = false) {
    const layer = document.querySelector('#impact-effects');
    if (!layer) return;
    const burst = document.createElement('span');
    burst.className = 'boss-explosion';
    burst.style.left = `${x}px`;
    burst.style.top = `${y}px`;

    const core = document.createElement('i');
    core.className = 'boss-explosion-core';
    const ringOne = document.createElement('i');
    ringOne.className = 'boss-explosion-ring';
    const ringTwo = document.createElement('i');
    ringTwo.className = 'boss-explosion-ring boss-explosion-ring--two';
    burst.append(core, ringOne, ringTwo);

    if (animationsEnabled && settings.particles) {
      const colors = ['#ffd46a', '#51e4f2', '#ff70d0', '#b275ff'];
      const count = isFatal ? 26 : 16;
      for (let index = 0; index < count; index += 1) {
        const particle = document.createElement('i');
        const angle = (Math.PI * 2 * index / count) + (Math.random() - 0.5) * 0.35;
        const distance = (isFatal ? 48 : 30) + Math.random() * (isFatal ? 72 : 42);
        particle.className = 'boss-explosion-particle';
        particle.style.setProperty('--fragment-x', `${Math.cos(angle) * distance}px`);
        particle.style.setProperty('--fragment-y', `${Math.sin(angle) * distance}px`);
        particle.style.setProperty('--burst-color', colors[index % colors.length]);
        particle.style.setProperty('--burst-delay', `${Math.random() * 65}ms`);
        burst.append(particle);
      }
      spawnCinematicLightning(isFatal ? 3 : 1);
    }

    while (layer.children.length >= 8) layer.firstElementChild.remove();
    layer.append(burst);
    window.setTimeout(() => burst.remove(), 980);
  }

  function spawnBossOverdriveCrystals() {
    const field = document.querySelector('#crystal-field');
    if (!field || gameState.level !== TOTAL_LEVELS || bossState.defeated || gameOver) return;
    const overdriveBatch = [
      { x: 20, y: 74, color: 'gold', shape: 'diamond', points: 250 },
      { x: 80, y: 74, color: 'cyan', shape: 'hex', points: 250 }
    ];
    overdriveBatch.forEach((crystal, offset) => {
      const el = createCrystalElement(crystal, TOTAL_LEVELS, 4 + offset);
      field.append(el);
      cachedCrystals.push(el);
    });
    refreshArenaMetrics();
    if (animationsEnabled) spawnCinematicLightning(1);
  }

  function defeatBoss() {
    if (bossState.defeated || gameState.level !== TOTAL_LEVELS) return;
    bossState.hp = 0;
    bossState.defeated = true;
    bossState.active = false;
    bossState.attackMode = 'idle';
    clearBossTimersAndLayers();

    const bossEl = document.querySelector('#boss-entity');
    bossEl?.classList.remove('is-warning', 'is-attacking', 'is-hit');
    bossEl?.classList.add('is-defeated');
    updateBossHud(true);

    const center = getBossCenterPx();
    playBossDefeatSound();
    triggerScreenShake();
    if (settings.vibration && vibrationSupported) {
      try { navigator.vibrate([30, 35, 45]); } catch { /* Ignore unsupported vibration. */ }
    }

    spawnBossDamageExplosion(center.x, center.y, true);
    if (animationsEnabled) {
      bossDefeatSequenceTimers.push(
        window.setTimeout(() => spawnBossDamageExplosion(center.x - 28, center.y + 14, true), 200),
        window.setTimeout(() => spawnBossDamageExplosion(center.x + 26, center.y - 12, true), 420)
      );
    }

    gameState.progress = 100;
    updateGameHud();
    if (!levelCompletionPlayed) completeCurrentLevel();
  }

  function damageBoss(amount = BOSS_CRYSTAL_DAMAGE) {
    if (gameState.level !== TOTAL_LEVELS || !bossState.active || bossState.defeated || gameOver) return false;
    bossState.hp = Math.max(0, bossState.hp - Math.max(1, Math.floor(amount)));
    if (bossState.hp <= bossState.maxHp * 0.5 && bossState.hp > 0) {
      bossState.phase = 2;
    }

    const bossEl = document.querySelector('#boss-entity');
    if (bossEl) {
      bossEl.classList.remove('is-hit');
      void bossEl.offsetWidth;
      bossEl.classList.add('is-hit');
      window.clearTimeout(bossState.hitTimer);
      bossState.hitTimer = window.setTimeout(() => bossEl.classList.remove('is-hit'), 380);
    }

    const center = getBossCenterPx();
    spawnBossDamageExplosion(center.x, center.y, bossState.hp <= 0);
    triggerScreenShake();
    updateBossHud(true);

    const bossDefeatedProgress = Math.min(100, Math.round(((bossState.maxHp - bossState.hp) / bossState.maxHp) * 100));
    if (bossState.hp <= 0) {
      defeatBoss();
      return true;
    }

    playBossHitSound();
    gameState.progress = Math.min(99, bossDefeatedProgress);
    updateGameHud();

    const remainingCrystals = document.querySelectorAll('#crystal-field .energy-crystal:not([data-collected="true"])').length;
    if (remainingCrystals === 0 && !bossState.waveSpawnedWave2) {
      bossState.waveSpawnedWave2 = true;
      window.clearTimeout(bossState.waveSpawnTimer);
      bossState.waveSpawnTimer = window.setTimeout(spawnBossOverdriveCrystals, 1050);
    }
    return true;
  }

  function startBossWarning(nowClock) {
    const patterns = ['energy-wave', 'projectile-fan', 'orb-spiral'];
    const pattern = patterns[bossState.patternIndex % patterns.length];
    bossState.patternIndex += 1;
    bossState.attackMode = 'warning';
    bossState.attackType = pattern;
    const warningMs = bossState.phase === 2 ? 1000 : 1200;
    bossState.warningEndsAt = nowClock + warningMs;

    const bossEl = document.querySelector('#boss-entity');
    bossEl?.classList.remove('is-attacking');
    bossEl?.classList.add('is-warning');
    playBossWarningSound();

    const layer = document.querySelector('#boss-attack-layer');
    if (!layer) return;
    clearBossTelegraphs();
    const { x: bossX, y: bossY, width, height } = getBossCenterPx();

    if (pattern === 'energy-wave') {
      const ring = document.createElement('span');
      ring.className = 'boss-warning-ring';
      ring.style.left = `${bossX}px`;
      ring.style.top = `${bossY}px`;
      layer.append(ring);
      bossState.telegraphs.push(ring);
      bossState.pendingAngles = [];
    } else if (pattern === 'projectile-fan') {
      const baseAngle = Math.atan2((playerMotion.y || height * 0.76) - bossY, (playerMotion.x || width * 0.5) - bossX);
      const offsets = bossState.phase === 2 ? [-0.74, -0.37, 0, 0.37, 0.74] : [-0.46, 0, 0.46];
      bossState.pendingAngles = offsets.map((offset) => baseAngle + offset);
      const rayLength = Math.hypot(width, height) * 0.75;
      bossState.pendingAngles.forEach((angle) => {
        const ray = document.createElement('span');
        ray.className = 'boss-telegraph-ray';
        ray.style.left = `${bossX}px`;
        ray.style.top = `${bossY}px`;
        ray.style.width = `${rayLength}px`;
        ray.style.transform = `rotate(${angle * (180 / Math.PI)}deg)`;
        layer.append(ray);
        bossState.telegraphs.push(ray);
      });
    } else {
      const count = bossState.phase === 2 ? 6 : 4;
      const rotationOffset = (bossState.patternIndex * 0.42);
      bossState.pendingAngles = Array.from({ length: count }, (_, idx) => rotationOffset + (Math.PI * 2 * idx) / count);
      bossState.pendingAngles.forEach((angle) => {
        const marker = document.createElement('span');
        marker.className = 'boss-warning-marker';
        marker.style.left = `${bossX + Math.cos(angle) * 44}px`;
        marker.style.top = `${bossY + Math.sin(angle) * 44}px`;
        layer.append(marker);
        bossState.telegraphs.push(marker);
      });
    }
  }

  function launchBossAttack(nowClock) {
    const layer = document.querySelector('#boss-attack-layer');
    const bossEl = document.querySelector('#boss-entity');
    const pattern = bossState.attackType;
    clearBossTelegraphs();
    bossEl?.classList.remove('is-warning');
    bossEl?.classList.add('is-attacking');
    window.clearTimeout(bossState.attackTimer);
    bossState.attackTimer = window.setTimeout(() => bossEl?.classList.remove('is-attacking'), 460);

    playBossAttackSound(pattern);

    if (layer) {
      const { x: bossX, y: bossY, width, height } = getBossCenterPx();
      const speedScale = Math.max(1, Math.min(1.85, Math.min(width, height) / 360));
      if (pattern === 'energy-wave') {
        const waveEl = document.createElement('span');
        waveEl.className = `boss-energy-wave${bossState.phase === 2 ? ' is-phase-two' : ''}`;
        waveEl.style.left = `${bossX}px`;
        waveEl.style.top = `${bossY}px`;
        waveEl.style.width = '48px';
        waveEl.style.height = '48px';
        layer.append(waveEl);
        bossState.waves.push({
          el: waveEl,
          x: bossX,
          y: bossY,
          radius: 24,
          maxRadius: Math.hypot(width, height) * 0.92,
          speed: (bossState.phase === 2 ? 155 : 128) * speedScale,
          thickness: 12,
          hitPlayer: false
        });
      } else {
        const isSpiral = pattern === 'orb-spiral';
        const speed = (isSpiral
          ? (bossState.phase === 2 ? 148 : 122)
          : (bossState.phase === 2 ? 192 : 162)) * speedScale;
        bossState.pendingAngles.forEach((angle) => {
          const projEl = document.createElement('span');
          projEl.className = `boss-projectile${isSpiral ? ' is-orb-spiral' : ''}`;
          projEl.style.left = `${bossX}px`;
          projEl.style.top = `${bossY}px`;
          layer.append(projEl);
          bossState.projectiles.push({
            el: projEl,
            x: bossX,
            y: bossY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: isSpiral ? 10 : 9
          });
        });
      }
    }

    bossState.attackMode = 'idle';
    bossState.attackType = null;
    bossState.pendingAngles = [];
    bossState.nextAttackAt = nowClock + (bossState.phase === 2 ? 1550 : 1950);
  }

  function updateBoss(dt, nowClock, isDashing) {
    if (gameState.level !== TOTAL_LEVELS || !bossState.active || bossState.defeated || gameOver) return;
    const platform = document.querySelector('.arena-platform');
    const player = document.querySelector('#arena-player');
    if (!platform || !player) return;

    const width = platform.clientWidth || 420;
    const height = platform.clientHeight || 310;
    const playerRadius = Math.max(12, Math.min(player.offsetWidth * 0.24, player.offsetHeight * 0.2));

    if (animationsEnabled) {
      const driftScale = bossState.phase === 2 ? 17 : 12;
      bossState.xPercent = 50 + Math.sin(nowClock * 0.00072) * driftScale;
      bossState.yPercent = 24 + Math.sin(nowClock * 0.00125) * 4;
      updateBossElementPosition();
    }

    if (bossState.attackMode === 'idle' && nowClock >= bossState.nextAttackAt) {
      startBossWarning(nowClock);
    } else if (bossState.attackMode === 'warning' && nowClock >= bossState.warningEndsAt) {
      launchBossAttack(nowClock);
    }

    const nextProjectiles = [];
    for (const proj of bossState.projectiles) {
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      if (proj.x < -28 || proj.x > width + 28 || proj.y < -28 || proj.y > height + 28) {
        proj.el.remove();
        continue;
      }
      proj.el.style.left = `${proj.x}px`;
      proj.el.style.top = `${proj.y}px`;
      if (!isDashing && Math.hypot(playerMotion.x - proj.x, playerMotion.y - proj.y) <= playerRadius + proj.radius) {
        proj.el.remove();
        loseLife('collision', { id: 'boss-projectile', type: 'orb' });
        continue;
      }
      nextProjectiles.push(proj);
    }
    bossState.projectiles = nextProjectiles;

    const nextWaves = [];
    for (const wave of bossState.waves) {
      wave.radius += wave.speed * dt;
      if (wave.radius >= wave.maxRadius) {
        wave.el.remove();
        continue;
      }
      const diameter = wave.radius * 2;
      wave.el.style.width = `${diameter}px`;
      wave.el.style.height = `${diameter}px`;
      const fade = Math.max(0.18, 1 - (wave.radius / wave.maxRadius) * 0.72);
      wave.el.style.opacity = String(fade);

      if (!wave.hitPlayer && !isDashing) {
        const dist = Math.hypot(playerMotion.x - wave.x, playerMotion.y - wave.y);
        if (Math.abs(dist - wave.radius) <= playerRadius + wave.thickness * 0.5) {
          wave.hitPlayer = true;
          loseLife('collision', { id: 'boss-energy-wave', type: 'ring' });
        }
      }
      nextWaves.push(wave);
    }
    bossState.waves = nextWaves;
  }

  function collectCrystal(crystal) {
    if (!crystal || crystal.dataset.collected === 'true' || gameOver || levelCompletionPlayed) return false;
    crystal.dataset.collected = 'true';
    crystal.classList.add('is-collected');
    crystal.setAttribute('aria-hidden', 'true');
    const crystalPoints = Number(crystal.dataset.points) || 100;
    const crystalX = crystal._xPx ?? ((Number(crystal.dataset.xPercent) / 100) * (arenaMetrics.width || 420));
    const crystalY = crystal._yPx ?? ((Number(crystal.dataset.yPercent) / 100) * (arenaMetrics.height || 310));
    gameState.crystalsCollected = Math.min(gameState.totalCrystals, gameState.crystalsCollected + 1);
    gameState.crystalPointsEarned += crystalPoints;
    awardScore(crystalPoints);
    playCrystalSound(gameState.crystalsCollected);
    spawnRainbowBurst(crystalX, crystalY, crystalPoints);
    triggerCinematicMoment('collect');
    if (settings.vibration && vibrationSupported) {
      try { navigator.vibrate(18); } catch { /* Unsupported implementations should not block play. */ }
    }
    window.dispatchEvent(new CustomEvent('game:crystal-collected', {
      detail: {
        id: crystal.dataset.crystalId,
        points: crystalPoints,
        level: gameState.level,
        collected: gameState.crystalsCollected,
        total: gameState.totalCrystals
      }
    }));

    if (gameState.level === TOTAL_LEVELS && bossState.active && !bossState.defeated) {
      const platform = document.querySelector('.arena-platform');
      if (platform) {
        const pBounds = platform.getBoundingClientRect();
        const cBounds = crystal.getBoundingClientRect();
        const fromX = cBounds.width ? (cBounds.left + cBounds.width / 2 - pBounds.left) : playerMotion.x;
        const fromY = cBounds.height ? (cBounds.top + cBounds.height / 2 - pBounds.top) : playerMotion.y;
        const bossCenter = getBossCenterPx();
        spawnBossStrikeBeam(fromX, fromY, bossCenter.x, bossCenter.y);
      }
      damageBoss(BOSS_CRYSTAL_DAMAGE);
    } else {
      const targetProgress = Math.min(100, Math.round((gameState.crystalsCollected / Math.max(1, gameState.totalCrystals)) * 100));
      setProgress(targetProgress);
    }

    window.setTimeout(() => {
      crystal.remove();
      cachedCrystals = cachedCrystals.filter((item) => item !== crystal);
    }, 600);
    return true;
  }

  function checkCrystalCollections(previousPlayerX = playerMotion.x, previousPlayerY = playerMotion.y) {
    const { arena, player, platform } = getMovementElements();
    if (!arena || arena.hidden || gameOver || !player || !platform || cachedCrystals.length === 0) return;
    const playerRadius = arenaMetrics.playerRadius || Math.max(12, Math.min(player.offsetWidth * 0.24, player.offsetHeight * 0.2));
    const width = arenaMetrics.width || platform.clientWidth || 420;
    const height = arenaMetrics.height || platform.clientHeight || 310;
    const travel = Math.hypot(playerMotion.x - previousPlayerX, playerMotion.y - previousPlayerY);
    const sampleCount = Math.min(14, Math.max(1, Math.ceil(travel / Math.max(7, playerRadius * 0.5))));

    for (const crystal of cachedCrystals) {
      if (crystal.dataset.collected === 'true') continue;
      const crystalX = crystal._xPx ?? ((Number(crystal.dataset.xPercent) / 100) * width);
      const crystalY = crystal._yPx ?? ((Number(crystal.dataset.yPercent) / 100) * height);
      const crystalRadius = crystal._radius || 14;
      for (let sample = 0; sample <= sampleCount; sample += 1) {
        const progress = sample / sampleCount;
        const playerX = previousPlayerX + (playerMotion.x - previousPlayerX) * progress;
        const playerY = previousPlayerY + (playerMotion.y - previousPlayerY) * progress;
        if (Math.hypot(playerX - crystalX, playerY - crystalY) <= playerRadius + crystalRadius) {
          collectCrystal(crystal);
          break;
        }
      }
    }
  }

  function setLevel(level, resetRun = false) {
    const safeLevel = Math.min(TOTAL_LEVELS, Math.max(1, Math.floor(Number(level) || 1)));
    const levelCrystals = crystalLayouts[safeLevel] || crystalLayouts[1];
    gameState.level = safeLevel;
    gameState.progress = 0;
    gameState.crystalsCollected = 0;
    gameState.totalCrystals = levelCrystals.length;
    gameState.crystalPointsEarned = 0;
    gameState.usedDashInLevel = false;
    levelCompletionPlayed = false;
    window.clearTimeout(levelAdvanceTimer);
    window.cancelAnimationFrame(scoreCountFrame);
    gameState.lives = 3;
    gameState.hints = 2;
    lifeLossLocked = false;
    gameOver = false;
    isPaused = false;
    pausedAt = 0;
    activeCollisions.clear();
    overlappingObstacles.clear();
    damagedObstacleContacts.clear();
    gameStage?.classList.remove('life-hit');
    gameStage?.classList.remove('is-ending');
    window.clearTimeout(cinematicTimer);
    window.clearTimeout(feedbackToastTimer);
    window.clearTimeout(quickTipTimer);
    const toastEl = document.querySelector('#arena-feedback-toast');
    if (toastEl) toastEl.hidden = true;
    const pauseOverlay = document.querySelector('#pause-overlay');
    if (pauseOverlay) pauseOverlay.hidden = true;
    document.querySelector('#arena-screen')?.classList.remove('is-cinematic-zoom', 'is-cinematic-impact', 'is-cinematic-collect', 'is-cinematic-complete', 'is-slow-motion', 'is-paused');
    const quickTipEl = document.querySelector('#arena-quick-tip');
    if (quickTipEl) {
      if (safeLevel === 1) {
        quickTipEl.hidden = false;
        quickTipTimer = window.setTimeout(() => { quickTipEl.hidden = true; }, 4500);
      } else {
        quickTipEl.hidden = true;
      }
    }
    slowMotionUntil = 0;
    window.clearTimeout(damageFlashTimer);
    dismissHint();
    if (resetRun) {
      gameState.score = 0;
      runScoreAtLevelStart = 0;
      gameState.lives = 3;
      gameState.hints = 2;
      gameState.progress = 0;
    } else {
      runScoreAtLevelStart = gameState.score;
    }
    const selectedCard = document.querySelector(`.level-card[data-level="${safeLevel}"]`);
    if (selectedCard && !selectedCard.disabled) {
      document.querySelectorAll('.level-card').forEach((card) => {
        card.classList.toggle('is-selected', card === selectedCard);
      });
    }
    syncProgressionUi();
    const levelName = levelNames[safeLevel] || 'NEON AWAKENING';
    const arena = document.querySelector('#arena-screen');
    const heading = document.querySelector('#arena-heading');
    const subtitle = document.querySelector('#arena-subtitle');
    if (arena) {
      arena.dataset.level = String(safeLevel);
      arena.classList.remove('is-level-transitioning', 'is-level-complete');
      void arena.offsetWidth;
      arena.classList.add('is-level-transitioning');
      window.clearTimeout(levelTransitionTimer);
      levelTransitionTimer = window.setTimeout(() => arena.classList.remove('is-level-transitioning'), animationsEnabled ? 900 : 0);
    }
    renderLevelObstacles(safeLevel);
    renderLevelCrystals(safeLevel);
    if (safeLevel === TOTAL_LEVELS) {
      initBossForLevel7();
    } else {
      resetBossState();
    }
    if (heading) {
      const words = levelName.split(' ');
      const headingLead = words.length > 1 ? words.slice(0, -1).join(' ') : 'THE';
      heading.innerHTML = `${headingLead} <span>${words.at(-1)}</span>`;
    }
    if (subtitle) subtitle.textContent = levelAtmospheres[safeLevel].subtitle;
    document.querySelector('#arena-player')?.classList.remove('is-invulnerable');
    updateGameHud();
  }

  function setLives(lives) {
    gameState.lives = Math.min(3, Math.max(0, Math.floor(Number(lives) || 0)));
    updateGameHud();
    const arena = document.querySelector('#arena-screen');
    if (gameState.lives === 0 && !gameOver && arena && !arena.hidden) finishGameOver();
  }

  function finishGameOver() {
    if (gameOver) return;
    gameOver = true;
    lifeLossLocked = true;
    window.clearTimeout(levelAdvanceTimer);
    clearBossTimersAndLayers();
    bossState.active = false;
    movementKeys.clear();
    playerMotion.vx = 0;
    playerMotion.vy = 0;
    playerMotion.dashUntil = 0;
    window.cancelAnimationFrame(movementFrame);
    movementFrame = 0;
    document.querySelector('#arena-player')?.classList.remove('is-moving', 'is-dashing');
    if (gameState.score > progressData.bestTotalScore) {
      progressData.bestTotalScore = gameState.score;
      saveProgress();
      syncProgressionUi();
    }
    const finalScore = document.querySelector('#game-over-score');
    if (finalScore) finalScore.textContent = String(gameState.score).padStart(6, '0');

    gameStage?.classList.add('is-ending');
    playGameOverSound();
    window.setTimeout(() => {
      if (gameOver) showScreen('game-over');
    }, 650);
  }

  function showArenaFeedbackToast(message, durationMs = 1700) {
    const toast = document.querySelector('#arena-feedback-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(feedbackToastTimer);
    feedbackToastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, durationMs);
  }

  function loseLife(reason = 'collision', collisionInfo = null) {
    const arena = document.querySelector('#arena-screen');
    if (gameOver || lifeLossLocked || levelCompletionPlayed || gameState.lives <= 0 || !arena || arena.hidden) return false;
    lifeLossLocked = true;
    gameState.lives = Math.max(0, gameState.lives - 1);
    const lostHeart = document.querySelectorAll('#hud-hearts span')[gameState.lives];
    if (lostHeart) {
      lostHeart.classList.remove('is-losing');
      void lostHeart.offsetWidth;
      lostHeart.classList.add('is-losing');
    }
    updateGameHud();

    gameStage?.classList.remove('life-hit');
    void gameStage?.offsetWidth;
    gameStage?.classList.add('life-hit');
    window.clearTimeout(damageFlashTimer);
    damageFlashTimer = window.setTimeout(() => gameStage?.classList.remove('life-hit'), 560);
    triggerScreenShake();
    if (reason === 'collision' && collisionInfo) {
      spawnImpactEffect(collisionInfo.id, collisionInfo.type);
      triggerCinematicMoment('impact');
      playImpactSound(collisionInfo.type);
      if (collisionInfo.id) {
        const hitObstacle = cachedObstacles.find((item) => item.dataset.obstacleId === String(collisionInfo.id));
        if (hitObstacle && hitObstacle.dataset.obstacleType !== 'laser') {
          const width = arenaMetrics.width || 420;
          const height = arenaMetrics.height || 310;
          const ox = hitObstacle._xPx ?? ((Number(hitObstacle.dataset.baseX) / 100) * width);
          const oy = hitObstacle._yPx ?? ((Number(hitObstacle.dataset.baseY) / 100) * height);
          const rx = playerMotion.x - ox;
          const ry = playerMotion.y - oy;
          const rDist = Math.hypot(rx, ry) || 1;
          const recoilSpeed = getBaseMoveSpeed() * 0.72;
          playerMotion.vx = (rx / rDist) * recoilSpeed;
          playerMotion.vy = (ry / rDist) * recoilSpeed;
        }
      }
      if (settings.vibration && vibrationSupported) {
        try { navigator.vibrate([22, 24, 14]); } catch { /* Unsupported implementations should not block play. */ }
      }
    } else {
      playSoundEffect();
    }

    if (gameState.lives === 0) {
      showArenaFeedbackToast('NO LIVES LEFT · SIGNAL LOST', 900);
      finishGameOver();
    } else {
      showArenaFeedbackToast(`HIT OBSTACLE! -1 ♥ (${gameState.lives} ${gameState.lives === 1 ? 'LIFE' : 'LIVES'} LEFT)`);
      const playerEl = document.querySelector('#arena-player');
      playerEl?.classList.add('is-invulnerable');
      window.setTimeout(() => {
        lifeLossLocked = false;
        playerEl?.classList.remove('is-invulnerable');
      }, 950);
    }
    return true;
  }

  function reportCollision(collisionId = 'arena-contact') {
    const id = String(collisionId);
    if (activeCollisions.has(id)) return false;
    const obstacle = [...document.querySelectorAll('#obstacle-field .arena-obstacle')]
      .find((item) => item.dataset.obstacleId === id);
    const collisionInfo = { id, type: obstacle?.dataset.obstacleType || 'barrier' };
    if (!loseLife('collision', collisionInfo)) return false;
    activeCollisions.add(id);
    return true;
  }

  function clearCollision(collisionId = 'arena-contact') {
    activeCollisions.delete(String(collisionId));
  }

  function setHints(hints) {
    gameState.hints = Math.min(2, Math.max(0, Math.floor(Number(hints) || 0)));
    updateGameHud();
  }

  function dismissHint() {
    window.clearTimeout(hintTimer);
    const reveal = document.querySelector('#hint-reveal');
    reveal?.classList.remove('is-revealing');
    if (reveal) reveal.hidden = true;
  }

  function requestHint() {
    const arena = document.querySelector('#arena-screen');
    if (!arena || arena.hidden || gameOver || gameState.hints <= 0) return false;
    const clues = levelHints[gameState.level] || levelHints[1];
    const clueIndex = Math.min(clues.length - 1, 2 - gameState.hints);
    const reveal = document.querySelector('#hint-reveal');
    const clueText = document.querySelector('#hint-reveal-text');
    if (!reveal || !clueText) return false;

    gameState.hints -= 1;
    updateGameHud();
    playHintSound();
    clueText.textContent = clues[clueIndex];
    reveal.hidden = false;
    reveal.classList.remove('is-revealing');
    void reveal.offsetWidth;
    reveal.classList.add('is-revealing');
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(dismissHint, 8500);
    return true;
  }

  function animateScoreCounter(element, targetScore) {
    if (!element) return;
    window.cancelAnimationFrame(scoreCountFrame);
    const target = Math.max(0, Math.floor(targetScore));
    if (!animationsEnabled || target === 0) {
      element.textContent = String(target).padStart(6, '0');
      return;
    }
    const duration = 750;
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = String(Math.round(target * eased)).padStart(6, '0');
      if (progress < 1) {
        scoreCountFrame = window.requestAnimationFrame(tick);
      }
    };
    scoreCountFrame = window.requestAnimationFrame(tick);
  }

  function populateLevelCompleteScreen(summary) {
    const screen = document.querySelector('#level-complete-screen');
    if (!screen) return;
    const {
      completedLevel,
      levelName,
      stars,
      crystalsCollected,
      totalCrystals,
      livesRemaining,
      pickupPoints,
      crystalBonus,
      objectiveBonus,
      vitalityBonus,
      totalRunScore,
      bestLevelScore,
      isNewBest,
      unlockedNewLevel,
      earnedBadges,
      newlyUnlockedBadges
    } = summary;

    const isCampaignComplete = completedLevel >= TOTAL_LEVELS;
    screen.dataset.level = String(completedLevel);
    screen.classList.toggle('is-campaign-complete', isCampaignComplete);

    const eyebrowText = document.querySelector('#complete-eyebrow-text');
    const heading = document.querySelector('#level-complete-heading');
    const subtitle = document.querySelector('#level-complete-subtitle');
    const unlockText = document.querySelector('#complete-unlock-text');
    const statusValue = document.querySelector('#complete-status-value');
    const livesSub = document.querySelector('#complete-lives-sub');
    const crystalsValue = document.querySelector('#complete-crystals-value');
    const crystalPips = document.querySelector('#complete-crystal-pips');
    const totalScoreEl = document.querySelector('#complete-total-score');
    const newBestTag = document.querySelector('#complete-new-best');
    const bestScoreNote = document.querySelector('#complete-best-score-note');
    const pickupsEl = document.querySelector('#breakdown-pickups');
    const crystalBonusEl = document.querySelector('#breakdown-crystal-bonus');
    const objectiveBonusEl = document.querySelector('#breakdown-objective-bonus');
    const vitalityBonusEl = document.querySelector('#breakdown-vitality-bonus');
    const badgesList = document.querySelector('#complete-badges-list');
    const nextBtn = document.querySelector('#complete-next-btn');
    const nextLabel = document.querySelector('#complete-next-label');

    if (eyebrowText) {
      eyebrowText.textContent = isCampaignComplete
        ? 'CAMPAIGN COMPLETE · ALL 7 DIMENSIONS MASTERED'
        : 'OBJECTIVE COMPLETE · SIGNAL SYNCHRONIZED';
    }
    if (heading) {
      heading.innerHTML = isCampaignComplete
        ? 'FINAL DIMENSION <span>MASTERED</span>'
        : `LEVEL ${String(completedLevel).padStart(2, '0')} <span>COMPLETE</span>`;
    }
    if (subtitle) {
      subtitle.textContent = isCampaignComplete
        ? 'All 7 signal paths harmonized. You have illuminated the entire Quadarpole.'
        : `${levelName} stabilized. Bonus energy awarded for your precision.`;
    }
    if (unlockText) {
      if (isCampaignComplete) {
        unlockText.textContent = 'ALL 7 LEVELS COMPLETED · FULL ACCESS UNLOCKED';
      } else {
        const nextLvl = completedLevel + 1;
        const nextName = levelNames[nextLvl] || '';
        unlockText.textContent = unlockedNewLevel
          ? `LEVEL ${String(nextLvl).padStart(2, '0')} · ${nextName} UNLOCKED!`
          : `LEVEL ${String(nextLvl).padStart(2, '0')} · ${nextName} READY`;
      }
    }
    if (statusValue) statusValue.textContent = isCampaignComplete ? 'MASTERED' : 'COMPLETED';
    if (livesSub) livesSub.textContent = `${livesRemaining} / 3 LIVES REMAINING`;
    if (crystalsValue) crystalsValue.textContent = `${crystalsCollected} / ${totalCrystals}`;
    if (crystalPips) {
      crystalPips.replaceChildren(...Array.from({ length: totalCrystals }, (_, index) => {
        const pip = document.createElement('span');
        pip.className = `crystal-pip${index < crystalsCollected ? ' is-collected' : ''}`;
        return pip;
      }));
    }
    if (newBestTag) newBestTag.hidden = !isNewBest;
    if (bestScoreNote) bestScoreNote.textContent = `LEVEL BEST: ${String(bestLevelScore).padStart(6, '0')}`;
    if (pickupsEl) pickupsEl.textContent = `+${pickupPoints}`;
    if (crystalBonusEl) crystalBonusEl.textContent = `+${crystalBonus}`;
    if (objectiveBonusEl) objectiveBonusEl.textContent = `+${objectiveBonus}`;
    if (vitalityBonusEl) vitalityBonusEl.textContent = `+${vitalityBonus}`;

    document.querySelectorAll('#complete-stars .reward-star').forEach((starEl) => {
      const starIndex = Number(starEl.dataset.star);
      starEl.classList.remove('is-earned');
      void starEl.offsetWidth;
      if (starIndex <= stars) starEl.classList.add('is-earned');
    });

    if (badgesList) {
      const displayBadges = earnedBadges.length ? earnedBadges : [achievementCatalog[0]];
      const newSet = new Set(newlyUnlockedBadges.map((b) => b.id));
      badgesList.replaceChildren(...displayBadges.map((badge) => {
        const item = document.createElement('span');
        const isNew = newSet.has(badge.id);
        item.className = `complete-badge${isNew ? ' is-newly-unlocked' : ''}`;
        item.title = badge.desc;
        item.innerHTML = `<span class="complete-badge__icon" aria-hidden="true">${badge.icon}</span><span>${badge.title}</span>${isNew ? '<em class="complete-badge__tag">NEW</em>' : ''}`;
        return item;
      }));
    }

    if (nextBtn && nextLabel) {
      if (isCampaignComplete) {
        nextBtn.dataset.action = 'new-game';
        nextLabel.textContent = 'PLAY AGAIN (LEVEL 01)';
      } else {
        nextBtn.dataset.action = 'next-level';
        nextLabel.textContent = `NEXT LEVEL · ${String(completedLevel + 1).padStart(2, '0')}`;
      }
    }

    animateScoreCounter(totalScoreEl, totalRunScore);
  }

  function spawnVictoryFirework() {
    if (!animationsEnabled || !settings.particles || document.hidden) return;
    const screen = document.querySelector('#grand-victory-screen');
    const layer = document.querySelector('#victory-fireworks-layer');
    if (!screen || screen.hidden || !layer) return;

    const palette = ['#51e4f2', '#ffd46a', '#ff70d0', '#9e61ff', '#6dffbe'];
    const color = palette[Math.floor(Math.random() * palette.length)];
    const burst = document.createElement('span');
    burst.className = 'firework-burst';
    burst.style.left = `${12 + Math.random() * 76}%`;
    burst.style.top = `${10 + Math.random() * 52}%`;
    burst.style.setProperty('--fw-color', color);

    const ring = document.createElement('i');
    ring.className = 'firework-ring';
    burst.append(ring);

    const sparkCount = 12;
    for (let i = 0; i < sparkCount; i += 1) {
      const spark = document.createElement('i');
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25;
      const dist = 28 + Math.random() * 44;
      spark.className = 'firework-spark';
      spark.style.setProperty('--fx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--fy', `${Math.sin(angle) * dist}px`);
      burst.append(spark);
    }

    while (layer.children.length >= 6) layer.firstElementChild.remove();
    layer.append(burst);
    window.setTimeout(() => burst.remove(), 1050);
  }

  function stopVictoryFireworks() {
    window.clearInterval(victoryFireworksTimer);
    victoryFireworksTimer = 0;
    const layer = document.querySelector('#victory-fireworks-layer');
    if (layer) layer.replaceChildren();
  }

  function startVictoryFireworks() {
    stopVictoryFireworks();
    if (!animationsEnabled || !settings.particles) return;
    spawnVictoryFirework();
    window.setTimeout(spawnVictoryFirework, 260);
    victoryFireworksTimer = window.setInterval(spawnVictoryFirework, 720);
  }

  function populateGrandVictoryScreen(summary) {
    const screen = document.querySelector('#grand-victory-screen');
    if (!screen) return;
    screen.classList.remove('is-exiting');

    const totalScoreEl = document.querySelector('#victory-total-score');
    const newBestEl = document.querySelector('#victory-new-best');
    const bestNoteEl = document.querySelector('#victory-best-note');
    const crystalsTotalEl = document.querySelector('#victory-crystals-total');
    const crystalsSubEl = document.querySelector('#victory-crystals-sub');
    const levelsCountEl = document.querySelector('#victory-levels-count');
    const starsTotalEl = document.querySelector('#victory-stars-total');
    const levelsStripEl = document.querySelector('#victory-levels-strip');
    const achievementsCountEl = document.querySelector('#victory-achievements-count');
    const achievementsGridEl = document.querySelector('#victory-achievements-grid');

    const totalCampaignCrystals = Object.values(progressData.levelCrystals).reduce((sum, n) => sum + (Number(n) || 0), 0);
    const maxCampaignCrystals = 26;
    const totalStars = Object.values(progressData.levelStars).reduce((sum, n) => sum + (Number(n) || 0), 0);

    if (newBestEl) newBestEl.hidden = !summary.isNewCampaignBest;
    if (bestNoteEl) bestNoteEl.textContent = `BEST RECORD: ${String(progressData.bestTotalScore).padStart(6, '0')}`;
    if (crystalsTotalEl) crystalsTotalEl.textContent = `${totalCampaignCrystals} / ${maxCampaignCrystals}`;
    if (crystalsSubEl) {
      crystalsSubEl.textContent = totalCampaignCrystals >= maxCampaignCrystals
        ? 'PERFECT HARVEST · ALL CRYSTALS COLLECTED'
        : 'RESONANCE ENERGY HARVESTED';
    }
    if (levelsCountEl) levelsCountEl.textContent = `${progressData.completedLevels.length} / ${TOTAL_LEVELS}`;
    if (starsTotalEl) starsTotalEl.textContent = `${totalStars} / ${TOTAL_LEVELS * 3} ★ EARNED`;

    if (levelsStripEl) {
      levelsStripEl.replaceChildren(...Array.from({ length: TOTAL_LEVELS }, (_, idx) => {
        const lvl = idx + 1;
        const stars = progressData.levelStars[String(lvl)] || 0;
        const pill = document.createElement('div');
        pill.className = 'victory-level-pill';
        pill.innerHTML = `<span class="victory-level-pill__num">${String(lvl).padStart(2, '0')} ✓</span><span class="victory-level-pill__name">${levelNames[lvl]}</span><span class="victory-level-pill__stars" aria-hidden="true">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
        return pill;
      }));
    }

    if (achievementsCountEl) {
      achievementsCountEl.textContent = `${progressData.achievements.length} / ${achievementCatalog.length} UNLOCKED`;
    }
    if (achievementsGridEl) {
      achievementsGridEl.replaceChildren(...achievementCatalog.map((badge) => {
        const unlocked = progressData.achievements.includes(badge.id);
        const card = document.createElement('div');
        card.className = `victory-achievement-card${unlocked ? ' is-unlocked' : ''}`;
        card.innerHTML = `<span class="victory-achievement-card__icon" aria-hidden="true">${badge.icon}</span><div class="victory-achievement-card__body"><span class="victory-achievement-card__title">${badge.title}</span><span class="victory-achievement-card__desc">${badge.desc}</span></div>`;
        return card;
      }));
    }

    animateScoreCounter(totalScoreEl, summary.totalRunScore);
    startVictoryFireworks();
  }

  function completeCurrentLevel() {
    if (gameOver || levelCompletionPlayed) return;
    levelCompletionPlayed = true;
    lifeLossLocked = true;
    movementKeys.clear();
    playerMotion.dashUntil = 0;

    const completedLevel = gameState.level;
    const totalCrystals = Math.max(1, gameState.totalCrystals);
    const crystalsCollected = Math.min(totalCrystals, gameState.crystalsCollected);
    const allCrystals = crystalsCollected >= totalCrystals;
    const pickupPoints = gameState.crystalPointsEarned;
    const crystalBonus = (crystalsCollected * 75) + (allCrystals ? 250 : 0);
    const objectiveBonus = 300 + completedLevel * 100;
    const vitalityBonus = gameState.lives * 150;
    const totalBonus = crystalBonus + objectiveBonus + vitalityBonus;

    awardScore(totalBonus);
    const levelEarnedScore = pickupPoints + totalBonus;

    let stars = 1;
    if (allCrystals || gameState.lives === 3) stars = 2;
    if (allCrystals && gameState.lives >= 2) stars = 3;

    progressData.hasStarted = true;
    if (!progressData.completedLevels.includes(completedLevel)) {
      progressData.completedLevels = [...progressData.completedLevels, completedLevel].sort((a, b) => a - b);
    }
    const previousUnlocked = progressData.unlockedLevel;
    const nextTarget = Math.min(TOTAL_LEVELS, completedLevel + 1);
    const unlockedNewLevel = completedLevel < TOTAL_LEVELS && nextTarget > previousUnlocked;
    if (completedLevel < TOTAL_LEVELS) {
      progressData.unlockedLevel = Math.max(progressData.unlockedLevel, nextTarget);
    }

    const prevBestLevel = progressData.bestScores[String(completedLevel)] || 0;
    const isNewBest = levelEarnedScore > prevBestLevel;
    const bestLevelScore = Math.max(prevBestLevel, levelEarnedScore);
    const prevBestTotal = progressData.bestTotalScore;
    const isNewCampaignBest = gameState.score > prevBestTotal;
    progressData.bestScores[String(completedLevel)] = bestLevelScore;
    progressData.bestTotalScore = Math.max(prevBestTotal, gameState.score);
    progressData.levelStars[String(completedLevel)] = Math.max(progressData.levelStars[String(completedLevel)] || 0, stars);
    progressData.levelCrystals[String(completedLevel)] = Math.max(progressData.levelCrystals[String(completedLevel)] || 0, crystalsCollected);

    const earnedThisRunIds = [];
    if (completedLevel === 1) earnedThisRunIds.push('first-signal');
    if (allCrystals) earnedThisRunIds.push('crystal-seeker');
    if (gameState.lives === 3) earnedThisRunIds.push('untouched');
    if (gameState.usedDashInLevel) earnedThisRunIds.push('dash-flow');
    if (progressData.unlockedLevel >= 4) earnedThisRunIds.push('midpoint');
    if (completedLevel >= 5) earnedThisRunIds.push('storm-breaker');
    if (progressData.completedLevels.length >= TOTAL_LEVELS) earnedThisRunIds.push('campaign-master');

    const newlyUnlockedBadges = [];
    const earnedBadges = [];
    for (const id of earnedThisRunIds) {
      const badge = achievementCatalog.find((entry) => entry.id === id);
      if (!badge) continue;
      earnedBadges.push(badge);
      if (!progressData.achievements.includes(id)) {
        progressData.achievements.push(id);
        newlyUnlockedBadges.push(badge);
      }
    }

    saveProgress();
    syncProgressionUi();

    const allSevenCompleted = Array.from({ length: TOTAL_LEVELS }, (_, idx) => idx + 1)
      .every((lvl) => progressData.completedLevels.includes(lvl));
    const triggerGrandVictory = completedLevel === TOTAL_LEVELS && bossState.defeated && allSevenCompleted;

    if (triggerGrandVictory) {
      playGrandVictoryFanfare();
      triggerScreenShake();
      if (animationsEnabled) spawnRainbowBurst();
    } else {
      playLevelCompleteSound();
    }
    triggerCinematicMoment('complete');

    window.dispatchEvent(new CustomEvent('game:level-complete', {
      detail: {
        level: completedLevel,
        score: gameState.score,
        levelScore: levelEarnedScore,
        crystalsCollected,
        totalCrystals,
        stars,
        unlockedLevel: progressData.unlockedLevel,
        source: 'hud'
      }
    }));
    if (triggerGrandVictory) {
      window.dispatchEvent(new CustomEvent('game:campaign-complete', {
        detail: { score: gameState.score, achievements: [...progressData.achievements] }
      }));
    }

    const arena = document.querySelector('#arena-screen');
    arena?.classList.add('is-level-complete');

    window.clearTimeout(levelAdvanceTimer);
    levelAdvanceTimer = window.setTimeout(() => {
      const activeArena = document.querySelector('#arena-screen');
      if (gameOver || gameState.level !== completedLevel || !activeArena || activeArena.hidden) return;
      if (triggerGrandVictory) {
        showScreen('grand-victory');
        populateGrandVictoryScreen({
          totalRunScore: gameState.score,
          isNewCampaignBest
        });
      } else {
        showScreen('level-complete');
        populateLevelCompleteScreen({
          completedLevel,
          levelName: levelNames[completedLevel] || 'SIGNAL',
          stars,
          crystalsCollected,
          totalCrystals,
          livesRemaining: gameState.lives,
          pickupPoints,
          crystalBonus,
          objectiveBonus,
          vitalityBonus,
          totalRunScore: gameState.score,
          bestLevelScore,
          isNewBest,
          unlockedNewLevel,
          earnedBadges,
          newlyUnlockedBadges
        });
      }
    }, animationsEnabled ? (triggerGrandVictory ? 1250 : 1100) : 280);
  }

  function setProgress(progress) {
    const previousProgress = gameState.progress;
    const clamped = Math.min(100, Math.max(0, Math.floor(Number(progress) || 0)));
    if (clamped >= 100 && gameState.level === TOTAL_LEVELS && bossState.active && !bossState.defeated) {
      defeatBoss();
      return;
    }
    gameState.progress = clamped;
    updateGameHud();
    if (gameState.progress >= 100 && previousProgress < 100 && !levelCompletionPlayed) {
      completeCurrentLevel();
    }
  }

  function completeLevel() {
    setProgress(100);
  }

  function startNewGame() {
    progressData.unlockedLevel = 1;
    progressData.completedLevels = [];
    progressData.levelCrystals = {};
    progressData.hasStarted = true;
    saveProgress();
    syncProgressionUi();
    setLevel(1, true);
    showScreen('arena');
  }

  function continueLatestLevel() {
    const resumeLevel = Math.min(TOTAL_LEVELS, Math.max(1, progressData.unlockedLevel || 1));
    progressData.hasStarted = true;
    saveProgress();
    syncProgressionUi();
    setLevel(resumeLevel, true);
    showScreen('arena');
  }

  window.illuminatedGame = Object.freeze({
    addScore: awardScore,
    setLevel,
    setLives,
    setHints,
    setProgress,
    completeLevel,
    requestHint,
    loseLife,
    reportCollision,
    clearCollision,
    damageBoss,
    getBossState: () => ({
      active: bossState.active,
      hp: bossState.hp,
      maxHp: bossState.maxHp,
      phase: bossState.phase,
      defeated: bossState.defeated,
      attackMode: bossState.attackMode,
      attackType: bossState.attackType,
      projectileCount: bossState.projectiles.length,
      waveCount: bossState.waves.length
    }),
    startNewGame,
    continueGame: continueLatestLevel,
    pauseGame,
    resumeGame,
    isPaused: () => isPaused,
    alternateQuadrupole,
    toggleMirrorSwitch,
    emitIon: () => emitNewIon(true),
    getPhysicsState: () => ({
      level: chamberState.level,
      ionsFocused: chamberState.ionsFocused,
      ionsRequired: chamberState.ionsRequired,
      ion: { x: playerMotion.x, y: playerMotion.y, vx: playerMotion.vx, vy: playerMotion.vy },
      quadrupoles: chamberState.quadrupoles.map((q) => ({ id: q.id, polarity: q.polarity, x: q.x, y: q.y })),
      mirrors: chamberState.mirrors.map((m) => ({ id: m.id, angleDeg: m.angleDeg, switchId: m.switchId })),
      inkZones: chamberState.inkZones.map((ink) => ({ id: ink.id, currentAlpha: ink.currentAlpha }))
    }),
    getProgress: () => ({
      ...progressData,
      completedLevels: [...progressData.completedLevels],
      bestScores: { ...progressData.bestScores },
      levelStars: { ...progressData.levelStars },
      achievements: [...progressData.achievements]
    }),
    reportIncorrectAttempt: () => loseLife('incorrect')
  });

  window.addEventListener('game:score', (event) => awardScore(event.detail?.points));
  window.addEventListener('game:lives', (event) => setLives(event.detail?.lives));
  window.addEventListener('game:hints', (event) => setHints(event.detail?.hints));
  window.addEventListener('game:progress', (event) => setProgress(event.detail?.progress));
  window.addEventListener('game:level-complete', (event) => {
    if (event.detail?.source !== 'hud') completeLevel();
  });
  window.addEventListener('game:collision', (event) => reportCollision(event.detail?.id || 'arena-contact'));
  window.addEventListener('game:collision-end', (event) => clearCollision(event.detail?.id || 'arena-contact'));
  window.addEventListener('game:incorrect-attempt', () => loseLife('incorrect'));
  updateGameHud();

  function getMovementElements() {
    return {
      arena: document.querySelector('#arena-screen'),
      platform: document.querySelector('.arena-platform'),
      player: document.querySelector('#arena-player'),
      dashStatus: document.querySelector('#arena-dash-status')
    };
  }

  function refreshArenaMetrics() {
    const { platform, player } = getMovementElements();
    const width = platform?.clientWidth || 420;
    const height = platform?.clientHeight || 310;
    const playerW = player?.offsetWidth || 40;
    const playerH = player?.offsetHeight || 40;
    arenaMetrics.width = width;
    arenaMetrics.height = height;
    arenaMetrics.playerHalfW = playerW / 2;
    arenaMetrics.playerHalfH = playerH / 2;
    arenaMetrics.playerRadius = Math.max(12, Math.min(playerW * 0.24, playerH * 0.2));

    for (const obstacle of cachedObstacles) {
      const ow = obstacle.offsetWidth || 34;
      const oh = obstacle.offsetHeight || 34;
      obstacle._halfW = ow / 2;
      obstacle._halfH = oh / 2;
      obstacle._minDim = Math.min(ow, oh);
      obstacle._staticAngle = Number.parseFloat(obstacle.style.getPropertyValue('--obstacle-angle')) || 0;
    }

    for (const crystal of cachedCrystals) {
      const cw = crystal.offsetWidth || 30;
      const ch = crystal.offsetHeight || 38;
      crystal._xPx = (Number(crystal.dataset.xPercent) / 100) * width;
      crystal._yPx = (Number(crystal.dataset.yPercent) / 100) * height;
      crystal._radius = Math.max(cw, ch) * 0.34;
    }
  }

  function clampPlayerPosition() {
    const { platform, player } = getMovementElements();
    if (!platform || !player) return;
    const width = arenaMetrics.width || platform.clientWidth;
    const height = arenaMetrics.height || platform.clientHeight;
    const halfW = arenaMetrics.playerHalfW || (player.offsetWidth / 2);
    const halfH = arenaMetrics.playerHalfH || (player.offsetHeight / 2);
    const maxX = Math.max(halfW, width - halfW);
    const maxY = Math.max(halfH, height - halfH);
    const nextX = Math.min(maxX, Math.max(halfW, playerMotion.x));
    const nextY = Math.min(maxY, Math.max(halfH, playerMotion.y));
    if (nextX !== playerMotion.x && Math.sign(playerMotion.vx) === Math.sign(playerMotion.x - nextX)) playerMotion.vx = 0;
    if (nextY !== playerMotion.y && Math.sign(playerMotion.vy) === Math.sign(playerMotion.y - nextY)) playerMotion.vy = 0;
    playerMotion.x = nextX;
    playerMotion.y = nextY;
    player.style.left = `${playerMotion.x}px`;
    player.style.top = `${playerMotion.y}px`;
  }

  function isPlayerTouchingObstacle(obstacle, playerX, playerY, obstacleX, obstacleY, playerRadius, includeInactiveLaser = false) {
    const type = obstacle.dataset.obstacleType;
    const halfWidth = obstacle._halfW ?? (obstacle.offsetWidth / 2);
    const halfHeight = obstacle._halfH ?? (obstacle.offsetHeight / 2);
    const minDim = obstacle._minDim ?? Math.min(halfWidth * 2, halfHeight * 2);
    const dx = playerX - obstacleX;
    const dy = playerY - obstacleY;

    if (type === 'laser') {
      const state = obstacle._laserState ?? obstacle.dataset.laserState;
      if (!includeInactiveLaser && state !== 'active') return false;
      const angle = obstacle._laserAngle ?? (Number.parseFloat(obstacle.style.getPropertyValue('--laser-angle')) || 0);
      const radians = angle * (Math.PI / 180);
      const cos = Math.cos(radians);
      const sin = Math.sin(radians);
      const localX = Math.abs(dx * cos + dy * sin);
      const localY = Math.abs(-dx * sin + dy * cos);
      const beamHalfHeight = Math.max(4, halfHeight);
      const nearestX = Math.max(0, localX - halfWidth);
      const nearestY = Math.max(0, localY - beamHalfHeight);
      return nearestX * nearestX + nearestY * nearestY <= playerRadius * playerRadius;
    }

    if (type === 'orb') {
      return Math.hypot(dx, dy) <= minDim / 2 + playerRadius;
    }
    if (type === 'ring') {
      const outerRadius = minDim / 2;
      const innerRadius = outerRadius * 0.67;
      const distance = Math.hypot(dx, dy);
      return distance + playerRadius >= innerRadius && distance - playerRadius <= outerRadius;
    }

    if (type === 'barrier') {
      const angle = obstacle._staticAngle ?? (Number.parseFloat(obstacle.style.getPropertyValue('--obstacle-angle')) || 0);
      const radians = angle * (Math.PI / 180);
      const cos = Math.cos(radians);
      const sin = Math.sin(radians);
      const localX = Math.abs(dx * cos + dy * sin);
      const localY = Math.abs(-dx * sin + dy * cos);
      const trimW = Math.max(4, halfWidth - 2.5);
      const trimH = Math.max(4, halfHeight - 2);
      const nearestX = Math.max(0, localX - trimW);
      const nearestY = Math.max(0, localY - trimH);
      return nearestX * nearestX + nearestY * nearestY <= playerRadius * playerRadius;
    }

    const trimW = Math.max(4, halfWidth - 2.5);
    const trimH = Math.max(4, halfHeight - 2.5);
    const nearestX = Math.max(0, Math.abs(dx) - trimW);
    const nearestY = Math.max(0, Math.abs(dy) - trimH);
    return nearestX * nearestX + nearestY * nearestY <= playerRadius * playerRadius;
  }

  function checkObstacleCollisions(previousPlayerX = playerMotion.x, previousPlayerY = playerMotion.y) {
    const { arena, player, platform } = getMovementElements();
    if (!arena || arena.hidden || !player || !platform || gameOver) return;
    const width = arenaMetrics.width || platform.clientWidth || 420;
    const height = arenaMetrics.height || platform.clientHeight || 310;
    const playerRadius = arenaMetrics.playerRadius || Math.max(12, Math.min(player.offsetWidth * 0.24, player.offsetHeight * 0.2));
    const currentContacts = new Set();

    for (const obstacle of cachedObstacles) {
      const id = obstacle.dataset.obstacleId;
      if (!id) continue;
      const currentX = obstacle._xPx ?? ((Number(obstacle.dataset.baseX) / 100) * width);
      const currentY = obstacle._yPx ?? ((Number(obstacle.dataset.baseY) / 100) * height);
      const previousObstacle = obstaclePreviousPositions.get(obstacle) || { x: currentX, y: currentY };
      const travel = Math.hypot(playerMotion.x - previousPlayerX, playerMotion.y - previousPlayerY)
        + Math.hypot(currentX - previousObstacle.x, currentY - previousObstacle.y);
      const sampleCount = Math.min(12, Math.max(1, Math.ceil(travel / Math.max(7, playerRadius * 0.55))));
      let touching = false;

      for (let sample = 0; sample <= sampleCount; sample += 1) {
        const progress = sample / sampleCount;
        const playerX = previousPlayerX + (playerMotion.x - previousPlayerX) * progress;
        const playerY = previousPlayerY + (playerMotion.y - previousPlayerY) * progress;
        const obstacleX = previousObstacle.x + (currentX - previousObstacle.x) * progress;
        const obstacleY = previousObstacle.y + (currentY - previousObstacle.y) * progress;
        if (isPlayerTouchingObstacle(obstacle, playerX, playerY, obstacleX, obstacleY, playerRadius, true)) {
          touching = true;
          break;
        }
      }

      obstaclePreviousPositions.set(obstacle, { x: currentX, y: currentY });
      if (touching) {
        currentContacts.add(id);
        const alreadyOverlapping = overlappingObstacles.has(id);
        overlappingObstacles.add(id);
        const laserCanDamage = obstacle.dataset.obstacleType !== 'laser' || (obstacle._laserState ?? obstacle.dataset.laserState) === 'active';
        if (laserCanDamage && !damagedObstacleContacts.has(id) && (!alreadyOverlapping || obstacle.dataset.obstacleType === 'laser')) {
          if (reportCollision(id)) damagedObstacleContacts.add(id);
        }
      }
    }

    overlappingObstacles.forEach((id) => {
      if (!currentContacts.has(id)) {
        overlappingObstacles.delete(id);
        damagedObstacleContacts.delete(id);
        clearCollision(id);
      }
    });
  }

  function resetTouchJoystick() {
    touchInput.x = 0;
    touchInput.y = 0;
    touchInput.active = false;
    touchInput.pointerId = null;
    const joystick = document.querySelector('#touch-joystick');
    const knob = document.querySelector('#touch-joystick-knob');
    joystick?.classList.remove('is-active');
    if (knob) knob.style.transform = 'translate3d(0, 0, 0)';
  }

  function computePredictedTrajectory(width, height, maxSteps = 55) {
    const pts = [];
    let px = playerMotion.x;
    let py = playerMotion.y;
    let pvx = playerMotion.vx;
    let pvy = playerMotion.vy;
    if (Math.hypot(pvx, pvy) < 20) {
      const speed0 = Math.max(118, Math.min(220, Math.min(width, height) * 0.34));
      pvx = (chamberState.emitter.dirX || 1) * speed0;
      pvy = (chamberState.emitter.dirY || 0) * speed0;
    }
    const simDt = 0.025;
    const mirrorHalfLen = Math.min(width, height) * 0.085;
    let lastMirrorId = '';
    for (let step = 0; step < maxSteps; step += 1) {
      pts.push({ x: px, y: py });
      const { ax, ay } = computeQuadrupoleAcceleration(px, py, width, height, chamberState.quadrupoles);
      pvx += ax * simDt;
      pvy += ay * simDt;
      const spd = Math.hypot(pvx, pvy);
      const maxSimSpeed = Math.min(width, height) * 0.55;
      if (spd > maxSimSpeed) {
        pvx = (pvx / spd) * maxSimSpeed;
        pvy = (pvy / spd) * maxSimSpeed;
      }
      px += pvx * simDt;
      py += pvy * simDt;
      for (const m of chamberState.mirrors) {
        if (m.id === lastMirrorId) continue;
        const mx = (m.x / 100) * width;
        const my = (m.y / 100) * height;
        const rad = (m.angleDeg * Math.PI) / 180;
        const tx = Math.cos(rad);
        const ty = Math.sin(rad);
        const hit = distancePointToSegment(px, py, mx - tx * mirrorHalfLen, my - ty * mirrorHalfLen, mx + tx * mirrorHalfLen, my + ty * mirrorHalfLen);
        if (hit.dist <= 11) {
          const nx = -ty;
          const ny = tx;
          const dot = pvx * nx + pvy * ny;
          pvx = pvx - 2 * dot * nx;
          pvy = pvy - 2 * dot * ny;
          lastMirrorId = m.id;
          break;
        }
      }
      if (px < 8 || px > width - 8 || py < 8 || py > height - 8) break;
    }
    return pts;
  }

  function renderPhysicsChamber(worldClock = 0) {
    const physCanvas = document.querySelector('#physics-canvas');
    const ctx = physCanvas?.getContext?.('2d');
    if (!physCanvas || !ctx) return;
    const width = arenaMetrics.width || physCanvas.clientWidth || 420;
    const height = arenaMetrics.height || physCanvas.clientHeight || 310;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (physCanvas.width !== targetW || physCanvas.height !== targetH) {
      physCanvas.width = targetW;
      physCanvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const minDim = Math.min(width, height);
    const tubeR = (chamberState.tubeRadiusPct / 100) * minDim;
    const wps = chamberState.tubeWaypoints;

    // 0. Illuminated Medieval Manuscript Borders & Ancient Scientific Diagrams
    ctx.save();
    // Gold & Lapis Corner Filigree Ornaments
    const cornerSize = Math.max(20, minDim * 0.07);
    const corners = [
      [14, 14, 1, 1],
      [width - 14, 14, -1, 1],
      [14, height - 14, 1, -1],
      [width - 14, height - 14, -1, -1]
    ];
    for (const [cx0, cy0, sx, sy] of corners) {
      ctx.strokeStyle = 'rgba(242, 198, 112, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0 + sy * cornerSize);
      ctx.lineTo(cx0, cy0);
      ctx.lineTo(cx0 + sx * cornerSize, cy0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(79, 148, 255, 0.32)';
      ctx.beginPath();
      ctx.arc(cx0 + sx * 8, cy0 + sy * 8, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Faint Astrolabe / Geometric Diagram in Center Background
    const astroR = minDim * 0.36;
    ctx.strokeStyle = 'rgba(242, 198, 112, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.5, astroR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.5, astroR * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    for (let deg = 0; deg < 360; deg += 45) {
      const a = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + Math.cos(a) * astroR * 0.92, height * 0.5 + Math.sin(a) * astroR * 0.92);
      ctx.lineTo(width * 0.5 + Math.cos(a) * astroR * 1.04, height * 0.5 + Math.sin(a) * astroR * 1.04);
      ctx.stroke();
    }
    ctx.restore();

    // 1. Winding Illuminated Manuscript Glass Tube (Gold Leaf Border + Royal Lapis Corridor)
    if (wps.length >= 2) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      wps.forEach((p, idx) => {
        const px = (p.x / 100) * width;
        const py = (p.y / 100) * height;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      // Outer gilded manuscript gold leaf border
      ctx.strokeStyle = 'rgba(242, 198, 112, 0.56)';
      ctx.lineWidth = tubeR * 2 + 7;
      ctx.stroke();
      // Deep lapis-blue glass tube interior
      ctx.strokeStyle = 'rgba(11, 22, 54, 0.92)';
      ctx.lineWidth = tubeR * 2;
      ctx.stroke();
      // Crisp luminous blue inner rail
      ctx.strokeStyle = 'rgba(81, 228, 242, 0.46)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Subtle animated directional chevrons inside the winding tube
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.34)';
      ctx.lineWidth = 1.6;
      const flowShift = ((worldClock * 0.03) % 44);
      for (let i = 0; i < wps.length - 1; i += 1) {
        const ax = (wps[i].x / 100) * width;
        const ay = (wps[i].y / 100) * height;
        const bx = (wps[i + 1].x / 100) * width;
        const by = (wps[i + 1].y / 100) * height;
        const segLen = Math.hypot(bx - ax, by - ay);
        if (segLen < 24) continue;
        const ux = (bx - ax) / segLen;
        const uy = (by - ay) / segLen;
        for (let d = 22 + flowShift; d < segLen - 18; d += 44) {
          const cx0 = ax + ux * d;
          const cy0 = ay + uy * d;
          const px0 = -uy * 5;
          const py0 = ux * 5;
          ctx.beginPath();
          ctx.moveTo(cx0 - ux * 5 + px0, cy0 - uy * 5 + py0);
          ctx.lineTo(cx0 + ux * 4, cy0 + uy * 4);
          ctx.lineTo(cx0 - ux * 5 - px0, cy0 - uy * 5 - py0);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Fading Calligraphic Marginalia Ink Blotches & Proximity Feedback
    for (const ink of chamberState.inkZones) {
      const ix = (ink.x / 100) * width;
      const iy = (ink.y / 100) * height;
      const ir = (ink.radiusPct / 100) * minDim;
      const active = ink.currentAlpha >= 0.48;
      const ionDist = Math.hypot(playerMotion.x - ix, playerMotion.y - iy);
      const ionNear = active && ionDist <= ir * 1.45;
      ctx.save();
      // Organic multi-lobe ink blot silhouette + calligraphic flourish curls
      const grad = ctx.createRadialGradient(ix, iy, ir * 0.12, ix, iy, ir);
      grad.addColorStop(0, active ? `rgba(145, 18, 66, ${(ink.currentAlpha * 0.94).toFixed(2)})` : `rgba(98, 72, 118, ${(ink.currentAlpha * 0.36).toFixed(2)})`);
      grad.addColorStop(0.72, active ? `rgba(46, 10, 32, ${(ink.currentAlpha * 0.88).toFixed(2)})` : `rgba(42, 26, 56, ${(ink.currentAlpha * 0.2).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(24, 8, 20, 0)');
      ctx.fillStyle = grad;
      for (const [ox, oy, scale] of [[0, 0, 1], [-0.36, -0.22, 0.56], [0.38, 0.24, 0.52], [-0.24, 0.34, 0.46]]) {
        ctx.beginPath();
        ctx.arc(ix + ox * ir, iy + oy * ir, ir * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      // Marginalia scroll curls
      ctx.strokeStyle = active
        ? `rgba(${ionNear ? '255, 110, 160' : '212, 86, 134'}, ${(ink.currentAlpha * 0.88).toFixed(2)})`
        : 'rgba(180, 152, 204, 0.28)';
      ctx.lineWidth = ionNear ? 2.2 : active ? 1.5 : 1;
      ctx.beginPath();
      ctx.arc(ix - ir * 0.55, iy - ir * 0.4, ir * 0.45, Math.PI * 0.2, Math.PI * 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ix + ir * 0.55, iy + ir * 0.4, ir * 0.45, Math.PI * 1.2, Math.PI * 2.4);
      ctx.stroke();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(ix, iy, ir * (ionNear ? 1.04 : 0.88), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ionNear ? '#ffffff' : active ? 'rgba(255, 206, 224, 0.94)' : 'rgba(195, 232, 245, 0.56)';
      ctx.font = '700 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ionNear ? '⚠ DANGER' : active ? '⚠ INK' : 'FADING', ix, iy + 3);
      ctx.restore();
    }

    // 3. Parchment-Seal Quadrupole Mechanisms (4 poles + electric field contours)
    for (const seal of chamberState.quadrupoles) {
      const qx = (seal.x / 100) * width;
      const qy = (seal.y / 100) * height;
      const rSeal = Math.max(24, minDim * 0.088);
      const isPos = seal.polarity > 0;
      const primaryColor = isPos ? '81, 228, 242' : '255, 118, 196';
      ctx.save();
      // Influence aura
      ctx.strokeStyle = `rgba(${primaryColor}, 0.22)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(qx, qy, minDim * 0.19, 0, Math.PI * 2);
      ctx.stroke();
      // Parchment gold outer seal ring
      ctx.strokeStyle = 'rgba(255, 214, 128, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(qx, qy, rSeal, 0, Math.PI * 2);
      ctx.stroke();
      // 4 Electric Poles around the seal
      const baseRad = ((seal.axisDeg || 0) * Math.PI) / 180;
      for (let p = 0; p < 4; p += 1) {
        const ang = baseRad + (p * Math.PI) / 2;
        const px = qx + Math.cos(ang) * rSeal;
        const py = qy + Math.sin(ang) * rSeal;
        const polePlus = isPos ? p % 2 === 0 : p % 2 === 1;
        ctx.fillStyle = polePlus ? '#51e4f2' : '#ff74c4';
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Focusing direction arrows along local axis & hyperbolic contour arcs
      ctx.strokeStyle = `rgba(${primaryColor}, 0.85)`;
      ctx.lineWidth = 1.6;
      const axisAngle = isPos ? baseRad : baseRad + Math.PI / 2;
      const axX = Math.cos(axisAngle) * (rSeal * 0.56);
      const axY = Math.sin(axisAngle) * (rSeal * 0.56);
      ctx.beginPath();
      ctx.moveTo(qx - axX, qy - axY);
      ctx.lineTo(qx + axX, qy + axY);
      ctx.stroke();
      // Hyperbolic equipotential arcs showing alternating squeeze directions
      ctx.strokeStyle = `rgba(${primaryColor}, 0.34)`;
      ctx.lineWidth = 1.1;
      for (const side of [-1, 1]) {
        const perp = axisAngle + Math.PI / 2;
        const arcCx = qx + Math.cos(perp) * side * (rSeal * 0.44);
        const arcCy = qy + Math.sin(perp) * side * (rSeal * 0.44);
        ctx.beginPath();
        ctx.arc(arcCx, arcCy, rSeal * 0.28, axisAngle - 0.8, axisAngle + 0.8);
        ctx.stroke();
      }
      ctx.fillStyle = isPos ? '#d4ffff' : '#ffd2ef';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(isPos ? 'Q+' : 'Q-', qx, qy + 3.5);
      ctx.restore();
    }

    // 4. Mirror Switches & Tether Lines
    for (const sw of chamberState.switches) {
      const sx = (sw.x / 100) * width;
      const sy = (sw.y / 100) * height;
      for (const mid of sw.mirrorIds) {
        const m = chamberState.mirrors.find((item) => item.id === mid);
        if (!m) continue;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(255, 214, 128, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo((m.x / 100) * width, (m.y / 100) * height);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = 'rgba(18, 28, 56, 0.94)';
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '700 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('45°', sx, sy + 3);
      ctx.restore();
    }

    // 5. 45-Degree Rotating Mirror Panels
    const mirrorHalf = Math.min(width, height) * 0.085;
    for (const m of chamberState.mirrors) {
      const mx = (m.x / 100) * width;
      const my = (m.y / 100) * height;
      const rad = (m.visualAngleDeg * Math.PI) / 180;
      const tx = Math.cos(rad) * mirrorHalf;
      const ty = Math.sin(rad) * mirrorHalf;
      ctx.save();
      ctx.strokeStyle = 'rgba(81, 228, 242, 0.45)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - tx, my - ty);
      ctx.lineTo(mx + tx, my + ty);
      ctx.stroke();
      ctx.strokeStyle = '#effcff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffd670';
      ctx.beginPath();
      ctx.arc(mx, my, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Clear START Emitter & DEST Collector Seals
    const ex = (chamberState.emitter.x / 100) * width;
    const ey = (chamberState.emitter.y / 100) * height;
    const cx = (chamberState.collector.x / 100) * width;
    const cy = (chamberState.collector.y / 100) * height;
    ctx.save();
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(79, 148, 255, 0.28)';
    ctx.fill();
    // Launch direction arrow at Start
    const dLen = Math.hypot(chamberState.emitter.dirX || 1, chamberState.emitter.dirY || 0) || 1;
    const dxu = (chamberState.emitter.dirX || 1) / dLen;
    const dyu = (chamberState.emitter.dirY || 0) / dLen;
    ctx.strokeStyle = '#7fe8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ex + dxu * 14, ey + dyu * 14);
    ctx.lineTo(ex + dxu * 26, ey + dyu * 26);
    ctx.stroke();
    ctx.fillStyle = '#e8f9ff';
    ctx.font = '700 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('START', ex, ey - 19);

    // Ornate Rotating Destination Astrolabe Seal
    const pulseR = 18 + Math.sin(worldClock * 0.005) * 2.5;
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#6effc8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(110, 255, 200, 0.24)';
    ctx.fill();
    ctx.fillStyle = '#dcffef';
    ctx.font = '700 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DEST', cx, cy + 3);
    ctx.restore();

    // 7. Live Predicted Trajectory Spline & Glowing Blue Ion Wake Particles
    const predPts = computePredictedTrajectory(width, height);
    if (predPts.length > 2) {
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(255, 226, 140, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      predPts.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }
    if (chamberState.ionTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(81, 228, 242, 0.65)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      chamberState.ionTrail.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      for (let i = 0; i < chamberState.ionTrail.length; i += 3) {
        const pt = chamberState.ionTrail[i];
        const ratio = (i + 1) / chamberState.ionTrail.length;
        ctx.fillStyle = `rgba(145, 232, 255, ${(ratio * 0.72).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2 + ratio * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function startPlayerMovement() {
    const { platform, player } = getMovementElements();
    if (!platform || !player) return;
    window.cancelAnimationFrame(movementFrame);
    movementKeys.clear();
    resetTouchJoystick();
    refreshArenaMetrics();
    emitNewIon(false);
    playerMotion.dashUntil = 0;
    dashReadyAt = 0;
    lastDashLabel = '';
    movementLastTime = 0;
    player.classList.remove('is-moving', 'is-dashing');
    updateMovingObstacles();
    clampPlayerPosition();
    checkCrystalCollections();
    renderPhysicsChamber(worldMotionClock);
    movementFrame = window.requestAnimationFrame(updatePlayerMovement);
  }

  function stopPlayerMovement() {
    window.cancelAnimationFrame(movementFrame);
    movementFrame = 0;
    movementLastTime = 0;
    movementKeys.clear();
    resetTouchJoystick();
    playerMotion.vx = 0;
    playerMotion.vy = 0;
    const { player } = getMovementElements();
    player?.classList.remove('is-moving', 'is-dashing');
  }

  function updateDashStatus(now) {
    const { dashStatus } = getMovementElements();
    const remaining = Math.max(0, dashReadyAt - now);
    const label = remaining === 0 ? 'DASH READY' : `DASH ${Math.ceil(remaining / 1000)}s`;
    if (label !== lastDashLabel) {
      if (dashStatus) dashStatus.innerHTML = `SHIFT <b>${label}</b>`;
      const touchDashBtn = document.querySelector('#touch-dash-btn');
      const touchDashStatus = document.querySelector('#touch-dash-status');
      if (touchDashBtn) touchDashBtn.classList.toggle('is-cooldown', remaining > 0);
      if (touchDashStatus) touchDashStatus.textContent = remaining === 0 ? 'READY' : `${Math.ceil(remaining / 1000)}s`;
      lastDashLabel = label;
    }
  }

  function getBaseMoveSpeed() {
    const refSpan = Math.max(arenaMetrics.width || 420, arenaMetrics.height || 310);
    return Math.max(260, Math.min(480, refSpan * 0.42));
  }

  function updatePlayerMovement(time) {
    const { arena, platform, player } = getMovementElements();
    if (!arena || arena.hidden || !player || document.hidden || gameOver || isPaused) {
      stopPlayerMovement();
      return;
    }

    if (platform && platform.clientWidth > 0 && (platform.clientWidth !== arenaMetrics.width || platform.clientHeight !== arenaMetrics.height)) {
      refreshArenaMetrics();
      clampPlayerPosition();
    }

    const realDt = movementLastTime ? Math.min((time - movementLastTime) / 1000, 0.04) : 0;
    movementLastTime = time;
    const slowMotion = animationsEnabled && time < slowMotionUntil;
    const motionScale = slowMotion ? 0.34 : 1;
    const dt = realDt * motionScale;
    worldMotionClock += realDt * 1000 * motionScale;
    const width = arenaMetrics.width || platform?.clientWidth || 420;
    const height = arenaMetrics.height || platform?.clientHeight || 310;
    const minDim = Math.min(width, height);
    const previousPlayerX = playerMotion.x;
    const previousPlayerY = playerMotion.y;
    const baseSpeed = getBaseMoveSpeed();
    updateMovingObstacles(dt);

    let inputX = Number(movementKeys.has('ArrowRight') || movementKeys.has('KeyD')) - Number(movementKeys.has('ArrowLeft') || movementKeys.has('KeyA')) + touchInput.x;
    let inputY = Number(movementKeys.has('ArrowDown') || movementKeys.has('KeyS')) - Number(movementKeys.has('ArrowUp') || movementKeys.has('KeyW')) + touchInput.y;
    const inputLength = Math.hypot(inputX, inputY);
    if (inputLength > 1) {
      inputX /= inputLength;
      inputY /= inputLength;
    }

    const isDashing = time < playerMotion.dashUntil || performance.now() < playerMotion.dashUntil;
    const subSteps = 3;
    const subDt = dt / subSteps;
    const mirrorHalf = minDim * 0.085;
    const ionRadius = arenaMetrics.playerRadius || 12;

    for (let step = 0; step < subSteps; step += 1) {
      const { ax: qax, ay: qay } = computeQuadrupoleAcceleration(playerMotion.x, playerMotion.y, width, height, chamberState.quadrupoles);
      let ax = qax;
      let ay = qay;
      if (inputLength > 0.06) {
        const nudgeAccel = baseSpeed * 5.2;
        ax += inputX * nudgeAccel;
        ay += inputY * nudgeAccel;
      }
      playerMotion.vx += ax * subDt;
      playerMotion.vy += ay * subDt;

      // Subtle space damping to stabilize long drift paths
      const damp = Math.exp((inputLength > 0.06 ? -1.4 : -0.18) * subDt);
      playerMotion.vx *= damp;
      playerMotion.vy *= damp;

      const maxSpeed = isDashing ? baseSpeed * 2.25 : baseSpeed;
      const spd = Math.hypot(playerMotion.vx, playerMotion.vy);
      if (spd > maxSpeed) {
        playerMotion.vx = (playerMotion.vx / spd) * maxSpeed;
        playerMotion.vy = (playerMotion.vy / spd) * maxSpeed;
      }

      playerMotion.x += playerMotion.vx * subDt;
      playerMotion.y += playerMotion.vy * subDt;

      // Smooth Mirror Panel 45-degree specular reflection
      for (const m of chamberState.mirrors) {
        if (worldMotionClock < m.cooldownUntil) continue;
        const mx = (m.x / 100) * width;
        const my = (m.y / 100) * height;
        const rad = (m.angleDeg * Math.PI) / 180;
        const tx = Math.cos(rad);
        const ty = Math.sin(rad);
        const hit = distancePointToSegment(
          playerMotion.x,
          playerMotion.y,
          mx - tx * mirrorHalf,
          my - ty * mirrorHalf,
          mx + tx * mirrorHalf,
          my + ty * mirrorHalf
        );
        if (hit.dist <= ionRadius + 4) {
          const nx = -ty;
          const ny = tx;
          const dot = playerMotion.vx * nx + playerMotion.vy * ny;
          playerMotion.vx = playerMotion.vx - 2 * dot * nx;
          playerMotion.vy = playerMotion.vy - 2 * dot * ny;
          const postSpeed = Math.hypot(playerMotion.vx, playerMotion.vy);
          const minBounceSpeed = Math.max(125, minDim * 0.34);
          if (postSpeed > 1 && postSpeed < minBounceSpeed) {
            playerMotion.vx = (playerMotion.vx / postSpeed) * minBounceSpeed;
            playerMotion.vy = (playerMotion.vy / postSpeed) * minBounceSpeed;
          }
          const pushSign = dot >= 0 ? -1 : 1;
          playerMotion.x += nx * pushSign * 6;
          playerMotion.y += ny * pushSign * 6;
          m.cooldownUntil = worldMotionClock + 120;
          playMirrorBounceSound();
          spawnRainbowBurst(hit.cx, hit.cy, 0);
        }
      }
    }

    const vLen = Math.hypot(playerMotion.vx, playerMotion.vy);
    if (vLen > 8) {
      playerMotion.facingX = playerMotion.vx / vLen;
      playerMotion.facingY = playerMotion.vy / vLen;
    }

    clampPlayerPosition();
    chamberState.ionTrail.push({ x: playerMotion.x, y: playerMotion.y });
    if (chamberState.ionTrail.length > 26) chamberState.ionTrail.shift();

    // Check Collector Seal arrival (focuses ion -> fills Signal / damages Boss!)
    const colX = (chamberState.collector.x / 100) * width;
    const colY = (chamberState.collector.y / 100) * height;
    if (!levelCompletionPlayed && Math.hypot(playerMotion.x - colX, playerMotion.y - colY) <= Math.max(20, minDim * 0.075)) {
      chamberState.ionsFocused += 1;
      awardScore(250);
      playIonFocusSound();
      spawnRainbowBurst(colX, colY, 250);
      syncPhysicsControlBadges();
      if (gameState.level === TOTAL_LEVELS && bossState.active && !bossState.defeated) {
        const bossCenter = getBossCenterPx();
        spawnBossStrikeBeam(colX, colY, bossCenter.x, bossCenter.y);
        damageBoss(BOSS_CRYSTAL_DAMAGE * 2);
      } else {
        const targetProgress = Math.min(100, Math.round((chamberState.ionsFocused / Math.max(1, chamberState.ionsRequired)) * 100));
        setProgress(targetProgress);
      }
      if (!levelCompletionPlayed && !gameOver) {
        emitNewIon(false);
      }
    }

    // Check Fading Marginalia Ink & Hard Winding Tube Wall Containment
    const tubeHalf = (chamberState.tubeRadiusPct / 100) * minDim;
    if (chamberState.tubeWaypoints.length >= 2) {
      const tubeDist = minDistanceToTube(playerMotion.x, playerMotion.y, width, height);
      if (tubeDist.dist > tubeHalf) {
        // Hard inner-wall containment + smooth specular rebound so ions never pass through tube walls
        const nx = (tubeDist.cx - playerMotion.x) / (tubeDist.dist || 1);
        const ny = (tubeDist.cy - playerMotion.y) / (tubeDist.dist || 1);
        playerMotion.x = tubeDist.cx - nx * tubeHalf;
        playerMotion.y = tubeDist.cy - ny * tubeHalf;
        const vn = playerMotion.vx * nx + playerMotion.vy * ny;
        if (vn < 0) {
          playerMotion.vx = (playerMotion.vx - 2 * vn * nx) * 0.78;
          playerMotion.vy = (playerMotion.vy - 2 * vn * ny) * 0.78;
        }
        if (!isDashing && !lifeLossLocked && !levelCompletionPlayed && inputLength <= 0.06 && Math.abs(vn) > 30) {
          if (loseLife('collision', { id: 'tube-wall', type: 'barrier' })) {
            showArenaFeedbackToast(`TUBE WALL! -1 ♥ (${gameState.lives} ${gameState.lives === 1 ? 'LIFE' : 'LIVES'} LEFT)`);
          }
        }
      }
    }

    if (!isDashing && !lifeLossLocked && !levelCompletionPlayed) {
      for (const ink of chamberState.inkZones) {
        if (ink.currentAlpha < 0.48) continue;
        const ix = (ink.x / 100) * width;
        const iy = (ink.y / 100) * height;
        const ir = (ink.radiusPct / 100) * minDim;
        if (Math.hypot(playerMotion.x - ix, playerMotion.y - iy) <= ir * 0.85 + ionRadius * 0.45) {
          const rx = playerMotion.x - ix;
          const ry = playerMotion.y - iy;
          const rLen = Math.hypot(rx, ry) || 1;
          playerMotion.vx = (rx / rLen) * 150;
          playerMotion.vy = (ry / rLen) * 150;
          if (loseLife('collision', { id: ink.id, type: 'orb' })) {
            showArenaFeedbackToast(`MARGINALIA INK! -1 ♥ (${gameState.lives} ${gameState.lives === 1 ? 'LIFE' : 'LIVES'} LEFT)`);
          }
          break;
        }
      }
    }

    checkCrystalCollections(previousPlayerX, previousPlayerY);
    if (gameState.level === TOTAL_LEVELS && bossState.active && !bossState.defeated) {
      updateBoss(dt, worldMotionClock, isDashing);
    }

    renderPhysicsChamber(worldMotionClock);
    const moving = Math.hypot(playerMotion.vx, playerMotion.vy) > 24;
    player.classList.toggle('is-moving', moving);
    player.classList.toggle('is-dashing', isDashing);
    if (moving) {
      player.style.setProperty('--move-angle', `${Math.atan2(playerMotion.facingY, playerMotion.facingX) * (180 / Math.PI) + 90}deg`);
    }
    updateDashStatus(time);
    movementFrame = window.requestAnimationFrame(updatePlayerMovement);
  }

  function dashPlayer() {
    const { arena } = getMovementElements();
    const now = performance.now();
    if (!arena || arena.hidden || gameOver || isPaused || levelCompletionPlayed || now < dashReadyAt) return;
    const directionLength = Math.hypot(playerMotion.facingX, playerMotion.facingY) || 1;
    const dashPower = getBaseMoveSpeed() * 1.65;
    playerMotion.vx += (playerMotion.facingX / directionLength) * dashPower;
    playerMotion.vy += (playerMotion.facingY / directionLength) * dashPower;
    playerMotion.dashUntil = now + 190;
    dashReadyAt = now + 1250;
    gameState.usedDashInLevel = true;
    const { player } = getMovementElements();
    player?.classList.add('is-dashing');
    updateDashStatus(now);
  }

  function pauseGame() {
    const arena = document.querySelector('#arena-screen');
    const pauseOverlay = document.querySelector('#pause-overlay');
    if (!arena || arena.hidden || !pauseOverlay || gameOver || levelCompletionPlayed || isPaused) return false;
    isPaused = true;
    pausedAt = performance.now();
    stopPlayerMovement();
    arena.classList.add('is-paused');
    pauseOverlay.hidden = false;
    updateGameHud();
    document.querySelector('#pause-resume-btn')?.focus?.();
    return true;
  }

  function resumeGame() {
    const arena = document.querySelector('#arena-screen');
    const pauseOverlay = document.querySelector('#pause-overlay');
    if (!arena || arena.hidden || !pauseOverlay || !isPaused) return false;
    const now = performance.now();
    const pausedDelta = Math.max(0, now - pausedAt);
    if (pausedDelta > 0) {
      if (playerMotion.dashUntil > 0) playerMotion.dashUntil += pausedDelta;
      if (dashReadyAt > 0) dashReadyAt += pausedDelta;
      if (slowMotionUntil > 0) slowMotionUntil += pausedDelta;
      for (const obstacle of cachedObstacles) {
        if (obstacle.dataset.obstacleType === 'laser' && obstacle.dataset.laserCycleStart) {
          obstacle.dataset.laserCycleStart = String(Number(obstacle.dataset.laserCycleStart) + pausedDelta);
        }
      }
      if (bossState.active && !bossState.defeated) {
        bossState.lastAttackAt += pausedDelta;
        if (bossState.warningEndsAt > 0) bossState.warningEndsAt += pausedDelta;
      }
    }
    isPaused = false;
    pausedAt = 0;
    pauseOverlay.hidden = true;
    arena.classList.remove('is-paused');
    movementLastTime = 0;
    if (!gameOver && !document.hidden && !movementFrame) {
      movementFrame = window.requestAnimationFrame(updatePlayerMovement);
    }
    return true;
  }

  function showScreen(name, options = {}) {
    window.clearTimeout(victoryExitTimer);
    if (name !== 'grand-victory') stopVictoryFireworks();
    shell?.classList.toggle('is-arena-mode', name === 'arena');
    screens.forEach((screen) => {
      screen.hidden = screen.dataset.screen !== name;
    });
    menuView.hidden = false;
    menuView.scrollTop = 0;
    menuView.classList.remove('is-entering');
    requestAnimationFrame(() => menuView.classList.add('is-entering'));
    if (name === 'arena') {
      if (!options.preserveRun) startPlayerMovement();
    } else {
      stopPlayerMovement();
      if (name !== 'level-complete' && name !== 'grand-victory' && !options.preserveBoss) {
        clearBossTimersAndLayers();
      }
    }
  }

  function renderTutorial() {
    const step = tutorialSteps[tutorialStep];
    const visual = document.querySelector('#tutorial-visual');
    const title = document.querySelector('#tutorial-title');
    const description = document.querySelector('#tutorial-description');
    const kicker = document.querySelector('#tutorial-kicker');
    const subtitle = document.querySelector('#tutorial-subtitle');
    const stepCount = document.querySelector('#tutorial-step-count');
    const progress = document.querySelector('#tutorial-progress-bar');
    const back = document.querySelector('#tutorial-back');
    const next = document.querySelector('#tutorial-next');
    const start = document.querySelector('#tutorial-start');
    const hintDemo = document.querySelector('#tutorial-hint-demo');
    const dots = document.querySelector('#tutorial-dots');
    if (!step || !visual || !title || !description || !kicker || !subtitle || !stepCount || !progress || !back || !next || !start || !dots) return;

    title.textContent = step.title;
    description.textContent = step.description;
    kicker.textContent = step.kicker;
    subtitle.textContent = step.subtitle;
    stepCount.textContent = `${String(tutorialStep + 1).padStart(2, '0')} / ${String(tutorialSteps.length).padStart(2, '0')}`;
    progress.style.width = `${((tutorialStep + 1) / tutorialSteps.length) * 100}%`;
    back.disabled = tutorialStep === 0;
    next.hidden = tutorialStep === tutorialSteps.length - 1;
    start.hidden = tutorialStep !== tutorialSteps.length - 1;
    if (hintDemo) hintDemo.hidden = true;
    dots.replaceChildren(...tutorialSteps.map((_, index) => {
      const dot = document.createElement('span');
      dot.className = `tutorial-dot${index === tutorialStep ? ' is-active' : ''}`;
      dot.setAttribute('aria-hidden', 'true');
      return dot;
    }));

    const visuals = {
      goal: '<div class="demo-board"><span class="demo-node demo-node--a"></span><span class="demo-node demo-node--b"></span><span class="demo-node demo-node--c"></span><span class="demo-node demo-node--d"></span><span class="demo-route"></span><span class="demo-target">✦</span><span class="demo-caption">FIELD → GOAL</span></div>',
      controls: '<div class="demo-board demo-board--controls"><span class="demo-player"></span><span class="demo-motion-arrow">➜</span><div class="demo-keys"><span>↑</span><span>W</span><span>←</span><span>A</span><span>↓</span><span>S</span><span>→</span><span>D</span></div><span class="demo-select">ENTER / SPACE</span></div>',
      obstacles: '<div class="demo-board demo-board--obstacles"><span class="demo-player"></span><span class="demo-blocker">✕</span><span class="demo-route demo-route--detour"></span><span class="demo-destination">◎</span><span class="demo-caption">FIND A WAY AROUND</span></div>',
      energy: '<div class="demo-board demo-board--energy"><span class="demo-player"></span><span class="demo-energy">✦</span><span class="demo-energy demo-energy--two">✦</span><span class="demo-energy-ray"></span><span class="demo-caption">MOVE OVER TO COLLECT</span></div>',
      lives: '<div class="demo-board demo-board--lives"><div class="demo-hearts"><span>♥</span><span>♥</span><span>♥</span></div><span class="demo-life-pulse"></span><span class="demo-caption">3 LIVES • TAKE YOUR TIME</span></div>',
      hint: '<div class="demo-board demo-board--hint"><span class="demo-question">?</span><span class="demo-hint-arrow">↗</span><button class="demo-hint-button" type="button" data-action="tutorial-hint" aria-label="Try the hint button">HINT <span>✦</span></button><span class="demo-caption">A NUDGE, NOT THE ANSWER</span></div>'
    };
    visual.className = `tutorial-visual tutorial-visual--${step.visual}`;
    visual.innerHTML = visuals[step.visual];
  }

  function enterMenu() {
    if (!introView || !menuView || !introView.isConnected || introView.hidden) return;
    window.clearTimeout(introTimer);
    introView.classList.add('is-exiting');
    window.setTimeout(() => {
      introView.hidden = true;
      gameStage?.classList.add('menu-active');
      menuView.hidden = false;
      showScreen('menu');
    }, animationsEnabled ? 620 : 0);
  }

  if (introView && menuView) {
    introTimer = window.setTimeout(enterMenu, animationsEnabled ? 5200 : 500);
    introView.addEventListener('click', enterMenu);
  }

  const movementKeyCodes = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
  window.addEventListener('keydown', (event) => {
    if (settings.music && !document.hidden) startMusic();
    if (introView && !introView.hidden && (event.code === 'Enter' || event.code === 'Space')) {
      event.preventDefault();
      enterMenu();
      return;
    }
    const { arena } = getMovementElements();
    if (!arena || arena.hidden || gameOver || event.altKey || event.ctrlKey || event.metaKey) return;
    if ((event.code === 'Escape' || event.code === 'KeyP') && !event.repeat) {
      event.preventDefault();
      if (isPaused) resumeGame();
      else pauseGame();
      return;
    }
    if (isPaused) return;
    if (movementKeyCodes.has(event.code)) {
      event.preventDefault();
      movementKeys.add(event.code);
    } else if (event.code === 'KeyQ' && !event.repeat) {
      event.preventDefault();
      alternateQuadrupole();
    } else if ((event.code === 'KeyE' || event.code === 'KeyR') && !event.repeat) {
      event.preventDefault();
      toggleMirrorSwitch();
    } else if (event.code === 'Space' && !event.repeat) {
      event.preventDefault();
      emitNewIon(true);
    } else if ((event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') && !event.repeat) {
      const idx = Number(event.code.replace('Digit', '')) - 1;
      const seal = chamberState.quadrupoles[idx];
      if (seal) alternateQuadrupole(seal.id);
    } else if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      event.preventDefault();
      if (!event.repeat) dashPlayer();
    } else if (event.code === 'KeyH' && !event.repeat) {
      requestHint();
    }
  });
  window.addEventListener('keyup', (event) => movementKeys.delete(event.code));
  window.addEventListener('blur', () => {
    movementKeys.clear();
    resetTouchJoystick();
  });

  document.addEventListener('click', (event) => {
    const wordmarkLink = event.target.closest('.wordmark');
    if (wordmarkLink && menuView && !menuView.hidden) {
      event.preventDefault();
      syncProgressionUi();
      showScreen('menu');
      return;
    }

    const clickedButton = event.target.closest('button');
    if (clickedButton) {
      if (settings.music && clickedButton.dataset.setting !== 'music') startMusic();
      if (settings.soundEffects) playUiSound(clickedButton.dataset.action, clickedButton);
      triggerVibration();
      if (!['request-hint', 'dismiss-hint'].includes(clickedButton.dataset.action)) triggerScreenShake();
    }

    const actionButton = event.target.closest('[data-action]');
    if (actionButton) {
      const { action } = actionButton.dataset;
      if (action === 'new-game') {
        if (!progressData.seenInstructions) {
          instructionsReturnTarget = 'first-game';
          tutorialStep = 0;
          renderTutorial();
          showScreen('instructions');
        } else {
          startNewGame();
        }
      }
      if (action === 'play-again') startNewGame();
      if (action === 'victory-menu') {
        const victoryScreen = document.querySelector('#grand-victory-screen');
        stopVictoryFireworks();
        syncProgressionUi();
        if (victoryScreen && !victoryScreen.hidden && animationsEnabled) {
          victoryScreen.classList.add('is-exiting');
          window.clearTimeout(victoryExitTimer);
          victoryExitTimer = window.setTimeout(() => {
            victoryScreen.classList.remove('is-exiting');
            showScreen('menu');
          }, 340);
        } else {
          showScreen('menu');
        }
      }
      if (action === 'continue-game') continueLatestLevel();
      if (action === 'open-setup') {
        isPaused = false;
        syncProgressionUi();
        showScreen('setup');
      }
      if (action === 'open-instructions') {
        instructionsReturnTarget = 'menu';
        tutorialStep = 0;
        renderTutorial();
        showScreen('instructions');
      }
      if (action === 'pause-instructions') {
        instructionsReturnTarget = 'pause';
        tutorialStep = 0;
        renderTutorial();
        showScreen('instructions', { preserveBoss: true });
      }
      if (action === 'open-settings') {
        syncSettingButtons();
        showScreen('settings');
      }
      if (action === 'back-menu') {
        if (instructionsReturnTarget === 'pause') {
          instructionsReturnTarget = 'menu';
          showScreen('arena', { preserveRun: true });
        } else {
          instructionsReturnTarget = 'menu';
          syncProgressionUi();
          showScreen('menu');
        }
      }
      if (action === 'pause-game') pauseGame();
      if (action === 'resume-game') resumeGame();
      if (action === 'toggle-poles') alternateQuadrupole();
      if (action === 'toggle-mirrors') toggleMirrorSwitch();
      if (action === 'emit-ion') emitNewIon(true);
      if (action === 'arena-setup') {
        isPaused = false;
        syncProgressionUi();
        showScreen('setup');
      }
      if (action === 'arena-menu') {
        isPaused = false;
        syncProgressionUi();
        showScreen('menu');
      }
      if (action === 'next-level') {
        const nextLevel = gameState.level + 1;
        if (nextLevel <= TOTAL_LEVELS && isLevelUnlocked(nextLevel)) {
          setLevel(nextLevel, false);
          showScreen('arena');
        }
      }
      if (action === 'replay-level' || action === 'restart-level' || action === 'restart-game') {
        gameState.score = runScoreAtLevelStart;
        setLevel(gameState.level, false);
        showScreen('arena');
      }
      if (action === 'game-over-menu') {
        setLevel(1, true);
        syncProgressionUi();
        showScreen('menu');
      }
      if (action === 'request-hint') {
        if (isPaused) resumeGame();
        requestHint();
      }
      if (action === 'dismiss-hint') dismissHint();
      if (action === 'tutorial-next') {
        tutorialStep = Math.min(tutorialSteps.length - 1, tutorialStep + 1);
        renderTutorial();
      }
      if (action === 'tutorial-back') {
        tutorialStep = Math.max(0, tutorialStep - 1);
        renderTutorial();
      }
      if (action === 'tutorial-hint') {
        const hintDemo = document.querySelector('#tutorial-hint-demo');
        if (hintDemo) hintDemo.hidden = false;
      }
      if (action === 'start-game') {
        progressData.seenInstructions = true;
        saveProgress();
        if (instructionsReturnTarget === 'pause') {
          instructionsReturnTarget = 'menu';
          showScreen('arena', { preserveRun: true });
          resumeGame();
        } else {
          instructionsReturnTarget = 'menu';
          startNewGame();
        }
      }
      if (action === 'confirm-setup') {
        const selected = document.querySelector('.level-card.is-selected');
        const note = document.querySelector('#selection-note');
        const chosenLevel = selected ? Number(selected.dataset.level) : 1;
        const levelToPlay = isLevelUnlocked(chosenLevel) ? chosenLevel : 1;
        const levelName = levelNames[levelToPlay] || levelNames[1];
        progressData.hasStarted = true;
        saveProgress();
        if (note) note.textContent = `${levelName} launched`;
        setLevel(levelToPlay, true);
        showScreen('arena');
        actionButton.classList.add('is-confirmed');
        window.setTimeout(() => actionButton.classList.remove('is-confirmed'), 450);
      }
      if (action === 'reset-settings') {
        settings = { ...defaultSettings };
        animationsEnabled = settings.motion && !reducedMotion.matches;
        persistSettings();
        applySettings();
        showSettingsFeedback('SETTINGS RESET TO DEFAULTS');
      }
    }

    const levelButton = event.target.closest('.level-card');
    if (levelButton) {
      const targetLevel = Number(levelButton.dataset.level);
      if (levelButton.disabled || !isLevelUnlocked(targetLevel)) return;
      document.querySelectorAll('.level-card').forEach((card) => {
        const selected = card === levelButton;
        card.classList.toggle('is-selected', selected);
        card.setAttribute('aria-pressed', String(selected));
      });
      syncProgressionUi();
      const note = document.querySelector('#selection-note');
      if (note) note.textContent = `${levelNames[targetLevel] || 'LEVEL'} selected`;
    }

    const settingButton = event.target.closest('[data-setting]');
    if (settingButton && !settingButton.disabled) {
      const settingName = settingButton.dataset.setting;
      settings[settingName] = !settings[settingName];
      animationsEnabled = settings.motion && !reducedMotion.matches;
      applySettings();
      persistSettings();
      showSettingsFeedback();
      if (settingName === 'music') settings.music ? startMusic() : stopMusic();
      if (settingName === 'soundEffects' && settings.soundEffects) {
        playToneSequence([[523.25, 0, 0.1, 0.13], [783.99, 0.07, 0.15, 0.12]], 0.2);
      }
      if (settingName === 'vibration') triggerVibration();
    }
  });

  document.addEventListener('input', (event) => {
    const range = event.target.closest('[data-setting-range]');
    if (!range) return;
    const settingName = range.dataset.settingRange;
    const numericValue = Number(range.value);
    settings[settingName] = numericValue;

    const output = document.querySelector(`#${settingName}-value`);
    if (output) output.value = `${numericValue}%`;
    if (settingName === 'brightness') shell?.style.setProperty('--game-brightness', String(numericValue / 100));
    if (['volume', 'musicVolume'].includes(settingName) && musicBus && audioContext) {
      musicBus.gain.setTargetAtTime((settings.volume / 100) * (settings.musicVolume / 100) * 0.5, audioContext.currentTime, 0.06);
    }

    persistSettings();
    showSettingsFeedback();
  });

  function syncSettingButtons() {
    document.querySelectorAll('[data-setting]').forEach((button) => {
      const supported = button.dataset.setting !== 'vibration' || vibrationSupported;
      button.disabled = !supported;
      button.setAttribute('aria-checked', String(supported && Boolean(settings[button.dataset.setting])));
    });

    const vibrationNote = document.querySelector('#vibration-note');
    if (vibrationNote) vibrationNote.textContent = vibrationSupported
      ? 'Haptic feedback on supported devices'
      : 'Not available on this device or browser';

    for (const settingName of ['volume', 'musicVolume', 'effectsVolume', 'brightness']) {
      const input = document.querySelector(`[data-setting-range="${settingName}"]`);
      const output = document.querySelector(`#${settingName}-value`);
      if (input) input.value = String(settings[settingName]);
      if (output) output.value = `${settings[settingName]}%`;
    }
  }

  function applySettings() {
    animationsEnabled = settings.motion && !reducedMotion.matches;
    shell?.classList.toggle('motion-reduced', !animationsEnabled);
    shell?.style.setProperty('--game-brightness', String(settings.brightness / 100));
    syncSettingButtons();

    if (canvas) canvas.hidden = !settings.particles;
    if (settings.music) startMusic();
    else stopMusic();
    if (musicBus && audioContext) {
      musicBus.gain.setTargetAtTime((settings.volume / 100) * (settings.musicVolume / 100) * 0.5, audioContext.currentTime, 0.08);
    }

    if (canvas && context && typeof drawFrame === 'function') {
      window.cancelAnimationFrame(animationFrame);
      drawFrame(animationsEnabled);
    }
  }

  syncSettingButtons();
  syncProgressionUi();

  // Initialize responsive mobile touch controls without affecting desktop keyboard controls
  if (navigator.maxTouchPoints > 0) {
    document.body?.classList.add('has-touch');
  } else {
    window.addEventListener('touchstart', () => document.body?.classList.add('has-touch'), { once: true, passive: true });
  }

  const touchJoystick = document.querySelector('#touch-joystick');
  const touchJoystickKnob = document.querySelector('#touch-joystick-knob');
  const touchDashBtn = document.querySelector('#touch-dash-btn');

  if (touchJoystick) {
    const updateJoystickFromPointer = (clientX, clientY) => {
      const rect = touchJoystick.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxDist = Math.max(22, rect.width * 0.32);
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(maxDist, dist);
      const angle = dist > 0 ? Math.atan2(dy, dx) : 0;
      const offsetX = Math.cos(angle) * clampedDist;
      const offsetY = Math.sin(angle) * clampedDist;
      touchInput.x = maxDist > 0 ? offsetX / maxDist : 0;
      touchInput.y = maxDist > 0 ? offsetY / maxDist : 0;
      if (touchJoystickKnob) {
        touchJoystickKnob.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
      }
    };

    touchJoystick.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      touchInput.active = true;
      touchInput.pointerId = event.pointerId;
      touchJoystick.classList.add('is-active');
      touchJoystick.setPointerCapture?.(event.pointerId);
      updateJoystickFromPointer(event.clientX, event.clientY);
    });

    touchJoystick.addEventListener('pointermove', (event) => {
      if (!touchInput.active || (touchInput.pointerId !== null && event.pointerId !== touchInput.pointerId)) return;
      event.preventDefault();
      updateJoystickFromPointer(event.clientX, event.clientY);
    });

    const endJoystick = (event) => {
      if (touchInput.pointerId !== null && event.pointerId !== touchInput.pointerId) return;
      resetTouchJoystick();
    };
    touchJoystick.addEventListener('pointerup', endJoystick);
    touchJoystick.addEventListener('pointercancel', endJoystick);
  }

  if (touchDashBtn) {
    touchDashBtn.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      dashPlayer();
    });
  }

  const physCanvasEl = document.querySelector('#physics-canvas');
  if (physCanvasEl) {
    physCanvasEl.addEventListener('pointerdown', (event) => {
      if (gameOver || isPaused || levelCompletionPlayed) return;
      const rect = physCanvasEl.getBoundingClientRect?.();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const w = rect.width;
      const h = rect.height;
      const minDim = Math.min(w, h);

      for (const sw of chamberState.switches) {
        const sx = (sw.x / 100) * w;
        const sy = (sw.y / 100) * h;
        if (Math.hypot(px - sx, py - sy) <= 32) {
          event.preventDefault();
          toggleMirrorSwitch(sw.id);
          return;
        }
      }
      for (const m of chamberState.mirrors) {
        const mx = (m.x / 100) * w;
        const my = (m.y / 100) * h;
        if (Math.hypot(px - mx, py - my) <= Math.max(32, minDim * 0.1)) {
          event.preventDefault();
          toggleMirrorSwitch(m.switchId);
          return;
        }
      }
      for (const seal of chamberState.quadrupoles) {
        const qx = (seal.x / 100) * w;
        const qy = (seal.y / 100) * h;
        if (Math.hypot(px - qx, py - qy) <= Math.max(40, minDim * 0.13)) {
          event.preventDefault();
          alternateQuadrupole(seal.id);
          return;
        }
      }
      const ex = (chamberState.emitter.x / 100) * w;
      const ey = (chamberState.emitter.y / 100) * h;
      if (Math.hypot(px - ex, py - ey) <= 30) {
        event.preventDefault();
        emitNewIon(true);
      }
    });
  }

  const particleColors = ['126, 177, 255', '158, 97, 255', '81, 228, 242'];
  let particles = [];
  let width = 0;
  let height = 0;
  let resizeFrame = 0;

  if (!canvas || !context) return;

  function createParticle() {
    const color = particleColors[Math.floor(Math.random() * particleColors.length)];
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.35 + 0.35,
      opacity: Math.random() * 0.38 + 0.12,
      color,
      drift: (Math.random() - 0.5) * 0.16,
      rise: Math.random() * 0.16 + 0.025,
      spark: Math.random() < 0.12,
      phase: Math.random() * Math.PI * 2
    };
  }

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.min(80, Math.max(20, Math.floor((width * height) / 20000)));
    particles = Array.from({ length: particleCount }, createParticle);
    refreshArenaMetrics();
    clampPlayerPosition();
    drawFrame(false);
  }

  const loopDrawFrame = () => drawFrame(true);

  function drawFrame(animate = true) {
    if (!context) return;
    context.clearRect(0, 0, width, height);
    const nowTime = performance.now() * 0.0012;
    const inArena = Boolean(shell?.classList.contains('is-arena-mode'));
    const alphaScale = inArena ? 0.58 : 1;

    if (!inArena && particles.length <= 80) {
      context.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < Math.min(i + 8, particles.length); j += 1) {
          const b = particles[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 95) {
            const lineAlpha = (1 - dist / 95) * 0.11;
            context.beginPath();
            context.strokeStyle = `rgba(${a.color}, ${lineAlpha.toFixed(3)})`;
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }
    }

    for (let i = 0; i < particles.length; i += 1) {
      const particle = particles[i];
      const shimmer = 0.72 + Math.sin(nowTime + particle.phase) * 0.28;
      const alpha = particle.opacity * shimmer * alphaScale;

      // Soft outer glow circle instead of expensive GPU shadowBlur
      context.beginPath();
      context.fillStyle = `rgba(${particle.color}, ${(alpha * 0.22).toFixed(3)})`;
      context.arc(particle.x, particle.y, particle.radius * 3.1, 0, Math.PI * 2);
      context.fill();

      context.beginPath();
      context.fillStyle = `rgba(${particle.color}, ${alpha.toFixed(3)})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();

      if (particle.spark) {
        context.beginPath();
        context.strokeStyle = `rgba(${particle.color}, ${(alpha * 0.8).toFixed(3)})`;
        context.lineWidth = 0.7;
        context.moveTo(particle.x - particle.radius * 2.5, particle.y + particle.radius * 2.5);
        context.lineTo(particle.x + particle.radius * 2.5, particle.y - particle.radius * 2.5);
        context.stroke();
      }

      if (animate && animationsEnabled) {
        particle.x += particle.drift;
        particle.y -= particle.rise;
        if (particle.y < -4) {
          particle.y = height + 4;
          particle.x = Math.random() * width;
        }
        if (particle.x < -4) particle.x = width + 4;
        if (particle.x > width + 4) particle.x = -4;
      }
    }

    if (animate && animationsEnabled && settings.particles && !document.hidden) {
      animationFrame = window.requestAnimationFrame(loopDrawFrame);
    }
  }

  function handleVisibilityChange() {
    window.cancelAnimationFrame(animationFrame);
    if (document.hidden) {
      stopMusic();
      stopVictoryFireworks();
      movementKeys.clear();
      resetTouchJoystick();
      playerMotion.vx = 0;
      playerMotion.vy = 0;
      document.querySelector('#arena-player')?.classList.remove('is-moving', 'is-dashing');
      window.cancelAnimationFrame(movementFrame);
      movementFrame = 0;
      movementLastTime = 0;
    }
    else {
      if (settings.music) startMusic();
      drawFrame(animationsEnabled);
      const arena = document.querySelector('#arena-screen');
      if (arena && !arena.hidden && !isPaused && !movementFrame) movementFrame = window.requestAnimationFrame(updatePlayerMovement);
      const victoryScreen = document.querySelector('#grand-victory-screen');
      if (victoryScreen && !victoryScreen.hidden) startVictoryFireworks();
    }
  }

  window.addEventListener('resize', () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(resizeCanvas);
  }, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  reducedMotion.addEventListener?.('change', (event) => {
    if (event.matches) animationsEnabled = false;
    else animationsEnabled = settings.motion;
    shell?.classList.toggle('motion-reduced', !animationsEnabled);
    window.cancelAnimationFrame(animationFrame);
    drawFrame(animationsEnabled);
  });

  canvas.hidden = !settings.particles;
  resizeCanvas();
  if (animationsEnabled) drawFrame(true);
})();
