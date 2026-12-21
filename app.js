// =====================================================================
        // SPLASH SCREEN CONTROLLER
        // =====================================================================
        const SPLASH_VIDEO_SRC = 'gemini_generated_video_ec96a4df.mp4';
        let splashDismissed = false;

        function dismissSlamboSplash() {
            if (splashDismissed) return;
            splashDismissed = true;
            const splash = document.getElementById('slambo-splash-screen');
            const vid = document.getElementById('slambo-splash-video');
            if (splash) {
                splash.classList.add('splash-fade-out');
                setTimeout(() => splash.remove(), 420);
            }
            if (vid) {
                try { vid.pause(); } catch (e) {}
            }
        }

        function initSlamboSplashScreen() {
            const vid = document.getElementById('slambo-splash-video');
            if (!vid) {
                dismissSlamboSplash();
                return;
            }
            vid.src = SPLASH_VIDEO_SRC;
            vid.addEventListener('ended', dismissSlamboSplash, { once: true });
            const fallbackTimer = setTimeout(dismissSlamboSplash, 11500);
            vid.addEventListener('playing', () => clearTimeout(fallbackTimer), { once: true });
            vid.addEventListener('error', dismissSlamboSplash, { once: true });

            const playPromise = vid.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => dismissSlamboSplash());
            }
        }

        // =====================================================================
        // PERSONAL BEST GREEN-SCREEN CHROMA-KEY VIDEO CELEBRATION
        // =====================================================================
        const PB_VIDEO_SRC = 'gemini_generated_video_542e205b.mp4';
        let pbCelebrationRaf = null;
        let pbCelebrationTimeout = null;
        let pbIsPlaying = false;

        function stopPbCelebrationVideo() {
            pbIsPlaying = false;
            if (pbCelebrationRaf) {
                cancelAnimationFrame(pbCelebrationRaf);
                pbCelebrationRaf = null;
            }
            if (pbCelebrationTimeout) {
                clearTimeout(pbCelebrationTimeout);
                pbCelebrationTimeout = null;
            }
            const overlay = document.getElementById('pb-celebration-overlay');
            const vid = document.getElementById('pb-celebration-video');
            const canvas = document.getElementById('pb-celebration-canvas');
            if (overlay) overlay.classList.remove('pb-overlay-visible');
            if (vid) {
                try {
                    vid.pause();
                    vid.currentTime = 0;
                } catch (e) {}
            }
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }

        function playPbCelebrationVideo() {
            const overlay = document.getElementById('pb-celebration-overlay');
            const vid = document.getElementById('pb-celebration-video');
            const canvas = document.getElementById('pb-celebration-canvas');
            if (!overlay || !vid || !canvas) return;

            stopPbCelebrationVideo();
            pbIsPlaying = true;

            const offCanvas = document.createElement('canvas');
            const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
            const outCtx = canvas.getContext('2d');
            if (!offCtx || !outCtx) return;

            const renderChromaKeyFrame = () => {
                if (!pbIsPlaying) return;
                if (vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0) {
                    const targetW = 360;
                    const aspect = vid.videoHeight / vid.videoWidth;
                    const targetH = Math.round(targetW * aspect);

                    if (offCanvas.width !== targetW || offCanvas.height !== targetH) {
                        offCanvas.width = targetW;
                        offCanvas.height = targetH;
                        canvas.width = targetW;
                        canvas.height = targetH;
                    }

                    offCtx.drawImage(vid, 0, 0, targetW, targetH);
                    try {
                        const frame = offCtx.getImageData(0, 0, targetW, targetH);
                        const data = frame.data;
                        for (let i = 0; i < data.length; i += 4) {
                            const r = data[i];
                            const g = data[i + 1];
                            const b = data[i + 2];

                            const maxRB = Math.max(r, b);
                            const greenDominance = g - maxRB;

                            if (g > 72 && greenDominance > 26) {
                                // Smooth alpha feathering around confetti & silver edges
                                const alphaFactor = Math.max(0, Math.min(1, (56 - greenDominance) / 30));
                                data[i + 3] = Math.round(data[i + 3] * alphaFactor);
                                // Despill green reflection on metallic rim
                                if (data[i + 3] > 0) {
                                    data[i + 1] = Math.min(g, maxRB + 10);
                                }
                            }
                        }
                        outCtx.putImageData(frame, 0, 0);
                    } catch (err) {
                        // Fallback if browser blocks pixel readback on file://
                        outCtx.clearRect(0, 0, targetW, targetH);
                        outCtx.drawImage(vid, 0, 0, targetW, targetH);
                    }
                }
                if (!vid.paused && !vid.ended && pbIsPlaying) {
                    pbCelebrationRaf = requestAnimationFrame(renderChromaKeyFrame);
                }
            };

            vid.onended = () => stopPbCelebrationVideo();
            vid.onerror = () => stopPbCelebrationVideo();

            vid.src = PB_VIDEO_SRC;
            vid.muted = false;
            vid.volume = 0.85;
            vid.currentTime = 0;

            overlay.classList.add('pb-overlay-visible');
            pbCelebrationTimeout = setTimeout(stopPbCelebrationVideo, 10000);

            const startPlayback = () => {
                pbCelebrationRaf = requestAnimationFrame(renderChromaKeyFrame);
            };

            const playPromise = vid.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.then(startPlayback).catch(() => {
                    // Retry muted if browser autoplay policy requires gesture audio unlock
                    vid.muted = true;
                    vid.play().then(startPlayback).catch(() => stopPbCelebrationVideo());
                });
            } else {
                startPlayback();
            }
        }

        // =====================================================================
        // STORAGE KEYS (PRESERVED FOR EXISTING USER DATA COMPATIBILITY)
        // =====================================================================
        const STORAGE_KEY_SESSIONS = 'irontrack_metric_sessions_v2';
        const STORAGE_KEY_LIBRARY = 'irontrack_metric_library_v3';
        const STORAGE_KEY_TEMPLATES = 'irontrack_metric_templates_v2';
        const STORAGE_KEY_ACTIVE = 'irontrack_metric_active_workout_v2';
        const STORAGE_KEY_DEMO_FLAG = 'irontrack_metric_demo_initialized_v2';
        const STORAGE_KEY_SETTINGS = 'sambos_slambo_settings_v1';

        // =====================================================================
        // DEFAULT DATA & COLOUR PALETTES
        // =====================================================================
        const COLOUR_PALETTES = [
            { id: 'emerald', name: 'Emerald Iron', rgb: '16 185 129', hoverRgb: '52 211 153', hex: '#10b981' },
            { id: 'crimson', name: 'Slambo Crimson', rgb: '239 68 68', hoverRgb: '248 113 113', hex: '#ef4444' },
            { id: 'bystronic', name: 'Bystronic Red', rgb: '220 38 38', hoverRgb: '248 113 113', hex: '#dc2626' },
            { id: 'cobalt', name: 'Cobalt Steel', rgb: '59 130 246', hoverRgb: '96 165 250', hex: '#3b82f6' },
            { id: 'amber', name: 'Amber Gold', rgb: '245 158 11', hoverRgb: '251 191 36', hex: '#f59e0b' },
            { id: 'violet', name: 'Violet Pulse', rgb: '139 92 246', hoverRgb: '167 139 250', hex: '#8b5cf6' }
        ];

        const CABLE_STACK_20PIN_KG = [
            1.1, 3.4, 5.7, 7.9, 10.2, 12.5, 14.7, 17, 19.3, 21.6,
            23.8, 26.1, 28.4, 30.6, 32.9, 35.2, 37.4, 39.7, 42, 44.2
        ];

        const DEFAULT_USER_SETTINGS = {
            themeMode: 'light',
            paletteId: 'cobalt',
            homeAnimation: 'orbit',
            vibrateEnabled: true,
            defaultWeightStep: 2.5,
            defaultRestSeconds: 90,
            oneRmFormula: 'epley',
            showRpe: false,
            prToasts: true,
            pbSoundEnabled: true,
            wakeLock: true,
            compactMode: false,
            floorHudEnabled: true,
            floorHudSensitivity: 2,
            bodyWeightKg: 85,
            bodyWeightHistory: [],
            cableStackPresets: {
                'cable-20pin-kg': {
                    name: '20-Pin Cable Stack (1.1–44.2 kg)',
                    weights: [...CABLE_STACK_20PIN_KG]
                }
            }
        };

        const DEFAULT_EXERCISE_LIBRARY = [
            { name: 'Flat Barbell Bench Press', muscle: 'Chest', targetRange: '3×6-10', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Incline Dumbbell Press', muscle: 'Chest', targetRange: '3×8-12', step: 2, hasMachineWeight: false, machineWeight: 0, isDumbbell: true, dumbbellMode: 'both', cue: '' },
            { name: 'Cable Chest Fly', muscle: 'Chest', targetRange: '3×12-15', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Overhead Tricep Rope Extension', muscle: 'Triceps', targetRange: '3×10-15', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Tricep Cable Pushdown', muscle: 'Triceps', targetRange: '3×10-15', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Barbell Back Squat', muscle: 'Legs', targetRange: '3×6-10', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: '45° Leg Press', muscle: 'Legs', targetRange: '3×10-15', step: 5, hasMachineWeight: true, machineWeight: 45, isDumbbell: false, dumbbellMode: 'both', hasPlateVisualizer: true, plateVisualizerMode: 'total_plates', cue: '' },
            { name: 'Romanian Deadlift', muscle: 'Legs', targetRange: '3×8-12', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Seated Leg Curl', muscle: 'Legs', targetRange: '3×10-15', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Standing Calf Raise', muscle: 'Legs', targetRange: '4×12-20', step: 5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Seated Dumbbell Shoulder Press', muscle: 'Shoulders', targetRange: '3×8-12', step: 2, hasMachineWeight: false, machineWeight: 0, isDumbbell: true, dumbbellMode: 'both', cue: '' },
            { name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', targetRange: '4×12-20', step: 1, hasMachineWeight: false, machineWeight: 0, isDumbbell: true, dumbbellMode: 'both', cue: '' },
            { name: 'Lat Pulldown', muscle: 'Back', targetRange: '3×8-12', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Chest-Supported Row', muscle: 'Back', targetRange: '3×8-12', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Seated Cable Row', muscle: 'Back', targetRange: '3×10-12', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Rear Delt Cable Fly', muscle: 'Shoulders', targetRange: '3×12-15', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'EZ-Bar Bicep Curl', muscle: 'Biceps', targetRange: '3×8-12', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Incline Dumbbell Curl', muscle: 'Biceps', targetRange: '3×10-15', step: 2, hasMachineWeight: false, machineWeight: 0, isDumbbell: true, dumbbellMode: 'both', cue: '' },
            { name: 'Overhead Barbell Press', muscle: 'Shoulders', targetRange: '3×6-10', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Machine Shoulder Press', muscle: 'Shoulders', targetRange: '3×8-12', step: 2.5, hasMachineWeight: true, machineWeight: 10, isDumbbell: false, dumbbellMode: 'both', cue: '' },
            { name: 'Weighted Dips', muscle: 'Chest', targetRange: '3×8-12', step: 2.5, hasMachineWeight: false, machineWeight: 0, isDumbbell: false, dumbbellMode: 'both', isBodyweight: true, bodyweightPct: 100, cue: '' }
        ];

        const DEFAULT_SPLIT_TEMPLATES = [
            {
                id: 'chest-tris',
                name: 'Chest & Tris',
                exercises: [
                    'Flat Barbell Bench Press',
                    'Incline Dumbbell Press',
                    'Cable Chest Fly',
                    'Tricep Cable Pushdown',
                    'Overhead Tricep Rope Extension'
                ]
            },
            {
                id: 'legs-shoulders',
                name: 'Legs & Shoulders',
                exercises: [
                    'Barbell Back Squat',
                    '45° Leg Press',
                    'Romanian Deadlift',
                    'Seated Leg Curl',
                    'Dumbbell Lateral Raise'
                ]
            },
            {
                id: 'back-bis',
                name: 'Back & Bis',
                exercises: [
                    'Lat Pulldown',
                    'Chest-Supported Row',
                    'Seated Cable Row',
                    'EZ-Bar Bicep Curl',
                    'Incline Dumbbell Curl'
                ]
            },
            {
                id: 'shoulders',
                name: 'Shoulders',
                exercises: [
                    'Seated Dumbbell Shoulder Press',
                    'Overhead Barbell Press',
                    'Dumbbell Lateral Raise',
                    'Rear Delt Cable Fly',
                    'Machine Shoulder Press'
                ]
            },
            {
                id: 'general-push',
                name: 'General Push Session',
                exercises: [
                    'Flat Barbell Bench Press',
                    'Seated Dumbbell Shoulder Press',
                    'Incline Dumbbell Press',
                    'Dumbbell Lateral Raise',
                    'Weighted Dips',
                    'Tricep Cable Pushdown'
                ]
            }
        ];

        // =====================================================================
        // GLOBAL STATE
        // =====================================================================
        let userSettings = { ...DEFAULT_USER_SETTINGS };
        let exerciseLibrary = [];
        let splitTemplates = [];
        let sessions = [];
        let activeWorkout = null;
        let selectedSetupSplitId = 'chest-tris';
        let selectedSetupDate = '';
        let activeDurationInterval = null;
        let restTimerRemainingSec = 0;
        let restTimerInterval = null;
        let lastCompletedReceiptText = '';
        let lastCompletedReceiptData = null;
        const DEFAULT_PAGE_TITLE = "Sambo's Slambo — Progressive Overload Logger";
        let deferredInstallPrompt = null;
        let wakeLockSentinel = null;
        let activeTab = 'log';
        let activeSessionNotesExpanded = false;
        let analyticsMuscleFilter = 'ALL';
        let analyticsTimeframe = 'ALL';
        let analyticsSelectedPointIdx = null;
        let analyticsRenderedCoords = [];
        let analyticsShowOverlay = true;
        let analyticsShowMovingAvg = true;
        let analyticsUseTimeScale = true;
        let weeklyVolumeTargetRange = '10-20';
        let historyCalendarCursor = new Date();
        let historySelectedDate = null;
        let historyMuscleFilter = 'ALL';
        let historyExpandedSessionIds = new Set();
        let libraryMuscleFilter = 'ALL';
        let lastCheckedSetKey = null;
        let lastAddedSetKey = null;
        let lastPrSetKey = null;
        let lastCompletedExerciseIdx = null;
        let justCompletedExerciseScrollTargetIdx = null;
        let justToggledCollapseIdx = null;
        let justToggledExpandIdx = null;
        let justToggledHistorySessionId = null;
        let lastBriefingSplitId = null;
        let modalCloseTimeout = null;
        let keypadCloseTimeout = null;
        let pickerCloseTimeout = null;
        let restTimerHideTimeout = null;
        let toastHideTransitionTimeout = null;
        let supersetNextTargetSetKey = null;
        let lastRenderedKpiVolume = 0;
        let lastRenderedKpiDoneSets = 0;
        let analyticsChartAnimProgress = 1;
        let analyticsChartAnimRaf = null;
        let analyticsLastChartSignature = '';
        let gymKeypadState = null;

        // =====================================================================
        // INITIALIZATION & STORAGE
        // =====================================================================
        function initializeInstallablePWASupport() {
            const generateIconDataUrl = (size) => {
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');
                if (!ctx) return '';

                const r = Math.round(size * 0.22);
                ctx.fillStyle = '#09090b';
                ctx.beginPath();
                ctx.moveTo(r, 0);
                ctx.lineTo(size - r, 0);
                ctx.quadraticCurveTo(size, 0, size, r);
                ctx.lineTo(size, size - r);
                ctx.quadraticCurveTo(size, size, size - r, size);
                ctx.lineTo(r, size);
                ctx.quadraticCurveTo(0, size, 0, size - r);
                ctx.lineTo(0, r);
                ctx.quadraticCurveTo(0, 0, r, 0);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = Math.max(4, Math.round(size * 0.03));
                ctx.stroke();

                ctx.fillStyle = '#3b82f6';
                const midY = size * 0.34;
                ctx.fillRect(size * 0.22, midY - size * 0.025, size * 0.56, size * 0.05);
                ctx.fillRect(size * 0.20, midY - size * 0.11, size * 0.07, size * 0.22);
                ctx.fillRect(size * 0.73, midY - size * 0.11, size * 0.07, size * 0.22);
                ctx.fillRect(size * 0.13, midY - size * 0.08, size * 0.05, size * 0.16);
                ctx.fillRect(size * 0.82, midY - size * 0.08, size * 0.05, size * 0.16);

                ctx.fillStyle = '#ffffff';
                ctx.font = `italic 900 ${Math.round(size * 0.34)}px Impact, "Arial Black", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('SS', size * 0.5, size * 0.68);

                return canvas.toDataURL('image/png');
            };

            const attachManifestWithIcons = (icon192Url, icon512Url) => {
                if (icon192Url) {
                    document.getElementById('pwa-favicon-link')?.setAttribute('href', icon192Url);
                    document.getElementById('pwa-apple-icon-link')?.setAttribute('href', icon192Url);
                }
                const startUrl = window.location.href.split('#')[0];
                const manifestObj = {
                    id: startUrl,
                    name: "Sambo's Slambo — Progressive Overload Logger",
                    short_name: "Sambo's Slambo",
                    description: 'Progressive overload workout logger & strength tracker',
                    start_url: startUrl,
                    scope: startUrl.substring(0, startUrl.lastIndexOf('/') + 1) || '/',
                    display: 'standalone',
                    orientation: 'portrait',
                    background_color: '#09090b',
                    theme_color: '#09090b',
                    icons: [
                        { src: icon192Url, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
                        { src: icon512Url, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
                    ]
                };

                try {
                    const manifestBlob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
                    const manifestUrl = URL.createObjectURL(manifestBlob);
                    const linkEl = document.getElementById('pwa-manifest-link');
                    if (linkEl) linkEl.setAttribute('href', manifestUrl);
                } catch (e) {}
            };

            const fallback192 = generateIconDataUrl(192);
            const fallback512 = generateIconDataUrl(512);
            attachManifestWithIcons(fallback192, fallback512);

            try {
                const probeImg = new Image();
                probeImg.onload = () => {
                    if (probeImg.naturalWidth >= 144) {
                        const absIconUrl = new URL('icon.png', window.location.href).href;
                        attachManifestWithIcons(absIconUrl, absIconUrl);
                    }
                };
                probeImg.src = 'icon.png';
            } catch (e) {}

            if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
                try {
                    const swCode = `
                        self.addEventListener('install', (e) => self.skipWaiting());
                        self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
                        self.addEventListener('fetch', (e) => {
                            e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
                        });
                    `;
                    const swBlob = new Blob([swCode], { type: 'application/javascript' });
                    const swUrl = URL.createObjectURL(swBlob);
                    navigator.serviceWorker.register(swUrl).catch(() => {});
                } catch (e) {}
            }
        }

        window.addEventListener('DOMContentLoaded', () => {
            initSlamboSplashScreen();
            initializeInstallablePWASupport();
            loadAllDataFromStorage();
            applyUserSettingsToUI();
            selectedSetupDate = getTodayIsoDate();
            initKeyboardSafeInputScroll();
            initEndSufferingSlider();
            bindSplitCarouselInteractions();
            initFloorFlatMotionMonitor();

            if (activeWorkout && Array.isArray(activeWorkout.exercises)) {
                renderLogTabView();
                startActiveDurationTicker();
                if (userSettings.wakeLock) requestScreenWakeLock();
            } else {
                renderLogTabView();
            }

            document.addEventListener('click', (e) => {
                const keypadDrawer = document.getElementById('gym-keypad-drawer');
                if (gymKeypadState && keypadDrawer && !keypadDrawer.classList.contains('hidden')) {
                    const clickedInsideKeypad = keypadDrawer.contains(e.target);
                    const clickedSetTrigger = e.target.closest('[data-keypad-trigger]');
                    if (!clickedInsideKeypad && !clickedSetTrigger) {
                        closeGymKeypad();
                    }
                }
            });

            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
                if (userSettings.themeMode === 'system') applyThemeAndPalette();
            });
        });

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredInstallPrompt = e;
            document.getElementById('header-install-btn')?.classList.remove('hidden');
            document.getElementById('setup-install-btn')?.classList.remove('hidden');
        });

        function triggerPWAInstall() {
            if (!deferredInstallPrompt) return;
            deferredInstallPrompt.prompt();
            deferredInstallPrompt.userChoice.finally(() => {
                deferredInstallPrompt = null;
                document.getElementById('header-install-btn')?.classList.add('hidden');
                document.getElementById('setup-install-btn')?.classList.add('hidden');
            });
        }

        function loadAllDataFromStorage() {
            try {
                const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEY_SETTINGS) || 'null');
                if (savedSettings && typeof savedSettings === 'object') {
                    userSettings = {
                        ...DEFAULT_USER_SETTINGS,
                        ...savedSettings,
                        cableStackPresets: {
                            ...DEFAULT_USER_SETTINGS.cableStackPresets,
                            ...(savedSettings.cableStackPresets || {})
                        }
                    };
                }
            } catch (e) {}

            try {
                const savedLib = JSON.parse(localStorage.getItem(STORAGE_KEY_LIBRARY) || 'null');
                exerciseLibrary = Array.isArray(savedLib) && savedLib.length > 0
                    ? savedLib
                    : JSON.parse(JSON.stringify(DEFAULT_EXERCISE_LIBRARY));
            } catch (e) {
                exerciseLibrary = JSON.parse(JSON.stringify(DEFAULT_EXERCISE_LIBRARY));
            }

            try {
                const savedTpl = JSON.parse(localStorage.getItem(STORAGE_KEY_TEMPLATES) || 'null');
                splitTemplates = Array.isArray(savedTpl) && savedTpl.length > 0
                    ? savedTpl
                    : JSON.parse(JSON.stringify(DEFAULT_SPLIT_TEMPLATES));
            } catch (e) {
                splitTemplates = JSON.parse(JSON.stringify(DEFAULT_SPLIT_TEMPLATES));
            }

            if (splitTemplates.length > 0 && !splitTemplates.some(t => t.id === selectedSetupSplitId)) {
                selectedSetupSplitId = splitTemplates[0].id;
            }

            try {
                const savedSessions = JSON.parse(localStorage.getItem(STORAGE_KEY_SESSIONS) || 'null');
                if (Array.isArray(savedSessions)) {
                    sessions = savedSessions.map((s, idx) => ({
                        ...s,
                        id: (s && s.id !== undefined && s.id !== null && String(s.id).trim() !== '')
                            ? String(s.id)
                            : `sess_legacy_${idx}_${(s?.date || '').replace(/\D/g, '')}`
                    }));
                } else {
                    sessions = [];
                }
            } catch (e) {
                sessions = [];
            }

            try {
                const savedActive = JSON.parse(localStorage.getItem(STORAGE_KEY_ACTIVE) || 'null');
                if (savedActive && Array.isArray(savedActive.exercises)) {
                    activeWorkout = savedActive;
                }
            } catch (e) {}
        }

        function saveSettingsToStorage() {
            try { localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(userSettings)); } catch (e) {}
        }
        function saveLibraryToStorage() {
            try { localStorage.setItem(STORAGE_KEY_LIBRARY, JSON.stringify(exerciseLibrary)); } catch (e) {}
        }
        function saveTemplatesToStorage() {
            try { localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(splitTemplates)); } catch (e) {}
        }
        function saveSessionsToStorage() {
            try { localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions)); } catch (e) {}
        }
        function saveActiveWorkoutToStorage() {
            try {
                if (activeWorkout) {
                    localStorage.setItem(STORAGE_KEY_ACTIVE, JSON.stringify(activeWorkout));
                } else {
                    localStorage.removeItem(STORAGE_KEY_ACTIVE);
                }
            } catch (e) {}
        }

        // =====================================================================
        // FULL-SCREEN EXERCISE PICKER (ACTIVE WORKOUT, SWAP & SPLIT EDITOR)
        // =====================================================================
        let fsepState = {
            mode: 'active',
            splitTarget: null,
            swapExIdx: null,
            muscleFilter: 'ALL',
            selectedNames: []
        };

        function openFullScreenExercisePicker(mode, splitTarget = null, swapExIdx = null) {
            closeGymKeypad();
            fsepState.mode = mode;
            fsepState.splitTarget = splitTarget;
            fsepState.swapExIdx = swapExIdx;
            fsepState.muscleFilter = 'ALL';

            if (mode === 'split') {
                const hiddenEl = document.getElementById(`${splitTarget}-split-selected-json`);
                try {
                    fsepState.selectedNames = JSON.parse(hiddenEl?.value || '[]');
                } catch (e) {
                    fsepState.selectedNames = [];
                }
            } else {
                fsepState.selectedNames = [];
            }

            const overlay = document.getElementById('fullscreen-exercise-picker');
            const titleEl = document.getElementById('fsep-title');
            const subEl = document.getElementById('fsep-subtitle');
            const searchEl = document.getElementById('fsep-search-input');

            if (mode === 'swap') {
                const currentEx = activeWorkout?.exercises?.[swapExIdx];
                if (!currentEx) return;
                if (titleEl) titleEl.textContent = 'Swap Movement';
                if (subEl) subEl.textContent = `Replacing ${currentEx.name} • Tap a lift to swap`;
            } else if (mode === 'split') {
                if (titleEl) titleEl.textContent = 'Select Split Exercises';
                if (subEl) subEl.textContent = `${fsepState.selectedNames.length} movement${fsepState.selectedNames.length === 1 ? '' : 's'} selected`;
            } else {
                if (titleEl) titleEl.textContent = 'Add Exercise to Workout';
                if (subEl) subEl.textContent = 'Search or filter by muscle group, then tap to add';
            }
            if (searchEl) searchEl.value = '';

            if (overlay) {
                if (pickerCloseTimeout) {
                    clearTimeout(pickerCloseTimeout);
                    pickerCloseTimeout = null;
                }
                overlay.classList.remove('hidden', 'animate-picker-exit', 'animate-tab-enter');
                void overlay.offsetWidth;
                overlay.classList.add('animate-picker-enter');
            }
            renderFullScreenExercisePickerList();
        }

        function closeFullScreenExercisePicker() {
            const overlay = document.getElementById('fullscreen-exercise-picker');
            if (overlay && !overlay.classList.contains('hidden')) {
                if (pickerCloseTimeout) clearTimeout(pickerCloseTimeout);
                overlay.classList.remove('animate-picker-enter', 'animate-tab-enter');
                void overlay.offsetWidth;
                overlay.classList.add('animate-picker-exit');
                pickerCloseTimeout = setTimeout(() => {
                    overlay.classList.add('hidden');
                    overlay.classList.remove('animate-picker-exit');
                    pickerCloseTimeout = null;
                }, 180);
            }

            if (fsepState.mode === 'split' && fsepState.splitTarget) {
                const target = fsepState.splitTarget;
                const hiddenEl = document.getElementById(`${target}-split-selected-json`);
                if (hiddenEl) hiddenEl.value = JSON.stringify(fsepState.selectedNames);
                renderSplitModalSelectedChips(target, fsepState.selectedNames);
            }
        }

        function setFullScreenPickerMuscleFilter(muscle) {
            fsepState.muscleFilter = muscle;
            renderFullScreenExercisePickerList();
        }

        function renderFullScreenExercisePickerList() {
            const pillsEl = document.getElementById('fsep-muscle-pills');
            const listInner = document.getElementById('fsep-list-inner');
            const searchEl = document.getElementById('fsep-search-input');
            const subEl = document.getElementById('fsep-subtitle');

            const dynamicMuscles = Array.from(new Set(exerciseLibrary.map(e => (e.muscle || '').trim()).filter(Boolean)));
            const baseMuscles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps'];
            const allMuscles = ['ALL', ...Array.from(new Set([...baseMuscles, ...dynamicMuscles]))];

            if (pillsEl) {
                pillsEl.innerHTML = allMuscles.map(m => {
                    const active = fsepState.muscleFilter.toLowerCase() === m.toLowerCase();
                    return `<button type="button" onclick="setFullScreenPickerMuscleFilter('${escapeJsString(m)}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition ${active ? 'bg-emerald-500 text-obsidian shadow' : 'bg-slatecard border border-slateborder text-slate-300'}">${m === 'ALL' ? 'All Muscles' : escapeHtml(m)}</button>`;
                }).join('');
            }

            if (fsepState.mode === 'split' && subEl) {
                subEl.textContent = `${fsepState.selectedNames.length} movement${fsepState.selectedNames.length === 1 ? '' : 's'} selected`;
            }

            const rawQuery = (searchEl?.value || '').trim();
            const q = rawQuery.toLowerCase();
            const swapCurrentEx = fsepState.mode === 'swap' ? activeWorkout?.exercises?.[fsepState.swapExIdx] : null;
            const swapCurrentMeta = swapCurrentEx ? getExerciseMeta(swapCurrentEx.name) : null;

            let matches = exerciseLibrary.filter(item => {
                if (swapCurrentEx && item.name.toLowerCase() === swapCurrentEx.name.toLowerCase()) {
                    return false;
                }
                if (fsepState.muscleFilter !== 'ALL' && !(item.muscle || '').toLowerCase().includes(fsepState.muscleFilter.toLowerCase())) {
                    return false;
                }
                if (!q) return true;
                return item.name.toLowerCase().includes(q) || (item.muscle || '').toLowerCase().includes(q);
            });

            if (fsepState.mode === 'swap' && swapCurrentMeta?.muscle) {
                const targetMuscleLower = swapCurrentMeta.muscle.toLowerCase();
                matches = [...matches].sort((a, b) => {
                    const aMatch = (a.muscle || '').toLowerCase() === targetMuscleLower ? 0 : 1;
                    const bMatch = (b.muscle || '').toLowerCase() === targetMuscleLower ? 0 : 1;
                    return aMatch - bMatch;
                });
            }

            if (!listInner) return;

            let html = matches.map(item => {
                if (fsepState.mode === 'split') {
                    const isChecked = fsepState.selectedNames.includes(item.name);
                    return `
                        <button type="button" onclick="toggleSplitPickerExercise('${escapeJsString(item.name)}')"
                            class="w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition ${isChecked ? 'bg-emerald-500/15 border-emerald-500' : 'bg-slatepanel border-slateborder hover:bg-slatecard'}">
                            <div class="min-w-0">
                                <div class="text-sm font-extrabold text-white truncate">${escapeHtml(item.name)}</div>
                                <div class="text-xs text-slate-400 mt-0.5">${escapeHtml(item.muscle || 'General')}</div>
                            </div>
                            <span class="w-7 h-7 rounded-xl border flex items-center justify-center text-xs font-extrabold shrink-0 ${isChecked ? 'bg-emerald-500 border-emerald-500 text-obsidian' : 'bg-slatecard border-slateborder text-slate-500'}">
                                ${isChecked ? '✓' : '+'}
                            </span>
                        </button>
                    `;
                }

                if (fsepState.mode === 'swap') {
                    const isTargetMuscle = swapCurrentMeta?.muscle && (item.muscle || '').toLowerCase() === swapCurrentMeta.muscle.toLowerCase();
                    return `
                        <button type="button" onclick="selectExerciseFromFullScreenPicker('${escapeJsString(item.name)}')"
                            class="w-full p-3.5 rounded-2xl bg-slatepanel hover:bg-slatecard border border-slateborder text-left flex items-center justify-between gap-3 transition">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2">
                                    <span class="text-sm font-extrabold text-white truncate">${escapeHtml(item.name)}</span>
                                    ${isTargetMuscle ? `<span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-bold shrink-0">Target Muscle</span>` : ''}
                                </div>
                                <div class="text-xs text-slate-400 mt-0.5">${escapeHtml(item.muscle || 'General')}</div>
                            </div>
                            <span class="px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-500/40 text-xs font-extrabold text-sky-400 shrink-0">Swap →</span>
                        </button>
                    `;
                }

                const alreadyInWorkout = (activeWorkout?.exercises || []).some(ex => ex.name.toLowerCase() === item.name.toLowerCase());
                return `
                    <button type="button" onclick="selectExerciseFromFullScreenPicker('${escapeJsString(item.name)}')"
                        class="w-full p-3.5 rounded-2xl bg-slatepanel hover:bg-slatecard border border-slateborder text-left flex items-center justify-between gap-3 transition">
                        <div class="min-w-0">
                            <div class="flex items-center gap-2">
                                <span class="text-sm font-extrabold text-white truncate">${escapeHtml(item.name)}</span>
                                ${alreadyInWorkout ? '<span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-bold shrink-0">Added</span>' : ''}
                            </div>
                            <div class="text-xs text-slate-400 mt-0.5">${escapeHtml(item.muscle || 'General')}</div>
                        </div>
                        <span class="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-extrabold text-emerald-400 shrink-0">+ Add</span>
                    </button>
                `;
            }).join('');

            if (q && !exerciseLibrary.some(e => e.name.toLowerCase() === q)) {
                const actionLabel = fsepState.mode === 'split'
                    ? `+ Create &amp; select "${escapeHtml(rawQuery)}"`
                    : (fsepState.mode === 'swap'
                        ? `+ Create &amp; Swap "${escapeHtml(rawQuery)}"`
                        : `+ Create &amp; add "${escapeHtml(rawQuery)}"`);
                html += `
                    <button type="button" onclick="quickCreateFromFullScreenPicker('${escapeJsString(rawQuery)}')"
                        class="w-full p-3.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/50 text-left flex items-center justify-between gap-2 transition">
                        <span class="text-sm font-extrabold text-emerald-400">${actionLabel}</span>
                        <span class="text-xs font-mono text-emerald-300">New</span>
                    </button>
                `;
            }

            listInner.innerHTML = html || `<div class="p-6 rounded-2xl bg-slatepanel border border-slateborder text-xs text-slate-400 text-center">No matching exercises found.</div>`;
            listInner.classList.remove('animate-crossfade-in');
            void listInner.offsetWidth;
            listInner.classList.add('animate-crossfade-in');
        }

        function toggleSplitPickerExercise(name) {
            const idx = fsepState.selectedNames.indexOf(name);
            if (idx === -1) {
                fsepState.selectedNames.push(name);
            } else {
                fsepState.selectedNames.splice(idx, 1);
            }
            triggerHaptic(12);
            renderFullScreenExercisePickerList();
        }

        function selectExerciseFromFullScreenPicker(name) {
            if (fsepState.mode === 'swap') {
                const swapIdx = fsepState.swapExIdx;
                closeFullScreenExercisePicker();
                confirmSwapExercise(swapIdx, name);
                return;
            }
            closeFullScreenExercisePicker();
            addExerciseToActiveWorkout(name);
        }

        function quickCreateFromFullScreenPicker(name) {
            const swapCurrentEx = fsepState.mode === 'swap' ? activeWorkout?.exercises?.[fsepState.swapExIdx] : null;
            const swapCurrentMeta = swapCurrentEx ? getExerciseMeta(swapCurrentEx.name) : null;
            const muscle = fsepState.muscleFilter !== 'ALL'
                ? fsepState.muscleFilter
                : (swapCurrentMeta?.muscle || 'General');
            exerciseLibrary.push({
                name,
                muscle,
                targetRange: '3×8-12',
                step: userSettings.defaultWeightStep || 2.5,
                hasMachineWeight: false,
                machineWeight: 0,
                isDumbbell: false,
                dumbbellMode: 'both',
                isBarbell: false,
                barType: 'Olympic Bar',
                barWeight: 0,
                barPlateMode: 'total',
                isCableMachine: false,
                cableStackMode: 'both',
                hasPlateVisualizer: false,
                plateVisualizerMode: 'total_plates',
                cue: ''
            });
            saveLibraryToStorage();

            if (fsepState.mode === 'split') {
                if (!fsepState.selectedNames.includes(name)) {
                    fsepState.selectedNames.push(name);
                }
                const searchEl = document.getElementById('fsep-search-input');
                if (searchEl) searchEl.value = '';
                renderFullScreenExercisePickerList();
                showToast(`Created & selected ${name}`);
            } else if (fsepState.mode === 'swap') {
                const swapIdx = fsepState.swapExIdx;
                closeFullScreenExercisePicker();
                confirmSwapExercise(swapIdx, name);
            } else {
                closeFullScreenExercisePicker();
                addExerciseToActiveWorkout(name);
            }
        }

        function addExerciseToActiveWorkout(name) {
            if (!activeWorkout) return;
            activeWorkout.exercises.push(buildExerciseEntryFromHistory(name, 3));
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
            showToast(`Added ${name}`);
        }

        // =====================================================================
        // DRAG-AND-DROP EXERCISE REORDERING
        // =====================================================================
        function applyActiveDragCardStyling(el) {
            if (!el) return;
            const blueHex = '#3b82f6';
            el.style.setProperty('transition', 'box-shadow 120ms ease, border-color 120ms ease', 'important');
            el.style.setProperty('border', `2.5px solid ${blueHex}`, 'important');
            el.style.setProperty('outline', `2px solid ${blueHex}`, 'important');
            el.style.setProperty('outline-offset', '0px', 'important');
            el.style.setProperty('box-shadow', '0 24px 48px -10px rgba(0, 0, 0, 0.55), 0 10px 20px -6px rgba(0, 0, 0, 0.35), 0 0 0 3px rgba(59, 130, 246, 0.28)', 'important');
        }

        function startExerciseDragImmediately(e, fromIdx) {
            if (!activeWorkout || !Array.isArray(activeWorkout.exercises) || activeWorkout.exercises.length < 2) return;
            e.preventDefault();
            e.stopPropagation();
            closeGymKeypad();

            const pointerId = e.pointerId;
            const container = document.getElementById('active-exercises-container');
            if (!container) return;

            const preCollapseHandles = Array.from(container.querySelectorAll('[data-drag-handle-idx]'));
            const preCollapseHandleTop = preCollapseHandles[fromIdx]?.getBoundingClientRect().top ?? e.clientY;

            const prevStates = activeWorkout.exercises.map(ex => Boolean(ex.collapsed));
            activeWorkout.exercises.forEach(ex => { ex.collapsed = true; });
            renderActiveWorkout();

            const newHandles = Array.from(container.querySelectorAll('[data-drag-handle-idx]'));
            const activeHandle = newHandles[fromIdx];
            if (activeHandle && typeof activeHandle.setPointerCapture === 'function' && pointerId !== undefined) {
                try { activeHandle.setPointerCapture(pointerId); } catch (err) {}
            }

            const postCollapseHandleTop = activeHandle?.getBoundingClientRect().top ?? preCollapseHandleTop;
            const collapseShiftDelta = preCollapseHandleTop - postCollapseHandleTop;

            const wrappers = Array.from(container.querySelectorAll('[data-exercise-wrapper-idx]'));
            const supersetContainers = Array.from(container.querySelectorAll('.superset-group-wrapper'));
            const rects = wrappers.map(w => w.getBoundingClientRect());
            const draggedWrapper = wrappers[fromIdx];
            if (!draggedWrapper || !rects[fromIdx]) return;

            const startY = e.clientY;
            let currentTargetIdx = fromIdx;

            supersetContainers.forEach(sc => {
                sc.style.overflow = 'visible';
            });

            wrappers.forEach((w, i) => {
                w.style.overflow = 'visible';
                if (i !== fromIdx) {
                    w.style.transition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)';
                }
            });

            const draggedCardEl = draggedWrapper.querySelector('[data-exercise-card="true"]') || draggedWrapper;
            draggedWrapper.style.zIndex = '50';
            draggedWrapper.style.position = 'relative';
            draggedWrapper.style.transition = 'none';
            draggedWrapper.style.transform = `translateY(${collapseShiftDelta}px) scale(1.02)`;
            applyActiveDragCardStyling(draggedCardEl);

            const triggerSlotCrossVibrate = () => {
                if (navigator.vibrate) {
                    try { navigator.vibrate(25); } catch (err) {}
                }
            };

            const onPointerMove = (moveEvt) => {
                if (moveEvt.cancelable) moveEvt.preventDefault();
                const dy = (moveEvt.clientY - startY) + collapseShiftDelta;
                draggedWrapper.style.transform = `translateY(${dy}px) scale(1.02)`;

                const draggedCenterY = rects[fromIdx].top + rects[fromIdx].height / 2 + dy;
                let newTarget = fromIdx;
                for (let i = 0; i < rects.length; i++) {
                    if (i === fromIdx) continue;
                    const midY = rects[i].top + rects[i].height / 2;
                    if (fromIdx < i && draggedCenterY > midY) {
                        newTarget = Math.max(newTarget, i);
                    } else if (fromIdx > i && draggedCenterY < midY) {
                        newTarget = Math.min(newTarget, i);
                    }
                }
                if (newTarget !== currentTargetIdx) {
                    currentTargetIdx = newTarget;
                    triggerSlotCrossVibrate();
                }

                const stepGap = rects.length > 1
                    ? Math.max(8, Math.abs(rects[1].top - rects[0].bottom))
                    : 14;
                const slotHeight = rects[fromIdx].height + stepGap;

                wrappers.forEach((w, i) => {
                    if (i === fromIdx) return;
                    let shift = 0;
                    if (fromIdx < currentTargetIdx && i > fromIdx && i <= currentTargetIdx) {
                        shift = -slotHeight;
                    } else if (fromIdx > currentTargetIdx && i < fromIdx && i >= currentTargetIdx) {
                        shift = slotHeight;
                    }
                    w.style.transform = shift !== 0 ? `translateY(${shift}px)` : '';
                });
            };

            const onPointerUp = () => {
                window.removeEventListener('pointermove', onPointerMove);
                window.removeEventListener('pointerup', onPointerUp);
                window.removeEventListener('pointercancel', onPointerUp);

                activeWorkout.exercises.forEach((ex, i) => {
                    ex.collapsed = prevStates[i];
                });

                if (currentTargetIdx !== fromIdx) {
                    const [moved] = activeWorkout.exercises.splice(fromIdx, 1);
                    activeWorkout.exercises.splice(currentTargetIdx, 0, moved);
                    triggerHaptic(20);
                }

                saveActiveWorkoutToStorage();
                renderActiveWorkout();
            };

            window.addEventListener('pointermove', onPointerMove, { passive: false });
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerUp);
        }

        // =====================================================================
        // CUSTOM GYM-FLOOR NUMERIC KEYPAD DRAWER
        // =====================================================================
        function openGymKeypad(exIdx, setIdx, field) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const ex = activeWorkout.exercises[exIdx];
            const set = ex.sets[setIdx];
            if (!set) return;

            const currentVal = field === 'weight' ? set.weight : (field === 'reps' ? set.reps : set.rpe);
            gymKeypadState = {
                exIdx,
                setIdx,
                field,
                buffer: currentVal !== '' && currentVal !== null && currentVal !== undefined ? String(currentVal) : '',
                freshEntry: true
            };

            const drawer = document.getElementById('gym-keypad-drawer');
            const titleEl = document.getElementById('gym-keypad-ex-title');
            const labelEl = document.getElementById('gym-keypad-field-label');
            const decBtn = document.getElementById('gym-keypad-dec-btn');
            const incBtn = document.getElementById('gym-keypad-inc-btn');
            const dotBtn = document.getElementById('gym-keypad-dot-btn');
            const halfBtn = document.getElementById('gym-keypad-half-btn');
            const nextLabel = document.getElementById('gym-keypad-next-label');

            const meta = getExerciseMeta(ex.name);
            const step = Number(ex.step || meta.step || userSettings.defaultWeightStep || 2.5);

            if (titleEl) titleEl.textContent = ex.name;
            if (labelEl) {
                const inputModeHint = getExerciseInputModeLabel(ex.name);
                const fieldTitle = field === 'weight'
                    ? (inputModeHint ? `Weight (kg) • ${inputModeHint}` : 'Weight (kg)')
                    : (field === 'reps' ? 'Reps' : 'RPE');
                labelEl.textContent = `Set ${setIdx + 1} • ${fieldTitle}`;
            }

            if (field === 'weight') {
                refreshGymKeypadCableStepLabels(ex.name, set.weight, step);
                if (dotBtn) dotBtn.disabled = false;
                if (halfBtn) halfBtn.disabled = false;
                if (nextLabel) nextLabel.textContent = 'Reps';
            } else if (field === 'reps') {
                if (decBtn) decBtn.textContent = '−1';
                if (incBtn) incBtn.textContent = '+1';
                if (dotBtn) dotBtn.disabled = true;
                if (halfBtn) halfBtn.disabled = true;
                if (nextLabel) nextLabel.textContent = userSettings.showRpe ? 'RPE' : (ex.supersetGroup ? 'Next Lift' : 'Done ✓');
            } else {
                if (decBtn) decBtn.textContent = '−0.5';
                if (incBtn) incBtn.textContent = '+0.5';
                if (dotBtn) dotBtn.disabled = false;
                if (halfBtn) halfBtn.disabled = false;
                if (nextLabel) nextLabel.textContent = ex.supersetGroup ? 'Next Lift' : 'Done ✓';
            }

            if (drawer) {
                if (keypadCloseTimeout) {
                    clearTimeout(keypadCloseTimeout);
                    keypadCloseTimeout = null;
                }
                drawer.classList.remove('hidden', 'animate-keypad-exit');
                void drawer.offsetWidth;
                drawer.classList.add('animate-keypad-enter');
            }
            triggerHaptic(10);
            updateGymKeypadPlateVisualizer();
            renderActiveWorkout();
            scrollActiveKeypadRowIntoView(exIdx, setIdx);
        }

        function scrollActiveKeypadRowIntoView(exIdx, setIdx) {
            requestAnimationFrame(() => {
                const rowEl = document.querySelector(`[data-set-row="${exIdx}-${setIdx}"]`);
                if (!rowEl) return;
                const drawer = document.getElementById('gym-keypad-drawer');
                const keypadHeight = drawer && !drawer.classList.contains('hidden') ? drawer.getBoundingClientRect().height : 260;
                const rect = rowEl.getBoundingClientRect();
                const topBoundary = 72;
                const bottomBoundary = window.innerHeight - keypadHeight - 24;
                if (rect.top < topBoundary || rect.bottom > bottomBoundary) {
                    const targetTop = window.scrollY + rect.top - Math.max(topBoundary, (bottomBoundary - topBoundary) * 0.35);
                    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
                }
            });
        }

        function closeGymKeypad() {
            if (!gymKeypadState) return;
            gymKeypadState = null;
            const drawer = document.getElementById('gym-keypad-drawer');
            if (drawer && !drawer.classList.contains('hidden')) {
                if (keypadCloseTimeout) clearTimeout(keypadCloseTimeout);
                drawer.classList.remove('animate-keypad-enter');
                void drawer.offsetWidth;
                drawer.classList.add('animate-keypad-exit');
                keypadCloseTimeout = setTimeout(() => {
                    drawer.classList.add('hidden');
                    drawer.classList.remove('animate-keypad-exit');
                    keypadCloseTimeout = null;
                }, 180);
            }
            renderActiveWorkout();
        }

        function applyGymKeypadBufferToSet() {
            if (!gymKeypadState || !activeWorkout) return;
            const { exIdx, setIdx, field, buffer } = gymKeypadState;
            const ex = activeWorkout.exercises[exIdx];
            const set = ex?.sets?.[setIdx];
            if (!set) return;

            if (buffer === '' || buffer === '.') {
                set[field] = '';
            } else {
                const parsed = parseFloat(buffer);
                if (!isNaN(parsed)) {
                    set[field] = field === 'reps' ? Math.max(0, Math.round(parsed)) : Math.max(0, parsed);
                }
            }
            saveActiveWorkoutToStorage();
            updateGymKeypadPlateVisualizer();
            renderActiveWorkout();
        }

        function pressGymKeypadDigit(digit) {
            if (!gymKeypadState) return;
            if (gymKeypadState.freshEntry) {
                gymKeypadState.buffer = digit;
                gymKeypadState.freshEntry = false;
            } else {
                if (gymKeypadState.buffer === '0') {
                    gymKeypadState.buffer = digit;
                } else if (gymKeypadState.buffer.length < 6) {
                    gymKeypadState.buffer += digit;
                }
            }
            triggerHaptic(8);
            applyGymKeypadBufferToSet();
        }

        function pressGymKeypadDecimal() {
            if (!gymKeypadState || gymKeypadState.field === 'reps') return;
            if (gymKeypadState.freshEntry) {
                gymKeypadState.buffer = '0.';
                gymKeypadState.freshEntry = false;
            } else if (!gymKeypadState.buffer.includes('.')) {
                gymKeypadState.buffer = (gymKeypadState.buffer || '0') + '.';
            }
            triggerHaptic(8);
            applyGymKeypadBufferToSet();
        }

        function pressGymKeypadHalf() {
            if (!gymKeypadState || gymKeypadState.field === 'reps') return;
            if (gymKeypadState.freshEntry || !gymKeypadState.buffer) {
                gymKeypadState.buffer = '0.5';
                gymKeypadState.freshEntry = false;
            } else if (!gymKeypadState.buffer.includes('.')) {
                gymKeypadState.buffer += '.5';
            }
            triggerHaptic(8);
            applyGymKeypadBufferToSet();
        }

        function pressGymKeypadBackspace() {
            if (!gymKeypadState) return;
            gymKeypadState.freshEntry = false;
            gymKeypadState.buffer = gymKeypadState.buffer.slice(0, -1);
            triggerHaptic(8);
            applyGymKeypadBufferToSet();
        }

        function pressGymKeypadClear() {
            if (!gymKeypadState) return;
            gymKeypadState.freshEntry = false;
            gymKeypadState.buffer = '';
            triggerHaptic(12);
            applyGymKeypadBufferToSet();
        }

        function stepGymKeypadValue(dir) {
            if (!gymKeypadState || !activeWorkout) return;
            const { exIdx, setIdx, field } = gymKeypadState;
            const ex = activeWorkout.exercises[exIdx];
            const set = ex?.sets?.[setIdx];
            if (!set) return;

            const meta = getExerciseMeta(ex.name);
            const step = field === 'weight'
                ? Number(ex.step || meta.step || userSettings.defaultWeightStep || 2.5)
                : (field === 'rpe' ? 0.5 : 1);

            const curr = parseFloat(set[field]) || 0;
            let next;
            if (field === 'weight') {
                const cablePin = getNextCablePinWeight(ex.name, curr, dir);
                next = cablePin !== null
                    ? cablePin
                    : Math.max(0, Math.round((curr + dir * step) * 100) / 100);
            } else {
                next = Math.max(0, Math.round((curr + dir * step) * 100) / 100);
            }
            set[field] = next;
            gymKeypadState.buffer = String(next);
            gymKeypadState.freshEntry = true;
            if (field === 'weight') refreshGymKeypadCableStepLabels(ex.name, next, step);
            triggerHaptic(10);
            saveActiveWorkoutToStorage();
            updateGymKeypadPlateVisualizer();
            renderActiveWorkout();
        }

        function advanceGymKeypadField() {
            if (!gymKeypadState || !activeWorkout) return;
            const { exIdx, setIdx, field } = gymKeypadState;
            const ex = activeWorkout.exercises[exIdx];
            if (!ex) return;

            if (field === 'weight') {
                openGymKeypad(exIdx, setIdx, 'reps');
                return;
            }

            if (field === 'reps' && userSettings.showRpe) {
                openGymKeypad(exIdx, setIdx, 'rpe');
                return;
            }

            const currentSet = ex.sets[setIdx];
            if (currentSet && !currentSet.done && (currentSet.weight !== '' || currentSet.reps !== '')) {
                toggleSetDone(exIdx, setIdx);
            }

            if (ex.supersetGroup) {
                const groupIndices = [];
                activeWorkout.exercises.forEach((item, idx) => {
                    if (item.supersetGroup === ex.supersetGroup) groupIndices.push(idx);
                });
                const posInGroup = groupIndices.indexOf(exIdx);
                if (posInGroup !== -1 && groupIndices.length > 1) {
                    const nextPos = (posInGroup + 1) % groupIndices.length;
                    const nextExIdx = groupIndices[nextPos];
                    const nextSetIdx = nextPos === 0 ? setIdx + 1 : setIdx;
                    const nextEx = activeWorkout.exercises[nextExIdx];
                    if (nextEx && nextEx.sets[nextSetIdx]) {
                        openGymKeypad(nextExIdx, nextSetIdx, 'weight');
                        return;
                    }
                }
            }

            if (ex.sets[setIdx + 1]) {
                openGymKeypad(exIdx, setIdx + 1, 'weight');
            } else {
                closeGymKeypad();
            }
        }

        // =====================================================================
        // SWIPE RIGHT TO SWAP EXERCISE
        // =====================================================================
        let cardSwipeTracker = null;

        function handleExerciseCardTouchStart(e, exIdx) {
            if (!e.touches || e.touches.length !== 1) return;
            cardSwipeTracker = {
                exIdx,
                startX: e.touches[0].clientX,
                startY: e.touches[0].clientY,
                dx: 0,
                lockedHorizontal: false
            };
        }

        function handleExerciseCardTouchMove(e, exIdx) {
            if (!cardSwipeTracker || cardSwipeTracker.exIdx !== exIdx || !e.touches || e.touches.length !== 1) return;
            const dx = e.touches[0].clientX - cardSwipeTracker.startX;
            const dy = e.touches[0].clientY - cardSwipeTracker.startY;

            if (!cardSwipeTracker.lockedHorizontal) {
                if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
                    cardSwipeTracker = null;
                    return;
                }
                if (dx > 14 && Math.abs(dx) > Math.abs(dy)) {
                    cardSwipeTracker.lockedHorizontal = true;
                }
            }

            if (cardSwipeTracker.lockedHorizontal && dx > 0) {
                const clampedDx = Math.min(dx, 120);
                cardSwipeTracker.dx = clampedDx;
                const wrapper = document.querySelector(`[data-exercise-wrapper-idx="${exIdx}"]`);
                const card = wrapper?.querySelector('[data-exercise-card="true"]');
                const hint = wrapper?.querySelector('[data-swipe-swap-hint="true"]');
                if (card) card.style.transform = `translateX(${clampedDx}px)`;
                if (hint) hint.style.opacity = String(Math.min(1, clampedDx / 80));
            }
        }

        function handleExerciseCardTouchEnd(e, exIdx) {
            if (!cardSwipeTracker || cardSwipeTracker.exIdx !== exIdx) return;
            const finalDx = cardSwipeTracker.dx;
            cardSwipeTracker = null;

            const wrapper = document.querySelector(`[data-exercise-wrapper-idx="${exIdx}"]`);
            const card = wrapper?.querySelector('[data-exercise-card="true"]');
            const hint = wrapper?.querySelector('[data-swipe-swap-hint="true"]');
            if (card) card.style.transform = '';
            if (hint) hint.style.opacity = '0';

            if (finalDx >= 75) {
                triggerHaptic(18);
                openSwapExerciseModal(exIdx);
            }
        }

        function openSwapExerciseModal(exIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            openFullScreenExercisePicker('swap', null, exIdx);
        }

        function confirmSwapExercise(exIdx, newName) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const oldEx = activeWorkout.exercises[exIdx];
            const replacement = buildExerciseEntryFromHistory(newName, oldEx.sets.length || 3);
            replacement.supersetGroup = oldEx.supersetGroup || null;
            activeWorkout.exercises[exIdx] = replacement;
            closeModal();
            closeFullScreenExercisePicker();
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
            showToast(`Swapped to ${newName}`);
        }

        // =====================================================================
        // ACTIVE WORKOUT SET & EXERCISE ACTIONS
        // =====================================================================
        function getExerciseMeta(name) {
            return exerciseLibrary.find(e => e.name.toLowerCase() === (name || '').toLowerCase()) || {
                name,
                muscle: 'General',
                targetRange: '3×8-12',
                step: userSettings.defaultWeightStep || 2.5,
                hasMachineWeight: false,
                machineWeight: 0,
                isDumbbell: false,
                dumbbellMode: 'both',
                isBarbell: false,
                barType: 'Olympic Bar',
                barWeight: 0,
                barPlateMode: 'total',
                isCableMachine: false,
                cableStackMode: 'both',
                cableStackId: null,
                cue: ''
            };
        }

        function getCableStackForExercise(exName) {
            const meta = getExerciseMeta(exName);
            const presets = userSettings.cableStackPresets || {};
            if (meta.cableStackId && presets[meta.cableStackId]?.weights?.length) {
                return [...presets[meta.cableStackId].weights].map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);
            }
            if (Array.isArray(meta.cableWeights) && meta.cableWeights.length > 0) {
                return [...meta.cableWeights].map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);
            }
            return meta.isCableMachine ? [...CABLE_STACK_20PIN_KG] : null;
        }

        function getNextCablePinWeight(exName, currentWeight, dir = 1) {
            const stack = getCableStackForExercise(exName);
            if (!stack || stack.length === 0) return null;
            const w = parseFloat(currentWeight);
            if (isNaN(w)) return dir > 0 ? stack[0] : stack[stack.length - 1];
            if (dir > 0) return stack.find(p => p > w + 0.01) ?? stack[stack.length - 1];
            const lower = stack.filter(p => p < w - 0.01);
            return lower.length > 0 ? lower[lower.length - 1] : stack[0];
        }

        function refreshGymKeypadCableStepLabels(exName, currentWeight, step) {
            const decBtn = document.getElementById('gym-keypad-dec-btn');
            const incBtn = document.getElementById('gym-keypad-inc-btn');
            const stack = getCableStackForExercise(exName);
            if (stack) {
                if (decBtn) decBtn.textContent = String(getNextCablePinWeight(exName, currentWeight, -1));
                if (incBtn) incBtn.textContent = String(getNextCablePinWeight(exName, currentWeight, 1));
            } else {
                if (decBtn) decBtn.textContent = `−${step}`;
                if (incBtn) incBtn.textContent = `+${step}`;
            }
        }

        function selectCableStackPinDirect(pinIdx) {
            if (!gymKeypadState || !activeWorkout) return;
            const { exIdx, setIdx } = gymKeypadState;
            const ex = activeWorkout.exercises?.[exIdx];
            const set = ex?.sets?.[setIdx];
            if (!ex || !set) return;
            const stack = getCableStackForExercise(ex.name);
            if (!stack || stack[pinIdx] === undefined) return;
            const nextVal = stack[pinIdx];
            set.weight = nextVal;
            gymKeypadState.buffer = String(nextVal);
            gymKeypadState.freshEntry = true;
            const meta = getExerciseMeta(ex.name);
            const step = Number(ex.step || meta.step || userSettings.defaultWeightStep || 2.5);
            refreshGymKeypadCableStepLabels(ex.name, nextVal, step);
            triggerHaptic(10);
            saveActiveWorkoutToStorage();
            updateGymKeypadPlateVisualizer();
            renderActiveWorkout();
        }

        function toggleLibCustomStackCreator() {
            document.getElementById('lib-custom-stack-creator')?.classList.toggle('hidden');
        }

        function saveCustomCableStackInline() {
            const name = (document.getElementById('lib-custom-stack-name')?.value || '').trim();
            const raw = (document.getElementById('lib-custom-stack-weights')?.value || '').trim();
            const weights = Array.from(new Set(raw.split(/[\s,;]+/).map(Number).filter(n => !isNaN(n) && n >= 0))).sort((a, b) => a - b);
            if (!name || weights.length < 2) return showToast('Enter a stack name and at least 2 pin weights');
            userSettings.cableStackPresets = userSettings.cableStackPresets || {};
            const id = `cable-custom-${Date.now()}`;
            userSettings.cableStackPresets[id] = { name, weights };
            saveSettingsToStorage();
            const sel = document.getElementById('lib-ex-cable-stack-select');
            if (sel) {
                sel.insertAdjacentHTML('beforeend', `<option value="${id}">${escapeHtml(name)}</option>`);
                sel.value = id;
            }
            document.getElementById('lib-custom-stack-creator')?.classList.add('hidden');
            showToast(`Saved stack "${name}"`);
        }

        function inferExerciseMuscleGroup(exName, fallbackSplitName = '') {
            const meta = getExerciseMeta(exName);
            const rawMuscle = (meta.muscle || '').trim();
            if (rawMuscle && rawMuscle.toLowerCase() !== 'general') {
                return rawMuscle;
            }
            const nameOnly = `${exName || ''}`.toLowerCase();
            const combined = `${exName || ''} ${fallbackSplitName || ''}`.toLowerCase();
            if (/tricep|pushdown|skull\s*crusher|jm\s*press|tate\s*press|kickback|french\s*press|overhead\s*rope|close-?grip|dip/.test(nameOnly)) return 'Triceps';
            if (/bicep|hammer\s*curl|preacher|spider\s*curl|concentration\s*curl|bayesian|ez-?bar\s*curl|incline.*curl|cable\s*curl|barbell\s*curl|dumbbell\s*curl/.test(nameOnly)) return 'Biceps';
            if (/leg\s*curl|hamstring\s*curl|nordic\s*curl|squat|leg\s*press|leg\s*ext|lunge|split\s*squat|bulgarian|calf|rdl|romanian|stiff-?leg|hip\s*thrust|glute|hamstring|quad|hack\s*squat|adductor|abductor|step-?up/.test(nameOnly)) return 'Legs';
            if (/pendlay|t-?bar|seal\s*row|meadows|lat\s*pull|pull-?up|chin-?up|pulldown|pullover|rack\s*pull|deadlift|shrug|hyperextension|back\s*ext|row/.test(nameOnly)) return 'Back';
            if (/bench|chest|pec|cable\s*fly|dumbbell\s*fly|machine\s*fly|svend|landmine\s*press|push-?up/.test(nameOnly)) return 'Chest';
            if (/shoulder|ohp|overhead\s*press|military|arnold|lateral\s*raise|front\s*raise|rear\s*delt|face\s*pull|upright\s*row|y-?raise|delt/.test(nameOnly)) return 'Shoulders';
            if (/plank|crunch|ab\s*wheel|rollout|leg\s*raise|hanging\s*knee|woodchop|pallof|sit-?up|russian\s*twist|core/.test(nameOnly)) return 'Core';
            if (/lat|row|pull-?up|chin-?up|pulldown|deadlift|shrug|back/.test(combined)) return 'Back';
            if (/bench|chest|fly|pec|dip|push-?up/.test(combined)) return 'Chest';
            if (/squat|leg|curl|lunge|calf|rdl|glute|hamstring|quad/.test(combined)) return 'Legs';
            if (/shoulder|overhead|lateral|delt|arnold|military/.test(combined)) return 'Shoulders';
            if (/bicep|curl|hammer|preacher/.test(combined)) return 'Biceps';
            if (/tricep|pushdown|skullcrusher|extension|close-?grip/.test(combined)) return 'Triceps';
            return rawMuscle || 'General';
        }

        function getUserBodyweightKg() {
            const bw = parseFloat(userSettings.bodyWeightKg);
            return !isNaN(bw) && bw > 0 ? bw : 85;
        }

        function getExerciseInputModeLabel(exName) {
            const meta = getExerciseMeta(exName);
            const parts = [];
            if (meta.isBodyweight) {
                const bw = getUserBodyweightKg();
                const pct = Math.max(10, Math.min(150, Number(meta.bodyweightPct) || 100));
                const effBw = Math.round((bw * pct / 100) * 10) / 10;
                parts.push(pct === 100 ? `Bodyweight (${effBw}kg) + Added Load` : `Bodyweight ${pct}% (${effBw}kg) + Added`);
            }
            if (meta.isDumbbell) {
                parts.push(meta.dumbbellMode === 'both' ? 'Dumbbell • Per Hand (Both Hands ×2)' : 'Dumbbell • Single Hand (×1)');
            }
            if (meta.isCableMachine) {
                parts.push(meta.cableStackMode === 'both' ? 'Cable • Both Stacks (×2)' : 'Cable • Single Stack (×1)');
            }
            if (meta.isBarbell) {
                const barLabel = meta.barType || 'Barbell';
                const barW = parseFloat(meta.barWeight) || 0;
                if (meta.barPlateMode === 'per_side') {
                    parts.push(`${barLabel} • Per Side (×2 + ${barW}kg bar)`);
                } else if (meta.barPlateMode === 'plates_only') {
                    parts.push(`${barLabel} • Full Plates Only (+ ${barW}kg bar)`);
                } else {
                    parts.push(`${barLabel} • Total Weight (${barW}kg bar incl.)`);
                }
            } else if (meta.hasPlateVisualizer && meta.plateVisualizerMode === 'per_side') {
                parts.push('Plates Per Side (×2)');
            }
            if (meta.hasMachineWeight && Number(meta.machineWeight) > 0) {
                parts.push(`Machine Base +${meta.machineWeight}kg`);
            }
            return parts.join(' • ');
        }

        function getEffectiveSetLoad(exName, rawWeight) {
            const parsed = parseFloat(rawWeight);
            const meta = getExerciseMeta(exName);
            if (isNaN(parsed) && !meta.isBodyweight) return 0;
            const w = isNaN(parsed) ? 0 : parsed;
            let total = w;
            if (meta.isDumbbell && meta.dumbbellMode === 'both') {
                total = w * 2;
            } else if (meta.isCableMachine && meta.cableStackMode === 'both') {
                total = w * 2;
            } else if (meta.isBarbell) {
                const barW = parseFloat(meta.barWeight) || 0;
                if (meta.barPlateMode === 'per_side') {
                    total = barW + w * 2;
                } else if (meta.barPlateMode === 'plates_only') {
                    total = barW + w;
                }
            } else if (meta.hasPlateVisualizer && meta.plateVisualizerMode === 'per_side') {
                total = w * 2;
            }
            if (meta.hasMachineWeight && Number(meta.machineWeight) > 0) {
                total += Number(meta.machineWeight);
            }
            if (meta.isBodyweight) {
                const bw = getUserBodyweightKg();
                const pct = Math.max(10, Math.min(150, Number(meta.bodyweightPct) || 100));
                total += (bw * pct) / 100;
            }
            return Math.round(total * 100) / 100;
        }

        // =====================================================================
        // ULTRA-REALISTIC BARBELL PLATE VISUALISER
        // =====================================================================
        const IWF_CALIBRATED_PLATES = [
            { weight: 25,   label: '25',   h: 64, w: 12, body: 'linear-gradient(180deg, #ef4444 0%, #dc2626 45%, #991b1b 100%)', rim: '#fca5a5', text: '#ffffff', rubber: false },
            { weight: 20,   label: '20',   h: 64, w: 11, body: 'linear-gradient(180deg, #3b82f6 0%, #2563eb 45%, #1e40af 100%)', rim: '#93c5fd', text: '#ffffff', rubber: false },
            { weight: 15,   label: '15',   h: 56, w: 10, body: 'linear-gradient(180deg, #facc15 0%, #eab308 48%, #a16207 100%)', rim: '#fef08a', text: '#0f172a', rubber: false },
            { weight: 10,   label: '10',   h: 48, w: 9,  body: 'linear-gradient(180deg, #22c55e 0%, #16a34a 48%, #166534 100%)', rim: '#86efac', text: '#ffffff', rubber: false },
            { weight: 5,    label: '5',    h: 40, w: 9,  body: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)', rim: '#94a3b8', text: '#0f172a', rubber: false },
            { weight: 2.5,  label: '2.5',  h: 34, w: 9,  body: 'linear-gradient(180deg, #475569 0%, #1e293b 48%, #0f172a 100%)', rim: '#f87171', text: '#ffffff', rubber: true  },
            { weight: 1.25, label: '1.25', h: 27, w: 6,  body: 'linear-gradient(180deg, #cbd5e1 0%, #94a3b8 50%, #475569 100%)', rim: '#f1f5f9', text: '#0f172a', rubber: false },
            { weight: 0.5,  label: '0.5',  h: 22, w: 5,  body: 'linear-gradient(180deg, #e2e8f0 0%, #cbd5e1 50%, #64748b 100%)', rim: '#ffffff', text: '#0f172a', rubber: false }
        ];

        function resolveBarbellPlateSetup(exName, rawWeight) {
            const meta = getExerciseMeta(exName);
            const explicitToggle = meta.hasPlateVisualizer;
            if (explicitToggle === false) return null;

            const isExplicitBar = Boolean(meta.isBarbell);
            const looksLikeBar = !meta.isDumbbell && !meta.isCableMachine && !meta.hasMachineWeight && !meta.isBodyweight &&
                /\b(barbell|bench press|back squat|front squat|deadlift|overhead press|ez-?bar|smith|pendlay|hip thrust)\b/i.test(exName || '');
            const looksLikePlateMachine = !meta.isDumbbell && !meta.isCableMachine && !meta.isBodyweight &&
                /\b(leg press|hack squat|pendulum squat|belt squat|t-?bar|chest-?supported row|iso-?lateral|plate-?loaded|hammer strength|calf raise)\b/i.test(exName || '');

            const enabled = explicitToggle === true || isExplicitBar || looksLikeBar || looksLikePlateMachine;
            if (!enabled) return null;

            const isSledOrMachine = !isExplicitBar && (looksLikePlateMachine || Boolean(meta.hasMachineWeight));
            const machineBaseW = meta.hasMachineWeight ? (parseFloat(meta.machineWeight) || 0) : 0;

            const barW = isExplicitBar
                ? (parseFloat(meta.barWeight) || 0)
                : (isSledOrMachine ? machineBaseW : (/ez-?bar/i.test(exName) ? 10 : 20));
            const barLabel = isExplicitBar
                ? (meta.barType || 'Barbell')
                : (isSledOrMachine
                    ? (machineBaseW > 0 ? 'Sled / Carriage' : 'Plate-Loaded Rig')
                    : (/ez-?bar/i.test(exName) ? 'EZ Curl Bar' : 'Olympic Bar'));

            const mode = meta.plateVisualizerMode
                || (isExplicitBar ? (meta.barPlateMode || 'total') : (isSledOrMachine ? 'total_plates' : 'total'));

            const w = parseFloat(rawWeight);
            const safeW = isNaN(w) ? 0 : Math.max(0, w);

            let totalWeight = safeW;
            let perSideWeight = 0;
            if (mode === 'per_side') {
                perSideWeight = safeW;
                totalWeight = barW + safeW * 2;
            } else if (mode === 'plates_only' || mode === 'total_plates') {
                perSideWeight = safeW / 2;
                totalWeight = barW + safeW;
            } else {
                totalWeight = safeW;
                perSideWeight = Math.max(0, (safeW - barW) / 2);
            }

            let rem = Math.round(perSideWeight * 100) / 100;
            const plates = [];
            for (const spec of IWF_CALIBRATED_PLATES) {
                while (rem + 0.001 >= spec.weight && plates.length < 14) {
                    plates.push(spec);
                    rem = Math.round((rem - spec.weight) * 100) / 100;
                }
            }

            const countsMap = new Map();
            plates.forEach(p => {
                countsMap.set(p.label, (countsMap.get(p.label) || 0) + 1);
            });
            const breakdownText = countsMap.size > 0
                ? Array.from(countsMap.entries()).map(([lbl, cnt]) => `${cnt}×${lbl}kg`).join(' + ')
                : (isSledOrMachine ? 'Empty Sled' : 'Empty Bar');

            return {
                barLabel,
                barW,
                isSledOrMachine,
                totalWeight: Math.round(totalWeight * 100) / 100,
                perSideWeight: Math.round(perSideWeight * 100) / 100,
                plates,
                remainder: rem,
                breakdownText
            };
        }

        function updateGymKeypadPlateVisualizer() {
            const box = document.getElementById('gym-keypad-plate-visualizer');
            if (!box) return;
            if (!gymKeypadState || !activeWorkout) {
                box.classList.add('hidden');
                return;
            }
            const ex = activeWorkout.exercises?.[gymKeypadState.exIdx];
            const set = ex?.sets?.[gymKeypadState.setIdx];
            if (!ex || !set) {
                box.classList.add('hidden');
                return;
            }

            const cableStack = getCableStackForExercise(ex.name);
            if (cableStack && cableStack.length > 0) {
                box.classList.remove('hidden');
                const currW = parseFloat(set.weight);
                let activeIdx = 0;
                if (!isNaN(currW)) {
                    let bestDiff = Infinity;
                    cableStack.forEach((p, idx) => {
                        const d = Math.abs(p - currW);
                        if (d < bestDiff) { bestDiff = d; activeIdx = idx; }
                    });
                }
                const nextIdx = activeIdx < cableStack.length - 1 ? activeIdx + 1 : activeIdx;
                const startIdx = Math.max(0, Math.min(cableStack.length - 7, activeIdx - 3));
                const windowPins = cableStack.slice(startIdx, startIdx + 7);

                const pinsHtml = windowPins.map((pinW, wIdx) => {
                    const realIdx = startIdx + wIdx;
                    const isCurr = realIdx === activeIdx;
                    const isNext = realIdx === nextIdx && nextIdx !== activeIdx;
                    const cls = isCurr ? 'is-current' : (isNext ? 'is-next-target' : '');
                    return `<button type="button" onclick="selectCableStackPinDirect(${realIdx})"
                        class="cable-pin-pill flex-1 min-w-[38px] py-1.5 px-1 rounded-lg border border-slateborder bg-slatepanel font-mono text-[10px] font-extrabold text-slate-300 text-center ${cls}">
                        ${pinW}
                    </button>`;
                }).join('');

                const nextPinW = cableStack[nextIdx];
                const jumpDelta = Math.round((nextPinW - cableStack[activeIdx]) * 100) / 100;
                box.innerHTML = `
                    <div class="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <span class="font-extrabold text-slate-300 truncate">Cable Stack Pin ${activeIdx + 1}/${cableStack.length} • <span class="text-emerald-400">${cableStack[activeIdx]} kg</span></span>
                        <span class="font-bold text-amber-400 shrink-0">${nextIdx !== activeIdx ? `Next: ${nextPinW} kg (+${jumpDelta})` : 'MAX PIN'}</span>
                    </div>
                    <div class="flex items-center gap-1 pt-0.5">${pinsHtml}</div>
                `;
                return;
            }

            const setup = resolveBarbellPlateSetup(ex.name, set.weight);
            if (!setup) {
                box.classList.add('hidden');
                return;
            }

            box.classList.remove('hidden');

            const renderSleeveSide = (side) => {
                const orderedPlates = side === 'left' ? [...setup.plates].reverse() : setup.plates;
                const platesHtml = orderedPlates.map(p => `
                    <div title="${p.weight} kg calibrated plate"
                        style="height:${p.h}px;width:${p.w}px;background:${p.body};border-color:${p.rim};box-shadow:inset 0 1px 1px rgba(255,255,255,0.45), inset 0 -2px 3px rgba(0,0,0,0.55), 0 0 0 1px rgba(15,23,42,0.55), 0 2px 5px rgba(0,0,0,0.65);"
                        class="relative rounded-[2px] border-x flex items-center justify-center shrink-0 transition-all duration-150">
                        <span style="background:${p.rim};opacity:${p.rubber ? '0.85' : '0.45'};" class="absolute inset-x-0 top-1.5 h-[1.5px]"></span>
                        <span style="background:${p.rim};opacity:${p.rubber ? '0.75' : '0.35'};" class="absolute inset-x-0 bottom-1.5 h-[1.5px]"></span>
                        ${p.w >= 9 ? `<span style="color:${p.text};writing-mode:vertical-rl;text-orientation:mixed;" class="font-mono font-black text-[6.5px] leading-none tracking-tighter select-none">${p.label}</span>` : ''}
                    </div>
                `).join('');

                const collarHtml = setup.plates.length > 0 ? `
                    <div title="Competition Lock Collar"
                        style="height:22px;width:7px;background:linear-gradient(180deg,#e2e8f0 0%,#94a3b8 45%,#475569 100%);box-shadow:inset 0 1px 0 #fff, 0 1px 3px rgba(0,0,0,0.7);"
                        class="rounded-[1.5px] border border-slate-300/70 relative shrink-0 flex items-center justify-center">
                        <span class="w-1 h-3.5 bg-rose-500 rounded-full"></span>
                    </div>
                ` : '';

                const innerFlangeHtml = `
                    <div style="height:26px;width:5px;background:linear-gradient(180deg,#f8fafc 0%,#94a3b8 50%,#334155 100%);box-shadow:0 1px 3px rgba(0,0,0,0.7);"
                        class="rounded-[1px] border-x border-slate-300/60 shrink-0"></div>
                `;

                const sleeveStub = `
                    <div style="height:10px;background:repeating-linear-gradient(90deg,#cbd5e1 0px,#94a3b8 2px,#64748b 3px);"
                        class="w-3 ${side === 'left' ? 'rounded-l-sm' : 'rounded-r-sm'} opacity-85 shrink-0"></div>
                `;

                return side === 'left'
                    ? `<div class="flex items-center justify-end flex-1 min-w-0 gap-[1.5px]">${sleeveStub}${collarHtml}${platesHtml}${innerFlangeHtml}</div>`
                    : `<div class="flex items-center justify-start flex-1 min-w-0 gap-[1.5px]">${innerFlangeHtml}${platesHtml}${collarHtml}${sleeveStub}</div>`;
            };

            const centerStructureHtml = setup.isSledOrMachine
                ? `
                    <!-- Heavy Dual-Horn Plate-Loaded Carriage / Sled Center -->
                    <div style="height:9px;background:linear-gradient(180deg,#cbd5e1 0%,#64748b 50%,#334155 100%);box-shadow:0 2px 4px rgba(0,0,0,0.65);"
                        class="absolute inset-x-3 rounded-full pointer-events-none"></div>
                    <div class="relative z-10 w-full flex items-center justify-between gap-2">
                        ${renderSleeveSide('left')}
                        <div style="background:linear-gradient(180deg,#334155 0%,#1e293b 50%,#0f172a 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.2), 0 3px 8px rgba(0,0,0,0.75);"
                            class="h-11 px-2 rounded-lg border border-slate-500/60 flex flex-col items-center justify-center shrink-0">
                            <span class="text-[7px] font-mono font-black tracking-widest text-slate-300 uppercase leading-none">SLED</span>
                            <span class="text-[9px] font-mono font-extrabold text-emerald-400 leading-tight mt-0.5">${setup.barW > 0 ? `${setup.barW}kg` : 'RIG'}</span>
                        </div>
                        ${renderSleeveSide('right')}
                    </div>
                `
                : `
                    <!-- Chrome & Knurled Steel Shaft -->
                    <div style="height:7px;background:linear-gradient(180deg,#f1f5f9 0%,#94a3b8 48%,#475569 100%);box-shadow:0 2px 4px rgba(0,0,0,0.65);"
                        class="absolute inset-x-2 rounded-full flex items-center justify-between px-12 pointer-events-none">
                        <span style="background:repeating-linear-gradient(45deg,#334155 0px,#334155 1px,#94a3b8 1px,#94a3b8 2px);" class="w-10 h-full opacity-75"></span>
                        <span style="background:repeating-linear-gradient(45deg,#334155 0px,#334155 1px,#94a3b8 1px,#94a3b8 2px);" class="w-10 h-full opacity-75"></span>
                    </div>
                    <!-- Left Sleeve, Center Shaft Gap, Right Sleeve -->
                    <div class="relative z-10 w-full flex items-center justify-between gap-6">
                        ${renderSleeveSide('left')}
                        <div class="w-10 shrink-0"></div>
                        ${renderSleeveSide('right')}
                    </div>
                `;

            box.innerHTML = `
                <div class="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span class="font-extrabold text-slate-300 truncate">${escapeHtml(setup.barLabel)} (${setup.barW}kg) • <span class="text-emerald-400">${escapeHtml(setup.breakdownText)}</span></span>
                    <span class="font-black text-white shrink-0">${setup.perSideWeight}kg/side <span class="text-slate-400 font-bold">(${setup.totalWeight}kg)</span></span>
                </div>
                <div class="relative h-[68px] flex items-center justify-center px-1 select-none">
                    ${centerStructureHtml}
                </div>
                ${setup.remainder > 0 ? `<div class="text-[9px] font-mono text-amber-400 text-right">Unmatched micro-fraction: +${setup.remainder}kg/side</div>` : ''}
            `;
        }

        function computeOneRepMax(weight, reps) {
            const w = Number(weight) || 0;
            const r = Number(reps) || 0;
            if (w <= 0 || r <= 0) return 0;
            if (r === 1) return w;
            if (userSettings.oneRmFormula === 'brzycki' && r < 37) {
                return Math.round((w * 36 / (37 - r)) * 10) / 10;
            }
            return Math.round((w * (1 + r / 30)) * 10) / 10;
        }

        function findLastSessionForExercise(exName) {
            const sorted = [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            for (const sess of sorted) {
                const found = (sess.exercises || []).find(e => e.name.toLowerCase() === exName.toLowerCase());
                if (found && Array.isArray(found.sets) && found.sets.length > 0) {
                    return { session: sess, exercise: found };
                }
            }
            return null;
        }

        function findLastSessionForSplit(splitId, splitName) {
            const sorted = [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            for (const sess of sorted) {
                if ((splitId && splitId !== 'freestyle' && sess.splitId === splitId) ||
                    (splitName && (sess.splitName || '').toLowerCase() === splitName.toLowerCase())) {
                    let vol = 0;
                    (sess.exercises || []).forEach(ex => {
                        (ex.sets || []).forEach(s => {
                            vol += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                        });
                    });
                    if (vol > 0) return { session: sess, volume: Math.round(vol) };
                }
            }
            return null;
        }

        function computeExerciseRepMaxMatrix(exName) {
            const brackets = [1, 3, 5, 8, 10];
            const bestByReps = { 1: 0, 3: 0, 5: 0, 8: 0, 10: 0 };
            let bestWeight = 0;
            let bestWeightReps = 0;
            let bestE1rm = 0;

            for (const sess of sessions) {
                const found = (sess.exercises || []).find(e => e.name.toLowerCase() === exName.toLowerCase());
                if (!found) continue;
                for (const s of (found.sets || [])) {
                    const effW = getEffectiveSetLoad(exName, s.weight);
                    const reps = Number(s.reps) || 0;
                    if (effW <= 0 || reps <= 0) continue;

                    if (effW > bestWeight || (effW === bestWeight && reps > bestWeightReps)) {
                        bestWeight = effW;
                        bestWeightReps = reps;
                    }
                    const e1rm = computeOneRepMax(effW, reps);
                    if (e1rm > bestE1rm) bestE1rm = e1rm;

                    for (const targetR of brackets) {
                        if (reps >= targetR && effW > bestByReps[targetR]) {
                            bestByReps[targetR] = effW;
                        }
                    }
                }
            }
            return { bestWeight, bestWeightReps, bestE1rm, bestByReps };
        }

        function getAllTimeExerciseRecords(exName) {
            let bestWeight = 0;
            let bestE1rm = 0;
            for (const sess of sessions) {
                const found = (sess.exercises || []).find(e => e.name.toLowerCase() === exName.toLowerCase());
                if (!found) continue;
                for (const s of (found.sets || [])) {
                    const effW = getEffectiveSetLoad(exName, s.weight);
                    const reps = Number(s.reps) || 0;
                    if (effW > bestWeight) bestWeight = effW;
                    const e1rm = computeOneRepMax(effW, reps);
                    if (e1rm > bestE1rm) bestE1rm = e1rm;
                }
            }
            return { bestWeight, bestE1rm };
        }

        function cycleSetType(exIdx, setIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const set = activeWorkout.exercises[exIdx].sets[setIdx];
            if (!set) return;
            set.type = set.type === 'failure' ? 'normal' : 'failure';
            triggerHaptic(14);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function getSetTypeDisplayMeta(set, workingNum) {
            if (set?.type === 'failure') {
                return { badge: 'F', shortTag: '[F]', cls: 'bg-rose-500/20 border-rose-500/60 text-rose-400' };
            }
            return { badge: String(workingNum), shortTag: '', cls: '' };
        }

        function detectExercisePlateau(exName) {
            const chronological = [...sessions].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            const recentBests = [];
            chronological.forEach(sess => {
                const found = (sess.exercises || []).find(e => e.name.toLowerCase() === exName.toLowerCase());
                if (!found || !Array.isArray(found.sets)) return;
                let best1RM = 0;
                let topWeight = 0;
                found.sets.forEach(s => {
                    const effW = getEffectiveSetLoad(exName, s.weight);
                    const reps = Number(s.reps) || 0;
                    if (effW > topWeight) topWeight = effW;
                    const e1 = computeOneRepMax(effW, reps);
                    if (e1 > best1RM) best1RM = e1;
                });
                if (best1RM > 0) recentBests.push({ date: sess.date, best1RM, topWeight });
            });

            if (recentBests.length < 3) return null;
            const lastThree = recentBests.slice(-3);
            const peakEarlier = Math.max(lastThree[0].best1RM, lastThree[1].best1RM);
            const stalled = lastThree[2].best1RM <= peakEarlier && lastThree[1].best1RM <= lastThree[0].best1RM;
            if (!stalled) return null;

            const deloadWeight = Math.round((lastThree[2].topWeight * 0.9) * 2) / 2;
            return {
                sessionsCount: 3,
                peak1RM: peakEarlier,
                deloadWeight
            };
        }

        function buildExerciseEntryFromHistory(name, defaultSetsCount = 3) {
            const meta = getExerciseMeta(name);
            const last = findLastSessionForExercise(name);
            const sets = [];
            const count = last ? Math.max(defaultSetsCount, last.exercise.sets.length) : defaultSetsCount;

            for (let i = 0; i < count; i++) {
                const prevSet = last?.exercise?.sets?.[i];
                sets.push({
                    weight: prevSet && prevSet.weight !== '' ? prevSet.weight : '',
                    reps: prevSet && prevSet.reps !== '' ? prevSet.reps : '',
                    rpe: prevSet && prevSet.rpe !== '' ? prevSet.rpe : '',
                    type: 'normal',
                    done: false
                });
            }

            return {
                name,
                step: meta.step || userSettings.defaultWeightStep || 2.5,
                collapsed: false,
                supersetGroup: null,
                sets
            };
        }

        function addSetToExercise(exIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const ex = activeWorkout.exercises[exIdx];
            const prev = ex.sets[ex.sets.length - 1] || { weight: '', reps: '', rpe: '' };
            ex.sets.push({
                weight: prev.weight,
                reps: prev.reps,
                rpe: prev.rpe || '',
                type: 'normal',
                done: false
            });
            lastAddedSetKey = `${exIdx}-${ex.sets.length - 1}`;
            triggerHaptic(12);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function removeSetFromExercise(exIdx, setIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const ex = activeWorkout.exercises[exIdx];
            if (ex.sets.length <= 1) {
                showToast('At least 1 set required');
                return;
            }
            const rowEl = document.querySelector(`[data-set-row="${exIdx}-${setIdx}"]`);
            if (rowEl && !rowEl.dataset.exiting) {
                rowEl.dataset.exiting = 'true';
                rowEl.classList.add('animate-set-exit');
                triggerHaptic(12);
                setTimeout(() => {
                    if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
                    const targetEx = activeWorkout.exercises[exIdx];
                    if (targetEx.sets.length <= 1 || !targetEx.sets[setIdx]) return;
                    targetEx.sets.splice(setIdx, 1);
                    if (gymKeypadState && gymKeypadState.exIdx === exIdx) closeGymKeypad();
                    saveActiveWorkoutToStorage();
                    renderActiveWorkout();
                }, 175);
                return;
            }
            ex.sets.splice(setIdx, 1);
            if (gymKeypadState && gymKeypadState.exIdx === exIdx) closeGymKeypad();
            triggerHaptic(12);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function autoFillExerciseSetsFromPrevious(exIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const ex = activeWorkout.exercises[exIdx];
            const last = findLastSessionForExercise(ex.name);
            if (last && last.exercise.sets.length > 0) {
                ex.sets.forEach((s, idx) => {
                    const src = last.exercise.sets[idx] || last.exercise.sets[last.exercise.sets.length - 1];
                    if (src) {
                        s.weight = src.weight !== undefined ? src.weight : s.weight;
                        s.reps = src.reps !== undefined ? src.reps : s.reps;
                        if (src.rpe !== undefined) s.rpe = src.rpe;
                    }
                });
                showToast(`Auto-filled from ${formatDisplayDate(last.session.date)}`);
            } else if (ex.sets.length > 1) {
                const first = ex.sets[0];
                for (let i = 1; i < ex.sets.length; i++) {
                    ex.sets[i].weight = first.weight;
                    ex.sets[i].reps = first.reps;
                    ex.sets[i].rpe = first.rpe;
                }
                showToast('Copied Set 1 to remaining sets');
            }
            triggerHaptic(15);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function parseExerciseRepRange(targetRange) {
            const str = String(targetRange || '3×8-12');
            const match = str.match(/(\d+)\s*[-–]\s*(\d+)/);
            if (match) {
                return { minReps: parseInt(match[1], 10), maxReps: parseInt(match[2], 10) };
            }
            const single = str.match(/[×x]\s*(\d+)/i);
            if (single) {
                const v = parseInt(single[1], 10);
                return { minReps: Math.max(1, v - 2), maxReps: v };
            }
            return { minReps: 8, maxReps: 12 };
        }

        function getOverloadTargetForExercise(exName) {
            const last = findLastSessionForExercise(exName);
            if (!last || !Array.isArray(last.exercise.sets) || last.exercise.sets.length === 0) return null;

            const meta = getExerciseMeta(exName);
            const step = Number(meta.step || userSettings.defaultWeightStep || 2.5);
            const { minReps, maxReps } = parseExerciseRepRange(meta.targetRange);

            const validSets = last.exercise.sets
                .map(s => ({
                    weight: parseFloat(s.weight),
                    reps: parseInt(s.reps, 10),
                    rpe: parseFloat(s.rpe),
                    isFailure: s.type === 'failure'
                }))
                .filter(s => !isNaN(s.weight) && !isNaN(s.reps) && s.reps > 0);

            if (validSets.length === 0) return null;

            const topWeight = Math.max(...validSets.map(s => s.weight));
            const topWeightSets = validSets.filter(s => s.weight === topWeight);
            const minSetReps = Math.min(...topWeightSets.map(s => s.reps));
            const maxSetReps = Math.max(...topWeightSets.map(s => s.reps));

            const failureCount = topWeightSets.filter(s => s.isFailure).length;
            const hasAnyFailure = failureCount > 0;
            const hasMultiFailure = failureCount >= 2;

            const rpeValues = validSets.map(s => s.rpe).filter(r => !isNaN(r) && r > 0);
            const avgRpe = rpeValues.length > 0
                ? (rpeValues.reduce((a, b) => a + b, 0) / rpeValues.length)
                : 0;
            const sharpFatigueDrop = (maxSetReps - minSetReps) >= 4 && avgRpe >= 9.5;

            const cableStack = getCableStackForExercise(exName);
            const nextCablePin = cableStack ? getNextCablePinWeight(exName, topWeight, 1) : null;
            const nextWeight = nextCablePin !== null
                ? nextCablePin
                : Math.round((topWeight + step) * 100) / 100;
            const effectiveStep = Math.round((nextWeight - topWeight) * 100) / 100;
            const allHitCeiling = topWeightSets.every(s => s.reps >= maxReps);

            const repPlan = validSets.map(s => {
                if (s.weight < topWeight) return s.reps;
                if (s.isFailure) return s.reps;
                return Math.min(maxReps, s.reps + 1);
            });
            const repPlanSummary = repPlan.map((r, i) => validSets[i]?.isFailure ? `${r}[F]` : `${r}`).join('/');

            if (sharpFatigueDrop || (hasMultiFailure && !allHitCeiling)) {
                const reasonTag = hasMultiFailure
                    ? `${failureCount}× [F]`
                    : `RPE ${avgRpe.toFixed(1)}`;
                return {
                    phase: 'consolidate',
                    topWeight,
                    minSetReps,
                    maxSetReps,
                    minReps,
                    maxReps,
                    nextWeight,
                    step,
                    repPlan,
                    primaryMode: 'consolidate',
                    primaryLabel: `⚖️ Consolidate: ${topWeight}kg × ${validSets.map(s => s.reps).join('/')} (${reasonTag})`,
                    secondaryMode: 'reps',
                    secondaryLabel: `+1 Non-[F] Rep (${topWeight}kg)`
                };
            }

            if (allHitCeiling) {
                return {
                    phase: 'levelup',
                    topWeight,
                    minSetReps,
                    maxSetReps,
                    minReps,
                    maxReps,
                    nextWeight,
                    step,
                    repPlan,
                    primaryMode: 'weight',
                    primaryLabel: `⬆️ Level Up: ${nextWeight}kg × ${minReps}–${Math.min(maxReps, minReps + 2)} (+${effectiveStep}kg)`,
                    secondaryMode: hasAnyFailure ? 'consolidate' : 'reps',
                    secondaryLabel: hasAnyFailure
                        ? `Own Without [F]: ${topWeight}kg × ${maxReps}`
                        : `Push Ceiling: ${topWeight}kg × ${maxSetReps + 1}`
                };
            }

            return {
                phase: 'build_reps',
                topWeight,
                minSetReps,
                maxSetReps,
                minReps,
                maxReps,
                nextWeight,
                step,
                repPlan,
                primaryMode: 'reps',
                primaryLabel: hasAnyFailure
                    ? `🎯 Build Reserve (${minReps}–${maxReps}): ${topWeight}kg × ${repPlanSummary}`
                    : `🎯 Build Reps (${minReps}–${maxReps}): ${topWeight}kg × ${repPlanSummary}`,
                secondaryMode: 'weight',
                secondaryLabel: `Heavy Jump: ${nextWeight}kg × ${minReps}`
            };
        }

        function applyOverloadTargetToExercise(exIdx, mode) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const ex = activeWorkout.exercises[exIdx];
            const target = getOverloadTargetForExercise(ex.name);
            if (!target) return;

            const last = findLastSessionForExercise(ex.name);
            ex.sets.forEach((s, idx) => {
                const prevSet = last?.exercise?.sets?.[idx];
                const prevReps = prevSet ? (parseInt(prevSet.reps, 10) || target.minReps) : target.minReps;
                const prevWasFailure = prevSet?.type === 'failure';

                if (mode === 'weight') {
                    s.weight = target.nextWeight;
                    s.reps = target.minReps;
                } else if (mode === 'consolidate') {
                    s.weight = target.topWeight;
                    s.reps = prevReps;
                } else {
                    s.weight = target.topWeight;
                    s.reps = target.repPlan[idx] !== undefined
                        ? target.repPlan[idx]
                        : (prevWasFailure ? prevReps : Math.min(target.maxReps, prevReps + 1));
                }
            });
            triggerHaptic(16);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function startActiveRestTimer(customSeconds = null) {
            const duration = customSeconds !== null ? customSeconds : Number(userSettings.defaultRestSeconds ?? 90);
            if (!duration || duration <= 0) return;

            if (restTimerInterval) clearInterval(restTimerInterval);
            if (restTimerHideTimeout) {
                clearTimeout(restTimerHideTimeout);
                restTimerHideTimeout = null;
            }
            restTimerRemainingSec = duration;

            const wrap = document.getElementById('header-rest-timer-wrap');
            const label = document.getElementById('header-rest-countdown');
            const renderClock = () => {
                if (!label) return;
                const m = Math.floor(restTimerRemainingSec / 60);
                const s = restTimerRemainingSec % 60;
                label.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
            };

            if (wrap) {
                wrap.classList.remove('hidden');
                requestAnimationFrame(() => {
                    wrap.classList.remove('is-hidden-state');
                });
            }
            renderClock();

            restTimerInterval = setInterval(() => {
                restTimerRemainingSec--;
                if (restTimerRemainingSec <= 0) {
                    stopActiveRestTimer();
                    triggerHaptic([60, 50, 60, 50, 90]);
                } else {
                    renderClock();
                }
            }, 1000);
        }

        function adjustActiveRestTimer(deltaSec) {
            if (restTimerRemainingSec <= 0) {
                startActiveRestTimer(Math.max(15, deltaSec));
                return;
            }
            restTimerRemainingSec = Math.max(5, restTimerRemainingSec + deltaSec);
            const label = document.getElementById('header-rest-countdown');
            if (label) {
                const m = Math.floor(restTimerRemainingSec / 60);
                const s = restTimerRemainingSec % 60;
                label.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
            }
            triggerHaptic(10);
        }

        function stopActiveRestTimer() {
            if (restTimerInterval) {
                clearInterval(restTimerInterval);
                restTimerInterval = null;
            }
            restTimerRemainingSec = 0;
            const wrap = document.getElementById('header-rest-timer-wrap');
            if (wrap && !wrap.classList.contains('hidden')) {
                wrap.classList.add('is-hidden-state');
                if (restTimerHideTimeout) clearTimeout(restTimerHideTimeout);
                restTimerHideTimeout = setTimeout(() => {
                    wrap.classList.add('hidden');
                    restTimerHideTimeout = null;
                }, 220);
            }
            updateFloorFlatOverlayContent();
            updateStickyActiveExerciseDock();
        }

        // =====================================================================
        // GYM-FLOOR FLAT OVERLAY (ACCELEROMETER + ORIENTATION MONITOR)
        // =====================================================================
        let floorHudState = {
            isFlat: false,
            flatSinceMs: 0,
            isOverlayVisible: false,
            dismissedUntilPickup: false,
            stillCheckInterval: null,
            lastAccelMag: 9.81,
            lastBeta: null,
            lastGamma: null,
            motionSpikeCount: 0,
            lastSpikeMs: 0
        };

        function getFloorHudPickupThresholds() {
            const level = Math.max(1, Math.min(5, Number(userSettings.floorHudSensitivity) || 2));
            const presets = {
                1: { linearThreshold: 4.2, rotationThreshold: 85, maxFlatTiltDeg: 34, spikesRequired: 3 },
                2: { linearThreshold: 3.1, rotationThreshold: 62, maxFlatTiltDeg: 30, spikesRequired: 3 },
                3: { linearThreshold: 2.2, rotationThreshold: 45, maxFlatTiltDeg: 26, spikesRequired: 2 },
                4: { linearThreshold: 1.45, rotationThreshold: 28, maxFlatTiltDeg: 22, spikesRequired: 2 },
                5: { linearThreshold: 0.85, rotationThreshold: 15, maxFlatTiltDeg: 18, spikesRequired: 1 }
            };
            return presets[level] || presets[2];
        }

        function initFloorFlatMotionMonitor() {
            window.addEventListener('deviceorientation', (e) => {
                if (e.beta === null || e.gamma === null) return;
                floorHudState.lastBeta = e.beta;
                floorHudState.lastGamma = e.gamma;
                const thresh = getFloorHudPickupThresholds();
                const flatTolerance = floorHudState.isOverlayVisible ? thresh.maxFlatTiltDeg : 22;
                const isWithinFlatTilt = Math.abs(e.beta) <= flatTolerance && Math.abs(e.gamma) <= flatTolerance;

                if (isWithinFlatTilt) {
                    if (!floorHudState.isFlat) {
                        floorHudState.isFlat = true;
                        floorHudState.flatSinceMs = Date.now();
                    }
                } else {
                    floorHudState.isFlat = false;
                    floorHudState.flatSinceMs = 0;
                    floorHudState.dismissedUntilPickup = false;
                    if (floorHudState.isOverlayVisible) {
                        hideFloorFlatOverlay();
                    }
                }
            }, { passive: true });

            window.addEventListener('devicemotion', (e) => {
                const acc = e.acceleration || e.accelerationIncludingGravity;
                if (!acc) return;
                const ax = acc.x || 0;
                const ay = acc.y || 0;
                const az = acc.z || 0;
                const mag = Math.sqrt(ax * ax + ay * ay + az * az);

                const rot = e.rotationRate;
                const rotMag = rot
                    ? Math.sqrt((rot.alpha || 0) ** 2 + (rot.beta || 0) ** 2 + (rot.gamma || 0) ** 2)
                    : 0;

                let linearDelta = 0;
                if (e.acceleration && e.acceleration.x !== null) {
                    linearDelta = mag;
                } else {
                    linearDelta = Math.abs(mag - floorHudState.lastAccelMag);
                }
                floorHudState.lastAccelMag = mag;

                if (floorHudState.isOverlayVisible) {
                    const thresh = getFloorHudPickupThresholds();
                    const exceeded = linearDelta > thresh.linearThreshold || rotMag > thresh.rotationThreshold;
                    if (exceeded) {
                        const now = Date.now();
                        if (now - floorHudState.lastSpikeMs < 650) {
                            floorHudState.motionSpikeCount++;
                        } else {
                            floorHudState.motionSpikeCount = 1;
                        }
                        floorHudState.lastSpikeMs = now;

                        if (floorHudState.motionSpikeCount >= thresh.spikesRequired) {
                            floorHudState.motionSpikeCount = 0;
                            floorHudState.flatSinceMs = 0;
                            hideFloorFlatOverlay();
                        }
                    }
                } else if (linearDelta > 0.7) {
                    if (floorHudState.isFlat) {
                        floorHudState.flatSinceMs = Date.now();
                    }
                }
            }, { passive: true });

            if (floorHudState.stillCheckInterval) clearInterval(floorHudState.stillCheckInterval);
            floorHudState.stillCheckInterval = setInterval(() => {
                if (userSettings.floorHudEnabled === false || !activeWorkout || activeTab !== 'log') {
                    if (floorHudState.isOverlayVisible) hideFloorFlatOverlay();
                    return;
                }

                if (floorHudState.isOverlayVisible) {
                    updateFloorFlatOverlayContent();
                    return;
                }

                if (
                    floorHudState.isFlat &&
                    !floorHudState.dismissedUntilPickup &&
                    floorHudState.flatSinceMs > 0 &&
                    (Date.now() - floorHudState.flatSinceMs) >= 3000
                ) {
                    showFloorFlatOverlay();
                }
            }, 300);
        }

        function showFloorFlatOverlay() {
            if (userSettings.floorHudEnabled === false || !activeWorkout || floorHudState.isOverlayVisible) return;
            floorHudState.isOverlayVisible = true;
            floorHudState.motionSpikeCount = 0;
            updateFloorFlatOverlayContent();
            const overlay = document.getElementById('floor-flat-overlay');
            if (overlay) {
                overlay.classList.remove('hidden');
                overlay.classList.add('animate-backdrop-enter');
            }
        }

        function hideFloorFlatOverlay() {
            if (!floorHudState.isOverlayVisible) return;
            floorHudState.isOverlayVisible = false;
            const overlay = document.getElementById('floor-flat-overlay');
            if (overlay) overlay.classList.add('hidden');
        }

        function dismissFloorFlatOverlay() {
            floorHudState.dismissedUntilPickup = true;
            floorHudState.flatSinceMs = 0;
            hideFloorFlatOverlay();
        }

        function updateFloorFlatOverlayContent() {
            if (!activeWorkout || !floorHudState.isOverlayVisible) return;

            const exercises = activeWorkout.exercises || [];
            let targetEx = exercises.find(ex => Array.isArray(ex.sets) && ex.sets.some(s => !s.done));
            if (!targetEx && exercises.length > 0) targetEx = exercises[exercises.length - 1];

            const exEl = document.getElementById('floor-hud-exercise');
            const setBadgeEl = document.getElementById('floor-hud-set-badge');
            const modeHintEl = document.getElementById('floor-hud-mode-hint');
            const weightEl = document.getElementById('floor-hud-weight');
            const repsEl = document.getElementById('floor-hud-reps');
            const prevEl = document.getElementById('floor-hud-prev');
            const overloadEl = document.getElementById('floor-hud-overload');
            const progressEl = document.getElementById('floor-hud-progress');
            const clockEl = document.getElementById('floor-hud-clock');
            const restBadgeEl = document.getElementById('floor-hud-rest-badge');

            if (clockEl) {
                const elapsedSec = Math.max(0, Math.floor((Date.now() - (activeWorkout.startedAt || Date.now())) / 1000));
                const mins = Math.floor(elapsedSec / 60);
                const secs = elapsedSec % 60;
                clockEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            }

            if (restBadgeEl) {
                if (restTimerRemainingSec > 0) {
                    const rm = Math.floor(restTimerRemainingSec / 60);
                    const rs = restTimerRemainingSec % 60;
                    restBadgeEl.textContent = `REST ${String(rm).padStart(2, '0')}:${String(rs).padStart(2, '0')}`;
                    restBadgeEl.classList.remove('hidden');
                } else {
                    restBadgeEl.classList.add('hidden');
                }
            }

            let totalSets = 0;
            let doneSets = 0;
            let totalVolume = 0;
            exercises.forEach(ex => {
                (ex.sets || []).forEach(s => {
                    totalSets++;
                    if (s.done) {
                        doneSets++;
                        totalVolume += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                    }
                });
            });
            if (progressEl) {
                progressEl.textContent = `${doneSets} / ${totalSets} SETS • ${Math.round(totalVolume).toLocaleString()} KG`;
            }

            if (!targetEx) {
                if (exEl) exEl.textContent = 'FREESTYLE SESSION';
                if (setBadgeEl) setBadgeEl.textContent = 'ADD AN EXERCISE';
                if (weightEl) weightEl.textContent = '—';
                if (repsEl) repsEl.textContent = '—';
                if (modeHintEl) modeHintEl.textContent = '';
                if (prevEl) prevEl.textContent = '';
                if (overloadEl) overloadEl.textContent = '';
                return;
            }

            const sets = targetEx.sets || [];
            let nextSetIdx = sets.findIndex(s => !s.done);
            if (nextSetIdx === -1) nextSetIdx = Math.max(0, sets.length - 1);
            const activeSet = sets[nextSetIdx] || { weight: '', reps: '' };

            if (exEl) exEl.textContent = targetEx.name.toUpperCase();
            if (setBadgeEl) {
                const allDone = sets.length > 0 && sets.every(s => s.done);
                setBadgeEl.textContent = allDone
                    ? `ALL ${sets.length} SETS COMPLETE ✓`
                    : `SET ${nextSetIdx + 1} OF ${sets.length}`;
            }

            const modeLabel = getExerciseInputModeLabel(targetEx.name);
            if (modeHintEl) modeHintEl.textContent = modeLabel || '';

            if (weightEl) weightEl.textContent = activeSet.weight !== '' ? String(activeSet.weight) : '—';
            if (repsEl) repsEl.textContent = activeSet.reps !== '' ? String(activeSet.reps) : '—';

            const last = findLastSessionForExercise(targetEx.name);
            if (prevEl) {
                prevEl.textContent = last
                    ? `LAST: ${last.exercise.sets.map(s => `${s.weight || 0}×${s.reps || 0}`).join(' • ')}`
                    : 'FIRST TIME LOGGING THIS LIFT';
            }

            const overload = getOverloadTargetForExercise(targetEx.name);
            if (overloadEl) {
                overloadEl.textContent = overload ? overload.primaryLabel : '';
            }
        }

        function toggleLinkWithNextExercise(exIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx] || !activeWorkout.exercises[exIdx + 1]) return;
            const curr = activeWorkout.exercises[exIdx];
            const next = activeWorkout.exercises[exIdx + 1];

            if (curr.supersetGroup && curr.supersetGroup === next.supersetGroup) {
                next.supersetGroup = null;
                const remaining = activeWorkout.exercises.filter(e => e.supersetGroup === curr.supersetGroup);
                if (remaining.length < 2) curr.supersetGroup = null;
                showToast('Exercises unlinked');
            } else {
                const grpId = curr.supersetGroup || next.supersetGroup || `ss_${Date.now()}`;
                curr.supersetGroup = grpId;
                next.supersetGroup = grpId;
                showToast('Linked as Superset');
            }
            triggerHaptic(15);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function removeExerciseFromActiveWorkout(exIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const removed = activeWorkout.exercises[exIdx];
            activeWorkout.exercises.splice(exIdx, 1);
            if (removed.supersetGroup) {
                const left = activeWorkout.exercises.filter(e => e.supersetGroup === removed.supersetGroup);
                if (left.length < 2) left.forEach(e => { e.supersetGroup = null; });
            }
            if (gymKeypadState) closeGymKeypad();
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function toggleSetDone(exIdx, setIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const ex = activeWorkout.exercises[exIdx];
            const set = ex.sets[setIdx];
            if (!set) return;

            set.done = !set.done;
            supersetNextTargetSetKey = null;
            if (set.done) {
                lastCheckedSetKey = `${exIdx}-${setIdx}`;
                triggerHaptic([18, 30, 24]);

                let shouldStartRest = true;
                if (ex.supersetGroup && activeWorkout) {
                    const groupIndices = [];
                    activeWorkout.exercises.forEach((item, idx) => {
                        if (item.supersetGroup === ex.supersetGroup) groupIndices.push(idx);
                    });
                    const posInGroup = groupIndices.indexOf(exIdx);
                    const isLastInSuperset = groupIndices.length > 1 && posInGroup === groupIndices.length - 1;
                    if (!isLastInSuperset) shouldStartRest = false;

                    if (posInGroup !== -1 && groupIndices.length > 1) {
                        const nextPos = (posInGroup + 1) % groupIndices.length;
                        const nextExIdx = groupIndices[nextPos];
                        const nextSetIdx = nextPos === 0 ? setIdx + 1 : setIdx;
                        const nextEx = activeWorkout.exercises[nextExIdx];
                        if (nextEx && nextEx.sets[nextSetIdx] && !nextEx.sets[nextSetIdx].done) {
                            if (nextEx.collapsed) nextEx.collapsed = false;
                            supersetNextTargetSetKey = `${nextExIdx}-${nextSetIdx}`;
                        }
                    }
                }
                if (shouldStartRest) {
                    startActiveRestTimer();
                }

                const records = getAllTimeExerciseRecords(ex.name);
                const effW = getEffectiveSetLoad(ex.name, set.weight);
                const reps = Number(set.reps) || 0;
                const setVol = Math.round(effW * reps);
                const e1rm = computeOneRepMax(effW, reps);
                const isNewWeightPr = records.bestWeight > 0 && effW > records.bestWeight;
                const isNewE1rmPr = records.bestE1rm > 0 && e1rm > records.bestE1rm;
                const isNewPr = Boolean(isNewWeightPr || isNewE1rmPr);

                const rowEl = document.querySelector(`[data-set-row="${exIdx}-${setIdx}"]`);
                const checkBtn = rowEl?.querySelector('button[onclick*="toggleSetDone"]');
                const anchorRect = (checkBtn || rowEl)?.getBoundingClientRect();
                if (anchorRect) {
                    spawnFloatingArcadeVolume(
                        anchorRect.left + anchorRect.width * 0.5,
                        anchorRect.top + 4,
                        setVol,
                        isNewPr
                    );
                }

                if (isNewPr) {
                    lastPrSetKey = `${exIdx}-${setIdx}`;
                    set.isPr = true;
                }

                if (userSettings.prToasts && isNewPr) {
                    const prTagLabel = isNewWeightPr && isNewE1rmPr
                        ? 'DOUBLE PB • MAX LOAD & 1RM'
                        : (isNewWeightPr ? 'ALL-TIME LOAD PB' : 'EST. 1RM PB');
                    triggerGymBroPbCelebration({
                        exerciseName: ex.name,
                        weight: effW,
                        reps,
                        e1rm,
                        prTagLabel,
                        originX: anchorRect ? anchorRect.left + anchorRect.width * 0.5 : null,
                        originY: anchorRect ? anchorRect.top + anchorRect.height * 0.5 : null
                    });
                }

                if (Array.isArray(ex.sets) && ex.sets.length > 0 && ex.sets.every(s => s.done)) {
                    ex.collapsed = true;
                    lastCompletedExerciseIdx = exIdx;
                    justToggledCollapseIdx = exIdx;
                    justToggledExpandIdx = null;

                    // Find next incomplete exercise after the completed one (or wrap around)
                    const totalEx = activeWorkout.exercises.length;
                    let nextIncompleteIdx = -1;
                    for (let offset = 1; offset < totalEx; offset++) {
                        const candidateIdx = (exIdx + offset) % totalEx;
                        const candidate = activeWorkout.exercises[candidateIdx];
                        if (candidate && Array.isArray(candidate.sets) && candidate.sets.some(s => !s.done)) {
                            nextIncompleteIdx = candidateIdx;
                            break;
                        }
                    }
                    if (nextIncompleteIdx !== -1) {
                        if (activeWorkout.exercises[nextIncompleteIdx].collapsed) {
                            activeWorkout.exercises[nextIncompleteIdx].collapsed = false;
                            justToggledExpandIdx = nextIncompleteIdx;
                        }
                        justCompletedExerciseScrollTargetIdx = nextIncompleteIdx;
                    }

                    if (gymKeypadState && gymKeypadState.exIdx === exIdx) {
                        closeGymKeypad();
                    }
                }
            } else {
                triggerHaptic(10);
            }

            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        function toggleExerciseCollapsed(exIdx) {
            if (!activeWorkout || !activeWorkout.exercises[exIdx]) return;
            const willCollapse = !activeWorkout.exercises[exIdx].collapsed;
            activeWorkout.exercises[exIdx].collapsed = willCollapse;
            if (willCollapse) {
                justToggledCollapseIdx = exIdx;
                justToggledExpandIdx = null;
            } else {
                justToggledExpandIdx = exIdx;
                justToggledCollapseIdx = null;
            }
            triggerHaptic(10);
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
        }

        // =====================================================================
        // RENDER ACTIVE WORKOUT & PROGRESSIVE SLIDE-TO-END CONTROL
        // =====================================================================
        let endSliderDragState = null;

        function initEndSufferingSlider() {
            const track = document.getElementById('end-suffering-slider-track');
            const thumb = document.getElementById('end-suffering-slider-thumb');
            const fill = document.getElementById('end-suffering-slider-fill');
            const label = document.getElementById('end-suffering-slider-label');
            const icon = document.getElementById('end-suffering-slider-icon');
            if (!track || !thumb || track.dataset.sliderBound === 'true') return;
            track.dataset.sliderBound = 'true';

            let currentRatio = 0;
            let rafPending = false;
            let lastPulseTime = 0;
            let armedTriggered = false;

            const applySliderVisuals = (ratio, instant = false) => {
                const trackRect = track.getBoundingClientRect();
                const thumbRect = thumb.getBoundingClientRect();
                const maxTravel = Math.max(1, trackRect.width - thumbRect.width - 12);
                const clamped = Math.max(0, Math.min(1, ratio));
                const x = clamped * maxTravel;
                const isArmed = clamped >= 0.86;

                thumb.style.transition = instant ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease';
                fill.style.transition = instant ? 'none' : 'width 260ms cubic-bezier(0.22, 1, 0.36, 1)';
                thumb.style.transform = `translate3d(${x}px, 0, 0)`;
                fill.style.width = `${x + thumbRect.width + 6}px`;
                thumb.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));

                if (isArmed) {
                    track.classList.add('border-emerald-500');
                    if (label) {
                        label.textContent = 'Release to Finish Session ✓';
                        label.classList.add('text-emerald-400');
                    }
                    if (icon) {
                        icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>';
                    }
                } else {
                    track.classList.remove('border-emerald-500');
                    if (label) {
                        label.textContent = 'Slide to End The Suffering →';
                        label.classList.remove('text-emerald-400');
                        label.style.opacity = String(Math.max(0.25, 1 - clamped * 0.75));
                    }
                    if (icon) {
                        icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>';
                    }
                }
            };

            const triggerProgressiveSlideHaptic = (ratio) => {
                if (!userSettings.vibrateEnabled || !navigator.vibrate) return;
                const now = performance.now();
                const intervalMs = Math.round(220 - ratio * 176);
                if (now - lastPulseTime >= intervalMs) {
                    lastPulseTime = now;
                    const durationMs = Math.round(6 + Math.pow(ratio, 1.45) * 32);
                    try { navigator.vibrate(durationMs); } catch (e) {}
                }
            };

            const onPointerMove = (e) => {
                if (!endSliderDragState) return;
                if (e.cancelable) e.preventDefault();
                const trackRect = track.getBoundingClientRect();
                const thumbRect = thumb.getBoundingClientRect();
                const maxTravel = Math.max(1, trackRect.width - thumbRect.width - 12);
                const rawDx = e.clientX - endSliderDragState.startX;
                let ratio = rawDx / maxTravel;
                if (ratio < 0) ratio = ratio * 0.15;
                if (ratio > 1) ratio = 1 + (ratio - 1) * 0.12;
                currentRatio = Math.max(0, Math.min(1, ratio));

                if (currentRatio >= 0.86 && !armedTriggered) {
                    armedTriggered = true;
                    triggerHaptic(32);
                } else if (currentRatio < 0.82 && armedTriggered) {
                    armedTriggered = false;
                } else {
                    triggerProgressiveSlideHaptic(currentRatio);
                }

                if (!rafPending) {
                    rafPending = true;
                    requestAnimationFrame(() => {
                        rafPending = false;
                        applySliderVisuals(currentRatio, true);
                    });
                }
            };

            const onPointerUp = () => {
                if (!endSliderDragState) return;
                endSliderDragState = null;
                window.removeEventListener('pointermove', onPointerMove);
                window.removeEventListener('pointerup', onPointerUp);
                window.removeEventListener('pointercancel', onPointerUp);
                if (label) label.classList.remove('is-dragging');

                if (currentRatio >= 0.86) {
                    applySliderVisuals(1, false);
                    triggerHaptic([35, 30, 55]);
                    setTimeout(() => {
                        resetEndSufferingSlider();
                        finishAndSaveWorkout();
                    }, 120);
                } else {
                    currentRatio = 0;
                    armedTriggered = false;
                    if (label) label.style.opacity = '1';
                    applySliderVisuals(0, false);
                }
            };

            thumb.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (typeof thumb.setPointerCapture === 'function' && e.pointerId !== undefined) {
                    try { thumb.setPointerCapture(e.pointerId); } catch (err) {}
                }
                endSliderDragState = { startX: e.clientX };
                lastPulseTime = 0;
                armedTriggered = false;
                if (label) label.classList.add('is-dragging');
                triggerHaptic(8);
                window.addEventListener('pointermove', onPointerMove, { passive: false });
                window.addEventListener('pointerup', onPointerUp);
                window.addEventListener('pointercancel', onPointerUp);
            });
        }

        function resetEndSufferingSlider() {
            const track = document.getElementById('end-suffering-slider-track');
            const thumb = document.getElementById('end-suffering-slider-thumb');
            const fill = document.getElementById('end-suffering-slider-fill');
            const label = document.getElementById('end-suffering-slider-label');
            const icon = document.getElementById('end-suffering-slider-icon');
            if (track) track.classList.remove('border-emerald-500');
            if (thumb) {
                thumb.style.transform = 'translate3d(0px, 0, 0)';
                thumb.setAttribute('aria-valuenow', '0');
            }
            if (fill) fill.style.width = '0px';
            if (label) {
                label.textContent = 'Slide to End The Suffering →';
                label.classList.remove('text-emerald-400', 'is-dragging');
                label.style.opacity = '1';
            }
            if (icon) {
                icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>';
            }
        }

        function getSessionExerciseGroupInfo(exercises) {
            const groupCounts = {};
            (exercises || []).forEach(ex => {
                if (ex.supersetGroup) {
                    groupCounts[ex.supersetGroup] = (groupCounts[ex.supersetGroup] || 0) + 1;
                }
            });
            const groupLetterMap = {};
            let letterIdx = 0;
            return (exercises || []).map(ex => {
                const grp = ex.supersetGroup;
                const count = grp ? (groupCounts[grp] || 0) : 0;
                if (!grp || count < 2) {
                    return { isGrouped: false, groupId: null, groupSize: 1, typeLabel: '', letter: '', receiptDealTag: '' };
                }
                if (!groupLetterMap[grp]) {
                    groupLetterMap[grp] = String.fromCharCode(65 + (letterIdx % 26));
                    letterIdx++;
                }
                const letter = groupLetterMap[grp];
                const typeLabel = count === 2 ? 'SUPERSET' : (count === 3 ? 'TRI-SET' : 'GIANT SET');
                const receiptDealTag = count === 2
                    ? `DEAL: 2 FOR 1 ON SUPERSET [${letter}]`
                    : (count === 3 ? `DEAL: 3 FOR 1 ON TRI-SET [${letter}]` : `DEAL: ${count}-FOR-1 ON GIANT SET [${letter}]`);
                return { isGrouped: true, groupId: grp, groupSize: count, typeLabel, letter, receiptDealTag };
            });
        }

        function renderActiveWorkout() {
            if (!activeWorkout) return;

            const titleEl = document.getElementById('active-split-title');
            const dateInput = document.getElementById('active-date-input');
            const notesInput = document.getElementById('active-session-notes-input');
            const notesStatus = document.getElementById('active-session-notes-status');

            if (titleEl) titleEl.textContent = activeWorkout.splitName || 'Workout Session';
            if (dateInput) dateInput.value = activeWorkout.date || getTodayIsoDate();
            if (notesInput && document.activeElement !== notesInput) {
                notesInput.value = activeWorkout.notes || '';
            }
            if (notesStatus) {
                notesStatus.textContent = (activeWorkout.notes || '').trim() ? 'Has note ✓' : '+ Add note';
            }

            let totalSets = 0;
            let doneSets = 0;
            let totalVolume = 0;
            let prCount = 0;

            (activeWorkout.exercises || []).forEach(ex => {
                const records = getAllTimeExerciseRecords(ex.name);
                (ex.sets || []).forEach(s => {
                    totalSets++;
                    const effW = getEffectiveSetLoad(ex.name, s.weight);
                    const reps = Number(s.reps) || 0;
                    if (s.done) {
                        doneSets++;
                        totalVolume += effW * reps;
                        const e1rm = computeOneRepMax(effW, reps);
                        if (records.bestWeight > 0 && (effW > records.bestWeight || e1rm > records.bestE1rm)) {
                            prCount++;
                        }
                    }
                });
            });

            const kpiSets = document.getElementById('kpi-sets-done');
            const kpiVol = document.getElementById('kpi-volume');
            const kpiPrs = document.getElementById('kpi-prs');
            const progressFill = document.getElementById('active-session-progress-fill');

            if (kpiSets) kpiSets.textContent = `${doneSets} / ${totalSets}`;
            const roundedTargetVol = Math.round(totalVolume);
            if (kpiVol) {
                animateTonnageRollUp(kpiVol, lastRenderedKpiVolume, roundedTargetVol);
                const volBox = kpiVol.parentElement;
                if (volBox && roundedTargetVol !== lastRenderedKpiVolume) {
                    const prevMilestone = Math.floor(lastRenderedKpiVolume / 5000);
                    const newMilestone = Math.floor(roundedTargetVol / 5000);
                    volBox.classList.remove('animate-milestone-pulse', 'animate-volume-tick');
                    void volBox.offsetWidth;
                    if (newMilestone > prevMilestone && roundedTargetVol > 0) {
                        volBox.classList.add('animate-milestone-pulse');
                    } else {
                        volBox.classList.add('animate-volume-tick');
                    }
                }
            }
            lastRenderedKpiVolume = roundedTargetVol;
            lastRenderedKpiDoneSets = doneSets;

            if (kpiPrs) kpiPrs.textContent = String(prCount);
            if (progressFill) {
                const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;
                progressFill.style.width = `${pct}%`;
            }

            const ghostWrap = document.getElementById('kpi-tonnage-ghost-wrap');
            const ghostLabel = document.getElementById('kpi-tonnage-ghost-label');
            const ghostPctEl = document.getElementById('kpi-tonnage-ghost-pct');
            const ghostFill = document.getElementById('kpi-tonnage-ghost-fill');
            const prevSplitData = findLastSessionForSplit(activeWorkout.splitId, activeWorkout.splitName);

            if (ghostWrap) {
                if (prevSplitData && prevSplitData.volume > 0) {
                    ghostWrap.classList.remove('hidden');
                    const targetVol = prevSplitData.volume;
                    const ratioPct = Math.round((roundedTargetVol / targetVol) * 100);
                    const surpassed = roundedTargetVol >= targetVol;
                    if (ghostLabel) {
                        ghostLabel.textContent = surpassed
                            ? `★ Surpassed Last ${activeWorkout.splitName}: ${roundedTargetVol.toLocaleString()} / ${targetVol.toLocaleString()} kg`
                            : `Target to Beat (Last Split): ${roundedTargetVol.toLocaleString()} / ${targetVol.toLocaleString()} kg`;
                        ghostLabel.className = surpassed ? 'font-extrabold text-amber-400 truncate' : 'font-bold text-slate-400 truncate';
                    }
                    if (ghostPctEl) {
                        ghostPctEl.textContent = `${ratioPct}%`;
                        ghostPctEl.className = surpassed ? 'font-extrabold text-amber-400 shrink-0' : 'font-extrabold text-emerald-400 shrink-0';
                    }
                    if (ghostFill) {
                        ghostFill.style.width = `${Math.min(100, ratioPct)}%`;
                        ghostFill.className = surpassed
                            ? 'h-full bg-amber-400 rounded-full transition-all duration-300'
                            : 'h-full bg-emerald-500 rounded-full transition-all duration-300';
                    }
                    ghostWrap.className = surpassed
                        ? 'bg-amber-500/10 border border-amber-500/50 rounded-xl p-2.5 space-y-1.5 transition-colors'
                        : 'bg-obsidian/70 border border-slateborder rounded-xl p-2.5 space-y-1.5 transition-colors';
                } else {
                    ghostWrap.classList.add('hidden');
                }
            }

            const container = document.getElementById('active-exercises-container');
            if (!container) return;

            const currentActiveExIdx = (activeWorkout.exercises || []).findIndex(item =>
                Array.isArray(item.sets) && item.sets.some(s => !s.done)
            );

            const renderSingleExerciseCardHtml = (ex, exIdx, insideSupersetGroup) => {
                const last = findLastSessionForExercise(ex.name);
                const lastGroupInfo = last ? getSessionExerciseGroupInfo(last.session.exercises) : [];
                const lastExIdx = last ? last.session.exercises.findIndex(e => e.name.toLowerCase() === ex.name.toLowerCase()) : -1;
                const wasLastSuperset = lastExIdx !== -1 && lastGroupInfo[lastExIdx]?.isGrouped;
                const prevSummary = last
                    ? `Last (${formatDisplayDate(last.session.date)}${wasLastSuperset ? ` • ⇄ ${lastGroupInfo[lastExIdx].typeLabel}` : ''}): ${last.exercise.sets.map(s => `${s.weight || 0}×${s.reps || 0}`).join(', ')}`
                    : 'No previous session logged';

                const overloadTarget = getOverloadTargetForExercise(ex.name);
                const modeSubtitle = getExerciseInputModeLabel(ex.name);

                let currentExVolume = 0;
                (ex.sets || []).forEach(s => {
                    if (s.done) {
                        currentExVolume += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                    }
                });
                currentExVolume = Math.round(currentExVolume);

                let prevExVolume = 0;
                if (last && Array.isArray(last.exercise.sets)) {
                    last.exercise.sets.forEach(s => {
                        prevExVolume += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                    });
                }
                prevExVolume = Math.round(prevExVolume);

                const ghostPaceBarHtml = prevExVolume > 0 ? (() => {
                    const exPct = Math.round((currentExVolume / prevExVolume) * 100);
                    const exSurpassed = currentExVolume >= prevExVolume;
                    return `
                        <div class="pt-1.5 space-y-1">
                            <div class="flex items-center justify-between gap-2 text-[9px] font-mono">
                                <span class="${exSurpassed ? 'font-extrabold text-amber-400' : 'font-bold text-slate-400'}">
                                    ${exSurpassed ? `★ Beat Last Lift: ${currentExVolume.toLocaleString()} / ${prevExVolume.toLocaleString()} kg` : `Lift Ghost: ${currentExVolume.toLocaleString()} / ${prevExVolume.toLocaleString()} kg`}
                                </span>
                                <span class="${exSurpassed ? 'font-extrabold text-amber-400' : 'font-extrabold text-emerald-400'}">${exPct}%</span>
                            </div>
                            <div class="w-full h-1 rounded-full bg-obsidian border border-slateborder overflow-hidden">
                                <div class="h-full ${exSurpassed ? 'bg-amber-400' : 'bg-emerald-500'} rounded-full transition-all duration-300" style="width: ${Math.min(100, exPct)}%;"></div>
                            </div>
                        </div>
                    `;
                })() : '';

                const isLinkedNext = Boolean(ex.supersetGroup && activeWorkout.exercises[exIdx + 1]?.supersetGroup === ex.supersetGroup);
                const isExerciseAllDone = Array.isArray(ex.sets) && ex.sets.length > 0 && ex.sets.every(s => s.done);
                const isCurrentActiveExercise = !insideSupersetGroup && exIdx === currentActiveExIdx && !isExerciseAllDone;
                const isJustCompletedExercise = lastCompletedExerciseIdx === exIdx && isExerciseAllDone;
                const isAnimatingCollapse = justToggledCollapseIdx === exIdx && ex.collapsed;
                const isAnimatingExpand = justToggledExpandIdx === exIdx && !ex.collapsed;
                const doneSetsCount = (ex.sets || []).filter(s => s.done).length;

                const setsHtml = (ex.sets || []).map((s, setIdx) => {
                    const setKey = `${exIdx}-${setIdx}`;
                    const isRowActive = (gymKeypadState && gymKeypadState.exIdx === exIdx && gymKeypadState.setIdx === setIdx) || supersetNextTargetSetKey === setKey;
                    const isWeightActive = gymKeypadState && gymKeypadState.exIdx === exIdx && gymKeypadState.setIdx === setIdx && gymKeypadState.field === 'weight';
                    const isRepsActive = gymKeypadState && gymKeypadState.exIdx === exIdx && gymKeypadState.setIdx === setIdx && gymKeypadState.field === 'reps';
                    const isRpeActive = gymKeypadState && gymKeypadState.exIdx === exIdx && gymKeypadState.setIdx === setIdx && gymKeypadState.field === 'rpe';

                    const typeMeta = getSetTypeDisplayMeta(s, setIdx + 1);
                    const isFailureSet = s.type === 'failure';

                    const effWeight = getEffectiveSetLoad(ex.name, s.weight);
                    const repsNum = Number(s.reps) || 0;
                    const setVolume = Math.round(effWeight * repsNum * 100) / 100;

                    const rowStateClass = isRowActive
                        ? 'keypad-active-row'
                        : (s.done
                            ? (isFailureSet ? 'bg-rose-500/10 border-rose-500/50 opacity-75' : 'bg-emerald-500/10 border-emerald-500/40 opacity-75')
                            : (isFailureSet ? 'bg-rose-500/10 border-rose-500/50' : 'bg-obsidian/70 border-slateborder'));

                    const isMoltenPrRow = Boolean(s.isPr || lastPrSetKey === setKey);
                    const valueTextClass = s.done ? 'text-slate-400' : 'text-white';

                    return `
                        <div data-set-row="${exIdx}-${setIdx}" class="set-row-box p-2 rounded-xl border transition ${rowStateClass} ${isMoltenPrRow ? 'pb-molten-gold-row !opacity-100' : ''} ${lastCheckedSetKey === setKey ? 'animate-set-flash' : ''} ${lastAddedSetKey === setKey ? 'animate-set-enter' : ''}">
                            <div class="flex items-center gap-1.5">
                                <button type="button" onclick="cycleSetType(${exIdx}, ${setIdx})" title="Tap to toggle Failure (F) tag"
                                    class="w-7 h-8 rounded-lg border font-mono font-extrabold text-xs flex items-center justify-center shrink-0 transition ${typeMeta.cls || (s.done ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' : 'bg-slatecard border-slateborder text-slate-300')}">
                                    ${typeMeta.badge}
                                </button>
                                <button type="button" data-keypad-trigger="true" onclick="openGymKeypad(${exIdx}, ${setIdx}, 'weight')"
                                    class="set-control-btn flex-1 h-10 px-2 rounded-lg bg-slatepanel border border-slateborder font-mono font-extrabold text-sm ${valueTextClass} flex items-center justify-between transition ${isWeightActive ? 'keypad-active-field' : ''}">
                                    <span>${s.weight !== '' ? escapeHtml(String(s.weight)) : '—'}</span>
                                    <span class="text-[10px] text-slate-400">kg</span>
                                </button>
                                <button type="button" data-keypad-trigger="true" onclick="openGymKeypad(${exIdx}, ${setIdx}, 'reps')"
                                    class="set-control-btn flex-1 h-10 px-2 rounded-lg bg-slatepanel border border-slateborder font-mono font-extrabold text-sm ${valueTextClass} flex items-center justify-between transition ${isRepsActive ? 'keypad-active-field' : ''}">
                                    <span>${s.reps !== '' ? escapeHtml(String(s.reps)) : '—'}</span>
                                    <span class="text-[10px] text-slate-400">reps</span>
                                </button>
                                ${userSettings.showRpe ? `
                                    <button type="button" data-keypad-trigger="true" onclick="openGymKeypad(${exIdx}, ${setIdx}, 'rpe')"
                                        class="set-control-btn w-14 h-10 px-1.5 rounded-lg bg-slatepanel border border-slateborder font-mono font-extrabold text-xs ${valueTextClass} flex items-center justify-between transition ${isRpeActive ? 'keypad-active-field' : ''}">
                                        <span>${s.rpe !== '' ? escapeHtml(String(s.rpe)) : '—'}</span>
                                        <span class="text-[9px] text-slate-400">RPE</span>
                                    </button>
                                ` : ''}
                                <button type="button" onclick="toggleSetDone(${exIdx}, ${setIdx})"
                                    class="set-control-btn w-10 h-10 rounded-lg border font-extrabold text-sm flex items-center justify-center transition ${s.done ? (lastCheckedSetKey === setKey ? 'bg-emerald-500 border-emerald-500 text-obsidian animate-check-ripple' : 'bg-emerald-500 border-emerald-500 text-obsidian') : 'bg-slatecard border-slateborder text-slate-400'}">
                                    ✓
                                </button>
                                <button type="button" onclick="removeSetFromExercise(${exIdx}, ${setIdx})"
                                    class="w-7 h-10 rounded-lg text-slate-500 hover:text-rose-400 text-xs font-bold flex items-center justify-center" title="Remove set">
                                    ✕
                                </button>
                            </div>
                            <div class="flex items-center justify-between pl-8 pr-8 pt-1 text-[10px] font-mono text-slate-400 gap-1.5">
                                <span class="truncate">Load: <strong class="text-slate-200">${effWeight}kg</strong> • Vol: <strong class="text-emerald-400">${setVolume.toLocaleString()}kg</strong> ${!s.done ? buildSetGhostDeltaBadge(ex.name, setIdx, s.weight, s.reps) : ''}</span>
                                <div class="flex items-center gap-1 shrink-0">
                                    ${isMoltenPrRow ? `<span class="px-1.5 py-0.2 rounded bg-amber-500/25 border border-amber-400/70 text-amber-300 font-extrabold text-[9px]">👑 ALL-TIME PB</span>` : ''}
                                    ${isFailureSet ? `<span class="px-1.5 py-0.2 rounded bg-rose-500/20 border border-rose-500/40 text-rose-400 font-extrabold text-[9px]">[F] FAILURE</span>` : ''}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');

                const setColumnHeaderHtml = `
                    <div class="flex items-center gap-1.5 px-2 pt-0.5 text-[9px] font-mono font-extrabold uppercase tracking-wider text-slate-400 select-none">
                        <span class="w-7 text-center shrink-0">SET</span>
                        <span class="flex-1 px-2">KG</span>
                        <span class="flex-1 px-2">REPS</span>
                        ${userSettings.showRpe ? `<span class="w-14 px-1.5 text-center shrink-0">RPE</span>` : ''}
                        <span class="w-10 text-center shrink-0">DONE</span>
                        <span class="w-7 shrink-0"></span>
                    </div>
                `;

                const cardFrameClass = insideSupersetGroup
                    ? (isExerciseAllDone
                        ? 'exercise-card-surface exercise-card-completed-tint bg-slatepanel p-3.5 rounded-xl border-2 border-green-500'
                        : 'exercise-card-surface bg-slatepanel p-3.5')
                    : (isExerciseAllDone
                        ? 'exercise-card-surface exercise-card-completed-tint bg-slatepanel border-2 border-green-500 rounded-2xl p-3.5 shadow'
                        : (isCurrentActiveExercise
                            ? 'exercise-card-surface bg-slatepanel border-[3px] border-emerald-500 rounded-2xl p-3.5 shadow-lg'
                            : 'exercise-card-surface bg-slatepanel border border-slateborder rounded-2xl p-3.5 shadow'));

                const initialBodyCollapsedClass = isAnimatingCollapse
                    ? ''
                    : (isAnimatingExpand ? 'is-collapsed' : (ex.collapsed ? 'is-collapsed' : ''));

                return `
                    <div data-exercise-wrapper-idx="${exIdx}"
                        ontouchstart="handleExerciseCardTouchStart(event, ${exIdx})"
                        ontouchmove="handleExerciseCardTouchMove(event, ${exIdx})"
                        ontouchend="handleExerciseCardTouchEnd(event, ${exIdx})"
                        class="relative overflow-hidden transition-transform duration-150">
                        <div data-swipe-swap-hint="true" style="opacity: 0;" class="pointer-events-none absolute inset-0 ${insideSupersetGroup ? 'rounded-xl' : 'rounded-2xl'} bg-sky-500/20 border border-sky-500/50 flex items-center justify-start px-5 text-xs font-extrabold text-sky-300 transition-opacity">
                            <span>⇄ Swap Lift</span>
                        </div>
                        <div data-exercise-card="true" ${isJustCompletedExercise ? 'data-just-completed-card="true"' : ''} class="relative ${cardFrameClass} ${isJustCompletedExercise ? 'animate-lift-complete-card' : ''} space-y-2.5">
                            <div class="flex items-start justify-between gap-2">
                                <div class="flex items-start gap-2 min-w-0 flex-1">
                                    <button type="button" data-drag-handle-idx="${exIdx}" onpointerdown="startExerciseDragImmediately(event, ${exIdx})" style="touch-action: none;" class="mt-0.5 px-2.5 py-2 rounded-lg bg-slatecard border border-slateborder text-slate-400 cursor-grab active:cursor-grabbing text-xs select-none shrink-0" title="Drag to reorder">☰</button>
                                    <div onclick="toggleExerciseCollapsed(${exIdx})" class="min-w-0 flex-1 cursor-pointer select-none">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <h3 class="text-sm sm:text-base font-extrabold text-white truncate">${escapeHtml(ex.name)}</h3>
                                            ${isExerciseAllDone ? `<span class="px-2 py-0.5 rounded-md bg-green-500/20 border border-green-500/50 text-[10px] font-mono font-extrabold text-green-400 transition-all duration-300">✓ ${doneSetsCount}/${ex.sets.length} Done</span>` : ''}
                                        </div>
                                        ${modeSubtitle ? `<div class="text-[10px] font-mono font-bold text-emerald-400 mt-0.5">${escapeHtml(modeSubtitle)}</div>` : ''}
                                        <div class="text-[11px] font-mono text-slate-400 mt-0.5 truncate">${escapeHtml(prevSummary)}</div>
                                        ${ghostPaceBarHtml}
                                        ${!ex.collapsed && overloadTarget ? `
                                            <div onclick="event.stopPropagation()" class="flex items-center gap-1.5 flex-wrap mt-1">
                                                <button type="button" onclick="applyOverloadTargetToExercise(${exIdx}, '${overloadTarget.primaryMode}')" class="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[10px] font-mono font-extrabold text-emerald-400 transition" title="Tap to apply recommended double-progression target">
                                                    ${escapeHtml(overloadTarget.primaryLabel)}
                                                </button>
                                                <button type="button" onclick="applyOverloadTargetToExercise(${exIdx}, '${overloadTarget.secondaryMode}')" class="px-2 py-0.5 rounded-md bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-[10px] font-mono font-extrabold text-sky-400 transition" title="Tap to apply alternative progression option">
                                                    ${escapeHtml(overloadTarget.secondaryLabel)}
                                                </button>
                                            </div>
                                        ` : ''}
                                    </div>
                                </div>
                                <div class="flex items-center gap-1 shrink-0">
                                    ${ex.collapsed
                                        ? `<button type="button" onclick="toggleExerciseCollapsed(${exIdx})" class="px-2 py-1 rounded-lg bg-slatecard border border-slateborder text-[10px] font-bold text-slate-300 hover:text-white transition-transform duration-300" title="Expand sets">▼</button>`
                                        : (isExerciseAllDone ? `<button type="button" onclick="toggleExerciseCollapsed(${exIdx})" class="px-2 py-1 rounded-lg bg-green-500/20 border border-green-500/50 text-[10px] font-bold text-green-400 hover:bg-green-500/30 transition-transform duration-300" title="Collapse sets">▲</button>` : '')}
                                    <button type="button" onclick="removeExerciseFromActiveWorkout(${exIdx})" class="px-2 py-1 rounded-lg bg-slatecard border border-slateborder text-[10px] font-bold text-slate-400 hover:text-rose-400">✕</button>
                                </div>
                            </div>

                            <div data-exercise-body="true" ${isAnimatingCollapse ? 'data-animate-collapse="true"' : ''} ${isAnimatingExpand ? 'data-animate-expand="true"' : ''} class="exercise-body-collapsible ${initialBodyCollapsedClass}">
                                <div class="exercise-body-collapsible-inner space-y-2">
                                    ${setColumnHeaderHtml}
                                    <div class="space-y-1.5">${setsHtml}</div>
                                    <div class="flex items-center justify-between gap-1.5 pt-1 flex-wrap">
                                        <div class="flex items-center gap-1.5">
                                            <button type="button" onclick="addSetToExercise(${exIdx})" class="px-3 py-1.5 rounded-xl bg-slatecard hover:bg-slate-800 border border-slateborder text-xs font-extrabold text-emerald-400">+ Add Set</button>
                                            <button type="button" onclick="autoFillExerciseSetsFromPrevious(${exIdx})" class="px-2.5 py-1.5 rounded-xl bg-slatecard hover:bg-slate-800 border border-slateborder text-[11px] font-extrabold text-sky-400" title="Auto-fill all sets from last session or Set 1">Auto-Fill Sets</button>
                                        </div>
                                        ${activeWorkout.exercises[exIdx + 1] ? `
                                            <button type="button" onclick="toggleLinkWithNextExercise(${exIdx})" class="px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold transition ${isLinkedNext ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-slatecard border-slateborder text-slate-300'}">
                                                ${isLinkedNext ? '⇄ Unlink' : '⇄ Super Set'}
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            };

            const blocks = [];
            const exList = activeWorkout.exercises || [];
            let i = 0;
            while (i < exList.length) {
                const grp = exList[i].supersetGroup;
                if (grp && exList[i + 1]?.supersetGroup === grp) {
                    const groupMembers = [];
                    while (i < exList.length && exList[i].supersetGroup === grp) {
                        groupMembers.push({ ex: exList[i], idx: i });
                        i++;
                    }
                    const groupTitle = groupMembers.length === 2 ? 'SUPERSET' : (groupMembers.length === 3 ? 'TRI-SET' : 'GIANT SET');
                    blocks.push(`
                        <div class="superset-group-wrapper rounded-2xl border-[3px] border-emerald-500 bg-slatepanel overflow-hidden shadow-lg">
                            <div class="superset-group-header px-3.5 py-2 bg-slatecard/70 border-b border-emerald-500/40 flex items-center justify-between gap-2">
                                <div class="flex items-center gap-2">
                                    <span class="px-2 py-0.5 rounded-md bg-emerald-500 text-obsidian font-mono font-extrabold text-[10px] tracking-wider">⇄ ${groupTitle}</span>
                                    <span class="text-[11px] font-bold text-emerald-400">${groupMembers.length} Linked Movements</span>
                                </div>
                                <button type="button" onclick="unlinkSupersetGroup('${escapeJsString(grp)}')" class="px-2 py-0.5 rounded-lg bg-slatecard hover:bg-rose-500/20 border border-slateborder text-[10px] font-extrabold text-slate-300 hover:text-rose-300 transition">
                                    Unlink All
                                </button>
                            </div>
                            <div class="divide-y divide-slateborder">
                                ${groupMembers.map(m => renderSingleExerciseCardHtml(m.ex, m.idx, true)).join('')}
                            </div>
                        </div>
                    `);
                } else {
                    blocks.push(renderSingleExerciseCardHtml(exList[i], i, false));
                    i++;
                }
            }

            container.innerHTML = blocks.join('');

            // Trigger smooth collapse & expand transitions for toggled card(s)
            const collapsingBodies = container.querySelectorAll('[data-animate-collapse="true"]');
            const expandingBodies = container.querySelectorAll('[data-animate-expand="true"]');
            if (collapsingBodies.length > 0 || expandingBodies.length > 0) {
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        collapsingBodies.forEach(bodyEl => {
                            bodyEl.classList.add('is-collapsed');
                            bodyEl.removeAttribute('data-animate-collapse');
                        });
                        expandingBodies.forEach(bodyEl => {
                            bodyEl.classList.remove('is-collapsed');
                            bodyEl.removeAttribute('data-animate-expand');
                        });
                    });
                });
            }

            if (justCompletedExerciseScrollTargetIdx !== null) {
                const targetExIdx = justCompletedExerciseScrollTargetIdx;
                justCompletedExerciseScrollTargetIdx = null;
                setTimeout(() => {
                    const nextWrapper = container.querySelector(`[data-exercise-wrapper-idx="${targetExIdx}"]`);
                    if (nextWrapper) {
                        const headerOffset = 76;
                        const rect = nextWrapper.getBoundingClientRect();
                        const targetTop = window.scrollY + rect.top - headerOffset;
                        window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
                    }
                }, 140);
            } else if (supersetNextTargetSetKey) {
                const targetKeyToScroll = supersetNextTargetSetKey;
                requestAnimationFrame(() => {
                    const targetRow = document.querySelector(`[data-set-row="${targetKeyToScroll}"]`);
                    if (targetRow) {
                        targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                });
            }

            lastCheckedSetKey = null;
            lastAddedSetKey = null;
            lastPrSetKey = null;
            lastCompletedExerciseIdx = null;
            justToggledCollapseIdx = null;
            justToggledExpandIdx = null;
            supersetNextTargetSetKey = null;
            updateFloorFlatOverlayContent();
        }

        function unlinkSupersetGroup(groupId) {
            if (!activeWorkout || !groupId) return;
            (activeWorkout.exercises || []).forEach(ex => {
                if (ex.supersetGroup === groupId) ex.supersetGroup = null;
            });
            saveActiveWorkoutToStorage();
            renderActiveWorkout();
            showToast('Superset unlinked');
        }

        // =====================================================================
        // PRE-WORKOUT SETUP, SWIPEABLE FULL-TILE SPLIT CAROUSEL & SESSION START
        // =====================================================================
        function switchTab(tabName) {
            activeTab = tabName;
            closeGymKeypad();
            if (tabName !== 'log') unmergeHeaderActiveLift();
            ['log', 'analytics', 'history', 'splits', 'settings'].forEach(t => {
                const sec = document.getElementById(`tab-${t}`);
                const btn = document.getElementById(`nav-btn-${t}`);
                if (sec) {
                    if (t === tabName) {
                        sec.classList.remove('hidden');
                        sec.classList.add('animate-tab-enter');
                    } else {
                        sec.classList.add('hidden');
                    }
                }
                if (btn) {
                    if (t === tabName) {
                        btn.className = 'nav-tab-btn flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-emerald-400 bg-emerald-500/10 font-extrabold text-[10px] transition';
                    } else {
                        btn.className = 'nav-tab-btn flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-slate-400 font-bold text-[10px] transition';
                    }
                }
            });

            if (tabName === 'log') renderLogTabView();
            if (tabName === 'analytics') renderAnalyticsView();
            if (tabName === 'history') renderHistoryView();
            if (tabName === 'splits') renderSplitsAndLibraryView();
            if (tabName === 'settings') renderSettingsUI();
        }

        function renderLogTabView() {
            const setupEl = document.getElementById('pre-workout-setup');
            const activeEl = document.getElementById('active-workout-view');
            const timerWrap = document.getElementById('header-session-timer-wrap');
            const progTrack = document.getElementById('header-session-progress-track');

            if (activeWorkout) {
                setupEl?.classList.add('hidden');
                activeEl?.classList.remove('hidden');
                if (timerWrap) {
                    timerWrap.classList.remove('hidden');
                    requestAnimationFrame(() => timerWrap.classList.remove('is-hidden-state'));
                }
                if (progTrack) {
                    progTrack.classList.remove('hidden');
                    requestAnimationFrame(() => progTrack.classList.remove('is-hidden-state'));
                }
                renderActiveWorkout();
            } else {
                setupEl?.classList.remove('hidden');
                activeEl?.classList.add('hidden');
                if (timerWrap) {
                    timerWrap.classList.add('hidden', 'is-hidden-state');
                }
                if (progTrack) {
                    progTrack.classList.add('hidden', 'is-hidden-state');
                }
                renderPreWorkoutSetup();
            }
        }

        function computeTrainingStreakStats() {
            const uniqueDates = Array.from(new Set(sessions.map(s => s.date).filter(Boolean))).sort().reverse();
            const todayIso = getTodayIsoDate();
            const dateSet = new Set(uniqueDates);

            const now = new Date();
            const dayOfWeek = now.getDay();
            const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
            const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
            const dayLabels = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

            const last7 = [];
            for (let i = 0; i < 7; i++) {
                const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
                const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                last7.push({
                    iso,
                    dayLabel: dayLabels[i],
                    trained: dateSet.has(iso),
                    isToday: iso === todayIso
                });
            }

            const last7Count = last7.filter(d => d.trained).length;
            return { last7, last7Count };
        }

        let homeArenaAnimRaf = null;
        let homeArenaParticles = [];

        function startHomeArenaCanvasAnimation() {
            const canvas = document.querySelector('#setup-split-carousel [data-active-arena-canvas="true"]') || document.getElementById('home-arena-canvas');
            if (!canvas) return;
            if (homeArenaAnimRaf) cancelAnimationFrame(homeArenaAnimRaf);

            const animMode = userSettings.homeAnimation || 'orbit';

            const resizeCanvas = () => {
                const parent = canvas.parentElement;
                if (!parent) return;
                const dpr = window.devicePixelRatio || 1;
                const rect = parent.getBoundingClientRect();
                canvas.width = Math.max(200, rect.width) * dpr;
                canvas.height = Math.max(180, rect.height) * dpr;
            };
            resizeCanvas();

            if (animMode === 'off') {
                const ctx = canvas.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                return;
            }

            if (homeArenaParticles.length === 0) {
                homeArenaParticles = Array.from({ length: 34 }, () => ({
                    x: Math.random(),
                    y: Math.random(),
                    r: 1 + Math.random() * 2.4,
                    vy: -0.0012 - Math.random() * 0.0025,
                    vx: (Math.random() - 0.5) * 0.0012,
                    alpha: 0.25 + Math.random() * 0.65
                }));
            }

            let angle = 0;
            const renderFrame = () => {
                if (activeWorkout || activeTab !== 'log') {
                    homeArenaAnimRaf = null;
                    return;
                }
                const activeCanvas = document.querySelector('#setup-split-carousel [data-active-arena-canvas="true"]');
                if (!activeCanvas) {
                    homeArenaAnimRaf = null;
                    return;
                }
                const dpr = window.devicePixelRatio || 1;
                const rect = activeCanvas.parentElement?.getBoundingClientRect();
                if (rect && (Math.abs(activeCanvas.width - rect.width * dpr) > 4)) {
                    activeCanvas.width = Math.max(200, rect.width) * dpr;
                    activeCanvas.height = Math.max(180, rect.height) * dpr;
                }
                const w = activeCanvas.width / dpr;
                const h = activeCanvas.height / dpr;
                const ctx = activeCanvas.getContext('2d');
                if (!ctx) return;

                ctx.save();
                ctx.scale(dpr, dpr);
                ctx.clearRect(0, 0, w, h);

                const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent-hex').trim() || '#3b82f6';
                const isLight = document.documentElement.classList.contains('light-theme');

                const grad = ctx.createRadialGradient(w * 0.85, h * 0.2, 8, w * 0.85, h * 0.2, w * 0.65);
                grad.addColorStop(0, isLight ? 'rgba(59,130,246,0.14)' : 'rgba(59,130,246,0.22)');
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);

                angle += 0.014;

                if (animMode === 'plate3d') {
                    const cx = w - 54;
                    const cy = 54;
                    const cosY = Math.cos(angle * 0.85);
                    const sinY = Math.sin(angle * 0.85);
                    const tilt = 0.35;
                    ctx.strokeStyle = accentHex;
                    ctx.lineWidth = 1.3;
                    ctx.globalAlpha = isLight ? 0.28 : 0.45;

                    [42, 34, 15, 8].forEach(rad => {
                        ctx.beginPath();
                        for (let s = 0; s <= 32; s++) {
                            const theta = (s / 32) * Math.PI * 2;
                            const x0 = Math.cos(theta) * rad;
                            const y0 = Math.sin(theta) * rad;
                            const x3d = x0 * cosY;
                            const y3d = y0 * Math.cos(tilt) - x0 * sinY * Math.sin(tilt);
                            if (s === 0) ctx.moveTo(cx + x3d, cy + y3d);
                            else ctx.lineTo(cx + x3d, cy + y3d);
                        }
                        ctx.stroke();
                    });
                } else if (animMode === 'embers') {
                    homeArenaParticles.forEach((p, idx) => {
                        p.y += p.vy * 1.45;
                        p.x += Math.sin(angle + idx) * 0.0014;
                        if (p.y < -0.05) {
                            p.y = 1.05;
                            p.x = Math.random();
                        }
                        const px = p.x * w;
                        const py = p.y * h;
                        ctx.globalAlpha = p.alpha * (isLight ? 0.55 : 0.85);
                        ctx.strokeStyle = accentHex;
                        ctx.lineWidth = p.r;
                        ctx.beginPath();
                        ctx.moveTo(px, py);
                        ctx.lineTo(px - p.vx * 1200, py + 8);
                        ctx.stroke();
                    });
                } else if (animMode === 'pulse') {
                    ctx.strokeStyle = accentHex;
                    for (let wave = 0; wave < 3; wave++) {
                        ctx.globalAlpha = (isLight ? 0.16 : 0.28) - wave * 0.04;
                        ctx.lineWidth = 1.6 - wave * 0.3;
                        ctx.beginPath();
                        for (let x = 0; x <= w; x += 6) {
                            const normX = x / w;
                            const spike = Math.exp(-Math.pow((normX - ((angle * 0.18 + wave * 0.33) % 1)) * 14, 2)) * 22;
                            const y = h * (0.38 + wave * 0.16) + Math.sin(x * 0.03 + angle * 2 + wave) * 6 - spike;
                            if (x === 0) ctx.moveTo(x, y);
                            else ctx.lineTo(x, y);
                        }
                        ctx.stroke();
                    }
                } else {
                    const cx = w - 46;
                    const cy = 44;
                    ctx.strokeStyle = accentHex;
                    ctx.lineWidth = 1.2;
                    ctx.globalAlpha = isLight ? 0.22 : 0.34;

                    ctx.beginPath();
                    ctx.ellipse(cx, cy, 42, 16, angle * 0.6, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.ellipse(cx, cy, 34, 13, -angle * 0.9, 0, Math.PI * 2);
                    ctx.stroke();

                    homeArenaParticles.forEach(p => {
                        p.y += p.vy;
                        p.x += p.vx;
                        if (p.y < -0.05) {
                            p.y = 1.05;
                            p.x = Math.random();
                        }
                        ctx.globalAlpha = p.alpha * (isLight ? 0.45 : 0.7);
                        ctx.fillStyle = accentHex;
                        ctx.beginPath();
                        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
                        ctx.fill();
                    });
                }

                ctx.restore();
                homeArenaAnimRaf = requestAnimationFrame(renderFrame);
            };

            homeArenaAnimRaf = requestAnimationFrame(renderFrame);
        }

        function startEmptyFreestyleWorkout() {
            activeWorkout = {
                id: `sess_${Date.now()}`,
                splitId: 'freestyle',
                splitName: 'Freestyle Session',
                date: selectedSetupDate || getTodayIsoDate(),
                startedAt: Date.now(),
                notes: '',
                exercises: []
            };
            saveActiveWorkoutToStorage();
            resetEndSufferingSlider();
            renderLogTabView();
            startActiveDurationTicker();
            if (userSettings.wakeLock) requestScreenWakeLock();
            triggerHaptic(20);
        }

        function buildExerciseSparklineSvg(exName) {
            const chronological = [...sessions].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            const vals = [];
            for (const sess of chronological) {
                const found = (sess.exercises || []).find(e => e.name.toLowerCase() === exName.toLowerCase());
                if (!found || !Array.isArray(found.sets)) continue;
                let best1RM = 0;
                found.sets.forEach(s => {
                    const effW = getEffectiveSetLoad(exName, s.weight);
                    const reps = Number(s.reps) || 0;
                    const e1 = computeOneRepMax(effW, reps);
                    if (e1 > best1RM) best1RM = e1;
                });
                if (best1RM > 0) vals.push(best1RM);
            }
            const recent = vals.slice(-6);
            if (recent.length < 2) return '';
            const w = 44, h = 16, pad = 2;
            const minV = Math.min(...recent);
            const maxV = Math.max(...recent);
            const span = Math.max(1, maxV - minV);
            const pts = recent.map((v, i) => {
                const x = pad + (i / (recent.length - 1)) * (w - pad * 2);
                const y = (h - pad) - ((v - minV) / span) * (h - pad * 2);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');
            const isUp = recent[recent.length - 1] >= recent[0];
            const stroke = isUp ? 'rgb(var(--accent-hover-rgb))' : '#f59e0b';
            const lastPt = pts.split(' ').pop().split(',');
            return `<svg class="lineup-sparkline" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
                <polyline fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
                <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="2.2" fill="${stroke}"/>
            </svg>`;
        }

        function updateSetupLineupAndMomentumOnly() {
            const briefingCard = document.getElementById('setup-split-briefing-card');
            const momentumCard = document.getElementById('setup-momentum-card');
            const chosen = splitTemplates.find(s => s.id === selectedSetupSplitId) || splitTemplates[0];

            if (briefingCard && chosen) {
                const exNames = chosen.exercises || [];
                const rowsHtml = exNames.length > 0
                    ? exNames.map((exName, idx) => {
                        const meta = getExerciseMeta(exName);
                        const overload = getOverloadTargetForExercise(exName);
                        const sparklineSvg = buildExerciseSparklineSvg(exName);

                        let targetChip = `<span class="font-mono text-[10px] font-bold text-slate-400 shrink-0">${escapeHtml(meta.targetRange || '3×8-12')}</span>`;
                        if (overload) {
                            const compactTarget = overload.primaryMode === 'weight'
                                ? `⬆️ ${overload.nextWeight}kg × ${overload.minReps}`
                                : (overload.primaryMode === 'consolidate'
                                    ? `⚖️ ${overload.topWeight}kg Match`
                                    : `🎯 ${overload.topWeight}kg × ${overload.repPlan.join('/')}`);
                            targetChip = `<span class="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 font-mono text-[10px] font-extrabold text-emerald-400 shrink-0">${escapeHtml(compactTarget)}</span>`;
                        }

                        return `
                            <div class="flex items-center justify-between gap-2 py-1.5 border-b border-slateborder/60 last:border-b-0">
                                <div class="flex items-center gap-2 min-w-0">
                                    <span class="w-5 h-5 rounded-md bg-slatecard border border-slateborder flex items-center justify-center font-mono text-[10px] font-extrabold text-slate-300 shrink-0">${idx + 1}</span>
                                    <span class="text-xs font-extrabold text-white truncate">${escapeHtml(exName)}</span>
                                </div>
                                <div class="flex items-center gap-2 shrink-0">
                                    ${sparklineSvg}
                                    ${targetChip}
                                </div>
                            </div>
                        `;
                    }).join('')
                    : `<div class="text-xs text-slate-400 py-2 text-center">No exercises configured in this split yet.</div>`;

                const splitChanged = lastBriefingSplitId !== null && lastBriefingSplitId !== chosen.id;
                lastBriefingSplitId = chosen.id;

                briefingCard.innerHTML = `
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Target Progression Lineup</span>
                        <span class="font-mono text-[10px] font-bold text-emerald-400">${exNames.length} lifts</span>
                    </div>
                    <div class="${splitChanged ? 'animate-crossfade-in' : ''}">${rowsHtml}</div>
                `;
            }

            if (momentumCard) {
                const streak = computeTrainingStreakStats();
                const sorted = [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
                const recent = sorted[0];

                const daysHtml = streak.last7.map(d => `
                    <div class="flex flex-col items-center gap-0.5">
                        <span class="w-6 h-6 rounded-lg flex items-center justify-center font-mono text-[10px] font-extrabold ${
                            d.trained
                                ? 'bg-emerald-500 text-obsidian shadow-sm'
                                : (d.isToday ? 'bg-slatecard border border-emerald-500 text-emerald-400' : 'bg-obsidian border border-slateborder text-slate-500')
                        }">${d.trained ? '✓' : '·'}</span>
                        <span class="text-[9px] font-mono ${d.isToday ? 'text-emerald-400 font-bold' : 'text-slate-400'}">${d.dayLabel}</span>
                    </div>
                `).join('');

                const recentHtml = recent
                    ? `
                        <div class="flex items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-slateborder/70">
                            <div class="min-w-0">
                                <div class="text-[10px] font-bold uppercase text-slate-400">Previous Receipt</div>
                                <div class="text-xs font-extrabold text-white truncate">${escapeHtml(recent.splitName || 'Workout')} • <span class="font-mono font-normal text-slate-400">${formatDisplayDate(recent.date)}</span></div>
                            </div>
                            <button type="button" onclick="openHistorySessionReceipt('${escapeJsString(recent.id)}')" class="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[11px] font-extrabold text-emerald-400 shrink-0">
                                Receipt
                            </button>
                        </div>
                    `
                    : '';

                momentumCard.innerHTML = `
                    <div class="flex items-center justify-between gap-2">
                        <div>
                            <div class="text-[10px] font-bold uppercase text-slate-400">7-Day Consistency</div>
                            <div class="text-xs font-extrabold text-white mt-0.5">${streak.last7Count} / 7 days active</div>
                        </div>
                        <div class="flex items-center gap-1">${daysHtml}</div>
                    </div>
                    ${recentHtml}
                `;
            }
        }

        function syncCarouselActiveStateInPlace(carouselEl, smoothScroll = false) {
            if (!carouselEl) return;
            const cards = Array.from(carouselEl.querySelectorAll('[data-split-carousel-card="true"]'));
            if (cards.length === 0) return;

            const cRect = carouselEl.getBoundingClientRect();
            const cCenter = cRect.left + cRect.width / 2;

            cards.forEach((card, idx) => {
                const isSelected = card.getAttribute('data-split-id') === selectedSetupSplitId;
                const rect = card.getBoundingClientRect();
                const distRatio = Math.min(1, Math.abs(rect.left + rect.width / 2 - cCenter) / Math.max(1, rect.width));
                const scale = (1 - distRatio * 0.045).toFixed(3);
                const opacity = (1 - distRatio * 0.24).toFixed(2);

                card.style.transform = `scale(${scale})`;
                card.style.opacity = opacity;
                card.className = `snap-center shrink-0 w-[92%] sm:w-[88%] min-h-[218px] sm:min-h-[234px] relative overflow-hidden rounded-3xl border bg-slatepanel slambo-steel-grid flex flex-col justify-between transition-[border-color,box-shadow] duration-200 cursor-pointer ${
                    isSelected ? 'border-emerald-500 shadow-xl ring-1 ring-emerald-500/40' : 'border-slateborder shadow-md'
                }`;

                const canvasEl = card.querySelector('canvas');
                if (canvasEl) {
                    if (isSelected) canvasEl.setAttribute('data-active-arena-canvas', 'true');
                    else canvasEl.removeAttribute('data-active-arena-canvas');
                }

                if (isSelected && smoothScroll) {
                    const targetLeft = card.offsetLeft - (carouselEl.clientWidth - card.offsetWidth) / 2;
                    carouselEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
                }
            });

            const dotsEl = document.getElementById('setup-split-carousel-dots');
            if (dotsEl) {
                dotsEl.innerHTML = splitTemplates.map((s, idx) => {
                    const active = s.id === selectedSetupSplitId;
                    return `<button type="button" aria-label="Split ${idx + 1}: ${escapeHtml(s.name)}" onclick="scrollSplitCarouselToIndex(${idx})" class="h-1.5 rounded-full transition-all ${active ? 'w-5 bg-emerald-500' : 'w-1.5 bg-slate-500/40 hover:bg-slate-400'}"></button>`;
                }).join('');
            }

            updateSetupLineupAndMomentumOnly();
            startHomeArenaCanvasAnimation();
        }

        function handleSplitCarouselCardTap(splitId) {
            if (splitId === selectedSetupSplitId) return;
            selectedSetupSplitId = splitId;
            const selectEl = document.getElementById('setup-split-select');
            if (selectEl) selectEl.value = splitId;
            triggerHaptic(16);
            syncCarouselActiveStateInPlace(document.getElementById('setup-split-carousel'), true);
        }

        let lastCarouselHapticSplitId = null;

        function bindSplitCarouselInteractions() {
            const carouselEl = document.getElementById('setup-split-carousel');
            if (!carouselEl || carouselEl.dataset.carouselBound === 'true') return;
            carouselEl.dataset.carouselBound = 'true';

            let scrollRaf = false;

            const onSwipeStart = () => {
                lastCarouselHapticSplitId = selectedSetupSplitId;
                triggerHaptic(10);
            };

            carouselEl.addEventListener('touchstart', onSwipeStart, { passive: true });
            carouselEl.addEventListener('pointerdown', onSwipeStart, { passive: true });

            carouselEl.addEventListener('scroll', () => {
                if (scrollRaf) return;
                scrollRaf = true;
                requestAnimationFrame(() => {
                    scrollRaf = false;
                    const cards = Array.from(carouselEl.querySelectorAll('[data-split-carousel-card="true"]'));
                    if (cards.length === 0) return;
                    const cRect = carouselEl.getBoundingClientRect();
                    const cCenter = cRect.left + cRect.width / 2;
                    let closestCard = null;
                    let minDist = Infinity;
                    cards.forEach(card => {
                        const rect = card.getBoundingClientRect();
                        const dist = Math.abs(rect.left + rect.width / 2 - cCenter);
                        const distRatio = Math.min(1, dist / Math.max(1, rect.width));
                        card.style.transform = `scale(${(1 - distRatio * 0.045).toFixed(3)})`;
                        card.style.opacity = (1 - distRatio * 0.24).toFixed(2);
                        if (dist < minDist) {
                            minDist = dist;
                            closestCard = card;
                        }
                    });
                    if (closestCard) {
                        const newId = closestCard.getAttribute('data-split-id');
                        if (newId && newId !== lastCarouselHapticSplitId) {
                            lastCarouselHapticSplitId = newId;
                            triggerHaptic(18);
                        }
                        if (newId && newId !== selectedSetupSplitId) {
                            selectedSetupSplitId = newId;
                            const sel = document.getElementById('setup-split-select');
                            if (sel) sel.value = newId;
                            syncCarouselActiveStateInPlace(carouselEl, false);
                        }
                    }
                });
            }, { passive: true });

            carouselEl.addEventListener('keydown', (e) => {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                e.preventDefault();
                const currIdx = splitTemplates.findIndex(s => s.id === selectedSetupSplitId);
                const nextIdx = e.key === 'ArrowRight'
                    ? Math.min(splitTemplates.length - 1, currIdx + 1)
                    : Math.max(0, currIdx - 1);
                if (nextIdx !== currIdx) scrollSplitCarouselToIndex(nextIdx);
            });
        }

        function renderPreWorkoutSetup() {
            const dateInput = document.getElementById('setup-date-input');
            const todayBtn = document.getElementById('setup-date-today-btn');
            const selectEl = document.getElementById('setup-split-select');
            const carouselEl = document.getElementById('setup-split-carousel');
            const dotsEl = document.getElementById('setup-split-carousel-dots');
            const rankHudEl = document.getElementById('home-arena-rank-hud');

            if (!selectedSetupDate) selectedSetupDate = getTodayIsoDate();
            if (dateInput) dateInput.value = selectedSetupDate;
            if (todayBtn) {
                const isToday = selectedSetupDate === getTodayIsoDate();
                todayBtn.className = isToday
                    ? 'h-7 px-2 rounded-lg bg-emerald-500 text-obsidian text-[10px] font-extrabold transition'
                    : 'h-7 px-2 rounded-lg bg-slatecard hover:bg-slate-800 text-[10px] font-extrabold text-slate-300 transition';
            }

            const lifetimeStats = computeLifetimeIronStats(sessions);
            if (rankHudEl) {
                rankHudEl.innerHTML = `
                    <div class="animate-ring-pulse shrink-0">
                        ${renderIronRankSvgBadge(lifetimeStats.currentRank, true, 40)}
                    </div>
                    <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                            <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 font-mono text-[9px] font-extrabold text-emerald-400">${escapeHtml(lifetimeStats.currentRank.badge)}</span>
                            <span class="text-xs font-extrabold text-white truncate">${escapeHtml(lifetimeStats.currentRank.name)}</span>
                        </div>
                        <div class="flex items-center gap-1.5 mt-1">
                            <div class="w-20 h-1.5 rounded-full bg-obsidian border border-slateborder overflow-hidden">
                                <div class="h-full bg-emerald-500 rounded-full" style="width: ${lifetimeStats.progressPct}%;"></div>
                            </div>
                            <span class="font-mono text-[10px] font-bold text-slate-400">${lifetimeStats.totalKg.toLocaleString()} kg</span>
                        </div>
                    </div>
                `;
            }

            if (splitTemplates.length > 0 && !splitTemplates.some(s => s.id === selectedSetupSplitId)) {
                selectedSetupSplitId = splitTemplates[0].id;
            }

            if (selectEl) {
                selectEl.innerHTML = splitTemplates.map(s =>
                    `<option value="${escapeHtml(s.id)}" ${s.id === selectedSetupSplitId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`
                ).join('');
            }

            if (carouselEl) {
                carouselEl.innerHTML = splitTemplates.map((s, idx) => {
                    const isSelected = s.id === selectedSetupSplitId;
                    const exCount = (s.exercises || []).length;
                    const uniqueMuscles = Array.from(new Set((s.exercises || []).map(n => getExerciseMeta(n).muscle).filter(Boolean)));
                    const muscleTagsHtml = uniqueMuscles.map(m =>
                        `<span class="px-2 py-0.5 rounded-md bg-obsidian/75 border border-slateborder text-[10px] font-mono font-bold text-slate-300">${escapeHtml(m)}</span>`
                    ).join('');

                    return `
                        <div data-split-carousel-card="true" data-split-id="${escapeHtml(s.id)}"
                            onclick="handleSplitCarouselCardTap('${escapeJsString(s.id)}')"
                            class="snap-center shrink-0 w-[92%] sm:w-[88%] min-h-[218px] sm:min-h-[234px] relative overflow-hidden rounded-3xl border bg-slatepanel slambo-steel-grid flex flex-col justify-between transition-[border-color,box-shadow] duration-200 cursor-pointer ${isSelected ? 'border-emerald-500 shadow-xl ring-1 ring-emerald-500/40' : 'border-slateborder shadow-md opacity-75 scale-[0.96]'}">
                            <canvas ${isSelected ? 'data-active-arena-canvas="true"' : ''} class="absolute inset-0 w-full h-full pointer-events-none opacity-80"></canvas>
                            <div class="relative z-10 p-5 flex-1 flex flex-col justify-between gap-4">
                                <div class="space-y-1.5">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] text-emerald-400">SPLIT ${idx + 1} OF ${splitTemplates.length} • ${exCount} LIFTS</span>
                                        <button type="button" onclick="event.stopPropagation(); switchTab('splits')" class="text-[10px] font-mono font-bold text-slate-400 hover:text-emerald-400 underline">Configure Splits</button>
                                    </div>
                                    <h2 class="slambo-wordmark text-2xl sm:text-3xl text-white tracking-wide pt-0.5 truncate">${escapeHtml(s.name.toUpperCase())}</h2>
                                    <div class="flex items-center gap-1.5 flex-wrap pt-1">
                                        ${muscleTagsHtml || `<span class="text-[10px] font-mono text-slate-400">Custom Split</span>`}
                                    </div>
                                </div>

                                <div class="pt-1">
                                    <button type="button" onclick="event.stopPropagation(); startSplitById('${escapeJsString(s.id)}')"
                                        class="relative overflow-hidden slambo-cta-shimmer w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-obsidian font-extrabold text-sm tracking-wide shadow-lg transition flex items-center justify-center gap-2 px-4">
                                        <span class="text-base">⚡</span>
                                        <span class="truncate">Fuck Up Your ${escapeHtml(s.name)}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');

                bindSplitCarouselInteractions();
                lastCarouselHapticSplitId = selectedSetupSplitId;

                requestAnimationFrame(() => {
                    const activeCard = carouselEl.querySelector(`[data-split-id="${CSS.escape(selectedSetupSplitId)}"]`);
                    if (activeCard) {
                        const targetLeft = activeCard.offsetLeft - (carouselEl.clientWidth - activeCard.offsetWidth) / 2;
                        carouselEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
                    }
                    syncCarouselActiveStateInPlace(carouselEl, false);
                });
            }

            if (dotsEl) {
                dotsEl.innerHTML = splitTemplates.map((s, idx) => {
                    const active = s.id === selectedSetupSplitId;
                    return `<button type="button" aria-label="Split ${idx + 1}: ${escapeHtml(s.name)}" onclick="scrollSplitCarouselToIndex(${idx})" class="h-1.5 rounded-full transition-all ${active ? 'w-5 bg-emerald-500' : 'w-1.5 bg-slate-500/40 hover:bg-slate-400'}"></button>`;
                }).join('');
            }

            updateSetupLineupAndMomentumOnly();
            startHomeArenaCanvasAnimation();
        }

        function scrollSplitCarouselToIndex(idx) {
            const carouselEl = document.getElementById('setup-split-carousel');
            const targetSplit = splitTemplates[idx];
            if (!carouselEl || !targetSplit) return;
            selectedSetupSplitId = targetSplit.id;
            const sel = document.getElementById('setup-split-select');
            if (sel) sel.value = targetSplit.id;
            triggerHaptic(16);
            syncCarouselActiveStateInPlace(carouselEl, true);
        }

        function onSetupDateChange() {
            const val = document.getElementById('setup-date-input')?.value;
            if (val) selectedSetupDate = val;
            renderPreWorkoutSetup();
        }

        function resetSetupDateToToday() {
            selectedSetupDate = getTodayIsoDate();
            renderPreWorkoutSetup();
        }

        function onSetupSplitSelectChange(splitId) {
            selectedSetupSplitId = splitId;
            triggerHaptic(10);
            renderPreWorkoutSetup();
        }

        function startSplitById(splitId) {
            if (splitId) selectedSetupSplitId = splitId;
            startSelectedWorkout();
        }

        function startSelectedWorkout() {
            const chosen = splitTemplates.find(s => s.id === selectedSetupSplitId) || splitTemplates[0];
            if (!chosen) {
                startEmptyFreestyleWorkout();
                return;
            }
            activeWorkout = {
                id: `sess_${Date.now()}`,
                splitId: chosen.id,
                splitName: chosen.name,
                date: selectedSetupDate || getTodayIsoDate(),
                startedAt: Date.now(),
                notes: '',
                exercises: (chosen.exercises || []).map(name => buildExerciseEntryFromHistory(name, 3))
            };
            saveActiveWorkoutToStorage();
            resetEndSufferingSlider();
            renderLogTabView();
            startActiveDurationTicker();
            if (userSettings.wakeLock) requestScreenWakeLock();
            triggerHaptic(22);
        }

        function updateActiveWorkoutDate(val) {
            if (!activeWorkout || !val) return;
            activeWorkout.date = val;
            saveActiveWorkoutToStorage();
        }

        function toggleActiveSessionNotes() {
            activeSessionNotesExpanded = !activeSessionNotesExpanded;
            const panel = document.getElementById('active-session-notes-panel');
            if (panel) panel.classList.toggle('is-open', activeSessionNotesExpanded);
        }

        function updateActiveWorkoutNotes(val) {
            if (!activeWorkout) return;
            activeWorkout.notes = val;
            saveActiveWorkoutToStorage();
            const status = document.getElementById('active-session-notes-status');
            if (status) status.textContent = val.trim() ? 'Has note ✓' : '+ Add note';
        }

        function startActiveDurationTicker() {
            if (activeDurationInterval) clearInterval(activeDurationInterval);
            const updateClock = () => {
                if (!activeWorkout) return;
                const elapsedSec = Math.max(0, Math.floor((Date.now() - (activeWorkout.startedAt || Date.now())) / 1000));
                const mins = Math.floor(elapsedSec / 60);
                const secs = elapsedSec % 60;
                const badge = document.getElementById('active-duration-badge');
                if (badge) badge.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            };
            updateClock();
            activeDurationInterval = setInterval(updateClock, 1000);
        }

        function stopActiveDurationTicker() {
            if (activeDurationInterval) {
                clearInterval(activeDurationInterval);
                activeDurationInterval = null;
            }
        }

        function confirmCancelWorkout() {
            openModal(`
                <div class="space-y-3">
                    <h3 class="text-base font-extrabold text-white">Discard Active Workout?</h3>
                    <p class="text-xs text-slate-400">All unlogged progress for <span class="text-white font-bold">${escapeHtml(activeWorkout?.splitName || 'this session')}</span> will be lost.</p>
                    <div class="flex items-center justify-end gap-2 pt-2">
                        <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Keep Lifting</button>
                        <button type="button" onclick="cancelActiveWorkoutConfirmed()" class="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-extrabold">Discard</button>
                    </div>
                </div>
            `);
        }

        function cancelActiveWorkoutConfirmed() {
            closeModal();
            closeGymKeypad();
            hideFloorFlatOverlay();
            stopActiveDurationTicker();
            stopActiveRestTimer();
            activeWorkout = null;
            saveActiveWorkoutToStorage();
            renderLogTabView();
            showToast('Workout discarded');
        }

        function finishAndSaveWorkout() {
            if (!activeWorkout) return;
            closeGymKeypad();
            hideFloorFlatOverlay();

            const validGroupIds = new Set();
            const groupCounts = {};
            (activeWorkout.exercises || []).forEach(ex => {
                if (ex.supersetGroup) {
                    groupCounts[ex.supersetGroup] = (groupCounts[ex.supersetGroup] || 0) + 1;
                }
            });
            Object.entries(groupCounts).forEach(([gid, cnt]) => {
                if (cnt >= 2) validGroupIds.add(gid);
            });

            const completedExercises = (activeWorkout.exercises || [])
                .map(ex => {
                    const entry = {
                        name: ex.name,
                        sets: (ex.sets || []).filter(s => s.done || (s.weight !== '' && Number(s.reps) > 0))
                    };
                    if (ex.supersetGroup && validGroupIds.has(ex.supersetGroup)) {
                        entry.supersetGroup = ex.supersetGroup;
                    }
                    return entry;
                })
                .filter(ex => ex.sets.length > 0);

            if (completedExercises.length === 0) {
                openModal(`
                    <div class="space-y-3">
                        <h3 class="text-base font-extrabold text-white">No Completed Sets</h3>
                        <p class="text-xs text-slate-400">Tick off at least one set (✓) before finishing your workout.</p>
                        <div class="flex justify-end pt-2">
                            <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl bg-emerald-500 text-obsidian text-xs font-extrabold">Got It</button>
                        </div>
                    </div>
                `);
                return;
            }

            confirmFinishAndSaveWorkout(completedExercises);
        }

        function confirmFinishAndSaveWorkout(completedExercises) {
            const beforeStats = computeLifetimeIronStats(sessions);
            const elapsedSec = Math.max(60, Math.floor((Date.now() - (activeWorkout.startedAt || Date.now())) / 1000));
            const durationMin = Math.max(1, Math.round(elapsedSec / 60));

            let totalSets = 0;
            let totalVolume = 0;
            const prsHit = [];

            completedExercises.forEach(ex => {
                const records = getAllTimeExerciseRecords(ex.name);
                let exBestW = 0;
                let exBestReps = 0;
                let exBest1RM = 0;
                ex.sets.forEach(s => {
                    totalSets++;
                    const effW = getEffectiveSetLoad(ex.name, s.weight);
                    const reps = Number(s.reps) || 0;
                    totalVolume += effW * reps;
                    const e1rm = computeOneRepMax(effW, reps);
                    if (effW > exBestW || (effW === exBestW && reps > exBestReps)) {
                        exBestW = effW;
                        exBestReps = reps;
                    }
                    if (e1rm > exBest1RM) exBest1RM = e1rm;
                });
                if (exBestW > 0 && exBestReps > 0) {
                    if (records.bestWeight === 0) {
                        prsHit.push({ name: ex.name, detail: `${exBestW} kg × ${exBestReps} (First PB)` });
                    } else if (exBestW > records.bestWeight || exBest1RM > records.bestE1rm) {
                        prsHit.push({ name: ex.name, detail: `${exBestW} kg × ${exBestReps}` });
                    }
                }
            });

            const finishedSession = {
                id: activeWorkout.id || `sess_${Date.now()}`,
                splitId: activeWorkout.splitId || 'custom',
                splitName: activeWorkout.splitName || 'Workout Session',
                date: activeWorkout.date || getTodayIsoDate(),
                durationMin,
                notes: activeWorkout.notes || '',
                exercises: completedExercises
            };

            sessions.unshift(finishedSession);
            saveSessionsToStorage();
            exportDataAsJSON();

            const afterStats = computeLifetimeIronStats(sessions);
            const rankedUp = afterStats.currentRank.name !== beforeStats.currentRank.name;

            stopActiveDurationTicker();
            stopActiveRestTimer();
            activeWorkout = null;
            saveActiveWorkoutToStorage();
            renderLogTabView();
            launchCelebrationParticles();
            triggerHaptic([30, 40, 60]);

            openSamboReceiptModal(finishedSession, {
                totalSets,
                totalVolume: Math.round(totalVolume),
                prsHit,
                lifetimeStats: afterStats,
                rankedUp,
                animatePrint: true
            });
        }

        function openHistorySessionReceipt(sessionId) {
            const sess = sessions.find(s => String(s.id) === String(sessionId));
            if (!sess) return;
            let totalSets = 0;
            let totalVolume = 0;
            const prsHit = [];

            const priorSessions = sessions.filter(s => s.id !== sess.id && (s.date || '') <= (sess.date || ''));

            (sess.exercises || []).forEach(ex => {
                let priorBestW = 0;
                let priorBest1RM = 0;
                priorSessions.forEach(ps => {
                    const found = (ps.exercises || []).find(e => e.name.toLowerCase() === ex.name.toLowerCase());
                    if (!found) return;
                    (found.sets || []).forEach(st => {
                        const pw = getEffectiveSetLoad(ex.name, st.weight);
                        const pr = Number(st.reps) || 0;
                        if (pw > priorBestW) priorBestW = pw;
                        const pe = computeOneRepMax(pw, pr);
                        if (pe > priorBest1RM) priorBest1RM = pe;
                    });
                });

                let exBestW = 0;
                let exBestReps = 0;
                let exBest1RM = 0;
                (ex.sets || []).forEach(s => {
                    totalSets++;
                    const effW = getEffectiveSetLoad(ex.name, s.weight);
                    const reps = Number(s.reps) || 0;
                    totalVolume += effW * reps;
                    const e1rm = computeOneRepMax(effW, reps);
                    if (effW > exBestW || (effW === exBestW && reps > exBestReps)) {
                        exBestW = effW;
                        exBestReps = reps;
                    }
                    if (e1rm > exBest1RM) exBest1RM = e1rm;
                });

                if (exBestW > 0 && exBestReps > 0) {
                    if (priorBestW === 0) {
                        prsHit.push({ name: ex.name, detail: `${exBestW} kg × ${exBestReps} (First PB)` });
                    } else if (exBestW > priorBestW || exBest1RM > priorBest1RM) {
                        prsHit.push({ name: ex.name, detail: `${exBestW} kg × ${exBestReps}` });
                    }
                }
            });

            const lifetimeStats = computeLifetimeIronStats(sessions);
            openSamboReceiptModal(sess, {
                totalSets,
                totalVolume: Math.round(totalVolume),
                prsHit,
                lifetimeStats,
                rankedUp: false,
                animatePrint: true
            });
        }

        function buildReceiptLineBlocks(exercises) {
            const groupInfo = getSessionExerciseGroupInfo(exercises);
            const blocks = [];
            let itemNumber = 0;
            let comboNumber = 0;
            let i = 0;

            while (i < (exercises || []).length) {
                const info = groupInfo[i];
                if (info && info.isGrouped && info.groupId) {
                    const members = [];
                    while (i < exercises.length && groupInfo[i]?.groupId === info.groupId) {
                        members.push({ ex: exercises[i], info: groupInfo[i] });
                        i++;
                    }
                    if (members.length >= 2) {
                        itemNumber++;
                        comboNumber++;
                        let comboVol = 0;
                        const preparedMembers = members.map((m, mIdx) => {
                            let exVol = 0;
                            const setsStr = (m.ex.sets || []).map(s => {
                                const effW = getEffectiveSetLoad(m.ex.name, s.weight);
                                const r = parseInt(s.reps, 10) || 0;
                                exVol += effW * r;
                                const tag = s.type === 'failure' ? '[F]' : '';
                                return `${effW}×${r}${tag}`;
                            }).join(' ');
                            comboVol += exVol;
                            const subCode = `${itemNumber}${String.fromCharCode(65 + mIdx)}`;
                            const branchChar = mIdx === 0 ? '┌' : (mIdx === members.length - 1 ? '└' : '├');
                            return { name: m.ex.name, exVol: Math.round(exVol), setsStr, subCode, branchChar };
                        });

                        const dealTitle = members.length === 2
                            ? `COMBO DEAL #${comboNumber}: SUPERSET (2 FOR 1)`
                            : (members.length === 3
                                ? `COMBO DEAL #${comboNumber}: TRI-SET (3 FOR 1)`
                                : `COMBO DEAL #${comboNumber}: GIANT SET (${members.length} FOR 1)`);

                        const promoNote = members.length === 2
                            ? 'PROMO APPLIED: 2 FOR 1 SUPERSET (ZERO REST SAVED)'
                            : `PROMO APPLIED: ${members.length} FOR 1 ${info.typeLabel} (ZERO REST SAVED)`;

                        blocks.push({
                            isCombo: true,
                            itemNumber,
                            comboNumber,
                            typeLabel: info.typeLabel,
                            dealTitle,
                            promoNote,
                            comboVol: Math.round(comboVol),
                            members: preparedMembers
                        });
                        continue;
                    }
                }

                const singleEx = exercises[i];
                itemNumber++;
                let exVol = 0;
                const setsStr = (singleEx.sets || []).map(s => {
                    const effW = getEffectiveSetLoad(singleEx.name, s.weight);
                    const r = parseInt(s.reps, 10) || 0;
                    exVol += effW * r;
                    const tag = s.type === 'failure' ? '[F]' : '';
                    return `${effW}×${r}${tag}`;
                }).join(' ');
                blocks.push({
                    isCombo: false,
                    itemNumber,
                    name: singleEx.name,
                    exVol: Math.round(exVol),
                    setsStr
                });
                i++;
            }

            return blocks;
        }

        function openSamboReceiptModal(sess, meta) {
            const receiptNo = String(sess.id || '').replace(/\D/g, '').slice(-6) || '775350';
            const receiptBlocks = buildReceiptLineBlocks(sess.exercises || []);
            const comboDealsCount = receiptBlocks.filter(b => b.isCombo).length;

            const itemsHtml = receiptBlocks.map(block => {
                if (block.isCombo) {
                    return `
                        <div class="my-2 p-2.5 rounded-lg border-2 border-dashed border-slate-900 bg-slate-200/60">
                            <div class="flex items-center justify-between gap-1 font-mono font-black text-[10px] tracking-wider text-slate-900 border-b border-slate-400 pb-1 mb-1.5">
                                <span>⇄ ${escapeHtml(block.dealTitle)}</span>
                                <span>BUNDLE</span>
                            </div>
                            <div class="space-y-1.5">
                                ${block.members.map(m => `
                                    <div>
                                        <div class="flex items-start justify-between gap-2 font-mono font-bold text-xs text-slate-900">
                                            <span>${m.branchChar} ${escapeHtml(m.subCode)}. ${escapeHtml(m.name.toUpperCase())}</span>
                                            <span class="shrink-0">${m.exVol.toLocaleString()} KG</span>
                                        </div>
                                        <div class="font-mono text-[11px] text-slate-700 pl-5">│ ${escapeHtml(m.setsStr)}</div>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="mt-2 pt-1.5 border-t border-dashed border-slate-400 flex items-center justify-between font-mono text-[10px] font-extrabold text-slate-900">
                                <span>${escapeHtml(block.promoNote)}</span>
                                <span class="shrink-0 ml-1">${block.comboVol.toLocaleString()} KG</span>
                            </div>
                        </div>
                    `;
                }
                return `
                    <div class="py-2 border-b border-slate-200">
                        <div class="flex items-start justify-between gap-2 font-mono font-bold text-xs text-slate-900">
                            <span>${block.itemNumber}. ${escapeHtml(block.name.toUpperCase())}</span>
                            <span class="shrink-0">${block.exVol.toLocaleString()} KG</span>
                        </div>
                        <div class="font-mono text-[11px] text-slate-600 mt-0.5 pl-4">${escapeHtml(block.setsStr)}</div>
                    </div>
                `;
            }).join('');

            const buildZigzagSvg = (flip = false) => {
                const teeth = 28;
                const step = 400 / teeth;
                let d = flip ? 'M0,0 L400,0 L400,11 ' : 'M0,11 L400,11 L400,0 ';
                for (let i = teeth; i >= 1; i--) {
                    const xMid = (i - 0.5) * step;
                    const xLeft = (i - 1) * step;
                    d += flip ? `L${xMid.toFixed(1)},1.5 L${xLeft.toFixed(1)},11 ` : `L${xMid.toFixed(1)},9.5 L${xLeft.toFixed(1)},0 `;
                }
                d += 'Z';
                return `<svg viewBox="0 0 400 11" preserveAspectRatio="none" class="w-full h-2.5 block"><path d="${d}" fill="#faf8f2"/></svg>`;
            };

            const barcodeBars = Array.from({ length: 62 }, (_, i) => {
                const w = (i * 7 + 3) % 4 === 0 ? 3 : ((i * 5 + 1) % 3 === 0 ? 2 : 1);
                return `<span style="background:#111827;width:${w}px;display:inline-block;"></span>`;
            }).join('');

            lastCompletedReceiptData = { sess, meta, receiptNo };

            if (meta.animatePrint) {
                [80, 290, 520, 780, 1060].forEach(delay => {
                    setTimeout(() => triggerHaptic(10), delay);
                });
            }

            openModal(`
                <div class="pos-printer-housing rounded-2xl pt-3 px-2.5 pb-1 select-none">
                    <!-- Realistic Thermal POS Printer Head & Paper Ejection Slot -->
                    <div class="px-2 pb-2 flex items-center justify-between text-[9px] font-mono font-extrabold tracking-[0.18em] text-slate-400">
                        <div class="flex items-center gap-1.5">
                            <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(var(--accent-rgb),0.9)] animate-pulse"></span>
                            <span>SLAMBO POS-80 THERMAL</span>
                        </div>
                        <button type="button" onclick="tearOffSamboReceipt()" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-sans font-bold leading-none">✕</button>
                    </div>

                    <!-- Recessed Dark Paper Feed Slot & Serrated Cutter Blade -->
                    <div class="pos-printer-slot rounded-lg h-3.5 mx-0.5 relative overflow-hidden border border-black/80">
                        <div class="pos-thermal-head-glow w-full"></div>
                    </div>
                    <div class="pos-cutter-teeth mx-2"></div>

                    <!-- Paper Ejection Viewport -->
                    <div class="pos-paper-feed-viewport">
                        <div id="sambo-receipt-feed-carrier" class="${meta.animatePrint ? 'animate-receipt-print' : ''}">
                            <div id="sambo-thermal-receipt-paper" class="pos-paper-sheet thermal-ink-stamp px-4 pt-3 pb-4 font-mono relative">
                                <div class="pointer-events-none absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-black/20 to-transparent"></div>

                                <div class="flex items-center justify-between text-[10px] font-bold text-slate-500">
                                    <span>REG #01</span>
                                    <span>ORD #${receiptNo}</span>
                                    <span>80MM-THM</span>
                                </div>

                                <div class="text-center border-b-2 border-dashed border-slate-400/80 pb-3 pt-1.5">
                                    <div class="slambo-wordmark text-2xl sm:text-3xl tracking-wide" style="color:#111827;">SAMBO RECEIPT</div>
                                    <div class="text-[10px] font-bold tracking-[0.14em] text-slate-600 mt-1">SAMBO'S SLAMBO IRON WORKS</div>
                                    <div class="text-[11px] font-semibold text-slate-600 mt-0.5">${escapeHtml(formatDisplayDate(sess.date))} • ${escapeHtml((sess.splitName || 'SESSION').toUpperCase())}</div>
                                </div>

                                <div class="py-1">
                                    ${itemsHtml}
                                </div>

                                <div class="pt-2.5 pb-2.5 border-t-2 border-dashed border-slate-400/80 text-xs space-y-1">
                                    <div class="flex justify-between text-slate-700">
                                        <span>DURATION:</span>
                                        <span class="font-bold text-slate-900">${sess.durationMin || 45} MIN</span>
                                    </div>
                                    <div class="flex justify-between text-slate-700">
                                        <span>SETS COMPLETED:</span>
                                        <span class="font-bold text-slate-900">${meta.totalSets} SETS</span>
                                    </div>
                                    ${comboDealsCount > 0 ? `
                                        <div class="flex justify-between text-slate-900 font-bold">
                                            <span>SUPERSET DEALS APPLIED:</span>
                                            <span>${comboDealsCount} COMBO${comboDealsCount > 1 ? 'S' : ''} (2-FOR-1)</span>
                                        </div>
                                    ` : ''}
                                    <div class="flex justify-between items-center pt-1.5 mt-1 border-t border-slate-400/70 text-sm font-black text-slate-900">
                                        <span>TOTAL TONNAGE:</span>
                                        <span>${meta.totalVolume.toLocaleString()} KG</span>
                                    </div>
                                    ${meta.lifetimeStats ? `
                                        <div class="flex justify-between text-[11px] text-slate-600 pt-1">
                                            <span>LIFETIME (${escapeHtml(meta.lifetimeStats.sinceLabel.toUpperCase())}):</span>
                                            <span class="font-bold text-slate-800">${meta.lifetimeStats.totalKg.toLocaleString()} KG • ${escapeHtml(meta.lifetimeStats.currentRank.name.toUpperCase())}</span>
                                        </div>
                                    ` : ''}
                                    ${meta.rankedUp ? `<div class="p-1.5 rounded bg-slate-900 text-amber-300 text-center font-extrabold text-[11px] mt-1">★ RANK UP: ${escapeHtml(meta.lifetimeStats.currentRank.name.toUpperCase())} ★</div>` : ''}
                                </div>

                                ${meta.prsHit && meta.prsHit.length > 0 ? `
                                    <div class="py-2.5 border-t-2 border-dashed border-slate-400/80 text-[11px] space-y-1">
                                        <div class="font-extrabold text-slate-900">★ PERSONAL BESTS (${meta.prsHit.length})</div>
                                        ${meta.prsHit.map(p => `
                                            <div class="flex items-start justify-between gap-2 text-slate-800">
                                                <span class="font-semibold">★ ${escapeHtml(typeof p === 'string' ? p : p.name)}</span>
                                                ${typeof p === 'object' ? `<span class="font-bold text-right shrink-0">${escapeHtml(p.detail)}</span>` : ''}
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : ''}

                                <div class="pt-3 border-t-2 border-dashed border-slate-400/80 text-center">
                                    <div class="h-9 mx-auto w-60 flex items-stretch justify-between" aria-hidden="true">
                                        ${barcodeBars}
                                    </div>
                                    <div class="text-[10px] tracking-[0.22em] text-slate-600 mt-1">*SLAMBO-${receiptNo}*</div>
                                    <div class="text-xs font-bold tracking-wider text-slate-700 mt-1">THANK YOU FOR SUFFERING!</div>
                                </div>

                                <div class="grid grid-cols-2 gap-2.5 pt-4 font-sans">
                                    <button type="button" onclick="shareSamboReceiptAsImage()" style="background-color:#0f172a;color:#ffffff;" class="py-3 px-3 rounded-xl text-xs font-extrabold shadow">
                                        Share Receipt Image
                                    </button>
                                    <button type="button" onclick="tearOffSamboReceipt()" style="background-color:#3b82f6;color:#ffffff;" class="py-3 px-3 rounded-xl text-xs font-extrabold shadow">
                                        Done
                                    </button>
                                </div>
                            </div>
                            ${buildZigzagSvg(true)}
                        </div>
                    </div>
                </div>
            `);
        }

        function tearOffSamboReceipt() {
            const carrier = document.getElementById('sambo-receipt-feed-carrier');
            const paper = document.getElementById('sambo-thermal-receipt-paper');
            if (!carrier || carrier.dataset.tearing === 'true') {
                closeModal();
                return;
            }
            carrier.dataset.tearing = 'true';

            if (paper) {
                const teeth = 28;
                const step = 400 / teeth;
                let d = 'M0,11 L400,11 L400,0 ';
                for (let i = teeth; i >= 1; i--) {
                    const xMid = (i - 0.5) * step;
                    const xLeft = (i - 1) * step;
                    d += `L${xMid.toFixed(1)},9.5 L${xLeft.toFixed(1)},0 `;
                }
                d += 'Z';
                const topTearSvg = document.createElement('div');
                topTearSvg.className = '-mx-4 -mt-3 mb-2 pointer-events-none';
                topTearSvg.innerHTML = `<svg viewBox="0 0 400 11" preserveAspectRatio="none" class="w-full h-2.5 block"><path d="${d}" fill="#faf8f2"/></svg>`;
                paper.style.backgroundImage = 'radial-gradient(rgba(15, 23, 42, 0.035) 1px, transparent 0)';
                paper.insertBefore(topTearSvg, paper.firstChild);
            }

            triggerHaptic([14, 24, 38]);
            carrier.classList.remove('animate-receipt-print');
            void carrier.offsetWidth;
            carrier.classList.add('animate-receipt-tear');

            setTimeout(() => {
                closeModal();
            }, 440);
        }

        async function shareSamboReceiptAsImage() {
            if (!lastCompletedReceiptData) return;
            const { sess, meta, receiptNo } = lastCompletedReceiptData;

            const canvas = document.createElement('canvas');
            const scale = 2;
            const width = 420;
            const lines = [];
            lines.push({ left: 'REG #01', right: `ORD #${receiptNo}`, size: 10, muted: true });
            lines.push({ text: 'SAMBO RECEIPT', size: 24, bold: true, align: 'center' });
            lines.push({ text: "SAMBO'S SLAMBO IRON WORKS", size: 11, bold: true, align: 'center', muted: true });
            lines.push({ text: `${formatDisplayDate(sess.date)} • ${(sess.splitName || 'SESSION').toUpperCase()}`, size: 11, align: 'center', muted: true });
            lines.push({ divider: true });

            const receiptBlocks = buildReceiptLineBlocks(sess.exercises || []);
            const comboDealsCount = receiptBlocks.filter(b => b.isCombo).length;
            receiptBlocks.forEach(block => {
                if (block.isCombo) {
                    lines.push({ text: `┌── ⇄ ${block.dealTitle} ──┐`, size: 10, bold: true });
                    block.members.forEach(m => {
                        lines.push({ left: `│ ${m.branchChar} ${m.subCode}. ${m.name.toUpperCase()}`, right: `${m.exVol.toLocaleString()} KG`, size: 11, bold: true });
                        lines.push({ text: `│    ${m.setsStr}`, size: 10, muted: true });
                    });
                    lines.push({ left: `└── ${block.promoNote}`, right: `${block.comboVol.toLocaleString()} KG`, size: 9, bold: true });
                } else {
                    lines.push({ left: `${block.itemNumber}. ${block.name.toUpperCase()}`, right: `${block.exVol.toLocaleString()} KG`, bold: true });
                    lines.push({ text: `   ${block.setsStr}`, size: 11, muted: true });
                }
            });

            lines.push({ divider: true });
            lines.push({ left: 'DURATION:', right: `${sess.durationMin || 45} MIN`, bold: true });
            lines.push({ left: 'SETS COMPLETED:', right: `${meta.totalSets} SETS`, bold: true });
            if (comboDealsCount > 0) {
                lines.push({ left: 'SUPERSET DEALS:', right: `${comboDealsCount} COMBO${comboDealsCount > 1 ? 'S' : ''} (2-FOR-1)`, size: 11, bold: true });
            }
            lines.push({ left: 'TOTAL TONNAGE:', right: `${meta.totalVolume.toLocaleString()} KG`, size: 15, bold: true });
            if (meta.lifetimeStats) {
                lines.push({ left: `LIFETIME (${meta.lifetimeStats.sinceLabel.toUpperCase()}):`, right: `${meta.lifetimeStats.totalKg.toLocaleString()} KG`, size: 11, muted: true });
                lines.push({ left: 'IRON RANK:', right: meta.lifetimeStats.currentRank.name.toUpperCase(), size: 11, bold: true });
            }
            if (meta.prsHit && meta.prsHit.length > 0) {
                lines.push({ divider: true });
                lines.push({ text: `★ PERSONAL BESTS (${meta.prsHit.length})`, size: 12, bold: true });
                meta.prsHit.forEach(p => {
                    if (typeof p === 'object') {
                        lines.push({ left: `★ ${p.name}`, right: p.detail, size: 11, bold: true });
                    } else {
                        lines.push({ text: `★ ${p}`, size: 11, bold: true });
                    }
                });
            }

            const lineHeight = 22;
            const height = 85 + lines.length * lineHeight + 85;
            canvas.width = width * scale;
            canvas.height = height * scale;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.scale(scale, scale);
            ctx.fillStyle = '#faf9f5';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = '#09090b';
            const toothW = 14;
            for (let x = 0; x < width; x += toothW) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x + toothW / 2, 10);
                ctx.lineTo(x + toothW, 0);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(x, height);
                ctx.lineTo(x + toothW / 2, height - 10);
                ctx.lineTo(x + toothW, height);
                ctx.fill();
            }

            let y = 34;
            ctx.textBaseline = 'middle';
            lines.forEach(item => {
                if (item.divider) {
                    ctx.strokeStyle = '#cbd5e1';
                    ctx.setLineDash([5, 4]);
                    ctx.beginPath();
                    ctx.moveTo(24, y);
                    ctx.lineTo(width - 24, y);
                    ctx.stroke();
                    ctx.setLineDash([]);
                    y += lineHeight;
                    return;
                }
                const fontSize = item.size || 12;
                ctx.font = `${item.bold ? '800' : '500'} ${fontSize}px "JetBrains Mono", monospace`;
                ctx.fillStyle = item.muted ? '#475569' : '#0f172a';
                if (item.align === 'center') {
                    ctx.textAlign = 'center';
                    ctx.fillText(item.text, width / 2, y);
                } else if (item.left !== undefined) {
                    ctx.textAlign = 'left';
                    ctx.fillText(item.left, 24, y);
                    ctx.textAlign = 'right';
                    ctx.fillText(item.right, width - 24, y);
                } else {
                    ctx.textAlign = 'left';
                    ctx.fillText(item.text, 24, y);
                }
                y += lineHeight;
            });

            y += 10;
            let bx = width / 2 - 115;
            ctx.fillStyle = '#0f172a';
            for (let i = 0; i < 58; i++) {
                const bw = (i * 7 + 3) % 4 === 0 ? 3 : ((i * 5 + 1) % 3 === 0 ? 2 : 1);
                ctx.fillRect(bx, y, bw, 32);
                bx += bw + 2;
            }
            ctx.font = '600 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`*SLAMBO-${receiptNo}*`, width / 2, y + 44);
            ctx.font = '800 11px "JetBrains Mono", monospace';
            ctx.fillText('THANK YOU FOR SUFFERING!', width / 2, y + 62);

            canvas.toBlob(async (blob) => {
                if (!blob) return;
                const fileName = `sambo-receipt-${sess.date || 'workout'}.png`;
                const file = new File([blob], fileName, { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({
                            title: 'SAMBO RECEIPT',
                            text: `Sambo's Slambo — ${sess.splitName}`,
                            files: [file]
                        });
                        return;
                    } catch (err) {}
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 4000);
            }, 'image/png');
        }

        // =====================================================================
        // LIFETIME IRON RANKS & SVG CRESTS
        // =====================================================================
        const IRON_RANK_TIERS = [
            { badge: 'IRON I', name: 'Rookie Lifter', minKg: 0, color: '#94a3b8', accent: '#cbd5e1' },
            { badge: 'IRON II', name: 'Iron Regular', minKg: 10000, color: '#38bdf8', accent: '#7dd3fc' },
            { badge: 'STEEL', name: 'Steel Forged', minKg: 50000, color: '#10b981', accent: '#6ee7b7' },
            { badge: 'TITAN', name: '100-Tonne Titan', minKg: 100000, color: '#3b82f6', accent: '#93c5fd' },
            { badge: 'VETERAN', name: 'Heavy Metal Veteran', minKg: 250000, color: '#a855f7', accent: '#d8b4fe' },
            { badge: 'JUGGERNAUT', name: 'Half-Million Juggernaut', minKg: 500000, color: '#f59e0b', accent: '#fcd34d' },
            { badge: 'LEGEND', name: 'Slambo Legend', minKg: 1000000, color: '#ef4444', accent: '#fca5a5' }
        ];

        function computeLifetimeIronStats(sessionList) {
            let totalKg = 0;
            let earliestDate = '';
            (sessionList || []).forEach(sess => {
                if (sess.date && (!earliestDate || sess.date < earliestDate)) {
                    earliestDate = sess.date;
                }
                (sess.exercises || []).forEach(ex => {
                    (ex.sets || []).forEach(s => {
                        totalKg += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                    });
                });
            });
            totalKg = Math.round(totalKg);

            let rankIdx = 0;
            for (let i = IRON_RANK_TIERS.length - 1; i >= 0; i--) {
                if (totalKg >= IRON_RANK_TIERS[i].minKg) {
                    rankIdx = i;
                    break;
                }
            }
            const currentRank = IRON_RANK_TIERS[rankIdx];
            const nextRank = IRON_RANK_TIERS[rankIdx + 1] || null;
            const progressPct = nextRank
                ? Math.min(100, Math.max(4, Math.round(((totalKg - currentRank.minKg) / (nextRank.minKg - currentRank.minKg)) * 100)))
                : 100;
            const remainingKg = nextRank ? Math.max(0, nextRank.minKg - totalKg) : 0;
            const sinceLabel = earliestDate ? formatDisplayDate(earliestDate) : 'Today';

            return { totalKg, rankIdx, currentRank, nextRank, progressPct, remainingKg, sinceLabel };
        }

        function renderIronRankSvgBadge(tier, unlocked = true, size = 48) {
            const fill = unlocked ? tier.color : '#334155';
            const stroke = unlocked ? tier.accent : '#475569';
            return `
                <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0">
                    <polygon points="32,3 57,17 57,47 32,61 7,47 7,17" fill="#09090b" stroke="${stroke}" stroke-width="3"/>
                    <polygon points="32,9 51,20 51,44 32,55 13,44 13,20" fill="${fill}" fill-opacity="${unlocked ? '0.28' : '0.12'}" stroke="${fill}" stroke-width="1.5"/>
                    <rect x="19" y="29.5" width="26" height="5" rx="1.5" fill="${stroke}"/>
                    <rect x="21" y="22" width="4.5" height="20" rx="1.5" fill="${fill}"/>
                    <rect x="38.5" y="22" width="4.5" height="20" rx="1.5" fill="${fill}"/>
                    <rect x="16" y="25" width="3.5" height="14" rx="1" fill="${stroke}"/>
                    <rect x="44.5" y="25" width="3.5" height="14" rx="1" fill="${stroke}"/>
                </svg>
            `;
        }

        // =====================================================================
        // ANALYTICS TAB
        // =====================================================================
        let ironRanksDrawerOpen = false;
        let justToggledIronRanks = false;

        let analyticsSessionBreakdownOpen = false;

        function toggleAnalyticsSessionBreakdown() {
            analyticsSessionBreakdownOpen = !analyticsSessionBreakdownOpen;
            const panel = document.getElementById('analytics-session-breakdown-panel');
            const chevron = document.getElementById('analytics-session-breakdown-chevron');
            if (panel) panel.classList.toggle('is-open', analyticsSessionBreakdownOpen);
            if (chevron) chevron.style.transform = analyticsSessionBreakdownOpen ? 'rotate(180deg)' : 'rotate(0deg)';
            triggerHaptic(10);
        }

        function toggleIronRanksLadder() {
            ironRanksDrawerOpen = !ironRanksDrawerOpen;
            justToggledIronRanks = true;
            renderAnalyticsView();
        }

        function toggleAnalyticsChartOption(optKey) {
            if (optKey === 'overlay') analyticsShowOverlay = !analyticsShowOverlay;
            if (optKey === 'trend') analyticsShowMovingAvg = !analyticsShowMovingAvg;
            if (optKey === 'timeScale') analyticsUseTimeScale = !analyticsUseTimeScale;
            triggerHaptic(10);
            syncAnalyticsChartOptionPills();
            renderAnalyticsChartAndBreakdown();
        }

        function setWeeklyVolumeTargetBand(bandVal) {
            weeklyVolumeTargetRange = bandVal || '10-20';
            triggerHaptic(10);
            renderWeeklyMuscleVolume();
        }

        function syncAnalyticsChartOptionPills() {
            const configs = [
                { id: 'chart-toggle-overlay', active: analyticsShowOverlay },
                { id: 'chart-toggle-trend', active: analyticsShowMovingAvg },
                { id: 'chart-toggle-timescale', active: analyticsUseTimeScale }
            ];
            configs.forEach(cfg => {
                const el = document.getElementById(cfg.id);
                if (!el) return;
                el.className = cfg.active
                    ? 'px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/50 text-[10px] font-mono font-extrabold text-emerald-400 transition'
                    : 'px-2.5 py-1 rounded-lg bg-slatecard border border-slateborder text-[10px] font-mono font-bold text-slate-400 transition';
            });
        }

        function parseIsoDateToUtcMs(iso) {
            const parts = String(iso || '').split('-');
            if (parts.length !== 3) return NaN;
            return Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        }

        function computeMovingAverageSeries(values, windowSize = 3) {
            return values.map((_, idx) => {
                const start = Math.max(0, idx - windowSize + 1);
                const slice = values.slice(start, idx + 1);
                const avg = slice.reduce((acc, v) => acc + v, 0) / slice.length;
                return Math.round(avg * 10) / 10;
            });
        }

        function renderAnalyticsView() {
            const rankCard = document.getElementById('lifetime-iron-rank-card');
            if (rankCard) {
                const stats = computeLifetimeIronStats(sessions);
                const animatingOpen = justToggledIronRanks && ironRanksDrawerOpen;
                const animatingClose = justToggledIronRanks && !ironRanksDrawerOpen;
                justToggledIronRanks = false;

                const ladderDrawerClass = animatingOpen
                    ? ''
                    : (animatingClose ? 'is-open' : (ironRanksDrawerOpen ? 'is-open' : ''));

                const ladderHtml = `
                    <div id="iron-ranks-accordion-drawer" class="smooth-accordion-drawer ${ladderDrawerClass}">
                        <div class="smooth-accordion-inner pt-3 mt-1 border-t border-slateborder space-y-2">
                            ${IRON_RANK_TIERS.map((t, idx) => {
                                const unlocked = idx <= stats.rankIdx;
                                return `
                                    <div class="flex items-center justify-between gap-2.5 p-2 rounded-xl border ${unlocked ? 'bg-slatecard/80 border-emerald-500/40' : 'bg-obsidian/60 border-slateborder opacity-60'}">
                                        <div class="flex items-center gap-2.5 min-w-0">
                                            ${renderIronRankSvgBadge(t, unlocked, 36)}
                                            <div class="min-w-0">
                                                <div class="text-xs font-extrabold text-white truncate">${escapeHtml(t.name)}</div>
                                                <div class="text-[10px] font-mono text-slate-400">${t.minKg.toLocaleString()} kg milestone</div>
                                            </div>
                                        </div>
                                        <span class="px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${unlocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slatecard text-slate-500'}">
                                            ${unlocked ? 'UNLOCKED' : 'LOCKED'}
                                        </span>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;

                rankCard.innerHTML = `
                    <div class="flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3 min-w-0">
                            ${renderIronRankSvgBadge(stats.currentRank, true, 54)}
                            <div class="min-w-0">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 font-mono text-[10px] font-extrabold text-emerald-400">${escapeHtml(stats.currentRank.badge)}</span>
                                    <span class="text-sm sm:text-base font-extrabold text-white truncate">${escapeHtml(stats.currentRank.name)}</span>
                                </div>
                                <div class="font-mono text-xs font-bold text-slate-300 mt-0.5">${stats.totalKg.toLocaleString()} kg lifted • <span class="text-slate-400">Lifting since ${escapeHtml(stats.sinceLabel)}</span></div>
                            </div>
                        </div>
                        <button type="button" onclick="toggleIronRanksLadder()" class="px-2.5 py-1.5 rounded-xl bg-slatecard hover:bg-slate-800 border border-slateborder text-[11px] font-extrabold text-emerald-400 shrink-0">
                            ${ironRanksDrawerOpen ? 'Hide Ranks' : 'All Ranks'}
                        </button>
                    </div>
                    <div class="space-y-1">
                        <div class="w-full h-2 rounded-full bg-obsidian border border-slateborder overflow-hidden">
                            <div class="h-full bg-emerald-500 rounded-full transition-all duration-500" style="width: ${stats.progressPct}%;"></div>
                        </div>
                        <div class="flex justify-between text-[10px] font-mono text-slate-400">
                            <span>${stats.progressPct}% to next rank</span>
                            <span>${stats.nextRank ? `${stats.remainingKg.toLocaleString()} kg to ${escapeHtml(stats.nextRank.name)}` : 'Max Rank Achieved'}</span>
                        </div>
                    </div>
                    ${ladderHtml}
                `;

                if (animatingOpen || animatingClose) {
                    const drawerEl = document.getElementById('iron-ranks-accordion-drawer');
                    if (drawerEl) {
                        requestAnimationFrame(() => {
                            requestAnimationFrame(() => {
                                drawerEl.classList.toggle('is-open', ironRanksDrawerOpen);
                            });
                        });
                    }
                }
            }

            const formulaBadge = document.getElementById('analytics-formula-badge');
            if (formulaBadge) {
                formulaBadge.textContent = userSettings.oneRmFormula === 'brzycki' ? 'Brzycki 1RM' : 'Epley 1RM';
            }

            syncAnalyticsChartOptionPills();

            document.querySelectorAll('[data-muscle-pill]').forEach(btn => {
                const active = btn.getAttribute('data-muscle-pill') === analyticsMuscleFilter;
                btn.className = active
                    ? 'px-2.5 py-1 rounded-lg bg-emerald-500 text-obsidian text-[11px] font-extrabold transition'
                    : 'px-2.5 py-1 rounded-lg bg-slatecard border border-slateborder text-[11px] font-bold text-slate-300 transition';
            });

            document.querySelectorAll('[data-tf-pill]').forEach(btn => {
                const active = btn.getAttribute('data-tf-pill') === analyticsTimeframe;
                btn.className = active
                    ? 'px-2 py-0.5 rounded-lg bg-emerald-500 text-obsidian text-[10px] font-mono font-extrabold transition'
                    : 'px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold text-slate-400 transition';
            });

            const exSelect = document.getElementById('analytics-exercise-select');
            if (exSelect) {
                const prevSelected = exSelect.value;
                const seenNames = new Map();

                exerciseLibrary.forEach(item => {
                    const m = inferExerciseMuscleGroup(item.name);
                    if (analyticsMuscleFilter === 'ALL' || m.toLowerCase().includes(analyticsMuscleFilter.toLowerCase())) {
                        seenNames.set(item.name.toLowerCase(), item.name);
                    }
                });

                sessions.forEach(sess => {
                    (sess.exercises || []).forEach(ex => {
                        const key = (ex.name || '').toLowerCase();
                        if (!key || seenNames.has(key)) return;
                        const m = inferExerciseMuscleGroup(ex.name, sess.splitName);
                        if (analyticsMuscleFilter === 'ALL' || m.toLowerCase().includes(analyticsMuscleFilter.toLowerCase())) {
                            seenNames.set(key, ex.name);
                        }
                    });
                });

                const matchingNames = Array.from(seenNames.values());
                const allOptionLabel = analyticsMuscleFilter === 'ALL'
                    ? 'All Exercises (Total Session Volume)'
                    : `All ${analyticsMuscleFilter} Exercises`;

                exSelect.innerHTML = [
                    `<option value="__ALL__">${escapeHtml(allOptionLabel)}</option>`,
                    ...matchingNames.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
                ].join('');

                if (prevSelected && (prevSelected === '__ALL__' || matchingNames.includes(prevSelected))) {
                    exSelect.value = prevSelected;
                } else {
                    exSelect.value = '__ALL__';
                }
            }

            renderAnalyticsChartAndBreakdown();
            populateSplitComparisonSelectors();
            renderBodyweightAnalyticsCard();
            renderWeeklyMuscleVolume();
        }

        function populateSplitComparisonSelectors() {
            const selA = document.getElementById('split-compare-a-select');
            const selB = document.getElementById('split-compare-b-select');
            if (!selA || !selB) return;

            const sorted = [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            if (sorted.length < 2) {
                const opts = sorted.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(formatDisplayDate(s.date))} • ${escapeHtml(s.splitName || 'Session')}</option>`).join('');
                selA.innerHTML = opts || '<option value="">No sessions yet</option>';
                selB.innerHTML = opts || '<option value="">No sessions yet</option>';
                renderSplitToSplitComparison();
                return;
            }

            const prevA = selA.value;
            const prevB = selB.value;
            const optionsHtml = sorted.map(s =>
                `<option value="${escapeHtml(s.id)}">${escapeHtml(formatDisplayDate(s.date))} • ${escapeHtml(s.splitName || 'Session')}</option>`
            ).join('');

            selA.innerHTML = optionsHtml;
            selB.innerHTML = optionsHtml;

            if (prevA && sorted.some(s => String(s.id) === String(prevA)) && prevB && sorted.some(s => String(s.id) === String(prevB))) {
                selA.value = prevA;
                selB.value = prevB;
            } else {
                const latest = sorted[0];
                const sameSplitPrev = sorted.slice(1).find(s =>
                    (latest.splitId && s.splitId === latest.splitId) ||
                    ((latest.splitName || '').toLowerCase() === (s.splitName || '').toLowerCase())
                ) || sorted[1];
                selB.value = latest.id;
                selA.value = sameSplitPrev.id;
            }

            renderSplitToSplitComparison();
        }

        function computeSessionComparisonMetrics(sess) {
            let totalVolume = 0;
            let totalSets = 0;
            let peakE1rm = 0;
            const exerciseStats = new Map();

            (sess?.exercises || []).forEach(ex => {
                let exVol = 0;
                let exTopLoad = 0;
                let exBest1RM = 0;
                let exSets = 0;
                (ex.sets || []).forEach(s => {
                    const effW = getEffectiveSetLoad(ex.name, s.weight);
                    const reps = Number(s.reps) || 0;
                    const v = effW * reps;
                    totalVolume += v;
                    totalSets++;
                    exVol += v;
                    exSets++;
                    if (effW > exTopLoad) exTopLoad = effW;
                    const e1 = computeOneRepMax(effW, reps);
                    if (e1 > exBest1RM) exBest1RM = e1;
                    if (e1 > peakE1rm) peakE1rm = e1;
                });
                exerciseStats.set(ex.name.toLowerCase(), {
                    name: ex.name,
                    volume: Math.round(exVol),
                    topLoad: exTopLoad,
                    e1rm: exBest1RM,
                    sets: exSets
                });
            });

            return {
                volume: Math.round(totalVolume),
                sets: totalSets,
                peakE1rm: Math.round(peakE1rm * 10) / 10,
                durationMin: sess?.durationMin || 0,
                exerciseStats
            };
        }

        function renderSplitToSplitComparison() {
            const box = document.getElementById('split-comparison-results');
            const idA = document.getElementById('split-compare-a-select')?.value;
            const idB = document.getElementById('split-compare-b-select')?.value;
            if (!box) return;

            const sessA = sessions.find(s => String(s.id) === String(idA));
            const sessB = sessions.find(s => String(s.id) === String(idB));

            if (!sessA || !sessB) {
                box.innerHTML = `<div class="p-4 rounded-xl bg-obsidian border border-slateborder text-xs text-slate-400 text-center">Log at least 2 sessions to unlock head-to-head split comparisons.</div>`;
                return;
            }

            const mA = computeSessionComparisonMetrics(sessA);
            const mB = computeSessionComparisonMetrics(sessB);

            const formatDeltaBadge = (valA, valB, unit = 'kg') => {
                const diff = Math.round((valB - valA) * 10) / 10;
                if (diff === 0) return `<span class="text-[10px] font-mono font-bold text-slate-400">0 ${unit}</span>`;
                const pct = valA > 0 ? Math.round((diff / valA) * 100) : 0;
                const cls = diff > 0 ? 'text-emerald-400' : 'text-rose-400';
                return `<span class="text-[10px] font-mono font-extrabold ${cls}">${diff > 0 ? '+' : ''}${diff.toLocaleString()} ${unit}${valA > 0 ? ` (${diff > 0 ? '+' : ''}${pct}%)` : ''}</span>`;
            };

            const allKeys = Array.from(new Set([...mA.exerciseStats.keys(), ...mB.exerciseStats.keys()]));
            const rowsHtml = allKeys.map(k => {
                const a = mA.exerciseStats.get(k);
                const b = mB.exerciseStats.get(k);
                const displayName = b?.name || a?.name || k;
                const e1A = a ? a.e1rm : 0;
                const e1B = b ? b.e1rm : 0;
                const volA = a ? a.volume : 0;
                const volB = b ? b.volume : 0;
                const deltaE1 = Math.round((e1B - e1A) * 10) / 10;

                return `
                    <div class="p-2.5 rounded-xl bg-obsidian border border-slateborder flex items-center justify-between gap-2 text-xs">
                        <div class="min-w-0 flex-1">
                            <div class="font-extrabold text-white truncate">${escapeHtml(displayName)}</div>
                            <div class="font-mono text-[10px] text-slate-400 mt-0.5">
                                A: ${a ? `${a.topLoad}kg • e1RM ${e1A}kg (${volA.toLocaleString()}kg)` : '—'}
                            </div>
                            <div class="font-mono text-[10px] text-slate-200">
                                B: ${b ? `${b.topLoad}kg • e1RM ${e1B}kg (${volB.toLocaleString()}kg)` : '—'}
                            </div>
                        </div>
                        <div class="text-right shrink-0">
                            ${(a && b)
                                ? `<div class="px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${deltaE1 > 0 ? 'bg-emerald-500/15 text-emerald-400' : (deltaE1 < 0 ? 'bg-rose-500/15 text-rose-400' : 'bg-slatecard text-slate-400')}">${deltaE1 > 0 ? '+' : ''}${deltaE1}kg 1RM</div>`
                                : `<span class="px-2 py-0.5 rounded-md bg-slatecard font-mono text-[9px] text-slate-400">${b ? 'New in B' : 'Only in A'}</span>`}
                        </div>
                    </div>
                `;
            }).join('');

            box.innerHTML = `
                <div class="grid grid-cols-3 gap-2 text-center">
                    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder">
                        <div class="text-[9px] font-bold uppercase text-slate-400">Total Tonnage</div>
                        <div class="font-mono font-extrabold text-xs text-white mt-0.5">${mB.volume.toLocaleString()} kg</div>
                        <div>${formatDeltaBadge(mA.volume, mB.volume, 'kg')}</div>
                    </div>
                    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder">
                        <div class="text-[9px] font-bold uppercase text-slate-400">Peak Est. 1RM</div>
                        <div class="font-mono font-extrabold text-xs text-white mt-0.5">${mB.peakE1rm} kg</div>
                        <div>${formatDeltaBadge(mA.peakE1rm, mB.peakE1rm, 'kg')}</div>
                    </div>
                    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder">
                        <div class="text-[9px] font-bold uppercase text-slate-400">Working Sets</div>
                        <div class="font-mono font-extrabold text-xs text-white mt-0.5">${mB.sets} sets</div>
                        <div>${formatDeltaBadge(mA.sets, mB.sets, 'sets')}</div>
                    </div>
                </div>
                <div class="space-y-1.5">${rowsHtml}</div>
            `;
        }

        // =====================================================================
        // BODYWEIGHT & RELATIVE STRENGTH (× BW) CHART & LOGGING
        // =====================================================================
        let bwShowRatioOverlay = true;
        let bwSelectedPointIdx = null;
        let bwRenderedCoords = [];

        function toggleBwRatioOverlay() {
            bwShowRatioOverlay = !bwShowRatioOverlay;
            const btn = document.getElementById('bw-toggle-ratio-overlay');
            if (btn) {
                btn.className = bwShowRatioOverlay
                    ? 'px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/50 text-[10px] font-mono font-extrabold text-emerald-400 transition'
                    : 'px-2.5 py-1 rounded-lg bg-slatecard border border-slateborder text-[10px] font-mono font-bold text-slate-400 transition';
            }
            triggerHaptic(10);
            renderBodyweightAnalyticsCard();
        }

        function getNormalizedBodyweightHistory() {
            const raw = Array.isArray(userSettings.bodyWeightHistory) ? userSettings.bodyWeightHistory : [];
            const byDate = new Map();
            raw.forEach(item => {
                const kg = parseFloat(item?.kg);
                if (item?.date && !isNaN(kg) && kg >= 25 && kg <= 300) {
                    byDate.set(item.date, Math.round(kg * 10) / 10);
                }
            });
            const currentBw = getUserBodyweightKg();
            const today = getTodayIsoDate();
            if (byDate.size === 0) {
                byDate.set(today, currentBw);
            }
            return Array.from(byDate.entries())
                .map(([date, kg]) => ({ date, kg, dateMs: parseIsoDateToUtcMs(date) }))
                .sort((a, b) => a.date.localeCompare(b.date));
        }

        function getBodyweightOnOrBeforeDate(isoDate, sortedBwList) {
            if (!sortedBwList || sortedBwList.length === 0) return getUserBodyweightKg();
            let chosen = sortedBwList[0].kg;
            for (const entry of sortedBwList) {
                if (entry.date <= isoDate) chosen = entry.kg;
                else break;
            }
            return chosen;
        }

        function computeExponentialTrendSeries(values, alpha = 0.35) {
            if (!values || values.length === 0) return [];
            const out = [values[0]];
            for (let i = 1; i < values.length; i++) {
                const prev = out[i - 1];
                const next = prev + alpha * (values[i] - prev);
                out.push(Math.round(next * 100) / 100);
            }
            return out;
        }

        function logBodyweightEntryFromAnalytics() {
            const dateInput = document.getElementById('bw-log-date-input');
            const kgInput = document.getElementById('bw-log-kg-input');
            const isoDate = (dateInput?.value || getTodayIsoDate()).trim();
            const parsed = parseFloat(kgInput?.value);

            if (isNaN(parsed) || parsed < 25 || parsed > 300) {
                showToast('Enter a valid bodyweight (25–300 kg)');
                return;
            }

            const rounded = Math.round(parsed * 10) / 10;
            if (!Array.isArray(userSettings.bodyWeightHistory)) {
                userSettings.bodyWeightHistory = [];
            }

            const idx = userSettings.bodyWeightHistory.findIndex(e => e.date === isoDate);
            if (idx !== -1) {
                userSettings.bodyWeightHistory[idx].kg = rounded;
            } else {
                userSettings.bodyWeightHistory.push({ date: isoDate, kg: rounded });
            }
            userSettings.bodyWeightHistory.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            if (userSettings.bodyWeightHistory.length > 90) {
                userSettings.bodyWeightHistory = userSettings.bodyWeightHistory.slice(-90);
            }

            const latestEntry = userSettings.bodyWeightHistory[userSettings.bodyWeightHistory.length - 1];
            if (latestEntry) {
                userSettings.bodyWeightKg = latestEntry.kg;
            }

            saveSettingsToStorage();
            bwSelectedPointIdx = null;
            renderBodyweightHistoryStrip();
            renderBodyweightAnalyticsCard();
            if (activeWorkout) renderActiveWorkout();
            triggerHaptic(16);
            showToast(`Logged ${rounded} kg on ${formatDisplayDate(isoDate)}`);
        }

        function deleteBodyweightEntry(isoDate) {
            if (!Array.isArray(userSettings.bodyWeightHistory)) return;
            userSettings.bodyWeightHistory = userSettings.bodyWeightHistory.filter(e => e.date !== isoDate);
            if (userSettings.bodyWeightHistory.length > 0) {
                const latest = userSettings.bodyWeightHistory[userSettings.bodyWeightHistory.length - 1];
                userSettings.bodyWeightKg = latest.kg;
            }
            saveSettingsToStorage();
            bwSelectedPointIdx = null;
            renderBodyweightHistoryStrip();
            renderBodyweightAnalyticsCard();
            if (activeWorkout) renderActiveWorkout();
            showToast('Weigh-in removed');
        }

        function renderBodyweightAnalyticsCard() {
            const dateInput = document.getElementById('bw-log-date-input');
            const kgInput = document.getElementById('bw-log-kg-input');
            if (dateInput && !dateInput.value) dateInput.value = getTodayIsoDate();
            if (kgInput && !kgInput.value) kgInput.value = String(getUserBodyweightKg());

            const ratioSelect = document.getElementById('bw-ratio-exercise-select');
            if (ratioSelect) {
                const prevVal = ratioSelect.value;
                const compoundPriority = [
                    'Flat Barbell Bench Press',
                    'Barbell Back Squat',
                    'Romanian Deadlift',
                    'Overhead Barbell Press',
                    'Weighted Dips'
                ];
                const loggedNames = new Set();
                sessions.forEach(s => (s.exercises || []).forEach(e => {
                    if (e.name && Array.isArray(e.sets) && e.sets.length > 0) loggedNames.add(e.name);
                }));
                const allCandidates = Array.from(new Set([
                    ...compoundPriority.filter(n => loggedNames.has(n)),
                    ...Array.from(loggedNames)
                ]));

                ratioSelect.innerHTML = [
                    `<option value="__PEAK_COMPOUND__">Best Lift Ratio (Auto)</option>`,
                    ...allCandidates.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`)
                ].join('');

                if (prevVal && (prevVal === '__PEAK_COMPOUND__' || allCandidates.includes(prevVal))) {
                    ratioSelect.value = prevVal;
                } else {
                    ratioSelect.value = '__PEAK_COMPOUND__';
                }
            }

            const selectedLift = ratioSelect?.value || '__PEAK_COMPOUND__';
            const bwSeries = getNormalizedBodyweightHistory();
            const rawWeights = bwSeries.map(p => p.kg);
            const trendWeights = computeExponentialTrendSeries(rawWeights, 0.35);

            // Build Strength-to-Bodyweight (× BW) ratio points from logged sessions
            const chronologicalSessions = [...sessions].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            const ratioPoints = [];
            chronologicalSessions.forEach(sess => {
                if (!sess.date) return;
                const bwAtSession = getBodyweightOnOrBeforeDate(sess.date, bwSeries);
                if (bwAtSession <= 0) return;

                let bestRatio = 0;
                let bestLiftName = '';
                let bestE1 = 0;

                (sess.exercises || []).forEach(ex => {
                    if (selectedLift !== '__PEAK_COMPOUND__' && ex.name.toLowerCase() !== selectedLift.toLowerCase()) {
                        return;
                    }
                    (ex.sets || []).forEach(s => {
                        const effW = getEffectiveSetLoad(ex.name, s.weight);
                        const reps = Number(s.reps) || 0;
                        const e1 = computeOneRepMax(effW, reps);
                        const ratio = e1 / bwAtSession;
                        if (ratio > bestRatio) {
                            bestRatio = ratio;
                            bestLiftName = ex.name;
                            bestE1 = e1;
                        }
                    });
                });

                if (bestRatio > 0) {
                    ratioPoints.push({
                        date: sess.date,
                        dateMs: parseIsoDateToUtcMs(sess.date),
                        ratio: Math.round(bestRatio * 100) / 100,
                        liftName: bestLiftName,
                        e1rm: bestE1,
                        bw: bwAtSession
                    });
                }
            });

            // Compute weekly rate of change & phase classification
            const latestTrend = trendWeights[trendWeights.length - 1] || getUserBodyweightKg();
            let weeklyRateKg = 0;
            let weeklyRatePct = 0;
            if (bwSeries.length >= 2) {
                const first = bwSeries[0];
                const last = bwSeries[bwSeries.length - 1];
                const daysSpan = Math.max(1, (last.dateMs - first.dateMs) / 86400000);
                const effectiveWeeks = Math.max(1, daysSpan / 7);
                const totalDelta = trendWeights[trendWeights.length - 1] - trendWeights[0];
                weeklyRateKg = Math.round((totalDelta / effectiveWeeks) * 100) / 100;
                weeklyRatePct = first.kg > 0 ? Math.round((weeklyRateKg / first.kg) * 1000) / 10 : 0;
            }

            const phaseBadge = document.getElementById('bw-phase-badge');
            if (phaseBadge) {
                if (bwSeries.length < 2 || Math.abs(weeklyRateKg) < 0.08) {
                    phaseBadge.textContent = 'Maintenance';
                    phaseBadge.className = 'px-2 py-1 rounded-lg bg-sky-500/15 border border-sky-500/40 text-[10px] font-mono font-bold text-sky-400';
                } else if (weeklyRateKg > 0) {
                    const isAggressive = weeklyRatePct > 0.5;
                    phaseBadge.textContent = isAggressive ? `Surplus (+${weeklyRatePct}%/wk)` : `Lean Gain (+${weeklyRatePct}%/wk)`;
                    phaseBadge.className = isAggressive
                        ? 'px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-[10px] font-mono font-bold text-amber-300'
                        : 'px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-[10px] font-mono font-bold text-emerald-400';
                } else {
                    phaseBadge.textContent = `Cut (${weeklyRatePct}%/wk)`;
                    phaseBadge.className = 'px-2 py-1 rounded-lg bg-purple-500/15 border border-purple-500/40 text-[10px] font-mono font-bold text-purple-300';
                }
            }

            const trendKpi = document.getElementById('bw-kpi-trend-val');
            const rateKpi = document.getElementById('bw-kpi-rate-val');
            const ratioKpi = document.getElementById('bw-kpi-ratio-val');

            if (trendKpi) trendKpi.textContent = `${latestTrend.toFixed(1)} kg`;
            if (rateKpi) {
                rateKpi.textContent = bwSeries.length >= 2
                    ? `${weeklyRateKg >= 0 ? '+' : ''}${weeklyRateKg.toFixed(2)} kg/wk`
                    : 'Log 2+ days';
            }
            if (ratioKpi) {
                const peakR = ratioPoints.length > 0 ? Math.max(...ratioPoints.map(r => r.ratio)) : 0;
                ratioKpi.textContent = peakR > 0 ? `${peakR.toFixed(2)}× BW` : '—';
            }

            // Legend
            const legendEl = document.getElementById('bw-chart-legend');
            if (legendEl) {
                legendEl.innerHTML = `
                    <div class="flex items-center gap-3 flex-wrap">
                        <span class="inline-flex items-center gap-1 text-slate-300 font-bold">
                            <span class="w-2.5 h-0.5 bg-emerald-500 inline-block"></span> 7d Trend Weight
                        </span>
                        <span class="inline-flex items-center gap-1 text-slate-400">
                            <span class="w-2 h-2 rounded-full border border-slate-400 inline-block"></span> Raw Weigh-In
                        </span>
                        ${bwShowRatioOverlay && ratioPoints.length >= 1 ? `
                            <span class="inline-flex items-center gap-1 text-amber-400 font-bold">
                                <span class="w-2.5 border-t-2 border-dashed border-amber-400 inline-block"></span> Strength (× BW)
                            </span>
                        ` : ''}
                    </div>
                    <span>${bwSeries.length} weigh-in${bwSeries.length === 1 ? '' : 's'}</span>
                `;
            }

            // Recent entries list (last 5 weigh-ins with delete option)
            const recentList = document.getElementById('bw-recent-entries-list');
            if (recentList) {
                const storedHist = Array.isArray(userSettings.bodyWeightHistory) ? [...userSettings.bodyWeightHistory].sort((a, b) => (b.date || '').localeCompare(a.date || '')) : [];
                if (storedHist.length === 0) {
                    recentList.innerHTML = `<div class="text-[11px] text-slate-400 text-center py-1">Log your morning scale weight above to start tracking trend vs. relative strength.</div>`;
                } else {
                    recentList.innerHTML = storedHist.slice(0, 5).map((entry, i) => {
                        const prevEntry = storedHist[i + 1];
                        const diff = prevEntry ? Math.round((entry.kg - prevEntry.kg) * 10) / 10 : null;
                        const diffBadge = diff !== null
                            ? `<span class="font-mono text-[10px] font-bold ${diff > 0 ? 'text-emerald-400' : (diff < 0 ? 'text-sky-400' : 'text-slate-400')}">${diff > 0 ? '+' : ''}${diff.toFixed(1)}kg</span>`
                            : '';
                        return `
                            <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-obsidian/70 border border-slateborder text-xs">
                                <span class="font-mono text-[11px] text-slate-300">${escapeHtml(formatDisplayDate(entry.date))}</span>
                                <div class="flex items-center gap-2">
                                    ${diffBadge}
                                    <span class="font-mono font-extrabold text-white">${Number(entry.kg).toFixed(1)} kg</span>
                                    <button type="button" onclick="deleteBodyweightEntry('${escapeJsString(entry.date)}')" class="text-slate-500 hover:text-rose-400 text-[11px] font-bold px-1" title="Remove weigh-in">✕</button>
                                </div>
                            </div>
                        `;
                    }).join('');
                }
            }

            drawBodyweightAndStrengthCanvas(bwSeries, trendWeights, ratioPoints);
        }

        function drawBodyweightAndStrengthCanvas(bwSeries, trendWeights, ratioPoints) {
            const canvas = document.getElementById('bodyweight-canvas');
            if (!canvas) return;
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.max(240, rect.width) * dpr;
            canvas.height = Math.max(180, rect.height) * dpr;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.scale(dpr, dpr);
            const w = rect.width;
            const h = rect.height;
            ctx.clearRect(0, 0, w, h);

            const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent-hex').trim() || '#3b82f6';
            const accentRgbRaw = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || '59 130 246';
            const accentRgbComma = accentRgbRaw.split(/\s+/).join(', ');
            const isLight = document.documentElement.classList.contains('light-theme');

            const showRatio = bwShowRatioOverlay && ratioPoints.length >= 1;
            const padL = 48;
            const padR = showRatio ? 46 : 16;
            const padT = 18;
            const padB = 30;
            const plotW = w - padL - padR;
            const plotH = h - padT - padB;

            const allBwVals = [...bwSeries.map(p => p.kg), ...trendWeights];
            const minBw = Math.min(...allBwVals);
            const maxBw = Math.max(...allBwVals);
            const bwSpan = Math.max(1.5, maxBw - minBw);
            const yMin = Math.max(20, minBw - bwSpan * 0.22);
            const yMax = maxBw + bwSpan * 0.22;

            let rMin = 0.5;
            let rMax = 2.0;
            if (showRatio) {
                const rVals = ratioPoints.map(r => r.ratio);
                const minR = Math.min(...rVals);
                const maxR = Math.max(...rVals);
                const rSpan = Math.max(0.2, maxR - minR);
                rMin = Math.max(0, minR - rSpan * 0.2);
                rMax = maxR + rSpan * 0.2;
            }

            // Gridlines & Y-Axis Ticks
            ctx.strokeStyle = isLight ? '#e2e8f0' : '#272732';
            ctx.lineWidth = 1;
            ctx.font = '600 9.5px "JetBrains Mono", monospace';

            for (let g = 0; g <= 3; g++) {
                const ratio = g / 3;
                const y = padT + plotH * ratio;
                const bwTick = (yMax - (yMax - yMin) * ratio).toFixed(1);

                ctx.beginPath();
                ctx.moveTo(padL, y);
                ctx.lineTo(w - padR, y);
                ctx.stroke();

                ctx.textAlign = 'right';
                ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
                ctx.fillText(bwTick, padL - 6, y + 3);

                if (showRatio) {
                    const rTick = (rMax - (rMax - rMin) * ratio).toFixed(2) + '×';
                    ctx.textAlign = 'left';
                    ctx.fillStyle = isLight ? '#d97706' : '#fbbf24';
                    ctx.fillText(rTick, w - padR + 6, y + 3);
                }
            }

            // Left Axis Label
            ctx.save();
            ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.translate(11, padT + plotH / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText('BODYWEIGHT (KG)', 0, 0);
            ctx.restore();

            if (showRatio) {
                ctx.save();
                ctx.fillStyle = isLight ? '#d97706' : '#fbbf24';
                ctx.font = '700 8.5px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.translate(w - 10, padT + plotH / 2);
                ctx.rotate(Math.PI / 2);
                ctx.fillText('STRENGTH (× BW)', 0, 0);
                ctx.restore();
            }

            // Shared Timeline Bounds across BW & Ratio points
            const allTimestamps = [
                ...bwSeries.map(p => p.dateMs),
                ...(showRatio ? ratioPoints.map(r => r.dateMs) : [])
            ].filter(ms => !isNaN(ms));

            const minMs = allTimestamps.length > 0 ? Math.min(...allTimestamps) : 0;
            const maxMs = allTimestamps.length > 0 ? Math.max(...allTimestamps) : 0;
            const spanMs = maxMs - minMs;

            const mapDateToX = (ms, fallbackIdx, totalCount) => {
                if (spanMs > 0 && !isNaN(ms)) {
                    return padL + ((ms - minMs) / spanMs) * plotW;
                }
                if (totalCount <= 1) return padL + plotW / 2;
                return padL + (fallbackIdx / (totalCount - 1)) * plotW;
            };

            const mapBwToY = (kg) => padT + plotH - ((kg - yMin) / Math.max(0.01, yMax - yMin)) * plotH;
            const mapRatioToY = (r) => padT + plotH - ((r - rMin) / Math.max(0.01, rMax - rMin)) * plotH;

            // X-axis date labels
            if (allTimestamps.length > 0) {
                const fmtAxis = (ms) => {
                    const d = new Date(ms);
                    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                };
                ctx.font = '600 8.5px "JetBrains Mono", monospace';
                ctx.fillStyle = isLight ? '#64748b' : '#71717a';
                if (spanMs === 0) {
                    ctx.textAlign = 'center';
                    ctx.fillText(fmtAxis(minMs), padL + plotW / 2, h - 8);
                } else {
                    ctx.textAlign = 'left';
                    ctx.fillText(fmtAxis(minMs), padL, h - 8);
                    ctx.textAlign = 'right';
                    ctx.fillText(fmtAxis(maxMs), w - padR, h - 8);
                }
            }

            bwRenderedCoords = bwSeries.map((p, idx) => ({
                x: mapDateToX(p.dateMs, idx, bwSeries.length),
                rawY: mapBwToY(p.kg),
                trendY: mapBwToY(trendWeights[idx]),
                trendKg: trendWeights[idx],
                point: p,
                idx
            }));

            // Shaded area under 7-day trend curve
            if (bwRenderedCoords.length >= 2) {
                const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
                areaGrad.addColorStop(0, `rgba(${accentRgbComma}, ${isLight ? '0.22' : '0.32'})`);
                areaGrad.addColorStop(1, `rgba(${accentRgbComma}, 0.0)`);

                ctx.fillStyle = areaGrad;
                ctx.beginPath();
                ctx.moveTo(bwRenderedCoords[0].x, padT + plotH);
                bwRenderedCoords.forEach(pt => ctx.lineTo(pt.x, pt.trendY));
                ctx.lineTo(bwRenderedCoords[bwRenderedCoords.length - 1].x, padT + plotH);
                ctx.closePath();
                ctx.fill();
            }

            // Relative Strength (× BW) Overlay Curve (amber dashed)
            if (showRatio) {
                const rCoords = ratioPoints.map((r, idx) => ({
                    x: mapDateToX(r.dateMs, idx, ratioPoints.length),
                    y: mapRatioToY(r.ratio),
                    data: r
                }));

                if (rCoords.length >= 2) {
                    ctx.save();
                    ctx.strokeStyle = isLight ? '#d97706' : '#fbbf24';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([5, 4]);
                    ctx.beginPath();
                    rCoords.forEach((pt, idx) => {
                        if (idx === 0) ctx.moveTo(pt.x, pt.y);
                        else ctx.lineTo(pt.x, pt.y);
                    });
                    ctx.stroke();
                    ctx.restore();
                }

                rCoords.forEach(pt => {
                    ctx.fillStyle = isLight ? '#ffffff' : '#09090b';
                    ctx.strokeStyle = isLight ? '#d97706' : '#fbbf24';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                });
            }

            // Smoothed 7-Day Bodyweight Trend Line
            if (bwRenderedCoords.length >= 2) {
                ctx.save();
                ctx.strokeStyle = accentHex;
                ctx.lineWidth = 3;
                ctx.lineJoin = 'round';
                ctx.lineCap = 'round';
                ctx.beginPath();
                bwRenderedCoords.forEach((pt, idx) => {
                    if (idx === 0) ctx.moveTo(pt.x, pt.trendY);
                    else ctx.lineTo(pt.x, pt.trendY);
                });
                ctx.stroke();
                ctx.restore();
            }

            // Raw Scale Weigh-In Hollow Dots
            bwRenderedCoords.forEach((pt, idx) => {
                const isSelected = bwSelectedPointIdx === idx;
                ctx.fillStyle = isSelected ? '#f59e0b' : (isLight ? '#ffffff' : '#09090b');
                ctx.strokeStyle = isSelected ? '#fbbf24' : accentHex;
                ctx.lineWidth = isSelected ? 3 : 2;
                ctx.beginPath();
                ctx.arc(pt.x, pt.rawY, isSelected ? 6 : 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });

            canvas.classList.add('chart-scrub-active');
            const inspectChartAtClientX = (clientX) => {
                const cRect = canvas.getBoundingClientRect();
                const cx = clientX - cRect.left;
                let closest = null;
                let minDist = 48;
                analyticsRenderedCoords.forEach(item => {
                    const d = Math.abs(item.x - cx);
                    if (d < minDist) {
                        minDist = d;
                        closest = item;
                    }
                });
                if (!closest) return;
                analyticsSelectedPointIdx = closest.idx;
                const bar = document.getElementById('analytics-inspect-bar');
                if (bar) {
                    const prBadge = closest.point.isAnyPr
                        ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-[9px] font-mono font-extrabold text-amber-300 shrink-0">★ PR</span>`
                        : '';
                    const gapText = closest.point.daysSincePrev !== null ? ` (+${closest.point.daysSincePrev}d)` : '';
                    const secSummary = metric === 'volume'
                        ? `e1RM ${closest.point.e1rm}kg`
                        : `Vol ${closest.point.volume.toLocaleString()}kg`;
                    const jumpBtn = closest.point.sessionId
                        ? `<button type="button" onclick="jumpToSessionInHistory('${escapeJsString(closest.point.sessionId)}', '${escapeJsString(closest.point.date)}')" class="px-2 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[10px] font-extrabold text-emerald-400 shrink-0 transition">View in History →</button>`
                        : '';
                    bar.innerHTML = `
                        <div class="flex items-center gap-1.5 min-w-0">
                            ${prBadge}
                            <span class="text-white font-bold truncate">${escapeHtml(formatDisplayDate(closest.point.date))}${gapText} • ${escapeHtml(closest.point.setsText)}</span>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <span class="font-mono font-extrabold text-emerald-400">${closest.point.value.toLocaleString()} kg <span class="text-slate-400 font-normal">(${secSummary})</span></span>
                            ${jumpBtn}
                        </div>
                    `;
                }
                drawProgressionCanvasChart(points, 1, hasPlateau);
            };
            let isScrubbingChart = false;
            canvas.onpointerdown = (evt) => {
                isScrubbingChart = true;
                inspectChartAtClientX(evt.clientX);
            };
            canvas.onpointermove = (evt) => {
                if (!isScrubbingChart) return;
                inspectChartAtClientX(evt.clientX);
            };
            canvas.onpointerup = () => { isScrubbingChart = false; };
            canvas.onpointercancel = () => { isScrubbingChart = false; };
            canvas.onclick = (evt) => {
                const cRect = canvas.getBoundingClientRect();
                const cx = evt.clientX - cRect.left;
                const cy = evt.clientY - cRect.top;
                let closest = null;
                let minDist = 30;
                bwRenderedCoords.forEach(item => {
                    const d = Math.hypot(item.x - cx, item.rawY - cy);
                    if (d < minDist) {
                        minDist = d;
                        closest = item;
                    }
                });
                if (closest) {
                    bwSelectedPointIdx = closest.idx;
                    const bar = document.getElementById('bw-inspect-bar');
                    if (bar) {
                        const matchingRatio = ratioPoints.filter(r => r.date <= closest.point.date).slice(-1)[0];
                        const ratioBadge = matchingRatio
                            ? ` • <span class="text-amber-400 font-extrabold">${matchingRatio.ratio.toFixed(2)}× BW</span>`
                            : '';
                        bar.innerHTML = `
                            <span class="text-white font-bold truncate">${escapeHtml(formatDisplayDate(closest.point.date))} • Scale: <span class="font-mono">${closest.point.kg.toFixed(1)} kg</span>${ratioBadge}</span>
                            <span class="font-mono font-extrabold text-emerald-400 shrink-0">Trend: ${closest.trendKg.toFixed(1)} kg</span>
                        `;
                    }
                    drawBodyweightAndStrengthCanvas(bwSeries, trendWeights, ratioPoints);
                }
            };
        }

        function setAnalyticsMuscleFilter(m) {
            analyticsMuscleFilter = m;
            analyticsSelectedPointIdx = null;
            renderAnalyticsView();
        }

        function setAnalyticsTimeframe(tf) {
            analyticsTimeframe = tf;
            analyticsSelectedPointIdx = null;
            renderAnalyticsView();
        }

        function onAnalyticsExerciseChange() {
            analyticsSelectedPointIdx = null;
            renderAnalyticsChartAndBreakdown();
        }

        function onAnalyticsMetricChange() {
            analyticsSelectedPointIdx = null;
            renderAnalyticsChartAndBreakdown();
        }

        function renderAnalyticsChartAndBreakdown() {
            const exName = document.getElementById('analytics-exercise-select')?.value || '__ALL__';
            const metric = document.getElementById('analytics-metric-select')?.value || 'volume';
            const isAllExercises = exName === '__ALL__';

            const overlayBtn = document.getElementById('chart-toggle-overlay');
            if (overlayBtn) {
                const secondaryLabel = metric === 'volume' ? 'Est. 1RM Overlay' : 'Volume Overlay';
                overlayBtn.textContent = `+ ${secondaryLabel}`;
            }

            let cutoffIso = '';
            if (analyticsTimeframe !== 'ALL') {
                const d = new Date();
                const months = analyticsTimeframe === '1M' ? 1 : (analyticsTimeframe === '3M' ? 3 : 6);
                d.setMonth(d.getMonth() - months);
                cutoffIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            }

            const points = [];
            const chronological = [...sessions].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            let runningBestWeight = 0;
            let runningBestE1rm = 0;
            let prevDateMs = null;

            chronological.forEach(sess => {
                const dateMs = parseIsoDateToUtcMs(sess.date);

                if (isAllExercises) {
                    const matchingExs = (sess.exercises || []).filter(e => {
                        if (!Array.isArray(e.sets) || e.sets.length === 0) return false;
                        if (analyticsMuscleFilter === 'ALL') return true;
                        const m = inferExerciseMuscleGroup(e.name, sess.splitName);
                        return m.toLowerCase().includes(analyticsMuscleFilter.toLowerCase());
                    });
                    if (matchingExs.length === 0) return;

                    let topW = 0;
                    let best1RM = 0;
                    let vol = 0;
                    const liftSummaries = [];

                    matchingExs.forEach(ex => {
                        let exVol = 0;
                        ex.sets.forEach(s => {
                            const effW = getEffectiveSetLoad(ex.name, s.weight);
                            const reps = Number(s.reps) || 0;
                            if (effW > topW) topW = effW;
                            const e1 = computeOneRepMax(effW, reps);
                            if (e1 > best1RM) best1RM = e1;
                            const v = effW * reps;
                            vol += v;
                            exVol += v;
                        });
                        liftSummaries.push(`${ex.name} (${Math.round(exVol).toLocaleString()}kg)`);
                    });

                    const isWeightPr = runningBestWeight > 0 && topW > runningBestWeight;
                    const isE1rmPr = runningBestE1rm > 0 && best1RM > runningBestE1rm;
                    if (topW > runningBestWeight) runningBestWeight = topW;
                    if (best1RM > runningBestE1rm) runningBestE1rm = best1RM;

                    if (cutoffIso && (sess.date || '') < cutoffIso) {
                        if (!isNaN(dateMs)) prevDateMs = dateMs;
                        return;
                    }

                    const daysSincePrev = (!isNaN(dateMs) && prevDateMs !== null)
                        ? Math.max(0, Math.round((dateMs - prevDateMs) / 86400000))
                        : null;
                    if (!isNaN(dateMs)) prevDateMs = dateMs;

                    const roundedVol = Math.round(vol);
                    const value = metric === 'topWeight' ? topW : (metric === 'e1rm' ? best1RM : roundedVol);
                    const secondaryValue = metric === 'volume' ? best1RM : roundedVol;

                    points.push({
                        sessionId: sess.id,
                        date: sess.date,
                        dateMs,
                        daysSincePrev,
                        splitName: sess.splitName || 'Session',
                        supersetTag: `${matchingExs.length} lift${matchingExs.length === 1 ? '' : 's'}`,
                        setsText: liftSummaries.join(' • '),
                        setsDetail: [],
                        topWeight: topW,
                        e1rm: best1RM,
                        volume: roundedVol,
                        value,
                        secondaryValue,
                        isWeightPr,
                        isE1rmPr,
                        isAnyPr: isWeightPr || isE1rmPr
                    });
                    return;
                }

                const groupInfo = getSessionExerciseGroupInfo(sess.exercises || []);
                const foundIdx = (sess.exercises || []).findIndex(e => e.name.toLowerCase() === exName.toLowerCase());
                const found = foundIdx !== -1 ? sess.exercises[foundIdx] : null;
                if (!found || !Array.isArray(found.sets) || found.sets.length === 0) return;

                let topW = 0;
                let best1RM = 0;
                let vol = 0;
                const setsDetail = [];
                found.sets.forEach(s => {
                    const effW = getEffectiveSetLoad(exName, s.weight);
                    const reps = Number(s.reps) || 0;
                    if (effW > topW) topW = effW;
                    const e1 = computeOneRepMax(effW, reps);
                    if (e1 > best1RM) best1RM = e1;
                    vol += effW * reps;
                    setsDetail.push({
                        rawWeight: parseFloat(s.weight) || 0,
                        effWeight: effW,
                        reps,
                        isFailure: s.type === 'failure'
                    });
                });

                const isWeightPr = runningBestWeight > 0 && topW > runningBestWeight;
                const isE1rmPr = runningBestE1rm > 0 && best1RM > runningBestE1rm;
                if (topW > runningBestWeight) runningBestWeight = topW;
                if (best1RM > runningBestE1rm) runningBestE1rm = best1RM;

                if (cutoffIso && (sess.date || '') < cutoffIso) {
                    if (!isNaN(dateMs)) prevDateMs = dateMs;
                    return;
                }

                const daysSincePrev = (!isNaN(dateMs) && prevDateMs !== null)
                    ? Math.max(0, Math.round((dateMs - prevDateMs) / 86400000))
                    : null;
                if (!isNaN(dateMs)) prevDateMs = dateMs;

                const gInfo = groupInfo[foundIdx];
                const roundedVol = Math.round(vol);
                const value = metric === 'topWeight' ? topW : (metric === 'volume' ? roundedVol : best1RM);
                const secondaryValue = metric === 'volume' ? best1RM : roundedVol;

                points.push({
                    sessionId: sess.id,
                    date: sess.date,
                    dateMs,
                    daysSincePrev,
                    splitName: sess.splitName || 'Session',
                    supersetTag: gInfo && gInfo.isGrouped ? gInfo.typeLabel : '',
                    setsText: found.sets.map(s => `${s.weight || 0}×${s.reps || 0}${s.type === 'failure' ? '[F]' : ''}`).join(', '),
                    setsDetail,
                    topWeight: topW,
                    e1rm: best1RM,
                    volume: roundedVol,
                    value,
                    secondaryValue,
                    isWeightPr,
                    isE1rmPr,
                    isAnyPr: isWeightPr || isE1rmPr
                });
            });

            // 1. Last vs. Best vs. Next Target Strip
            const targetStrip = document.getElementById('analytics-target-strip');
            if (targetStrip) {
                if (!isAllExercises && exName) {
                    const last = findLastSessionForExercise(exName);
                    const overload = getOverloadTargetForExercise(exName);
                    const matrix = computeExerciseRepMaxMatrix(exName);
                    if (last || matrix.bestWeight > 0) {
                        targetStrip.classList.remove('hidden');
                        const lastSummary = last
                            ? `${Math.max(...last.exercise.sets.map(s => getEffectiveSetLoad(exName, s.weight)))}kg × ${last.exercise.sets.map(s => s.reps || 0).join('/')}`
                            : '—';
                        const bestSummary = matrix.bestWeight > 0
                            ? `${matrix.bestWeight}kg × ${matrix.bestWeightReps}`
                            : '—';
                        const targetSummary = overload
                            ? (overload.primaryMode === 'weight'
                                ? `${overload.nextWeight}kg × ${overload.minReps}`
                                : (overload.primaryMode === 'consolidate'
                                    ? `${overload.topWeight}kg Match`
                                    : `${overload.topWeight}kg × ${overload.repPlan.join('/')}`))
                            : 'Log 1st session';
                        const phaseBadge = overload
                            ? (overload.phase === 'levelup' ? '⬆️ Level Up' : (overload.phase === 'consolidate' ? '⚖️ Consolidate' : '🎯 Build Reps'))
                            : 'Target';

                        targetStrip.innerHTML = `
                            <div class="bg-obsidian/80 border border-slateborder rounded-xl p-2 text-center">
                                <div class="text-[9px] font-bold uppercase text-slate-400">Last Session</div>
                                <div class="font-mono font-extrabold text-[11px] text-white mt-0.5 truncate">${escapeHtml(lastSummary)}</div>
                            </div>
                            <div class="bg-obsidian/80 border border-slateborder rounded-xl p-2 text-center">
                                <div class="text-[9px] font-bold uppercase text-amber-400">All-Time Best</div>
                                <div class="font-mono font-extrabold text-[11px] text-amber-300 mt-0.5 truncate">${escapeHtml(bestSummary)}</div>
                            </div>
                            <div class="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-2 text-center">
                                <div class="text-[9px] font-extrabold uppercase text-emerald-400">${escapeHtml(phaseBadge)}</div>
                                <div class="font-mono font-extrabold text-[11px] text-emerald-300 mt-0.5 truncate">${escapeHtml(targetSummary)}</div>
                            </div>
                        `;
                    } else {
                        targetStrip.classList.add('hidden');
                    }
                } else {
                    targetStrip.classList.add('hidden');
                }
            }

            // 2. Plateau Banner
            const plateauBanner = document.getElementById('analytics-plateau-alert');
            const plateauInfo = !isAllExercises && exName ? detectExercisePlateau(exName) : null;
            if (plateauBanner) {
                if (plateauInfo) {
                    const wasHidden = plateauBanner.classList.contains('hidden');
                    plateauBanner.classList.remove('hidden');
                    if (wasHidden) {
                        plateauBanner.classList.remove('animate-crossfade-in');
                        void plateauBanner.offsetWidth;
                        plateauBanner.classList.add('animate-crossfade-in');
                    }
                    plateauBanner.innerHTML = `
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-extrabold text-amber-300">⚠️ Plateau Alert • 3 Sessions Stalled</span>
                            <span class="font-mono text-[10px] font-bold text-amber-200">Peak e1RM: ${plateauInfo.peak1RM} kg</span>
                        </div>
                        <p class="text-[11px] text-slate-200 leading-snug">
                            Top strength on <strong class="text-white">${escapeHtml(exName)}</strong> hasn't increased over your last 3 workouts (shaded amber on chart). Try a 1-week deload at <strong class="font-mono text-amber-300">${plateauInfo.deloadWeight} kg</strong> (90%) or switch rep ranges.
                        </p>
                    `;
                } else {
                    plateauBanner.classList.add('hidden');
                }
            }

            // 3. Set-by-Set Double Progression Rep-Profile Strip
            const repPanel = document.getElementById('analytics-rep-progression-panel');
            if (repPanel) {
                if (!isAllExercises && points.length > 0) {
                    const meta = getExerciseMeta(exName);
                    const { minReps, maxReps } = parseExerciseRepRange(meta.targetRange);
                    const recentPts = points.slice(-6);
                    repPanel.classList.remove('hidden');
                    repPanel.innerHTML = `
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">📊 Double Progression Rep Profile</span>
                            <span class="font-mono text-[10px] text-slate-400">Target: ${escapeHtml(meta.targetRange || `${minReps}-${maxReps} reps`)}</span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            ${recentPts.map(p => {
                                const chips = (p.setsDetail || []).map(sd => {
                                    const hitCeiling = sd.reps >= maxReps;
                                    const inZone = sd.reps >= minReps;
                                    const tone = sd.isFailure
                                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                                        : (hitCeiling
                                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                            : (inZone ? 'bg-sky-500/15 border-sky-500/40 text-sky-300' : 'bg-slatepanel border-slateborder text-slate-300'));
                                    return `<span class="px-1.5 py-0.5 rounded border font-mono text-[10px] font-extrabold ${tone}">${sd.reps}${sd.isFailure ? 'F' : ''}</span>`;
                                }).join('');
                                return `
                                    <div class="p-2 rounded-lg bg-slatepanel border border-slateborder space-y-1">
                                        <div class="flex items-center justify-between gap-1 text-[10px] font-mono">
                                            <span class="text-slate-400 truncate">${escapeHtml(formatDisplayDate(p.date))}</span>
                                            <span class="font-extrabold text-white shrink-0">${p.topWeight}kg</span>
                                        </div>
                                        <div class="flex items-center gap-1 flex-wrap">${chips}</div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `;
                } else {
                    repPanel.classList.add('hidden');
                }
            }

            // 4. PR Trophy Wall
            const trophyWall = document.getElementById('analytics-pr-trophy-wall');
            if (trophyWall) {
                if (isAllExercises) {
                    const scopeTitle = analyticsMuscleFilter === 'ALL' ? 'All Muscle Groups' : analyticsMuscleFilter;
                    const totalScopeTonnage = points.reduce((acc, p) => acc + p.value, 0);
                    trophyWall.innerHTML = `
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">🏆 ${escapeHtml(scopeTitle)} Summary</span>
                            <span class="font-mono text-[10px] text-slate-400">${points.length} matching session${points.length === 1 ? '' : 's'}</span>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-center">
                            <div class="p-2 rounded-lg bg-slatepanel border border-slateborder">
                                <div class="text-[9px] font-bold uppercase text-slate-400">Cumulative Range Total</div>
                                <div class="font-mono font-extrabold text-xs text-white mt-0.5">${totalScopeTonnage.toLocaleString()} kg</div>
                            </div>
                            <div class="p-2 rounded-lg bg-slatepanel border border-slateborder">
                                <div class="text-[9px] font-bold uppercase text-slate-400">Avg Per Session</div>
                                <div class="font-mono font-extrabold text-xs text-emerald-400 mt-0.5">${points.length > 0 ? Math.round(totalScopeTonnage / points.length).toLocaleString() : 0} kg</div>
                            </div>
                        </div>
                    `;
                } else {
                    const matrix = computeExerciseRepMaxMatrix(exName);
                    const brackets = [1, 3, 5, 8, 10];
                    trophyWall.innerHTML = `
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">🏆 PR Trophy Wall &amp; Rep-Max Matrix</span>
                            <span class="font-mono text-[10px] text-slate-400">All-Time Bests</span>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-center">
                            <div class="p-2 rounded-lg bg-slatepanel border border-slateborder">
                                <div class="text-[9px] font-bold uppercase text-slate-400">Heaviest Load</div>
                                <div class="font-mono font-extrabold text-xs text-white mt-0.5">${matrix.bestWeight > 0 ? `${matrix.bestWeight} kg × ${matrix.bestWeightReps}` : '—'}</div>
                            </div>
                            <div class="p-2 rounded-lg bg-slatepanel border border-slateborder">
                                <div class="text-[9px] font-bold uppercase text-slate-400">Peak Est. 1RM</div>
                                <div class="font-mono font-extrabold text-xs text-emerald-400 mt-0.5">${matrix.bestE1rm > 0 ? `${matrix.bestE1rm} kg` : '—'}</div>
                            </div>
                        </div>
                        <div class="grid grid-cols-5 gap-1.5 pt-0.5 text-center">
                            ${brackets.map(r => `
                                <div class="p-1.5 rounded-lg bg-slatepanel border border-slateborder">
                                    <div class="font-mono text-[9px] font-extrabold text-slate-400">${r}RM</div>
                                    <div class="font-mono text-[11px] font-extrabold ${matrix.bestByReps[r] > 0 ? 'text-amber-300' : 'text-slate-500'} mt-0.5">
                                        ${matrix.bestByReps[r] > 0 ? `${matrix.bestByReps[r]}kg` : '—'}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                }
            }

            // 5. KPI Cards & Session Breakdown
            const bestEl = document.getElementById('stat-best-val');
            const latestEl = document.getElementById('stat-latest-val');
            const deltaEl = document.getElementById('stat-delta-val');
            const countBadge = document.getElementById('analytics-session-count-badge');
            const breakdownEl = document.getElementById('analytics-session-breakdown');

            if (countBadge) countBadge.textContent = `${points.length} session${points.length === 1 ? '' : 's'}`;

            if (points.length === 0) {
                if (bestEl) bestEl.textContent = '—';
                if (latestEl) latestEl.textContent = '—';
                if (deltaEl) deltaEl.textContent = '—';
                if (breakdownEl) {
                    const emptyLabel = isAllExercises
                        ? (analyticsMuscleFilter === 'ALL' ? 'any exercise' : analyticsMuscleFilter)
                        : exName;
                    breakdownEl.innerHTML = `<div class="p-4 rounded-xl bg-obsidian border border-slateborder text-xs text-slate-400 text-center">No logged sessions for ${escapeHtml(emptyLabel)} in this timeframe.</div>`;
                }
            } else {
                const bestVal = Math.max(...points.map(p => p.value));
                const latestVal = points[points.length - 1].value;
                const deltaVal = Math.round((latestVal - points[0].value) * 10) / 10;

                if (bestEl) bestEl.textContent = `${bestVal.toLocaleString()} kg`;
                if (latestEl) latestEl.textContent = `${latestVal.toLocaleString()} kg`;
                if (deltaEl) deltaEl.textContent = `${deltaVal >= 0 ? '+' : ''}${deltaVal.toLocaleString()} kg`;

                if (breakdownEl) {
                    breakdownEl.innerHTML = [...points].reverse().map(p => `
                        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-obsidian border border-slateborder text-xs">
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="font-bold text-white truncate">${escapeHtml(formatDisplayDate(p.date))} • <span class="text-slate-400 font-normal">${escapeHtml(p.splitName)}</span></span>
                                    ${p.isAnyPr ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 font-mono text-[9px] font-extrabold text-amber-300">★ ${p.isWeightPr ? 'LOAD PR' : '1RM PR'}</span>` : ''}
                                    ${p.daysSincePrev !== null ? `<span class="px-1.5 py-0.5 rounded bg-slatecard border border-slateborder font-mono text-[9px] font-bold text-slate-400">+${p.daysSincePrev}d</span>` : ''}
                                    ${p.supersetTag ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 font-mono text-[9px] font-extrabold text-emerald-400">⇄ ${escapeHtml(p.supersetTag)}</span>` : ''}
                                </div>
                                <div class="font-mono text-[11px] text-slate-400 truncate mt-0.5">${escapeHtml(p.setsText)}</div>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <span class="font-mono font-extrabold text-emerald-400">${p.value.toLocaleString()} kg</span>
                                ${p.sessionId ? `<button type="button" onclick="jumpToSessionInHistory('${escapeJsString(p.sessionId)}', '${escapeJsString(p.date)}')" class="px-2 py-1 rounded-lg bg-slatecard hover:bg-slate-800 border border-slateborder text-[10px] font-extrabold text-sky-400 transition" title="Inspect full session in History">History →</button>` : ''}
                            </div>
                        </div>
                    `).join('');
                }
            }

            // 6. Chart Legend
            const legendEl = document.getElementById('analytics-chart-legend');
            if (legendEl) {
                const primaryName = metric === 'topWeight' ? 'Top Load' : (metric === 'e1rm' ? 'Est. 1RM' : 'Volume');
                const secondaryName = metric === 'volume' ? 'Est. 1RM' : 'Volume';
                legendEl.innerHTML = `
                    <div class="flex items-center gap-3 flex-wrap">
                        <span class="inline-flex items-center gap-1 text-slate-300 font-bold">
                            <span class="w-2.5 h-0.5 bg-emerald-500 inline-block"></span> ${primaryName}
                        </span>
                        ${analyticsShowMovingAvg && points.length >= 2 ? `
                            <span class="inline-flex items-center gap-1 text-sky-400 font-bold">
                                <span class="w-2.5 border-t-2 border-dashed border-sky-400 inline-block"></span> 3-Sess Avg
                            </span>
                        ` : ''}
                        ${analyticsShowOverlay && points.length >= 2 ? `
                            <span class="inline-flex items-center gap-1 text-purple-400 font-bold">
                                <span class="w-2.5 border-t-2 border-dotted border-purple-400 inline-block"></span> ${secondaryName}
                            </span>
                        ` : ''}
                    </div>
                    <div class="flex items-center gap-2.5">
                        <span class="inline-flex items-center gap-1 text-amber-400 font-bold">★ PR</span>
                        ${plateauInfo ? `<span class="inline-flex items-center gap-1 text-amber-300/90">▒ Plateau</span>` : ''}
                    </div>
                `;
            }

            const sig = `${analyticsMuscleFilter}|${exName}|${metric}|${analyticsTimeframe}|${analyticsShowOverlay}|${analyticsShowMovingAvg}|${analyticsUseTimeScale}|${points.length}|${points[points.length - 1]?.value || 0}`;
            if (sig !== analyticsLastChartSignature && points.length > 1) {
                analyticsLastChartSignature = sig;
                if (analyticsChartAnimRaf) cancelAnimationFrame(analyticsChartAnimRaf);
                analyticsChartAnimProgress = 0;
                const startT = performance.now();
                const dur = 680;
                const stepAnim = (now) => {
                    const t = Math.min(1, (now - startT) / dur);
                    analyticsChartAnimProgress = 1 - Math.pow(1 - t, 3);
                    drawProgressionCanvasChart(points, analyticsChartAnimProgress, Boolean(plateauInfo));
                    if (t < 1) {
                        analyticsChartAnimRaf = requestAnimationFrame(stepAnim);
                    } else {
                        analyticsChartAnimRaf = null;
                    }
                };
                analyticsChartAnimRaf = requestAnimationFrame(stepAnim);
            } else {
                drawProgressionCanvasChart(points, 1, Boolean(plateauInfo));
            }
        }

        function drawProgressionCanvasChart(points, revealProgress = 1, hasPlateau = false) {
            const canvas = document.getElementById('progression-canvas');
            if (!canvas) return;
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.max(240, rect.width) * dpr;
            canvas.height = Math.max(190, rect.height) * dpr;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            ctx.scale(dpr, dpr);
            const w = rect.width;
            const h = rect.height;
            ctx.clearRect(0, 0, w, h);

            const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent-hex').trim() || '#3b82f6';
            const accentRgbRaw = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || '59 130 246';
            const accentRgbComma = accentRgbRaw.split(/\s+/).join(', ');
            const isLight = document.documentElement.classList.contains('light-theme');
            const metric = document.getElementById('analytics-metric-select')?.value || 'volume';
            const yAxisTitle = metric === 'topWeight'
                ? 'TOP LOAD (KG)'
                : (metric === 'e1rm' ? 'EST. 1RM (KG)' : 'VOLUME (KG)');
            const rightAxisTitle = metric === 'volume' ? 'EST. 1RM' : 'VOLUME';

            if (points.length === 0) {
                ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
                ctx.font = '600 12px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Log sets to unlock progression curve', w / 2, h / 2);
                analyticsRenderedCoords = [];
                return;
            }

            const showRightAxis = analyticsShowOverlay && points.length >= 2;
            const padL = 54;
            const padR = showRightAxis ? 46 : 16;
            const padT = 20;
            const padB = 34;
            const plotW = w - padL - padR;
            const plotH = h - padT - padB;

            const values = points.map(p => p.value);
            const minV = Math.min(...values);
            const maxV = Math.max(...values);
            const span = Math.max(1, maxV - minV);
            const yMin = Math.max(0, minV - span * 0.16);
            const yMax = maxV + span * 0.18;

            const secValues = points.map(p => p.secondaryValue);
            const secMinV = Math.min(...secValues);
            const secMaxV = Math.max(...secValues);
            const secSpan = Math.max(1, secMaxV - secMinV);
            const secYMin = Math.max(0, secMinV - secSpan * 0.16);
            const secYMax = secMaxV + secSpan * 0.18;

            // Grid lines & Left Y-Axis ticks
            ctx.strokeStyle = isLight ? '#e2e8f0' : '#272732';
            ctx.lineWidth = 1;
            ctx.font = '600 9.5px "JetBrains Mono", monospace';
            ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';

            for (let g = 0; g <= 3; g++) {
                const ratio = g / 3;
                const y = padT + plotH * ratio;
                const labelVal = Math.round(yMax - (yMax - yMin) * ratio);
                ctx.beginPath();
                ctx.moveTo(padL, y);
                ctx.lineTo(w - padR, y);
                ctx.stroke();

                ctx.textAlign = 'right';
                ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
                ctx.fillText(String(labelVal), padL - 6, y + 3);

                if (showRightAxis) {
                    const secLabelVal = Math.round(secYMax - (secYMax - secYMin) * ratio);
                    ctx.textAlign = 'left';
                    ctx.fillStyle = isLight ? '#7c3aed' : '#c084fc';
                    ctx.fillText(String(secLabelVal), w - padR + 6, y + 3);
                }
            }

            // Left Axis Label
            ctx.save();
            ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.translate(11, padT + plotH / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText(yAxisTitle, 0, 0);
            ctx.restore();

            // Right Axis Label (when overlay active)
            if (showRightAxis) {
                ctx.save();
                ctx.fillStyle = isLight ? '#7c3aed' : '#c084fc';
                ctx.font = '700 8.5px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.translate(w - 10, padT + plotH / 2);
                ctx.rotate(Math.PI / 2);
                ctx.fillText(rightAxisTitle, 0, 0);
                ctx.restore();
            }

            // X-Axis Label
            ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(analyticsUseTimeScale ? 'TIMELINE (REAL DATE SPACING)' : 'SESSION SEQUENCE', padL + plotW / 2, h - 6);

            // Compute X coordinates (real date spacing vs sequential)
            const validDates = points.map(p => p.dateMs).filter(ms => !isNaN(ms));
            const minDateMs = validDates.length > 0 ? Math.min(...validDates) : 0;
            const maxDateMs = validDates.length > 0 ? Math.max(...validDates) : 0;
            const dateSpanMs = maxDateMs - minDateMs;
            const canUseTimeScale = analyticsUseTimeScale && points.length > 1 && dateSpanMs > 0;

            const movingAvgValues = computeMovingAverageSeries(values, 3);

            analyticsRenderedCoords = points.map((p, idx) => {
                let x;
                if (points.length === 1) {
                    x = padL + plotW / 2;
                } else if (canUseTimeScale && !isNaN(p.dateMs)) {
                    x = padL + ((p.dateMs - minDateMs) / dateSpanMs) * plotW;
                } else {
                    x = padL + (idx / (points.length - 1)) * plotW;
                }
                const y = padT + plotH - ((p.value - yMin) / Math.max(0.01, yMax - yMin)) * plotH;
                const secY = padT + plotH - ((p.secondaryValue - secYMin) / Math.max(0.01, secYMax - secYMin)) * plotH;
                const avgY = padT + plotH - ((movingAvgValues[idx] - yMin) / Math.max(0.01, yMax - yMin)) * plotH;
                return { x, y, secY, avgY, avgVal: movingAvgValues[idx], point: p, idx };
            });

            // Date ticks on X-axis
            if (points.length >= 1) {
                ctx.font = '600 8.5px "JetBrains Mono", monospace';
                ctx.fillStyle = isLight ? '#64748b' : '#71717a';
                const formatShortAxisDate = (iso) => {
                    const p = String(iso || '').split('-');
                    if (p.length !== 3) return iso;
                    const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
                    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                };
                if (points.length === 1) {
                    ctx.textAlign = 'center';
                    ctx.fillText(formatShortAxisDate(points[0].date), padL + plotW / 2, padT + plotH + 13);
                } else {
                    ctx.textAlign = 'left';
                    ctx.fillText(formatShortAxisDate(points[0].date), padL, padT + plotH + 13);
                    if (points.length >= 4) {
                        const midCoord = analyticsRenderedCoords[Math.floor(points.length / 2)];
                        ctx.textAlign = 'center';
                        ctx.fillText(formatShortAxisDate(midCoord.point.date), midCoord.x, padT + plotH + 13);
                    }
                    ctx.textAlign = 'right';
                    ctx.fillText(formatShortAxisDate(points[points.length - 1].date), w - padR, padT + plotH + 13);
                }
            }

            ctx.save();
            const clipWidth = padL + plotW * Math.max(0.02, Math.min(1, revealProgress)) + 10;
            ctx.beginPath();
            ctx.rect(0, 0, clipWidth, h);
            ctx.clip();

            // Shaded Plateau Window (last 3 sessions if stalled)
            if (hasPlateau && analyticsRenderedCoords.length >= 3) {
                const startPlateau = analyticsRenderedCoords[analyticsRenderedCoords.length - 3];
                const endPlateau = analyticsRenderedCoords[analyticsRenderedCoords.length - 1];
                const bandX = Math.max(padL, startPlateau.x - 10);
                const bandW = Math.min(w - padR, endPlateau.x + 10) - bandX;
                if (bandW > 0) {
                    ctx.fillStyle = isLight ? 'rgba(245, 158, 11, 0.12)' : 'rgba(245, 158, 11, 0.14)';
                    ctx.fillRect(bandX, padT, bandW, plotH);
                    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
                    ctx.setLineDash([3, 3]);
                    ctx.strokeRect(bandX, padT, bandW, plotH);
                    ctx.setLineDash([]);
                }
            }

            // Primary Area Gradient Fill
            if (analyticsRenderedCoords.length >= 2) {
                const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
                areaGrad.addColorStop(0, `rgba(${accentRgbComma}, ${isLight ? '0.28' : '0.38'})`);
                areaGrad.addColorStop(0.65, `rgba(${accentRgbComma}, ${isLight ? '0.10' : '0.14'})`);
                areaGrad.addColorStop(1, `rgba(${accentRgbComma}, 0.0)`);

                ctx.fillStyle = areaGrad;
                ctx.beginPath();
                ctx.moveTo(analyticsRenderedCoords[0].x, padT + plotH);
                analyticsRenderedCoords.forEach(pt => ctx.lineTo(pt.x, pt.y));
                ctx.lineTo(analyticsRenderedCoords[analyticsRenderedCoords.length - 1].x, padT + plotH);
                ctx.closePath();
                ctx.fill();
            }

            // Secondary Intensity / Volume Overlay Curve (dotted purple)
            if (showRightAxis) {
                ctx.save();
                ctx.strokeStyle = isLight ? '#7c3aed' : '#c084fc';
                ctx.lineWidth = 2;
                ctx.setLineDash([3, 4]);
                ctx.beginPath();
                analyticsRenderedCoords.forEach((pt, idx) => {
                    if (idx === 0) ctx.moveTo(pt.x, pt.secY);
                    else ctx.lineTo(pt.x, pt.secY);
                });
                ctx.stroke();
                ctx.restore();
            }

            // 3-Session Moving Average Trendline (dashed sky blue)
            if (analyticsShowMovingAvg && analyticsRenderedCoords.length >= 2) {
                ctx.save();
                ctx.strokeStyle = isLight ? '#0284c7' : '#38bdf8';
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 4]);
                ctx.beginPath();
                analyticsRenderedCoords.forEach((pt, idx) => {
                    if (idx === 0) ctx.moveTo(pt.x, pt.avgY);
                    else ctx.lineTo(pt.x, pt.avgY);
                });
                ctx.stroke();
                ctx.restore();
            }

            // Primary Metric Curve
            ctx.save();
            ctx.strokeStyle = accentHex;
            ctx.lineWidth = 3;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.shadowColor = `rgba(${accentRgbComma}, 0.65)`;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            analyticsRenderedCoords.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
            ctx.restore();

            // Data Points & PR Star Milestones
            analyticsRenderedCoords.forEach((pt, idx) => {
                const isSelected = analyticsSelectedPointIdx === idx;
                const isPr = pt.point.isAnyPr;

                if (isPr) {
                    // Gold PR halo & star badge above point
                    ctx.save();
                    ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
                    ctx.beginPath();
                    ctx.arc(pt.x, pt.y, isSelected ? 10 : 8, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.font = 'bold 10px Inter, sans-serif';
                    ctx.fillStyle = '#f59e0b';
                    ctx.textAlign = 'center';
                    ctx.fillText('★', pt.x, Math.max(11, pt.y - 9));
                    ctx.restore();
                }

                ctx.fillStyle = isSelected ? '#f59e0b' : (isPr ? '#fbbf24' : (isLight ? '#ffffff' : '#09090b'));
                ctx.strokeStyle = isSelected ? '#ffffff' : (isPr ? '#f59e0b' : accentHex);
                ctx.lineWidth = isSelected ? 3 : 2.5;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, isSelected ? 6.5 : (isPr ? 5.2 : 4.2), 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
            ctx.restore();

            canvas.onclick = (evt) => {
                const cRect = canvas.getBoundingClientRect();
                const cx = evt.clientX - cRect.left;
                const cy = evt.clientY - cRect.top;
                let closest = null;
                let minDist = 28;
                analyticsRenderedCoords.forEach(item => {
                    const d = Math.hypot(item.x - cx, item.y - cy);
                    if (d < minDist) {
                        minDist = d;
                        closest = item;
                    }
                });
                if (closest) {
                    analyticsSelectedPointIdx = closest.idx;
                    const bar = document.getElementById('analytics-inspect-bar');
                    if (bar) {
                        const prBadge = closest.point.isAnyPr
                            ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-[9px] font-mono font-extrabold text-amber-300 shrink-0">★ PR</span>`
                            : '';
                        const gapText = closest.point.daysSincePrev !== null ? ` (+${closest.point.daysSincePrev}d)` : '';
                        const secSummary = metric === 'volume'
                            ? `e1RM ${closest.point.e1rm}kg`
                            : `Vol ${closest.point.volume.toLocaleString()}kg`;
                        const jumpBtn = closest.point.sessionId
                            ? `<button type="button" onclick="jumpToSessionInHistory('${escapeJsString(closest.point.sessionId)}', '${escapeJsString(closest.point.date)}')" class="px-2 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[10px] font-extrabold text-emerald-400 shrink-0 transition">View in History →</button>`
                            : '';
                        bar.innerHTML = `
                            <div class="flex items-center gap-1.5 min-w-0">
                                ${prBadge}
                                <span class="text-white font-bold truncate">${escapeHtml(formatDisplayDate(closest.point.date))}${gapText} • ${escapeHtml(closest.point.setsText)}</span>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <span class="font-mono font-extrabold text-emerald-400">${closest.point.value.toLocaleString()} kg <span class="text-slate-400 font-normal">(${secSummary})</span></span>
                                ${jumpBtn}
                            </div>
                        `;
                    }
                    drawProgressionCanvasChart(points, 1, hasPlateau);
                }
            };
        }

        function renderWeeklyMuscleVolume() {
            const container = document.getElementById('weekly-muscle-volume-container');
            const badge = document.getElementById('weekly-volume-total-badge');
            if (!container) return;

            const [minTarget, maxTarget] = (weeklyVolumeTargetRange || '10-20').split('-').map(n => parseInt(n, 10) || 10);

            const cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - 7);
            const cutoffIso = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;

            const counts = {};
            const tonnage = {};
            let totalSets = 0;
            sessions.forEach(sess => {
                if ((sess.date || '') < cutoffIso) return;
                (sess.exercises || []).forEach(ex => {
                    const muscle = inferExerciseMuscleGroup(ex.name, sess.splitName) || 'General';
                    const sCount = (ex.sets || []).length;
                    counts[muscle] = (counts[muscle] || 0) + sCount;
                    totalSets += sCount;

                    let exVol = 0;
                    (ex.sets || []).forEach(s => {
                        exVol += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                    });
                    tonnage[muscle] = (tonnage[muscle] || 0) + exVol;
                });
            });

            if (badge) badge.textContent = `${totalSets} sets`;

            const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
            if (entries.length === 0) {
                container.innerHTML = `<div class="text-xs text-slate-400 text-center py-2">No sets logged in the past 7 days.</div>`;
                return;
            }

            const scaleMax = Math.max(maxTarget + 4, ...entries.map(e => e[1]));
            const minZonePct = Math.round((minTarget / scaleMax) * 100);
            const maxZonePct = Math.round((maxTarget / scaleMax) * 100);

            container.innerHTML = entries.map(([muscle, count]) => {
                const pct = Math.min(100, Math.round((count / scaleMax) * 100));
                const muscleKg = Math.round(tonnage[muscle] || 0);
                const inOptimal = count >= minTarget && count <= maxTarget;
                const overMax = count > maxTarget;

                const statusBadge = overMax
                    ? `<span class="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono text-[9px] font-extrabold">HIGH (${count}/${maxTarget})</span>`
                    : (inOptimal
                        ? `<span class="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[9px] font-extrabold">IN ZONE ✓</span>`
                        : `<span class="px-1.5 py-0.2 rounded bg-slatecard text-slate-400 font-mono text-[9px] font-bold">-${minTarget - count} to min</span>`);

                const barColor = overMax ? 'bg-amber-400' : (inOptimal ? 'bg-emerald-500' : 'bg-sky-400');

                return `
                    <div class="space-y-1">
                        <div class="flex items-center justify-between gap-2 text-xs">
                            <div class="flex items-center gap-1.5 min-w-0">
                                <span class="font-bold text-white truncate">${escapeHtml(muscle)}</span>
                                ${statusBadge}
                            </div>
                            <span class="font-mono font-extrabold text-emerald-400 shrink-0">${count} sets <span class="text-slate-400 font-normal">(${muscleKg.toLocaleString()}kg)</span></span>
                        </div>
                        <div class="relative w-full h-2.5 rounded-full bg-obsidian border border-slateborder overflow-hidden">
                            <!-- Target Hypertrophy Band Marker -->
                            <div class="absolute inset-y-0 bg-emerald-500/15 border-x border-emerald-500/40 pointer-events-none" style="left: ${minZonePct}%; width: ${Math.max(4, maxZonePct - minZonePct)}%;"></div>
                            <div class="relative h-full ${barColor} rounded-full transition-all duration-300" style="width: ${pct}%;"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // =====================================================================
        // HISTORY TAB & DELETE CONFIRMATION
        // =====================================================================
        function jumpToSessionInHistory(sessionId, isoDate) {
            if (!sessionId) return;
            historySelectedDate = null;
            historyMuscleFilter = 'ALL';
            const searchInput = document.getElementById('history-search-input');
            if (searchInput) searchInput.value = '';
            if (isoDate) {
                const parts = String(isoDate).split('-');
                if (parts.length === 3) {
                    historyCalendarCursor = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
                }
            }
            historyExpandedSessionIds.add(sessionId);
            justToggledHistorySessionId = sessionId;
            triggerHaptic(12);
            switchTab('history');
            requestAnimationFrame(() => {
                const cardEl = document.querySelector(`[data-history-session-id="${CSS.escape(sessionId)}"]`);
                if (cardEl) {
                    cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });
        }

        function computeMuscleRecoveryStatus() {
            const trackedMuscles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps'];
            const todayIso = getTodayIsoDate();
            const todayMs = parseIsoDateToUtcMs(todayIso);
            const lastTrainedMap = {};

            sessions.forEach(sess => {
                if (!sess.date) return;
                (sess.exercises || []).forEach(ex => {
                    const m = inferExerciseMuscleGroup(ex.name, sess.splitName);
                    const matched = trackedMuscles.find(tm => tm.toLowerCase() === (m || '').toLowerCase());
                    if (matched && (!lastTrainedMap[matched] || sess.date > lastTrainedMap[matched])) {
                        lastTrainedMap[matched] = sess.date;
                    }
                });
            });

            return trackedMuscles.map(muscle => {
                const lastIso = lastTrainedMap[muscle] || null;
                if (!lastIso || isNaN(todayMs)) {
                    return { muscle, daysAgo: null, label: 'Untracked', tone: 'neutral' };
                }
                const lastMs = parseIsoDateToUtcMs(lastIso);
                const daysAgo = Math.max(0, Math.round((todayMs - lastMs) / 86400000));
                let label = daysAgo === 0 ? 'Today' : (daysAgo === 1 ? '1d ago' : `${daysAgo}d ago`);
                let tone = daysAgo <= 1 ? 'recovering' : (daysAgo >= 4 ? 'ready' : 'fresh');
                return { muscle, daysAgo, label, tone };
            });
        }
        function changeHistoryCalendarMonth(delta) {
            historyCalendarCursor.setMonth(historyCalendarCursor.getMonth() + delta);
            renderHistoryView();
        }

        function toggleHistoryCalendarDateFilter(isoDate) {
            historySelectedDate = historySelectedDate === isoDate ? null : isoDate;
            renderHistoryView();
        }

        function setHistoryMuscleFilter(muscle) {
            historyMuscleFilter = muscle;
            renderHistoryView();
        }

        function toggleHistorySessionExercises(sessionId) {
            if (historyExpandedSessionIds.has(sessionId)) {
                historyExpandedSessionIds.delete(sessionId);
            } else {
                historyExpandedSessionIds.add(sessionId);
            }
            justToggledHistorySessionId = sessionId;
            triggerHaptic(10);
            renderHistoryView();
        }

        function renderHistoryView() {
            const monthLabel = document.getElementById('history-calendar-month-label');
            const calGrid = document.getElementById('history-calendar-grid');
            const streakSub = document.getElementById('history-streak-subtitle');
            const countLabel = document.getElementById('history-count-label');
            const pillsEl = document.getElementById('history-muscle-filter-pills');
            const listEl = document.getElementById('history-list-container');

            const year = historyCalendarCursor.getFullYear();
            const month = historyCalendarCursor.getMonth();
            if (monthLabel) {
                monthLabel.textContent = historyCalendarCursor.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
            }

            const sessionDatesSet = new Set(sessions.map(s => s.date).filter(Boolean));
            const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
            const monthSessionsCount = sessions.filter(s => (s.date || '').startsWith(monthPrefix)).length;
            const streak = computeTrainingStreakStats();

            if (streakSub) {
                streakSub.textContent = `${streak.last7Count} active days this week • ${monthSessionsCount} sessions this month`;
            }

            if (calGrid) {
                const firstDay = new Date(year, month, 1).getDay();
                const offset = (firstDay + 6) % 7;
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const headers = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d =>
                    `<div class="text-center text-[10px] font-mono font-bold text-slate-500">${d}</div>`
                ).join('');

                const cells = [];
                for (let b = 0; b < offset; b++) cells.push('<div></div>');
                for (let d = 1; d <= daysInMonth; d++) {
                    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                    const trained = sessionDatesSet.has(iso);
                    const selected = historySelectedDate === iso;
                    cells.push(`
                        <button type="button" onclick="toggleHistoryCalendarDateFilter('${iso}')"
                            class="h-8 rounded-lg font-mono text-xs font-extrabold transition ${
                                selected
                                    ? 'bg-amber-400 text-obsidian ring-2 ring-amber-300'
                                    : (trained ? 'bg-emerald-500 text-obsidian' : 'bg-obsidian/70 text-slate-400 hover:bg-slatecard')
                            }">
                            ${d}
                        </button>
                    `);
                }

                calGrid.innerHTML = `
                    <div class="grid grid-cols-7 gap-1">${headers}</div>
                    <div class="grid grid-cols-7 gap-1">${cells.join('')}</div>
                    ${historySelectedDate ? `<div class="pt-1 text-right"><button type="button" onclick="toggleHistoryCalendarDateFilter('${historySelectedDate}')" class="text-[11px] font-bold text-amber-400 underline">Clear date filter (${escapeHtml(formatDisplayDate(historySelectedDate))})</button></div>` : ''}
                `;
            }

            const recoveryStrip = document.getElementById('history-muscle-recovery-strip');
            if (recoveryStrip) {
                const recStats = computeMuscleRecoveryStatus();
                recoveryStrip.innerHTML = `
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Muscle Recovery &amp; Freshness</span>
                        <span class="text-[9px] font-mono text-slate-500">Tap to filter</span>
                    </div>
                    <div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                        ${recStats.map(item => {
                            const pillCls = item.tone === 'recovering'
                                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                : (item.tone === 'ready'
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                    : (item.tone === 'fresh'
                                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                                        : 'bg-obsidian/70 border-slateborder text-slate-400'));
                            return `
                                <button type="button" onclick="setHistoryMuscleFilter('${item.muscle}')" class="p-1.5 rounded-xl border text-center transition ${pillCls}">
                                    <div class="text-[10px] font-extrabold text-white truncate">${escapeHtml(item.muscle)}</div>
                                    <div class="font-mono text-[10px] font-bold mt-0.5">${escapeHtml(item.label)}</div>
                                </button>
                            `;
                        }).join('')}
                    </div>
                `;
            }

            const muscles = ['ALL', 'Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps'];
            if (pillsEl) {
                pillsEl.innerHTML = muscles.map(m => {
                    const active = historyMuscleFilter === m;
                    return `<button type="button" onclick="setHistoryMuscleFilter('${m}')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 transition ${active ? 'bg-emerald-500 text-obsidian' : 'bg-slatecard border border-slateborder text-slate-300'}">${m === 'ALL' ? 'All Splits' : m}</button>`;
                }).join('');
            }

            const query = (document.getElementById('history-search-input')?.value || '').trim().toLowerCase();
            const sorted = [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            const filtered = sorted.filter(sess => {
                if (historySelectedDate && sess.date !== historySelectedDate) return false;
                if (historyMuscleFilter !== 'ALL') {
                    const hasMuscle = (sess.exercises || []).some(ex =>
                        inferExerciseMuscleGroup(ex.name, sess.splitName).toLowerCase().includes(historyMuscleFilter.toLowerCase())
                    );
                    if (!hasMuscle) return false;
                }
                if (!query) return true;
                const matchSplit = (sess.splitName || '').toLowerCase().includes(query);
                const matchNotes = (sess.notes || '').toLowerCase().includes(query);
                const matchEx = (sess.exercises || []).some(e => e.name.toLowerCase().includes(query));
                return matchSplit || matchNotes || matchEx;
            });

            if (countLabel) {
                countLabel.textContent = `${filtered.length} session${filtered.length === 1 ? '' : 's'} shown`;
            }

            if (!listEl) return;
            if (filtered.length === 0) {
                listEl.innerHTML = `<div class="p-6 rounded-2xl bg-obsidian border border-slateborder text-xs text-slate-400 text-center">No workouts found matching your filters.</div>`;
                return;
            }

            listEl.innerHTML = filtered.map(sess => {
                let vol = 0;
                let setsCount = 0;
                (sess.exercises || []).forEach(ex => {
                    (ex.sets || []).forEach(s => {
                        setsCount++;
                        vol += getEffectiveSetLoad(ex.name, s.weight) * (Number(s.reps) || 0);
                    });
                });

                const exList = sess.exercises || [];
                const isExpanded = historyExpandedSessionIds.has(sess.id);
                const isAnimatingThisHistoryCard = justToggledHistorySessionId === sess.id;
                const historyDrawerInitialClass = isAnimatingThisHistoryCard
                    ? (isExpanded ? '' : 'is-open')
                    : (isExpanded ? 'is-open' : '');
                const groupInfo = getSessionExerciseGroupInfo(exList);
                const exerciseBlocksHtml = [];

                const renderSingleExerciseDetailHtml = (ex, isInsideCombo = false) => {
                    let exVol = 0;
                    const setChipsHtml = (ex.sets || []).map((s, sIdx) => {
                        const effW = getEffectiveSetLoad(ex.name, s.weight);
                        const reps = Number(s.reps) || 0;
                        exVol += effW * reps;
                        const isFailure = s.type === 'failure';
                        const setBadge = isFailure ? 'F' : `S${sIdx + 1}`;
                        const rpePart = s.rpe !== '' && s.rpe !== undefined && s.rpe !== null ? ` @${escapeHtml(String(s.rpe))}` : '';
                        const chipTone = isFailure
                            ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                            : 'bg-slatepanel border-slateborder/80 text-slate-200';
                        return `<span class="px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold ${chipTone}"><span class="text-slate-400">${setBadge}:</span> ${effW}kg × ${reps}${rpePart}</span>`;
                    }).join('');

                    return `
                        <div class="${isInsideCombo ? 'py-1.5 first:pt-0 last:pb-0' : 'p-2.5 rounded-xl bg-obsidian/70 border border-slateborder/80'} space-y-1.5">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-xs font-extrabold text-white truncate">${escapeHtml(ex.name)}</span>
                                <span class="font-mono text-[10px] font-extrabold text-emerald-400 shrink-0">${Math.round(exVol).toLocaleString()} kg</span>
                            </div>
                            <div class="flex flex-wrap gap-1">${setChipsHtml}</div>
                        </div>
                    `;
                };

                let idx = 0;
                while (idx < exList.length) {
                    const info = groupInfo[idx];
                    if (info && info.isGrouped && info.groupId) {
                        const members = [];
                        while (idx < exList.length && groupInfo[idx]?.groupId === info.groupId) {
                            members.push(exList[idx]);
                            idx++;
                        }
                        if (members.length >= 2) {
                            let comboVol = 0;
                            members.forEach(m => {
                                (m.sets || []).forEach(s => {
                                    comboVol += getEffectiveSetLoad(m.name, s.weight) * (Number(s.reps) || 0);
                                });
                            });
                            exerciseBlocksHtml.push(`
                                <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 space-y-1.5">
                                    <div class="flex items-center justify-between gap-2 pb-1 border-b border-emerald-500/30">
                                        <span class="font-mono text-[10px] font-extrabold text-emerald-400">⇄ ${escapeHtml(info.typeLabel)} (${members.length} PAIRED)</span>
                                        <span class="font-mono text-[10px] font-extrabold text-emerald-300">Combo: ${Math.round(comboVol).toLocaleString()} kg</span>
                                    </div>
                                    <div class="divide-y divide-emerald-500/20">
                                        ${members.map(m => renderSingleExerciseDetailHtml(m, true)).join('')}
                                    </div>
                                </div>
                            `);
                            continue;
                        }
                    }
                    exerciseBlocksHtml.push(renderSingleExerciseDetailHtml(exList[idx], false));
                    idx++;
                }

                const hasNotes = Boolean((sess.notes || '').trim());

                return `
                    <div data-history-session-id="${escapeHtml(sess.id)}" onclick="toggleHistorySessionExercises('${escapeJsString(sess.id)}')" class="p-3.5 rounded-2xl bg-slatepanel hover:bg-slatecard/80 border border-slateborder border-l-4 border-l-emerald-500 cursor-pointer space-y-2.5 shadow-sm transition">
                        <div class="space-y-2">
                            <div class="min-w-0">
                                <div class="flex items-center justify-between gap-2">
                                    <span class="text-sm font-extrabold text-white truncate">${escapeHtml(sess.splitName || 'Workout Session')}</span>
                                    <span class="px-1.5 py-0.5 rounded bg-slatecard border border-slateborder font-mono text-[10px] font-bold text-slate-300 shrink-0 inline-flex items-center gap-1">${exList.length} lift${exList.length === 1 ? '' : 's'} <span class="inline-block transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}">▼</span></span>
                                </div>
                                <div class="text-[11px] font-mono text-slate-400 mt-0.5">${escapeHtml(formatDisplayDate(sess.date))} • ${setsCount} sets • ${Math.round(vol).toLocaleString()} kg</div>
                            </div>
                            <div class="grid grid-cols-4 gap-1.5" onclick="event.stopPropagation()">
                                <button type="button" onclick="openEditHistorySessionModal('${escapeJsString(sess.id)}')" class="py-1.5 px-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-[11px] font-extrabold text-sky-400 text-center">Edit</button>
                                <button type="button" onclick="openEditHistorySessionNotesModal('${escapeJsString(sess.id)}')" class="py-1.5 px-2 rounded-lg bg-slatecard hover:bg-slate-800 border border-slateborder text-[11px] font-extrabold text-center ${hasNotes ? 'text-sky-400' : 'text-slate-300'}">${hasNotes ? 'Note' : '+ Note'}</button>
                                <button type="button" onclick="openHistorySessionReceipt('${escapeJsString(sess.id)}')" class="py-1.5 px-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-[11px] font-extrabold text-emerald-400 text-center">Receipt</button>
                                <button type="button" onclick="deleteHistorySession('${escapeJsString(sess.id)}')" class="py-1.5 px-2 rounded-lg bg-slatecard hover:bg-rose-500/20 border border-slateborder text-[11px] font-extrabold text-slate-400 hover:text-rose-300 text-center">Delete</button>
                            </div>
                        </div>
                        <div data-history-drawer-id="${escapeHtml(sess.id)}" class="smooth-accordion-drawer ${historyDrawerInitialClass}">
                            <div class="smooth-accordion-inner space-y-2">
                                ${exerciseBlocksHtml.join('')}
                            </div>
                        </div>
                        ${hasNotes ? `<div class="px-2.5 py-1.5 rounded-xl bg-slatecard/70 border border-slateborder/80 text-[11px] text-slate-300"><span class="font-bold text-slate-400">Note:</span> ${escapeHtml(sess.notes)}</div>` : ''}
                    </div>
                `;
            }).join('');

            renderTimeTravelDiff();
            if (justToggledHistorySessionId) {
                const toggledId = justToggledHistorySessionId;
                justToggledHistorySessionId = null;
                const targetDrawer = listEl.querySelector(`[data-history-drawer-id="${CSS.escape(toggledId)}"]`);
                if (targetDrawer) {
                    const shouldBeOpen = historyExpandedSessionIds.has(toggledId);
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            targetDrawer.classList.toggle('is-open', shouldBeOpen);
                        });
                    });
                }
            }
        }

        function openEditHistorySessionNotesModal(sessionId) {
            const sess = sessions.find(s => String(s.id) === String(sessionId));
            if (!sess) return;
            openModal(`
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="text-base font-extrabold text-white">Session Notes</h3>
                            <p class="text-xs text-slate-400">${escapeHtml(sess.splitName || 'Workout Session')} • ${escapeHtml(formatDisplayDate(sess.date))}</p>
                        </div>
                        <button type="button" onclick="closeModal()" class="text-xs font-bold text-slate-400 hover:text-white px-2 py-1">✕</button>
                    </div>
                    <textarea id="history-session-notes-textarea" rows="4" placeholder="Add notes about how the session felt, form cues, energy, or adjustments..." class="w-full p-3 rounded-xl bg-obsidian border border-slateborder text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500">${escapeHtml(sess.notes || '')}</textarea>
                    <div class="flex items-center justify-end gap-2 pt-1">
                        <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Cancel</button>
                        <button type="button" onclick="saveHistorySessionNotes('${escapeJsString(sessionId)}')" class="px-4 py-2 rounded-xl bg-emerald-500 text-obsidian text-xs font-extrabold">Save Note</button>
                    </div>
                </div>
            `);
        }

        function saveHistorySessionNotes(sessionId) {
            const sess = sessions.find(s => String(s.id) === String(sessionId));
            if (!sess) return;
            const val = document.getElementById('history-session-notes-textarea')?.value || '';
            sess.notes = val.trim();
            saveSessionsToStorage();
            closeModal();
            renderHistoryView();
        }

        // =====================================================================
        // FULL PAST SESSION EDITOR MODAL
        // =====================================================================
        let historySessionDraft = null;

        function openEditHistorySessionModal(sessionId) {
            const sess = sessions.find(s => String(s.id) === String(sessionId));
            if (!sess) return;
            historySessionDraft = JSON.parse(JSON.stringify(sess));
            if (!Array.isArray(historySessionDraft.exercises)) {
                historySessionDraft.exercises = [];
            }
            historySessionDraft.exercises.forEach(ex => {
                if (!Array.isArray(ex.sets)) ex.sets = [];
                ex.sets.forEach(s => {
                    if (!s.type) s.type = 'normal';
                });
            });
            renderEditHistorySessionModal();
        }

        function syncHistoryDraftTopFields() {
            if (!historySessionDraft) return;
            const splitInput = document.getElementById('edit-hist-split-name');
            const dateInput = document.getElementById('edit-hist-date');
            const durInput = document.getElementById('edit-hist-duration');
            const notesInput = document.getElementById('edit-hist-notes');
            if (splitInput) historySessionDraft.splitName = splitInput.value;
            if (dateInput && dateInput.value) historySessionDraft.date = dateInput.value;
            if (durInput) {
                const d = parseInt(durInput.value, 10);
                historySessionDraft.durationMin = !isNaN(d) && d > 0 ? d : 45;
            }
            if (notesInput) historySessionDraft.notes = notesInput.value;
        }

        function updateHistoryDraftSetField(exIdx, setIdx, field, rawVal) {
            if (!historySessionDraft?.exercises?.[exIdx]?.sets?.[setIdx]) return;
            const set = historySessionDraft.exercises[exIdx].sets[setIdx];
            if (rawVal === '' || rawVal === null || rawVal === undefined) {
                set[field] = '';
            } else {
                const num = parseFloat(rawVal);
                if (!isNaN(num)) {
                    set[field] = field === 'reps' ? Math.max(0, Math.round(num)) : Math.max(0, num);
                }
            }
            const loadEl = document.getElementById(`edit-hist-load-${exIdx}-${setIdx}`);
            if (loadEl) {
                const exName = historySessionDraft.exercises[exIdx].name;
                const effW = getEffectiveSetLoad(exName, set.weight);
                const r = Number(set.reps) || 0;
                loadEl.textContent = `Load: ${effW}kg • Vol: ${Math.round(effW * r).toLocaleString()}kg`;
            }
        }

        function toggleHistoryDraftSetFailure(exIdx, setIdx) {
            if (!historySessionDraft?.exercises?.[exIdx]?.sets?.[setIdx]) return;
            syncHistoryDraftTopFields();
            const set = historySessionDraft.exercises[exIdx].sets[setIdx];
            set.type = set.type === 'failure' ? 'normal' : 'failure';
            triggerHaptic(12);
            renderEditHistorySessionModal();
        }

        function addSetToHistoryDraftExercise(exIdx) {
            if (!historySessionDraft?.exercises?.[exIdx]) return;
            syncHistoryDraftTopFields();
            const sets = historySessionDraft.exercises[exIdx].sets;
            const last = sets[sets.length - 1] || { weight: '', reps: '', rpe: '', type: 'normal' };
            sets.push({
                weight: last.weight !== undefined ? last.weight : '',
                reps: last.reps !== undefined ? last.reps : '',
                rpe: last.rpe !== undefined ? last.rpe : '',
                type: 'normal'
            });
            triggerHaptic(10);
            renderEditHistorySessionModal();
        }

        function removeSetFromHistoryDraftExercise(exIdx, setIdx) {
            if (!historySessionDraft?.exercises?.[exIdx]) return;
            syncHistoryDraftTopFields();
            const sets = historySessionDraft.exercises[exIdx].sets;
            if (sets.length <= 1) {
                showToast('At least 1 set required (or remove lift)');
                return;
            }
            sets.splice(setIdx, 1);
            triggerHaptic(10);
            renderEditHistorySessionModal();
        }

        function moveHistoryDraftExercise(exIdx, dir) {
            if (!historySessionDraft?.exercises) return;
            syncHistoryDraftTopFields();
            const targetIdx = exIdx + dir;
            if (targetIdx < 0 || targetIdx >= historySessionDraft.exercises.length) return;
            const [moved] = historySessionDraft.exercises.splice(exIdx, 1);
            historySessionDraft.exercises.splice(targetIdx, 0, moved);
            triggerHaptic(10);
            renderEditHistorySessionModal();
        }

        function removeExerciseFromHistoryDraft(exIdx) {
            if (!historySessionDraft?.exercises?.[exIdx]) return;
            syncHistoryDraftTopFields();
            const removed = historySessionDraft.exercises[exIdx];
            historySessionDraft.exercises.splice(exIdx, 1);
            if (removed.supersetGroup) {
                const left = historySessionDraft.exercises.filter(e => e.supersetGroup === removed.supersetGroup);
                if (left.length < 2) left.forEach(e => { e.supersetGroup = null; });
            }
            triggerHaptic(12);
            renderEditHistorySessionModal();
        }

        function toggleHistoryDraftSupersetNext(exIdx) {
            if (!historySessionDraft?.exercises?.[exIdx] || !historySessionDraft?.exercises?.[exIdx + 1]) return;
            syncHistoryDraftTopFields();
            const curr = historySessionDraft.exercises[exIdx];
            const next = historySessionDraft.exercises[exIdx + 1];
            if (curr.supersetGroup && curr.supersetGroup === next.supersetGroup) {
                next.supersetGroup = null;
                const left = historySessionDraft.exercises.filter(e => e.supersetGroup === curr.supersetGroup);
                if (left.length < 2) curr.supersetGroup = null;
            } else {
                const gid = curr.supersetGroup || next.supersetGroup || `ss_${Date.now()}`;
                curr.supersetGroup = gid;
                next.supersetGroup = gid;
            }
            triggerHaptic(12);
            renderEditHistorySessionModal();
        }

        function addExerciseToHistoryDraft() {
            if (!historySessionDraft) return;
            syncHistoryDraftTopFields();
            const sel = document.getElementById('edit-hist-add-ex-select');
            const exName = sel?.value;
            if (!exName) return;
            const seeded = buildExerciseEntryFromHistory(exName, 3);
            historySessionDraft.exercises.push({
                name: seeded.name,
                supersetGroup: null,
                sets: seeded.sets.map(s => ({
                    weight: s.weight,
                    reps: s.reps,
                    rpe: s.rpe || '',
                    type: 'normal'
                }))
            });
            triggerHaptic(12);
            renderEditHistorySessionModal();
        }

        function renderEditHistorySessionModal() {
            if (!historySessionDraft) return;
            const draft = historySessionDraft;
            const exList = draft.exercises || [];

            const exercisesHtml = exList.length > 0
                ? exList.map((ex, exIdx) => {
                    const modeHint = getExerciseInputModeLabel(ex.name);
                    const isLinkedNext = Boolean(ex.supersetGroup && exList[exIdx + 1]?.supersetGroup === ex.supersetGroup);
                    const setsHtml = (ex.sets || []).map((s, setIdx) => {
                        const isFailure = s.type === 'failure';
                        const effW = getEffectiveSetLoad(ex.name, s.weight);
                        const r = Number(s.reps) || 0;
                        return `
                            <div class="p-2 rounded-xl bg-slatepanel border ${isFailure ? 'border-rose-500/50' : 'border-slateborder'} space-y-1">
                                <div class="flex items-center gap-1.5">
                                    <button type="button" onclick="toggleHistoryDraftSetFailure(${exIdx}, ${setIdx})" title="Toggle Failure [F]"
                                        class="w-7 h-8 rounded-lg border font-mono font-extrabold text-xs flex items-center justify-center shrink-0 ${isFailure ? 'bg-rose-500/20 border-rose-500/60 text-rose-400' : 'bg-slatecard border-slateborder text-slate-300'}">
                                        ${isFailure ? 'F' : setIdx + 1}
                                    </button>
                                    <div class="flex-1 flex items-center bg-obsidian border border-slateborder rounded-lg px-2 h-8">
                                        <input type="number" step="0.25" value="${s.weight !== '' && s.weight !== undefined ? escapeHtml(String(s.weight)) : ''}"
                                            oninput="updateHistoryDraftSetField(${exIdx}, ${setIdx}, 'weight', this.value)"
                                            placeholder="0"
                                            class="w-full bg-transparent font-mono font-extrabold text-xs text-white focus:outline-none">
                                        <span class="text-[10px] font-mono text-slate-400 ml-1">kg</span>
                                    </div>
                                    <div class="flex-1 flex items-center bg-obsidian border border-slateborder rounded-lg px-2 h-8">
                                        <input type="number" step="1" value="${s.reps !== '' && s.reps !== undefined ? escapeHtml(String(s.reps)) : ''}"
                                            oninput="updateHistoryDraftSetField(${exIdx}, ${setIdx}, 'reps', this.value)"
                                            placeholder="0"
                                            class="w-full bg-transparent font-mono font-extrabold text-xs text-white focus:outline-none">
                                        <span class="text-[10px] font-mono text-slate-400 ml-1">reps</span>
                                    </div>
                                    ${userSettings.showRpe ? `
                                        <div class="w-14 flex items-center bg-obsidian border border-slateborder rounded-lg px-1.5 h-8">
                                            <input type="number" step="0.5" value="${s.rpe !== '' && s.rpe !== undefined ? escapeHtml(String(s.rpe)) : ''}"
                                                oninput="updateHistoryDraftSetField(${exIdx}, ${setIdx}, 'rpe', this.value)"
                                                placeholder="RPE"
                                                class="w-full bg-transparent font-mono font-extrabold text-xs text-white focus:outline-none">
                                        </div>
                                    ` : ''}
                                    <button type="button" onclick="removeSetFromHistoryDraftExercise(${exIdx}, ${setIdx})" class="w-7 h-8 rounded-lg text-slate-500 hover:text-rose-400 text-xs font-bold flex items-center justify-center shrink-0" title="Remove set">✕</button>
                                </div>
                                <div id="edit-hist-load-${exIdx}-${setIdx}" class="pl-8 text-[10px] font-mono text-slate-400">
                                    Load: ${effW}kg • Vol: ${Math.round(effW * r).toLocaleString()}kg
                                </div>
                            </div>
                        `;
                    }).join('');

                    return `
                        <div class="p-3 rounded-2xl bg-obsidian/80 border ${ex.supersetGroup ? 'border-emerald-500/50' : 'border-slateborder'} space-y-2">
                            <div class="flex items-start justify-between gap-2">
                                <div class="min-w-0">
                                    <div class="flex items-center gap-1.5 flex-wrap">
                                        <span class="text-xs font-extrabold text-white truncate">${escapeHtml(ex.name)}</span>
                                        ${ex.supersetGroup ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[9px] font-extrabold">⇄ SUPERSET</span>` : ''}
                                    </div>
                                    ${modeHint ? `<div class="text-[10px] font-mono text-emerald-400 mt-0.5">${escapeHtml(modeHint)}</div>` : ''}
                                </div>
                                <div class="flex items-center gap-1 shrink-0">
                                    <button type="button" onclick="moveHistoryDraftExercise(${exIdx}, -1)" ${exIdx === 0 ? 'disabled' : ''} class="w-7 h-7 rounded-lg bg-slatecard border border-slateborder text-[10px] font-bold text-slate-300 disabled:opacity-30" title="Move Up">▲</button>
                                    <button type="button" onclick="moveHistoryDraftExercise(${exIdx}, 1)" ${exIdx === exList.length - 1 ? 'disabled' : ''} class="w-7 h-7 rounded-lg bg-slatecard border border-slateborder text-[10px] font-bold text-slate-300 disabled:opacity-30" title="Move Down">▼</button>
                                    <button type="button" onclick="removeExerciseFromHistoryDraft(${exIdx})" class="w-7 h-7 rounded-lg bg-slatecard hover:bg-rose-500/20 border border-slateborder text-[10px] font-bold text-slate-400 hover:text-rose-300" title="Remove Exercise">✕</button>
                                </div>
                            </div>
                            <div class="space-y-1.5">${setsHtml}</div>
                            <div class="flex items-center justify-between gap-2 pt-0.5">
                                <button type="button" onclick="addSetToHistoryDraftExercise(${exIdx})" class="px-2.5 py-1 rounded-lg bg-slatecard hover:bg-slate-800 border border-slateborder text-[11px] font-extrabold text-emerald-400">+ Add Set</button>
                                ${exList[exIdx + 1] ? `
                                    <button type="button" onclick="toggleHistoryDraftSupersetNext(${exIdx})" class="px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${isLinkedNext ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-slatecard border-slateborder text-slate-300'}">
                                        ${isLinkedNext ? '⇄ Unlink' : '⇄ Link Superset'}
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    `;
                }).join('')
                : `<div class="p-4 rounded-xl bg-obsidian border border-slateborder text-xs text-slate-400 text-center">No exercises in this session yet. Add a movement below.</div>`;

            const libraryOptions = exerciseLibrary
                .map(e => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)} (${escapeHtml(e.muscle || 'General')})</option>`)
                .join('');

            openModal(`
                <div class="space-y-3.5">
                    <div class="flex items-center justify-between gap-2 border-b border-slateborder pb-2.5">
                        <div>
                            <h3 class="text-base font-extrabold text-white">Edit Past Session</h3>
                            <p class="text-[11px] text-slate-400">Modify date, split title, lifts, sets, weights &amp; reps</p>
                        </div>
                        <button type="button" onclick="closeEditHistorySessionModal()" class="text-xs font-bold text-slate-400 hover:text-white px-2 py-1">✕</button>
                    </div>

                    <!-- Session Metadata -->
                    <div class="space-y-2">
                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Split / Session Name</label>
                            <input type="text" id="edit-hist-split-name" value="${escapeHtml(draft.splitName || '')}" placeholder="e.g. Legs & Shoulders"
                                class="w-full h-9 px-3 rounded-xl bg-obsidian border border-slateborder text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Session Date</label>
                                <input type="date" id="edit-hist-date" value="${escapeHtml(draft.date || getTodayIsoDate())}"
                                    class="w-full h-9 px-2.5 rounded-xl bg-obsidian border border-slateborder font-mono text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                            </div>
                            <div>
                                <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Duration (mins)</label>
                                <input type="number" min="1" max="360" id="edit-hist-duration" value="${draft.durationMin || 45}"
                                    class="w-full h-9 px-3 rounded-xl bg-obsidian border border-slateborder font-mono text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                            </div>
                        </div>
                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Session Notes</label>
                            <textarea id="edit-hist-notes" rows="2" placeholder="Optional session notes..."
                                class="w-full p-2.5 rounded-xl bg-obsidian border border-slateborder text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500">${escapeHtml(draft.notes || '')}</textarea>
                        </div>
                    </div>

                    <!-- Exercises & Sets -->
                    <div class="space-y-2.5">
                        <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Logged Exercises (${exList.length})</div>
                        ${exercisesHtml}
                    </div>

                    <!-- Add Movement to Past Session -->
                    <div class="p-2.5 rounded-xl bg-obsidian/70 border border-slateborder space-y-1.5">
                        <label class="block text-[10px] font-extrabold uppercase text-slate-400">Add Exercise to Session</label>
                        <div class="flex items-center gap-1.5">
                            <select id="edit-hist-add-ex-select" class="flex-1 h-9 px-2.5 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white min-w-0">
                                ${libraryOptions}
                            </select>
                            <button type="button" onclick="addExerciseToHistoryDraft()" class="h-9 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-xs font-extrabold text-emerald-400 shrink-0">+ Add</button>
                        </div>
                    </div>

                    <!-- Save / Cancel Footer -->
                    <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slateborder">
                        <button type="button" onclick="closeEditHistorySessionModal()" class="py-2.5 px-3 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Cancel</button>
                        <button type="button" onclick="saveEditedHistorySession()" class="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian text-xs font-extrabold shadow">Save Changes</button>
                    </div>
                </div>
            `);
        }

        function closeEditHistorySessionModal() {
            historySessionDraft = null;
            closeModal();
        }

        function saveEditedHistorySession() {
            if (!historySessionDraft) return;
            syncHistoryDraftTopFields();

            const validGroupIds = new Set();
            const groupCounts = {};
            (historySessionDraft.exercises || []).forEach(ex => {
                if (ex.supersetGroup) {
                    groupCounts[ex.supersetGroup] = (groupCounts[ex.supersetGroup] || 0) + 1;
                }
            });
            Object.entries(groupCounts).forEach(([gid, cnt]) => {
                if (cnt >= 2) validGroupIds.add(gid);
            });

            const cleanedExercises = (historySessionDraft.exercises || [])
                .map(ex => {
                    const cleanedSets = (ex.sets || []).filter(s => s.weight !== '' || Number(s.reps) > 0);
                    const entry = {
                        name: ex.name,
                        sets: cleanedSets
                    };
                    if (ex.supersetGroup && validGroupIds.has(ex.supersetGroup)) {
                        entry.supersetGroup = ex.supersetGroup;
                    }
                    return entry;
                })
                .filter(ex => ex.sets.length > 0);

            if (cleanedExercises.length === 0) {
                showToast('Add at least 1 set with weight or reps');
                return;
            }

            const idx = sessions.findIndex(s => String(s.id) === String(historySessionDraft.id));
            if (idx !== -1) {
                sessions[idx] = {
                    ...sessions[idx],
                    splitName: (historySessionDraft.splitName || '').trim() || sessions[idx].splitName || 'Workout Session',
                    date: historySessionDraft.date || sessions[idx].date,
                    durationMin: historySessionDraft.durationMin || sessions[idx].durationMin || 45,
                    notes: (historySessionDraft.notes || '').trim(),
                    exercises: cleanedExercises
                };
            }

            saveSessionsToStorage();
            historyExpandedSessionIds.add(historySessionDraft.id);
            historySessionDraft = null;
            closeModal();
            renderHistoryView();
            triggerHaptic([15, 25, 20]);
            showToast('Past session updated ✓');
        }

        function deleteHistorySession(sessionId) {
            const targetId = String(sessionId ?? '');
            const sess = sessions.find(s => String(s.id) === targetId);
            if (!sess) return;
            openModal(`
                <div class="space-y-3">
                    <h3 class="text-base font-extrabold text-white">Delete Workout Log?</h3>
                    <p class="text-xs text-slate-400">Are you sure you want to permanently delete <span class="text-white font-bold">${escapeHtml(sess.splitName || 'this workout')}</span> from <span class="font-mono text-slate-300">${escapeHtml(formatDisplayDate(sess.date))}</span>?</p>
                    <div class="flex items-center justify-end gap-2 pt-2">
                        <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Cancel</button>
                        <button type="button" onclick="confirmDeleteHistorySession('${escapeJsString(targetId)}')" class="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-extrabold">Delete Workout</button>
                    </div>
                </div>
            `);
        }

        function confirmDeleteHistorySession(sessionId) {
            const targetId = String(sessionId ?? '');
            sessions = sessions.filter(s => String(s.id) !== targetId);
            historyExpandedSessionIds.delete(targetId);
            saveSessionsToStorage();
            closeModal();
            renderHistoryView();
            triggerHaptic(18);
            showToast('Workout deleted from history');
        }

        // =====================================================================
        // SPLITS & LIBRARY TAB (WITH DRAG-AND-DROP & DELETE CONFIRMATIONS)
        // =====================================================================
        function setLibraryMuscleFilter(m) {
            libraryMuscleFilter = m;
            renderSplitsAndLibraryView();
        }

        function renderSplitsAndLibraryView() {
            const splitsList = document.getElementById('splits-editor-list');
            if (splitsList) {
                splitsList.innerHTML = splitTemplates.map((split, idx) => `
                    <div data-split-card-idx="${idx}" class="p-3 rounded-2xl bg-obsidian border border-slateborder flex items-center justify-between gap-2.5 transition-transform">
                        <div class="flex items-center gap-2.5 min-w-0 flex-1">
                            <button type="button" onpointerdown="startSplitTemplateDrag(event, ${idx})" style="touch-action: none;" class="px-2 py-2 rounded-lg bg-slatecard border border-slateborder text-slate-400 cursor-grab active:cursor-grabbing text-xs select-none shrink-0" title="Drag to reorder split">☰</button>
                            <div class="min-w-0 flex-1">
                                <div class="text-sm font-extrabold text-white truncate">${escapeHtml(split.name)}</div>
                                <div class="text-[11px] text-slate-400 truncate mt-0.5">${(split.exercises || []).length} movements: ${(split.exercises || []).map(e => escapeHtml(e)).join(', ') || 'None'}</div>
                            </div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="openEditSplitModal('${escapeJsString(split.id)}')" class="px-2.5 py-1.5 rounded-xl bg-slatecard hover:bg-slate-800 border border-slateborder text-xs font-extrabold text-emerald-400">Edit</button>
                            <button type="button" onclick="deleteSplitTemplate('${escapeJsString(split.id)}')" class="px-2.5 py-1.5 rounded-xl bg-slatecard hover:bg-rose-500/20 border border-slateborder text-xs font-extrabold text-slate-400 hover:text-rose-300" title="Delete split">✕</button>
                        </div>
                    </div>
                `).join('');
            }

            const pillsEl = document.getElementById('library-muscle-filter-pills');
            const muscles = ['ALL', 'Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps'];
            if (pillsEl) {
                pillsEl.innerHTML = muscles.map(m => {
                    const active = libraryMuscleFilter === m;
                    return `<button type="button" onclick="setLibraryMuscleFilter('${m}')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 transition ${active ? 'bg-emerald-500 text-obsidian' : 'bg-slatecard border border-slateborder text-slate-300'}">${m === 'ALL' ? 'All' : m}</button>`;
                }).join('');
            }

            const q = (document.getElementById('library-search-input')?.value || '').trim().toLowerCase();
            const filteredLib = exerciseLibrary.filter(item => {
                if (libraryMuscleFilter !== 'ALL' && (item.muscle || '').toLowerCase() !== libraryMuscleFilter.toLowerCase()) return false;
                if (!q) return true;
                return item.name.toLowerCase().includes(q) || (item.muscle || '').toLowerCase().includes(q);
            });

            const libList = document.getElementById('library-manager-list');
            if (libList) {
                libList.innerHTML = filteredLib.map(item => `
                    <div class="p-2.5 rounded-xl bg-obsidian border border-slateborder flex items-center justify-between gap-2">
                        <div class="min-w-0">
                            <div class="text-xs font-extrabold text-white truncate">${escapeHtml(item.name)}</div>
                            <div class="text-[10px] font-mono text-slate-400">${escapeHtml(item.muscle || 'General')} • Target: ${escapeHtml(item.targetRange || '3×8-12')} • Step: ${item.step || 2.5}kg</div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="openEditLibraryExerciseModal('${escapeJsString(item.name)}')" class="px-2.5 py-1 rounded-lg bg-slatecard border border-slateborder text-[11px] font-extrabold text-sky-400">Edit</button>
                            <button type="button" onclick="deleteLibraryExercise('${escapeJsString(item.name)}')" class="px-2.5 py-1 rounded-lg bg-slatecard hover:bg-rose-500/20 border border-slateborder text-[11px] font-extrabold text-slate-400 hover:text-rose-300">✕</button>
                        </div>
                    </div>
                `).join('');
            }
        }

        function startSplitTemplateDrag(e, fromIdx) {
            if (splitTemplates.length < 2) return;
            e.preventDefault();
            e.stopPropagation();

            const handleEl = e.currentTarget;
            if (handleEl && typeof handleEl.setPointerCapture === 'function' && e.pointerId !== undefined) {
                try { handleEl.setPointerCapture(e.pointerId); } catch (err) {}
            }

            const container = document.getElementById('splits-editor-list');
            if (!container) return;
            const cards = Array.from(container.querySelectorAll('[data-split-card-idx]'));
            const rects = cards.map(c => c.getBoundingClientRect());
            const dragged = cards[fromIdx];
            if (!dragged || !rects[fromIdx]) return;

            const startY = e.clientY;
            let currentTarget = fromIdx;
            dragged.style.zIndex = '40';
            dragged.style.position = 'relative';
            dragged.style.transition = 'none';
            applyActiveDragCardStyling(dragged);

            cards.forEach((c, i) => {
                if (i !== fromIdx) c.style.transition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)';
            });

            const onMove = (ev) => {
                if (ev.cancelable) ev.preventDefault();
                const dy = ev.clientY - startY;
                dragged.style.transform = `translateY(${dy}px) scale(1.02)`;
                const centerY = rects[fromIdx].top + rects[fromIdx].height / 2 + dy;
                let nextTarget = fromIdx;
                for (let i = 0; i < rects.length; i++) {
                    if (i === fromIdx) continue;
                    const mid = rects[i].top + rects[i].height / 2;
                    if (fromIdx < i && centerY > mid) nextTarget = Math.max(nextTarget, i);
                    else if (fromIdx > i && centerY < mid) nextTarget = Math.min(nextTarget, i);
                }
                if (nextTarget !== currentTarget) {
                    currentTarget = nextTarget;
                    triggerHaptic(20);
                }
                const stepGap = rects.length > 1 ? Math.max(8, Math.abs(rects[1].top - rects[0].bottom)) : 12;
                const slotH = rects[fromIdx].height + stepGap;
                cards.forEach((c, i) => {
                    if (i === fromIdx) return;
                    let shift = 0;
                    if (fromIdx < currentTarget && i > fromIdx && i <= currentTarget) shift = -slotH;
                    else if (fromIdx > currentTarget && i < fromIdx && i >= currentTarget) shift = slotH;
                    c.style.transform = shift ? `translateY(${shift}px)` : '';
                });
            };

            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
                if (currentTarget !== fromIdx) {
                    const [moved] = splitTemplates.splice(fromIdx, 1);
                    splitTemplates.splice(currentTarget, 0, moved);
                    saveTemplatesToStorage();
                }
                renderSplitsAndLibraryView();
            };

            window.addEventListener('pointermove', onMove, { passive: false });
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        }

        function renderSplitModalSelectedChips(target, names) {
            const box = document.getElementById(`${target}-split-chips-box`);
            if (!box) return;
            if (!names || names.length === 0) {
                box.innerHTML = `<div class="text-xs text-slate-400">No exercises selected yet.</div>`;
                return;
            }
            box.innerHTML = names.map((n, i) => `
                <div data-split-chip-idx="${i}" class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-obsidian border border-slateborder text-xs transition-transform">
                    <div class="flex items-center gap-2 min-w-0 flex-1">
                        <button type="button" onpointerdown="startSplitModalExerciseDrag(event, '${target}', ${i})" style="touch-action: none;" class="px-2 py-1 rounded-lg bg-slatecard border border-slateborder text-slate-400 cursor-grab active:cursor-grabbing text-xs select-none shrink-0" title="Drag to reorder exercise">☰</button>
                        <span class="font-bold text-white truncate">${i + 1}. ${escapeHtml(n)}</span>
                    </div>
                    <button type="button" onclick="removeExerciseFromSplitModal('${target}', ${i})" class="text-slate-400 hover:text-rose-400 font-bold px-1.5 py-0.5 shrink-0">✕</button>
                </div>
            `).join('');
        }

        function startSplitModalExerciseDrag(e, target, fromIdx) {
            const hiddenEl = document.getElementById(`${target}-split-selected-json`);
            let arr = [];
            try { arr = JSON.parse(hiddenEl?.value || '[]'); } catch (err) {}
            if (arr.length < 2) return;

            e.preventDefault();
            e.stopPropagation();

            const handleEl = e.currentTarget;
            if (handleEl && typeof handleEl.setPointerCapture === 'function' && e.pointerId !== undefined) {
                try { handleEl.setPointerCapture(e.pointerId); } catch (err) {}
            }

            const box = document.getElementById(`${target}-split-chips-box`);
            if (!box) return;
            const rows = Array.from(box.querySelectorAll('[data-split-chip-idx]'));
            const rects = rows.map(r => r.getBoundingClientRect());
            const dragged = rows[fromIdx];
            if (!dragged || !rects[fromIdx]) return;

            const startY = e.clientY;
            let currentTarget = fromIdx;
            dragged.style.zIndex = '40';
            dragged.style.position = 'relative';
            dragged.style.transition = 'none';
            applyActiveDragCardStyling(dragged);

            rows.forEach((r, i) => {
                if (i !== fromIdx) r.style.transition = 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)';
            });

            const onMove = (ev) => {
                if (ev.cancelable) ev.preventDefault();
                const dy = ev.clientY - startY;
                dragged.style.transform = `translateY(${dy}px) scale(1.02)`;
                const centerY = rects[fromIdx].top + rects[fromIdx].height / 2 + dy;
                let nextTarget = fromIdx;
                for (let i = 0; i < rects.length; i++) {
                    if (i === fromIdx) continue;
                    const mid = rects[i].top + rects[i].height / 2;
                    if (fromIdx < i && centerY > mid) nextTarget = Math.max(nextTarget, i);
                    else if (fromIdx > i && centerY < mid) nextTarget = Math.min(nextTarget, i);
                }
                if (nextTarget !== currentTarget) {
                    currentTarget = nextTarget;
                    triggerHaptic(20);
                }
                const stepGap = rects.length > 1 ? Math.max(6, Math.abs(rects[1].top - rects[0].bottom)) : 6;
                const slotH = rects[fromIdx].height + stepGap;
                rows.forEach((r, i) => {
                    if (i === fromIdx) return;
                    let shift = 0;
                    if (fromIdx < currentTarget && i > fromIdx && i <= currentTarget) shift = -slotH;
                    else if (fromIdx > currentTarget && i < fromIdx && i >= currentTarget) shift = slotH;
                    r.style.transform = shift ? `translateY(${shift}px)` : '';
                });
            };

            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
                if (currentTarget !== fromIdx) {
                    const [moved] = arr.splice(fromIdx, 1);
                    arr.splice(currentTarget, 0, moved);
                    if (hiddenEl) hiddenEl.value = JSON.stringify(arr);
                }
                renderSplitModalSelectedChips(target, arr);
            };

            window.addEventListener('pointermove', onMove, { passive: false });
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        }

        function removeExerciseFromSplitModal(target, idx) {
            const hiddenEl = document.getElementById(`${target}-split-selected-json`);
            let arr = [];
            try { arr = JSON.parse(hiddenEl?.value || '[]'); } catch (e) {}
            arr.splice(idx, 1);
            if (hiddenEl) hiddenEl.value = JSON.stringify(arr);
            renderSplitModalSelectedChips(target, arr);
        }

        function openNewSplitModal() {
            openModal(`
                <div class="flex items-center justify-between shrink-0 pb-2 border-b border-slateborder">
                    <div>
                        <h3 class="text-lg font-extrabold text-white">New Training Split</h3>
                        <p class="text-xs text-slate-400">Name your split and drag ☰ to set lift order</p>
                    </div>
                    <button type="button" onclick="closeModal()" class="w-9 h-9 rounded-xl bg-slatecard border border-slateborder text-sm font-bold text-slate-300 hover:text-white flex items-center justify-center">✕</button>
                </div>
                <div class="shrink-0">
                    <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Split Name</label>
                    <input type="text" id="new-split-name-input" placeholder="e.g. Upper Power" class="w-full h-11 px-3.5 rounded-xl bg-obsidian border border-slateborder text-sm font-bold text-white">
                </div>
                <input type="hidden" id="new-split-selected-json" value="[]">
                <div class="flex items-center justify-between shrink-0 pt-1">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Movements</span>
                    <button type="button" onclick="openFullScreenExercisePicker('split', 'new')" class="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-extrabold text-emerald-400">+ Choose Exercises</button>
                </div>
                <div id="new-split-chips-box" class="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
                    <div class="text-xs text-slate-400">No exercises selected yet.</div>
                </div>
                <div class="shrink-0 pt-2 border-t border-slateborder">
                    <button type="button" onclick="saveNewSplitTemplate()" class="w-full h-12 rounded-2xl bg-emerald-500 text-obsidian text-sm font-extrabold shadow-lg">Create Split</button>
                </div>
            `, { fullScreen: true });
        }

        function saveNewSplitTemplate() {
            const name = (document.getElementById('new-split-name-input')?.value || '').trim();
            if (!name) {
                showToast('Please enter a split name');
                return;
            }
            let exercises = [];
            try { exercises = JSON.parse(document.getElementById('new-split-selected-json')?.value || '[]'); } catch (e) {}
            const newSplit = { id: `split_${Date.now()}`, name, exercises };
            splitTemplates.push(newSplit);
            selectedSetupSplitId = newSplit.id;
            saveTemplatesToStorage();
            closeModal();
            renderSplitsAndLibraryView();
            showToast(`Created split "${name}"`);
        }

        function openEditSplitModal(splitId) {
            const split = splitTemplates.find(s => s.id === splitId);
            if (!split) return;
            openModal(`
                <div class="flex items-center justify-between shrink-0 pb-2 border-b border-slateborder">
                    <div>
                        <h3 class="text-lg font-extrabold text-white">Edit Split</h3>
                        <p class="text-xs text-slate-400">Drag ☰ to reorder movements or add/remove lifts</p>
                    </div>
                    <button type="button" onclick="closeModal()" class="w-9 h-9 rounded-xl bg-slatecard border border-slateborder text-sm font-bold text-slate-300 hover:text-white flex items-center justify-center">✕</button>
                </div>
                <div class="shrink-0">
                    <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Split Name</label>
                    <input type="text" id="edit-split-name-input" value="${escapeHtml(split.name)}" class="w-full h-11 px-3.5 rounded-xl bg-obsidian border border-slateborder text-sm font-bold text-white">
                </div>
                <input type="hidden" id="edit-split-selected-json" value='${escapeHtml(JSON.stringify(split.exercises || []))}'>
                <div class="flex items-center justify-between shrink-0 pt-1">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Movements (${(split.exercises || []).length})</span>
                    <button type="button" onclick="openFullScreenExercisePicker('split', 'edit')" class="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-extrabold text-emerald-400">+ Choose Exercises</button>
                </div>
                <div id="edit-split-chips-box" class="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1"></div>
                <div class="shrink-0 pt-2 border-t border-slateborder">
                    <button type="button" onclick="saveEditedSplitTemplate('${escapeJsString(split.id)}')" class="w-full h-12 rounded-2xl bg-emerald-500 text-obsidian text-sm font-extrabold shadow-lg">Save Changes</button>
                </div>
            `, { fullScreen: true });
            renderSplitModalSelectedChips('edit', split.exercises || []);
        }

        function saveEditedSplitTemplate(splitId) {
            const split = splitTemplates.find(s => s.id === splitId);
            if (!split) return;
            const name = (document.getElementById('edit-split-name-input')?.value || '').trim();
            if (!name) return;
            let exercises = [];
            try { exercises = JSON.parse(document.getElementById('edit-split-selected-json')?.value || '[]'); } catch (e) {}
            split.name = name;
            split.exercises = exercises;
            saveTemplatesToStorage();
            closeModal();
            renderSplitsAndLibraryView();
            showToast('Split updated');
        }

        function deleteSplitTemplate(splitId) {
            const split = splitTemplates.find(s => s.id === splitId);
            if (!split) return;
            openModal(`
                <div class="space-y-3">
                    <h3 class="text-base font-extrabold text-white">Delete Training Split?</h3>
                    <p class="text-xs text-slate-400">Remove <span class="text-white font-bold">${escapeHtml(split.name)}</span> from your training splits?</p>
                    <div class="flex items-center justify-end gap-2 pt-2">
                        <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Cancel</button>
                        <button type="button" onclick="confirmDeleteSplitTemplate('${escapeJsString(splitId)}')" class="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-extrabold">Delete Split</button>
                    </div>
                </div>
            `);
        }

        function confirmDeleteSplitTemplate(splitId) {
            splitTemplates = splitTemplates.filter(s => s.id !== splitId);
            saveTemplatesToStorage();
            closeModal();
            renderSplitsAndLibraryView();
            showToast('Split removed');
        }

        function buildLibraryExerciseFormHtml(existing = null) {
            const item = existing || {
                name: '',
                muscle: 'Chest',
                targetRange: '3×8-12',
                step: 2.5,
                hasMachineWeight: false,
                machineWeight: 0,
                isDumbbell: false,
                dumbbellMode: 'both',
                isBarbell: false,
                barType: 'Olympic Bar',
                barWeight: 20,
                barPlateMode: 'total',
                isCableMachine: false,
                cableStackMode: 'both',
                cue: ''
            };
            const muscles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Biceps', 'Triceps', 'Core', 'General'];
            const ranges = [
                { val: '3×3-5', label: '3×3-5 (Max Strength)' },
                { val: '3×5-8', label: '3×5-8 (Heavy Power)' },
                { val: '3×6-10', label: '3×6-10 (Strength-Hypertrophy)' },
                { val: '3×8-12', label: '3×8-12 (Standard Hypertrophy)' },
                { val: '3×10-15', label: '3×10-15 (Metabolic / Isolation)' },
                { val: '4×12-20', label: '4×12-20 (High-Rep Pump)' }
            ];
            const barPresets = [
                { type: 'Olympic Bar', weight: 20 },
                { type: 'Women / Tech Bar', weight: 15 },
                { type: 'EZ Curl Bar', weight: 10 },
                { type: 'Trap / Hex Bar', weight: 25 },
                { type: 'Smith Machine Bar', weight: 10 },
                { type: 'Custom Bar', weight: item.barWeight || 20 }
            ];

            const currentBarType = item.barType || 'Olympic Bar';
            const currentBarWeight = item.barWeight !== undefined && item.barWeight !== '' ? item.barWeight : 20;
            const currentBarPlateMode = item.barPlateMode || 'total';
            const currentDumbbellMode = item.dumbbellMode || 'both';
            const currentCableMode = item.cableStackMode || 'both';
            const hasMachineW = Boolean(item.hasMachineWeight || Number(item.machineWeight) > 0);
            const hasRangeOption = ranges.some(r => r.val === item.targetRange);

            return `
                <div class="space-y-3">
                    <div>
                        <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Exercise Name</label>
                        <input type="text" id="lib-ex-name" value="${escapeHtml(item.name)}" placeholder="e.g. Incline Barbell Bench Press" class="w-full h-10 px-3 rounded-xl bg-obsidian border border-slateborder text-xs font-bold text-white">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Muscle Group</label>
                            <select id="lib-ex-muscle" class="w-full h-10 px-2.5 rounded-xl bg-obsidian border border-slateborder text-xs font-bold text-white">
                                ${muscles.map(m => `<option value="${m}" ${(item.muscle || '').toLowerCase() === m.toLowerCase() ? 'selected' : ''}>${m}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Weight Step (kg)</label>
                            <input type="number" step="0.25" id="lib-ex-step" value="${item.step || 2.5}" class="w-full h-10 px-3 rounded-xl bg-obsidian border border-slateborder font-mono text-xs font-bold text-white">
                        </div>
                    </div>
                    <div>
                        <label class="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Double Progression Rep Range</label>
                        <select id="lib-ex-range" class="w-full h-10 px-2.5 rounded-xl bg-obsidian border border-slateborder text-xs font-bold text-white">
                            ${!hasRangeOption && item.targetRange ? `<option value="${escapeHtml(item.targetRange)}" selected>${escapeHtml(item.targetRange)}</option>` : ''}
                            ${ranges.map(r => `<option value="${r.val}" ${item.targetRange === r.val ? 'selected' : ''}>${r.label}</option>`).join('')}
                        </select>
                    </div>

                    <!-- Equipment & Load Calculation Mode -->
                    <div class="space-y-2 pt-1">
                        <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Equipment &amp; Load Calculation</div>

                        <!-- 1. Barbell Setup -->
                        <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder space-y-2">
                            <label class="flex items-center justify-between gap-2 cursor-pointer">
                                <span class="text-xs font-extrabold text-white">Barbell / Plate-Loaded Bar</span>
                                <input type="checkbox" id="lib-ex-is-bar" ${item.isBarbell ? 'checked' : ''} onchange="toggleLibEquipmentSection('bar', this.checked)" class="w-4 h-4 accent-emerald-500">
                            </label>
                            <div id="lib-ex-bar-panel" class="${item.isBarbell ? 'space-y-2 pt-1 border-t border-slateborder/60' : 'hidden'}">
                                <div class="grid grid-cols-2 gap-2">
                                    <div>
                                        <label class="block text-[10px] font-bold text-slate-400 mb-1">Bar Type</label>
                                        <select id="lib-ex-bar-type" onchange="onLibBarTypePresetChange(this.value)" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                            ${barPresets.map(b => `<option value="${b.type}" ${currentBarType === b.type ? 'selected' : ''}>${b.type} (${b.weight}kg)</option>`).join('')}
                                        </select>
                                    </div>
                                    <div>
                                        <label class="block text-[10px] font-bold text-slate-400 mb-1">Bar Weight (kg)</label>
                                        <input type="number" step="0.5" id="lib-ex-bar-weight" value="${currentBarWeight}" class="w-full h-9 px-2.5 rounded-lg bg-slatepanel border border-slateborder font-mono text-xs font-bold text-white">
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-[10px] font-bold text-slate-400 mb-1">Logged Weight Entry Mode</label>
                                    <select id="lib-ex-bar-mode" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                        <option value="total" ${currentBarPlateMode === 'total' ? 'selected' : ''}>Total Weight (Bar + All Plates)</option>
                                        <option value="per_side" ${currentBarPlateMode === 'per_side' ? 'selected' : ''}>Weight Per Side (×2 + Bar Weight)</option>
                                        <option value="plates_only" ${currentBarPlateMode === 'plates_only' ? 'selected' : ''}>Total Plates Only (+ Bar Weight)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- 2. Dumbbell Setup -->
                        <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder space-y-2">
                            <label class="flex items-center justify-between gap-2 cursor-pointer">
                                <span class="text-xs font-extrabold text-white">Dumbbell Movement</span>
                                <input type="checkbox" id="lib-ex-is-db" ${item.isDumbbell ? 'checked' : ''} onchange="toggleLibEquipmentSection('db', this.checked)" class="w-4 h-4 accent-emerald-500">
                            </label>
                            <div id="lib-ex-db-panel" class="${item.isDumbbell ? 'pt-1 border-t border-slateborder/60' : 'hidden'}">
                                <label class="block text-[10px] font-bold text-slate-400 mb-1">Dumbbell Hand Mode</label>
                                <select id="lib-ex-db-mode" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                    <option value="both" ${currentDumbbellMode === 'both' ? 'selected' : ''}>Both Hands (Log 1 Dumbbell → Total ×2)</option>
                                    <option value="single" ${currentDumbbellMode === 'single' ? 'selected' : ''}>Single Arm / Unilateral (×1)</option>
                                </select>
                            </div>
                        </div>

                        <!-- 3. Cable Machine Setup -->
                        <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder space-y-2">
                            <label class="flex items-center justify-between gap-2 cursor-pointer">
                                <span class="text-xs font-extrabold text-white">Cable Stack Movement</span>
                                <input type="checkbox" id="lib-ex-is-cable" ${item.isCableMachine ? 'checked' : ''} onchange="toggleLibEquipmentSection('cable', this.checked)" class="w-4 h-4 accent-emerald-500">
                            </label>
                            <div id="lib-ex-cable-panel" class="${item.isCableMachine ? 'space-y-2 pt-1 border-t border-slateborder/60' : 'hidden'}">
                                <div>
                                    <label class="block text-[10px] font-bold text-slate-400 mb-1">Cable Stack Mode</label>
                                    <select id="lib-ex-cable-mode" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                        <option value="both" ${currentCableMode === 'both' ? 'selected' : ''}>Dual Stacks / Both Handles (×2)</option>
                                        <option value="single" ${currentCableMode === 'single' ? 'selected' : ''}>Single Stack / Unilateral (×1)</option>
                                    </select>
                                </div>
                                <div class="space-y-1.5">
                                    <div class="flex items-center justify-between">
                                        <label for="lib-ex-cable-stack-select" class="text-[10px] font-bold text-slate-400">Assigned Weight Stack</label>
                                        <button type="button" onclick="toggleLibCustomStackCreator()" class="text-[10px] font-extrabold text-emerald-400 hover:underline">+ New Custom Stack</button>
                                    </div>
                                    <select id="lib-ex-cable-stack-select" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                        <option value="">None / Manual Step</option>
                                        ${Object.entries(userSettings.cableStackPresets || {}).map(([id, preset]) =>
                                            `<option value="${escapeHtml(id)}" ${(item.cableStackId || 'cable-20pin-kg') === id ? 'selected' : ''}>${escapeHtml(preset.name)}</option>`
                                        ).join('')}
                                    </select>
                                    <div id="lib-custom-stack-creator" class="hidden p-2 rounded-lg bg-slatepanel border border-emerald-500/40 space-y-1.5">
                                        <input type="text" id="lib-custom-stack-name" placeholder="Stack name (e.g. Lat Pulldown Stack)" class="w-full h-8 px-2.5 rounded-lg bg-obsidian border border-slateborder text-[11px] font-bold text-white">
                                        <input type="text" id="lib-custom-stack-weights" placeholder="kg pins: 5, 10, 15, 22.5, 30..." class="w-full h-8 px-2.5 rounded-lg bg-obsidian border border-slateborder font-mono text-[11px] text-white">
                                        <button type="button" onclick="saveCustomCableStackInline()" class="w-full py-1.5 rounded-lg bg-emerald-500 text-obsidian text-[11px] font-extrabold">Save Stack Preset</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 4. Machine Base Weight -->
                        <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder space-y-2">
                            <label class="flex items-center justify-between gap-2 cursor-pointer">
                                <span class="text-xs font-extrabold text-white">Machine Starting / Carriage Weight</span>
                                <input type="checkbox" id="lib-ex-has-machine" ${hasMachineW ? 'checked' : ''} onchange="toggleLibEquipmentSection('machine', this.checked)" class="w-4 h-4 accent-emerald-500">
                            </label>
                            <div id="lib-ex-machine-panel" class="${hasMachineW ? 'pt-1 border-t border-slateborder/60' : 'hidden'}">
                                <label class="block text-[10px] font-bold text-slate-400 mb-1">Starting Resistance (kg)</label>
                                <input type="number" step="0.5" id="lib-ex-machine-w" value="${item.machineWeight || 0}" class="w-full h-9 px-2.5 rounded-lg bg-slatepanel border border-slateborder font-mono text-xs font-bold text-white">
                            </div>
                        </div>

                        <!-- 5. Bodyweight + Added Load -->
                        <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder space-y-2">
                            <label class="flex items-center justify-between gap-2 cursor-pointer">
                                <span class="text-xs font-extrabold text-white">Bodyweight Movement (+ Added Weight)</span>
                                <input type="checkbox" id="lib-ex-is-bw" ${item.isBodyweight ? 'checked' : ''} onchange="toggleLibEquipmentSection('bw', this.checked)" class="w-4 h-4 accent-emerald-500">
                            </label>
                            <div id="lib-ex-bw-panel" class="${item.isBodyweight ? 'pt-1 border-t border-slateborder/60' : 'hidden'}">
                                <label class="block text-[10px] font-bold text-slate-400 mb-1">Bodyweight Percentage Moved (Current BW: ${getUserBodyweightKg()}kg)</label>
                                <select id="lib-ex-bw-pct" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                    <option value="100" ${(Number(item.bodyweightPct) || 100) === 100 ? 'selected' : ''}>100% Bodyweight (Pull-Ups, Dips, Chin-Ups)</option>
                                    <option value="70" ${Number(item.bodyweightPct) === 70 ? 'selected' : ''}>70% Bodyweight (Push-Ups, Inverted Rows)</option>
                                    <option value="50" ${Number(item.bodyweightPct) === 50 ? 'selected' : ''}>50% Bodyweight (Assisted / Partial)</option>
                                </select>
                            </div>
                        </div>

                        <!-- 6. Interactive Plate Visualiser Toggle -->
                        <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder space-y-2">
                            <label class="flex items-center justify-between gap-2 cursor-pointer">
                                <div>
                                    <span class="text-xs font-extrabold text-white block">Plate Visualiser in Keypad</span>
                                    <span class="text-[10px] text-slate-400 block">Show calibrated plate breakdown for barbells, leg press &amp; sleds</span>
                                </div>
                                <input type="checkbox" id="lib-ex-has-pv" ${Boolean(item.hasPlateVisualizer || item.isBarbell || /leg press|hack squat|pendulum squat|belt squat/i.test(item.name || '')) ? 'checked' : ''} onchange="toggleLibEquipmentSection('pv', this.checked)" class="w-4 h-4 accent-emerald-500 shrink-0">
                            </label>
                            <div id="lib-ex-pv-panel" class="${Boolean(item.hasPlateVisualizer || item.isBarbell || /leg press|hack squat|pendulum squat|belt squat/i.test(item.name || '')) ? 'pt-1 border-t border-slateborder/60' : 'hidden'}">
                                <label class="block text-[10px] font-bold text-slate-400 mb-1">Plate Visualiser Calculation Mode</label>
                                <select id="lib-ex-pv-mode" class="w-full h-9 px-2 rounded-lg bg-slatepanel border border-slateborder text-xs font-bold text-white">
                                    <option value="total_plates" ${(item.plateVisualizerMode || (item.hasMachineWeight ? 'total_plates' : '')) === 'total_plates' ? 'selected' : ''}>Total Plates Loaded (Both Sides Combined + Carriage/Bar)</option>
                                    <option value="per_side" ${(item.plateVisualizerMode || item.barPlateMode) === 'per_side' ? 'selected' : ''}>Plates Per Side (×2 + Carriage/Bar)</option>
                                    <option value="total" ${(item.plateVisualizerMode || (!item.hasMachineWeight ? (item.barPlateMode || 'total') : '')) === 'total' ? 'selected' : ''}>Total Weight Entered (Subtracts Bar/Carriage Weight)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        function toggleLibEquipmentSection(section, enabled) {
            const panel = document.getElementById(`lib-ex-${section}-panel`);
            if (!panel) return;
            if (enabled) {
                panel.classList.remove('hidden');
                if (section === 'bar' || section === 'db' || section === 'cable') {
                    panel.classList.add('space-y-2', 'pt-1', 'border-t', 'border-slateborder/60');
                }
            } else {
                panel.classList.add('hidden');
            }
        }

        function onLibBarTypePresetChange(barType) {
            const presetWeights = {
                'Olympic Bar': 20,
                'Women / Tech Bar': 15,
                'EZ Curl Bar': 10,
                'Trap / Hex Bar': 25,
                'Smith Machine Bar': 10
            };
            const wInput = document.getElementById('lib-ex-bar-weight');
            if (wInput && presetWeights[barType] !== undefined) {
                wInput.value = presetWeights[barType];
            }
        }

        function openNewLibraryExerciseModal() {
            openModal(`
                <div class="flex items-center justify-between">
                    <h3 class="text-base font-extrabold text-white">New Exercise</h3>
                    <button type="button" onclick="closeModal()" class="text-xs font-bold text-slate-400">✕</button>
                </div>
                ${buildLibraryExerciseFormHtml(null)}
                <button type="button" onclick="saveLibraryExerciseModal(null)" class="w-full py-2.5 rounded-xl bg-emerald-500 text-obsidian text-xs font-extrabold">Add Movement</button>
            `);
        }

        function openEditLibraryExerciseModal(origName) {
            const item = getExerciseMeta(origName);
            openModal(`
                <div class="flex items-center justify-between">
                    <h3 class="text-base font-extrabold text-white">Edit Exercise</h3>
                    <button type="button" onclick="closeModal()" class="text-xs font-bold text-slate-400">✕</button>
                </div>
                ${buildLibraryExerciseFormHtml(item)}
                <button type="button" onclick="saveLibraryExerciseModal('${escapeJsString(origName)}')" class="w-full py-2.5 rounded-xl bg-emerald-500 text-obsidian text-xs font-extrabold">Save Changes</button>
            `);
        }

        function saveLibraryExerciseModal(origName) {
            const name = (document.getElementById('lib-ex-name')?.value || '').trim();
            if (!name) {
                showToast('Please enter an exercise name');
                return;
            }
            const muscle = document.getElementById('lib-ex-muscle')?.value || 'General';
            const step = parseFloat(document.getElementById('lib-ex-step')?.value) || 2.5;
            const targetRange = document.getElementById('lib-ex-range')?.value || '3×8-12';

            const isBarbell = Boolean(document.getElementById('lib-ex-is-bar')?.checked);
            const barType = document.getElementById('lib-ex-bar-type')?.value || 'Olympic Bar';
            const barWeight = isBarbell ? (parseFloat(document.getElementById('lib-ex-bar-weight')?.value) || 0) : 0;
            const barPlateMode = document.getElementById('lib-ex-bar-mode')?.value || 'total';

            const isDumbbell = Boolean(document.getElementById('lib-ex-is-db')?.checked);
            const dumbbellMode = document.getElementById('lib-ex-db-mode')?.value || 'both';

            const isCableMachine = Boolean(document.getElementById('lib-ex-is-cable')?.checked);
            const cableStackMode = document.getElementById('lib-ex-cable-mode')?.value || 'both';
            const cableStackId = isCableMachine ? (document.getElementById('lib-ex-cable-stack-select')?.value || null) : null;

            const hasMachineWeight = Boolean(document.getElementById('lib-ex-has-machine')?.checked);
            const machineWeight = hasMachineWeight ? (parseFloat(document.getElementById('lib-ex-machine-w')?.value) || 0) : 0;

            const isBodyweight = Boolean(document.getElementById('lib-ex-is-bw')?.checked);
            const bodyweightPct = isBodyweight ? (parseInt(document.getElementById('lib-ex-bw-pct')?.value, 10) || 100) : 100;

            const hasPlateVisualizer = Boolean(document.getElementById('lib-ex-has-pv')?.checked);
            const plateVisualizerMode = document.getElementById('lib-ex-pv-mode')?.value || 'total_plates';

            const updated = {
                name,
                muscle,
                targetRange,
                step,
                hasMachineWeight: hasMachineWeight && machineWeight > 0,
                machineWeight,
                isDumbbell,
                dumbbellMode,
                isBarbell,
                barType,
                barWeight,
                barPlateMode,
                isCableMachine,
                cableStackMode,
                cableStackId,
                isBodyweight,
                bodyweightPct,
                hasPlateVisualizer,
                plateVisualizerMode,
                cue: ''
            };

            if (origName) {
                const idx = exerciseLibrary.findIndex(e => e.name.toLowerCase() === origName.toLowerCase());
                if (idx !== -1) exerciseLibrary[idx] = { ...exerciseLibrary[idx], ...updated };
            } else {
                exerciseLibrary.push(updated);
            }
            saveLibraryToStorage();
            closeModal();
            renderSplitsAndLibraryView();
            showToast(origName ? 'Movement updated' : 'Movement added');
        }

        function deleteLibraryExercise(name) {
            openModal(`
                <div class="space-y-3">
                    <h3 class="text-base font-extrabold text-white">Delete Exercise?</h3>
                    <p class="text-xs text-slate-400">Remove <span class="text-white font-bold">${escapeHtml(name)}</span> from your exercise library?</p>
                    <div class="flex items-center justify-end gap-2 pt-2">
                        <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Cancel</button>
                        <button type="button" onclick="confirmDeleteLibraryExercise('${escapeJsString(name)}')" class="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-extrabold">Delete Exercise</button>
                    </div>
                </div>
            `);
        }

        function confirmDeleteLibraryExercise(name) {
            exerciseLibrary = exerciseLibrary.filter(e => e.name.toLowerCase() !== name.toLowerCase());
            saveLibraryToStorage();
            closeModal();
            renderSplitsAndLibraryView();
            showToast(`Deleted ${name}`);
        }

        // =====================================================================
        // SETTINGS, THEME & BACKUP
        // =====================================================================
        function applyUserSettingsToUI() {
            applyThemeAndPalette();
            document.body.classList.toggle('compact-ui', Boolean(userSettings.compactMode));
            renderSettingsUI();
        }

        function applyThemeAndPalette() {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const useLight = userSettings.themeMode === 'light' || (userSettings.themeMode === 'system' && !prefersDark);
            document.documentElement.classList.toggle('light-theme', useLight);
            document.getElementById('meta-theme-color')?.setAttribute('content', useLight ? '#f8fafc' : '#09090b');

            const palette = COLOUR_PALETTES.find(p => p.id === userSettings.paletteId) || COLOUR_PALETTES[3];
            document.documentElement.style.setProperty('--accent-rgb', palette.rgb);
            document.documentElement.style.setProperty('--accent-hover-rgb', palette.hoverRgb);
            document.documentElement.style.setProperty('--accent-hex', palette.hex);
        }

        function setThemeMode(mode) {
            userSettings.themeMode = mode;
            saveSettingsToStorage();
            applyUserSettingsToUI();
        }

        function setAccentPalette(paletteId) {
            userSettings.paletteId = paletteId;
            saveSettingsToStorage();
            applyUserSettingsToUI();
        }

        function updateSetting(key, value) {
            userSettings[key] = value;
            saveSettingsToStorage();
            applyUserSettingsToUI();
        }

        function updateFloorHudSensitivitySetting(val) {
            const num = Math.max(1, Math.min(5, parseInt(val, 10) || 2));
            userSettings.floorHudSensitivity = num;
            saveSettingsToStorage();
            renderSettingsUI();
        }

        function updateUserBodyweightSetting(rawVal) {
            const parsed = parseFloat(rawVal);
            if (isNaN(parsed) || parsed < 25 || parsed > 300) {
                showToast('Enter a valid bodyweight (25–300 kg)');
                return;
            }
            const rounded = Math.round(parsed * 10) / 10;
            userSettings.bodyWeightKg = rounded;
            if (!Array.isArray(userSettings.bodyWeightHistory)) {
                userSettings.bodyWeightHistory = [];
            }
            const today = getTodayIsoDate();
            const existingIdx = userSettings.bodyWeightHistory.findIndex(e => e.date === today);
            if (existingIdx !== -1) {
                userSettings.bodyWeightHistory[existingIdx].kg = rounded;
            } else {
                userSettings.bodyWeightHistory.push({ date: today, kg: rounded });
                if (userSettings.bodyWeightHistory.length > 30) {
                    userSettings.bodyWeightHistory = userSettings.bodyWeightHistory.slice(-30);
                }
            }
            saveSettingsToStorage();
            renderBodyweightHistoryStrip();
            if (activeWorkout) renderActiveWorkout();
            if (activeTab === 'analytics') renderBodyweightAnalyticsCard();
            showToast(`Bodyweight updated to ${rounded} kg`);
        }

        function renderBodyweightHistoryStrip() {
            const strip = document.getElementById('setting-bodyweight-history-strip');
            if (!strip) return;
            const hist = Array.isArray(userSettings.bodyWeightHistory) ? userSettings.bodyWeightHistory : [];
            if (hist.length === 0) {
                strip.innerHTML = `<span>No weigh-in trend logged yet</span><span>Current: ${getUserBodyweightKg()} kg</span>`;
                return;
            }
            const latest = hist[hist.length - 1];
            const first = hist[0];
            const delta = Math.round((latest.kg - first.kg) * 10) / 10;
            const deltaStr = hist.length > 1 ? ` (${delta >= 0 ? '+' : ''}${delta} kg trend)` : '';
            strip.innerHTML = `
                <span>${hist.length} weigh-in${hist.length === 1 ? '' : 's'} logged${deltaStr}</span>
                <span class="text-emerald-400 font-bold">Last: ${escapeHtml(formatDisplayDate(latest.date))}</span>
            `;
        }

        function renderSettingsUI() {
            ['dark', 'light', 'system'].forEach(m => {
                const btn = document.getElementById(`theme-btn-${m}`);
                if (!btn) return;
                const active = userSettings.themeMode === m;
                btn.className = active
                    ? 'py-2.5 px-3 rounded-xl border border-emerald-500 bg-emerald-500 text-obsidian text-xs font-extrabold transition'
                    : 'py-2.5 px-3 rounded-xl border border-slateborder bg-slatecard text-xs font-bold text-slate-300 transition';
            });

            const swatchGrid = document.getElementById('palette-swatches-grid');
            if (swatchGrid) {
                swatchGrid.innerHTML = COLOUR_PALETTES.map(p => {
                    const active = userSettings.paletteId === p.id;
                    return `
                        <button type="button" onclick="setAccentPalette('${p.id}')" class="p-2.5 rounded-xl border flex items-center gap-2 text-left transition ${active ? 'border-emerald-500 bg-emerald-500/15' : 'border-slateborder bg-slatecard/60'}">
                            <span class="w-4 h-4 rounded-full shrink-0" style="background:${p.hex};"></span>
                            <span class="text-xs font-extrabold text-white truncate">${escapeHtml(p.name)}</span>
                        </button>
                    `;
                }).join('');
            }

            const setChecked = (id, val) => { const el = document.getElementById(id); if (el) el.checked = Boolean(val); };
            const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = String(val); };

            setChecked('setting-vibrate', userSettings.vibrateEnabled);
            setVal('setting-bodyweight-kg', getUserBodyweightKg());
            renderBodyweightHistoryStrip();
            setVal('setting-home-animation', userSettings.homeAnimation || 'orbit');
            setVal('setting-weight-step', userSettings.defaultWeightStep ?? 2.5);
            setVal('setting-rest-seconds', userSettings.defaultRestSeconds ?? 90);
            setVal('setting-1rm-formula', userSettings.oneRmFormula || 'epley');
            setChecked('setting-show-rpe', userSettings.showRpe);
            setChecked('setting-pr-toasts', userSettings.prToasts);
            setChecked('setting-pb-sound', userSettings.pbSoundEnabled !== false);
            setChecked('setting-wake-lock', userSettings.wakeLock);
            setChecked('setting-compact-mode', userSettings.compactMode);
            setChecked('setting-gym-spotlight', Boolean(userSettings.gymSpotlightMode));
            document.documentElement.classList.toggle('gym-spotlight-mode', Boolean(userSettings.gymSpotlightMode));

            const hudOn = userSettings.floorHudEnabled !== false;
            const sensLevel = Math.max(1, Math.min(5, Number(userSettings.floorHudSensitivity) || 2));
            const sensDescriptions = {
                1: '1 / 5 (Ultra Low)',
                2: '2 / 5 (Low)',
                3: '3 / 5 (Balanced)',
                4: '4 / 5 (Responsive)',
                5: '5 / 5 (Instant)'
            };
            setChecked('setting-floor-hud', hudOn);
            setVal('setting-floor-hud-sens', sensLevel);
            const sensLabel = document.getElementById('setting-floor-hud-sens-label');
            if (sensLabel) sensLabel.textContent = sensDescriptions[sensLevel] || '2 / 5 (Low)';
            const sensWrap = document.getElementById('setting-floor-hud-sens-wrap');
            if (sensWrap) sensWrap.classList.toggle('opacity-45', !hudOn);
        }

        function exportDataAsJSON() {
            const payload = {
                exportedAt: new Date().toISOString(),
                settings: userSettings,
                exerciseLibrary,
                splitTemplates,
                sessions
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sambos-slambo-backup-${getTodayIsoDate()}.json`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
        }

        async function shareWeeklySlamboRecap() {
            const styles = getComputedStyle(document.documentElement);
            const accentHex = (styles.getPropertyValue('--accent-hex') || styles.getPropertyValue('--color-accent') || '#3b82f6').trim();
            const isLight = document.documentElement.classList.contains('light-theme') ||
                            (typeof userSettings !== 'undefined' && (userSettings.themeMode === 'light' || userSettings.theme === 'light'));

            const bgMain = isLight ? '#f1f5f9' : '#09090b';
            const bgCard = isLight ? '#ffffff' : '#121216';
            const borderCol = isLight ? '#cbd5e1' : '#272732';
            const textMain = isLight ? '#0f172a' : '#f4f4f5';
            const textMuted = isLight ? '#475569' : '#94a3b8';

            const now = new Date();
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const weekSessions = (sessions || []).filter(s => {
                if (!s.date) return false;
                const d = new Date(s.date + 'T00:00:00');
                return d >= sevenDaysAgo;
            });

            let totalTonnage = 0;
            let totalSets = 0;
            let topLift = { name: 'None logged', weight: 0, reps: 0 };
            const muscleCounts = {};

            weekSessions.forEach(sess => {
                (sess.exercises || []).forEach(ex => {
                    const m = (typeof inferExerciseMuscleGroup === 'function'
                        ? inferExerciseMuscleGroup(ex.name, sess.splitName)
                        : (getExerciseMeta(ex.name)?.muscle || 'General'));
                    muscleCounts[m] = (muscleCounts[m] || 0) + (ex.sets?.length || 0);
                    (ex.sets || []).forEach(set => {
                        const w = typeof getEffectiveSetLoad === 'function'
                            ? getEffectiveSetLoad(ex.name, set.weight)
                            : (Number(set.weight) || 0);
                        const r = Number(set.reps) || 0;
                        totalTonnage += w * r;
                        totalSets++;
                        if (w > topLift.weight || (w === topLift.weight && r > topLift.reps)) {
                            topLift = { name: ex.name, weight: w, reps: r };
                        }
                    });
                });
            });

            const topMuscle = Object.entries(muscleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Full Body';
            const lifetimeInfo = typeof computeLifetimeIronStats === 'function' ? computeLifetimeIronStats(sessions) : null;
            const rankName = lifetimeInfo?.currentRank?.name || lifetimeInfo?.rankTitle || 'IRON LIFTER';

            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1350;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.fillStyle = bgMain;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const glow = ctx.createRadialGradient(540, 220, 40, 540, 220, 620);
            glow.addColorStop(0, accentHex + (isLight ? '26' : '38'));
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = accentHex;
            ctx.font = '800 28px "JetBrains Mono", monospace';
            ctx.fillText("SAMBO'S SLAMBO • 7-DAY RECAP", 72, 110);

            ctx.fillStyle = textMain;
            ctx.font = 'italic 900 74px "Anton", Impact, sans-serif';
            ctx.fillText('WEEKLY REPORT', 72, 190);

            ctx.fillStyle = textMuted;
            ctx.font = '600 26px "JetBrains Mono", monospace';
            ctx.fillText(`${sevenDaysAgo.toLocaleDateString('en-GB')} – ${now.toLocaleDateString('en-GB')}`, 72, 238);

            ctx.fillStyle = bgCard;
            ctx.strokeStyle = accentHex;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(72, 290, 936, 260, 32);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = textMuted;
            ctx.font = '800 24px "JetBrains Mono", monospace';
            ctx.fillText('TOTAL WEEKLY TONNAGE', 120, 360);

            ctx.fillStyle = accentHex;
            ctx.font = '900 92px "JetBrains Mono", monospace';
            ctx.fillText(`${Math.round(totalTonnage).toLocaleString()} kg`, 120, 475);

            const stats = [
                { label: 'SESSIONS', value: `${weekSessions.length}` },
                { label: 'WORKING SETS', value: `${totalSets}` },
                { label: 'TOP FOCUS', value: topMuscle.toUpperCase() },
                { label: 'IRON RANK', value: rankName.toUpperCase() }
            ];

            stats.forEach((st, i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = 72 + col * 484;
                const y = 590 + row * 220;

                ctx.fillStyle = bgCard;
                ctx.strokeStyle = borderCol;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(x, y, 452, 190, 28);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = textMuted;
                ctx.font = '800 22px "JetBrains Mono", monospace';
                ctx.fillText(st.label, x + 36, y + 62);

                ctx.fillStyle = textMain;
                ctx.font = '900 42px "Inter", system-ui, sans-serif';
                ctx.fillText(st.value, x + 36, y + 132);
            });

            ctx.fillStyle = bgCard;
            ctx.strokeStyle = borderCol;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(72, 1050, 936, 170, 28);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = accentHex;
            ctx.font = '800 22px "JetBrains Mono", monospace';
            ctx.fillText('HEAVIEST SET THIS WEEK', 112, 1110);

            ctx.fillStyle = textMain;
            ctx.font = '900 34px "Inter", system-ui, sans-serif';
            const topText = topLift.weight > 0
                ? `${topLift.name} — ${topLift.weight} kg × ${topLift.reps}`
                : 'No sets logged in the last 7 days';
            ctx.fillText(topText.slice(0, 40), 112, 1168);

            canvas.toBlob(async (blob) => {
                if (!blob) return;
                const file = new File([blob], 'sambos-slambo-weekly-recap.png', { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({ files: [file], title: "Sambo's Slambo Weekly Recap" });
                        return;
                    } catch (err) {}
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'sambos-slambo-weekly-recap.png';
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 4000);
            }, 'image/png');
        }

        function exportDataAsCSV() {
            const rows = [['Date', 'Split', 'Exercise', 'Set', 'Weight_kg', 'Reps', 'RPE', 'Set_Type']];
            sessions.forEach(s => {
                (s.exercises || []).forEach(ex => {
                    (ex.sets || []).forEach((st, idx) => {
                        rows.push([s.date, `"${(s.splitName || '').replace(/"/g, '""')}"`, `"${ex.name.replace(/"/g, '""')}"`, idx + 1, st.weight || 0, st.reps || 0, st.rpe || '', st.type || 'normal']);
                    });
                });
            });
            const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sambos-slambo-logs-${getTodayIsoDate()}.csv`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
        }

        function openJsonClipboardModal() {
            const payload = JSON.stringify({
                exportedAt: new Date().toISOString(),
                settings: userSettings,
                exerciseLibrary,
                splitTemplates,
                sessions
            }, null, 2);
            openModal(`
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <h3 class="text-base font-extrabold text-white">Copy or Paste Backup JSON</h3>
                        <button type="button" onclick="closeModal()" class="text-xs font-bold text-slate-400">✕</button>
                    </div>
                    <textarea id="json-clipboard-textarea" rows="8" class="w-full p-2.5 rounded-xl bg-obsidian border border-slateborder font-mono text-[11px] text-slate-200">${escapeHtml(payload)}</textarea>
                    <div class="flex items-center justify-end gap-2">
                        <button type="button" onclick="copyJsonFromModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-extrabold text-sky-400">Copy JSON</button>
                        <button type="button" onclick="importJsonFromModal()" class="px-3.5 py-2 rounded-xl bg-emerald-500 text-obsidian text-xs font-extrabold">Restore JSON</button>
                    </div>
                </div>
            `);
        }

        function copyJsonFromModal() {
            const ta = document.getElementById('json-clipboard-textarea');
            if (!ta) return;
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            navigator.clipboard?.writeText(ta.value).catch(() => {});
            showToast('JSON copied to clipboard');
        }

        function importJsonFromModal() {
            const raw = document.getElementById('json-clipboard-textarea')?.value || '';
            applyImportedPayloadText(raw);
        }

        function importDataFromJSONFile(event) {
            const file = event.target?.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => applyImportedPayloadText(String(reader.result || ''));
            reader.readAsText(file);
            event.target.value = '';
        }

        function applyImportedPayloadText(rawText) {
            try {
                const parsed = JSON.parse(rawText);
                if (Array.isArray(parsed.sessions)) {
                    sessions = parsed.sessions.map((s, idx) => ({
                        ...s,
                        id: (s && s.id !== undefined && s.id !== null && String(s.id).trim() !== '')
                            ? String(s.id)
                            : `sess_imp_${Date.now()}_${idx}`
                    }));
                    saveSessionsToStorage();
                }
                if (Array.isArray(parsed.exerciseLibrary) && parsed.exerciseLibrary.length > 0) {
                    exerciseLibrary = parsed.exerciseLibrary;
                    saveLibraryToStorage();
                }
                if (Array.isArray(parsed.splitTemplates) && parsed.splitTemplates.length > 0) {
                    splitTemplates = parsed.splitTemplates;
                    saveTemplatesToStorage();
                }
                if (parsed.settings && typeof parsed.settings === 'object') {
                    userSettings = { ...DEFAULT_USER_SETTINGS, ...parsed.settings };
                    saveSettingsToStorage();
                    applyUserSettingsToUI();
                }
                closeModal();
                renderLogTabView();
                showToast('Backup restored successfully');
            } catch (e) {
                showToast('Invalid JSON backup file');
            }
        }

        function confirmClearDemoOrResetData() {
            openModal(`
                <div class="space-y-3">
                    <h3 class="text-base font-extrabold text-white">Clear All Workout Logs?</h3>
                    <p class="text-xs text-slate-400">This removes all saved workout sessions from local storage. Your splits and exercise library remain intact.</p>
                    <div class="flex items-center justify-end gap-2 pt-2">
                        <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-bold text-slate-300">Cancel</button>
                        <button type="button" onclick="clearAllWorkoutLogsConfirmed()" class="px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-extrabold">Clear Logs</button>
                    </div>
                </div>
            `);
        }

        function clearAllWorkoutLogsConfirmed() {
            sessions = [];
            saveSessionsToStorage();
            closeModal();
            renderLogTabView();
            showToast('All workout logs cleared');
        }

        // =====================================================================
        // MODAL, TOAST, HAPTICS, WAKE LOCK & HELPERS
        // =====================================================================
        function openModal(innerHtml, options = {}) {
            const backdrop = document.getElementById('app-modal-backdrop');
            const card = document.getElementById('app-modal-card');
            if (!backdrop || !card) return;
            if (modalCloseTimeout) {
                clearTimeout(modalCloseTimeout);
                modalCloseTimeout = null;
            }
            card.innerHTML = innerHtml;
            if (options.fullScreen) {
                backdrop.className = 'fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-stretch justify-center p-0';
                card.className = 'w-full h-full max-w-2xl bg-slatepanel border-x border-slateborder rounded-none p-4 flex flex-col gap-3 shadow-2xl overflow-hidden';
            } else if (options.topAligned) {
                backdrop.className = 'fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-3 pt-4';
                card.className = 'w-full max-w-md bg-slatepanel border border-slateborder rounded-2xl p-4 space-y-3 shadow-2xl max-h-[82vh] overflow-y-auto';
            } else {
                backdrop.className = 'fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3';
                card.className = 'w-full max-w-md bg-slatepanel border border-slateborder rounded-2xl p-4 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto';
            }
            backdrop.classList.remove('hidden', 'animate-backdrop-exit');
            card.classList.remove('animate-modal-exit');
            void backdrop.offsetWidth;
            backdrop.classList.add('animate-backdrop-enter');
            card.classList.add('animate-modal-enter');
        }

        function closeModal() {
            const backdrop = document.getElementById('app-modal-backdrop');
            const card = document.getElementById('app-modal-card');
            if (!backdrop || backdrop.classList.contains('hidden')) return;
            if (modalCloseTimeout) clearTimeout(modalCloseTimeout);
            backdrop.classList.remove('animate-backdrop-enter');
            card?.classList.remove('animate-modal-enter');
            void backdrop.offsetWidth;
            backdrop.classList.add('animate-backdrop-exit');
            card?.classList.add('animate-modal-exit');
            modalCloseTimeout = setTimeout(() => {
                backdrop.classList.add('hidden');
                backdrop.classList.remove('animate-backdrop-exit');
                card?.classList.remove('animate-modal-exit');
                modalCloseTimeout = null;
            }, 170);
        }

        let toastTimeout = null;
        function showToast(message) {
            const banner = document.getElementById('toast-banner');
            const msgEl = document.getElementById('toast-message');
            if (!banner || !msgEl) return;
            if (toastHideTransitionTimeout) {
                clearTimeout(toastHideTransitionTimeout);
                toastHideTransitionTimeout = null;
            }
            msgEl.textContent = message;
            banner.classList.remove('hidden');
            requestAnimationFrame(() => {
                banner.classList.remove('toast-hidden-state');
            });
            if (toastTimeout) clearTimeout(toastTimeout);
            toastTimeout = setTimeout(hideToast, 3200);
        }

        function hideToast() {
            const banner = document.getElementById('toast-banner');
            if (!banner || banner.classList.contains('hidden')) return;
            banner.classList.add('toast-hidden-state');
            if (toastHideTransitionTimeout) clearTimeout(toastHideTransitionTimeout);
            toastHideTransitionTimeout = setTimeout(() => {
                banner.classList.add('hidden');
                toastHideTransitionTimeout = null;
            }, 240);
        }

        function triggerHaptic(pattern = 12) {
            if (!userSettings.vibrateEnabled || !navigator.vibrate) return;
            try { navigator.vibrate(pattern); } catch (e) {}
        }

        async function requestScreenWakeLock() {
            try {
                if ('wakeLock' in navigator && !wakeLockSentinel) {
                    wakeLockSentinel = await navigator.wakeLock.request('screen');
                }
            } catch (e) {}
        }

        function initKeyboardSafeInputScroll() {
            document.addEventListener('focusin', (e) => {
                const target = e.target;
                if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
                    setTimeout(() => {
                        try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) {}
                    }, 220);
                }
            });
        }

        function animateTonnageRollUp(el, fromVal, toVal, durationMs = 380) {
            if (!el) return;
            if (fromVal === toVal || Math.abs(toVal - fromVal) < 2) {
                el.textContent = `${toVal.toLocaleString()} kg`;
                return;
            }
            const start = performance.now();
            const tick = (now) => {
                const p = Math.min(1, (now - start) / durationMs);
                const eased = 1 - Math.pow(1 - p, 3);
                const curr = Math.round(fromVal + (toVal - fromVal) * eased);
                el.textContent = `${curr.toLocaleString()} kg`;
                if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        }

        function spawnFloatingArcadeVolume(x, y, volumeKg, isPr = false) {
            if (!volumeKg || volumeKg <= 0) return;
            const pop = document.createElement('div');
            pop.className = 'floating-arcade-pop';
            pop.style.left = `${Math.max(48, Math.min(window.innerWidth - 48, x))}px`;
            pop.style.top = `${Math.max(56, y)}px`;
            if (isPr) {
                pop.style.color = '#fbbf24';
                pop.style.fontSize = '15px';
                pop.style.textShadow = '0 2px 12px rgba(245, 158, 11, 0.75)';
                pop.textContent = `★ PR! +${volumeKg.toLocaleString()} kg`;
            } else {
                const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent-hover-rgb').trim() || '96 165 250';
                pop.style.color = `rgb(${accentHex})`;
                pop.style.fontSize = '14px';
                pop.style.textShadow = '0 2px 10px rgba(0, 0, 0, 0.65)';
                pop.textContent = `+${volumeKg.toLocaleString()} kg`;
            }
            document.body.appendChild(pop);
            setTimeout(() => pop.remove(), 1020);
        }

        // =====================================================================
        // GYM-BRO PB MADNESS CELEBRATION (STAMP, SHAKE, PLATES, CHALK & AUDIO)
        // =====================================================================
        const PB_HYPE_TITLES = [
            'NEW PB!',
            'LIGHTWEIGHT BABY!',
            'IRON BEAST!',
            'RECORD SMASHED!',
            'PURE MASS!'
        ];
        let pbSlamHideTimer = null;
        let activeCelebrationRafId = null;
        let pbImpactTimeout = null;

        function playGymBroPbSoundEffect() {
            if (userSettings.pbSoundEnabled === false) return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            try {
                const ctx = new AudioCtx();
                const now = ctx.currentTime;

                // 1. Metallic Barbell Plate Clank (dual high-Q resonant pings)
                [1420, 2190, 3180].forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = i === 0 ? 'triangle' : 'sine';
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.24);
                    gain.gain.setValueAtTime(0.18 / (i + 1), now);
                    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.27);
                });

                // 2. Heavy 808 Sub-Bass Impact Drop
                const subOsc = ctx.createOscillator();
                const subGain = ctx.createGain();
                subOsc.type = 'sine';
                subOsc.frequency.setValueAtTime(115, now + 0.03);
                subOsc.frequency.exponentialRampToValueAtTime(36, now + 0.48);
                subGain.gain.setValueAtTime(0.32, now + 0.03);
                subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
                subOsc.connect(subGain);
                subGain.connect(ctx.destination);
                subOsc.start(now + 0.03);
                subOsc.stop(now + 0.54);

                // 3. Stadium Brass / Power Chord Fanfare
                const chordNotes = [261.63, 329.63, 392.00, 523.25];
                chordNotes.forEach((freq) => {
                    const osc = ctx.createOscillator();
                    const filter = ctx.createBiquadFilter();
                    const gain = ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(freq, now + 0.12);
                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(1950, now + 0.12);
                    gain.gain.setValueAtTime(0.001, now + 0.12);
                    gain.gain.linearRampToValueAtTime(0.075, now + 0.17);
                    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + 0.12);
                    osc.stop(now + 0.74);
                });

                setTimeout(() => { try { ctx.close(); } catch (e) {} }, 950);
            } catch (e) {}
        }

        function spawnPbShockwaveRings(cx, cy) {
            [0, 140, 280].forEach((delay, idx) => {
                setTimeout(() => {
                    const ring = document.createElement('div');
                    ring.className = 'pb-shockwave-ring';
                    ring.style.left = `${cx}px`;
                    ring.style.top = `${cy}px`;
                    ring.style.borderColor = idx === 1 ? '#fbbf24' : (idx === 2 ? 'rgb(var(--accent-hover-rgb))' : 'var(--accent-hex)');
                    document.body.appendChild(ring);
                    setTimeout(() => ring.remove(), 960);
                }, delay);
            });
        }

        function triggerGymBroPbCelebration({ exerciseName, weight, reps, e1rm, prTagLabel, originX = null, originY = null }) {
            const cx = originX !== null ? originX : window.innerWidth * 0.5;
            const cy = originY !== null ? originY : window.innerHeight * 0.48;

            if (pbImpactTimeout) {
                clearTimeout(pbImpactTimeout);
                pbImpactTimeout = null;
            }

            // 1. Heavy drop haptic rumble & audio clank
            triggerHaptic([45, 50, 75, 45, 110]);
            playGymBroPbSoundEffect();

            // 2. Single clean impact synced to the barbell drop landing (~380ms)
            pbImpactTimeout = setTimeout(() => {
                const mainEl = document.querySelector('main');
                if (mainEl) {
                    mainEl.classList.remove('pb-screen-shake');
                    void mainEl.offsetWidth;
                    mainEl.classList.add('pb-screen-shake');
                    setTimeout(() => mainEl.classList.remove('pb-screen-shake'), 580);
                }

                const edgeFlash = document.getElementById('pb-edge-flash-overlay');
                if (edgeFlash) {
                    edgeFlash.classList.remove('is-flashing');
                    void edgeFlash.offsetWidth;
                    edgeFlash.classList.add('is-flashing');
                }
                spawnPbShockwaveRings(window.innerWidth * 0.5, window.innerHeight * 0.52);
                launchCelebrationParticles(cx, cy, 88, true);
                pbImpactTimeout = null;
            }, 380);

            // 3. Full-Width Barbell Plate Drop & Unobstructed PB Card
            const slamWrap = document.getElementById('pb-slam-banner-wrap');
            if (slamWrap) {
                if (pbSlamHideTimer) clearTimeout(pbSlamHideTimer);
                const headline = PB_HYPE_TITLES[Math.floor(Math.random() * PB_HYPE_TITLES.length)];
                const shortEx = String(exerciseName || 'LIFT').toUpperCase();
                slamWrap.innerHTML = `
                    <div class="w-full max-w-[420px] flex flex-col items-center gap-4">
                        <!-- Unobstructed Full-Width PB Card -->
                        <div class="pb-barbell-card ${String(prTagLabel || '').includes('DOUBLE') ? 'pb-theme-double' : (String(prTagLabel || '').includes('1RM') ? 'pb-theme-e1rm' : 'pb-theme-load')} relative w-full rounded-3xl p-5 sm:p-6 text-center space-y-3 overflow-hidden">
                            <div class="relative inline-flex items-center justify-center gap-1.5 px-3.5 py-1 rounded-full border font-mono text-[10px] font-black tracking-widest uppercase"
                                style="background: rgba(var(--accent-rgb), 0.22); border-color: rgb(var(--accent-hover-rgb)); color: #ffffff;">
                                <span>👑</span>
                                <span>${escapeHtml(prTagLabel || 'ALL-TIME PERSONAL BEST')}</span>
                                <span>👑</span>
                            </div>

                            <div class="relative slambo-wordmark pb-slam-headline leading-none tracking-wide" style="font-size: clamp(2.4rem, 11vw, 3.6rem);">
                                ${escapeHtml(headline)}
                            </div>

                            <div class="relative text-sm sm:text-base font-extrabold tracking-wide px-1 leading-tight" style="color: #f8fafc;">
                                ${escapeHtml(shortEx)}
                            </div>

                            <div class="relative grid grid-cols-2 gap-2.5 pt-1">
                                <div class="rounded-2xl bg-black/70 border border-white/15 px-3 py-2.5">
                                    <div class="font-mono text-[9px] font-bold uppercase tracking-wider" style="color: #cbd5e1;">New Record</div>
                                    <div class="font-mono font-black text-base sm:text-lg mt-0.5" style="color: #ffffff;">${weight} kg × ${reps}</div>
                                </div>
                                <div class="rounded-2xl bg-black/70 border border-white/15 px-3 py-2.5">
                                    <div class="font-mono text-[9px] font-bold uppercase tracking-wider" style="color: #cbd5e1;">Est. 1RM</div>
                                    <div class="font-mono font-black text-base sm:text-lg mt-0.5" style="color: #fcd34d;">${e1rm ? `${e1rm} kg` : '—'}</div>
                                </div>
                            </div>

                            <!-- Live Overload Meter -->
                            <div class="pt-1 space-y-1 text-left">
                                <div class="flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-widest" style="color: #cbd5e1;">
                                    <span>Overload Meter</span>
                                    <span style="color: rgb(var(--accent-hover-rgb));">MAXED OUT ✓</span>
                                </div>
                                <div class="w-full h-2.5 rounded-full bg-black/80 border border-white/15 overflow-hidden">
                                    <div class="pb-overload-fill h-full rounded-full"></div>
                                </div>
                            </div>
                        </div>

                        <!-- Full-Width Calibrated Olympic Barbell Drop -->
                        <div class="pb-bar-drop-wrap w-full px-1">
                            <svg viewBox="0 0 380 86" class="w-full h-auto overflow-visible drop-shadow-[0_14px_26px_rgba(0,0,0,0.95)]" aria-hidden="true">
                                <!-- Slightly Bowed Steel Bar Shaft under heavy PR load -->
                                <path d="M 10 40 Q 190 50 370 40" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round" fill="none"/>
                                <path d="M 10 38.5 Q 190 48.5 370 38.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.85"/>
                                <!-- Left Sleeve & Slamming Calibrated Plates -->
                                <g class="pb-plate-slam-l">
                                    <rect x="66" y="30" width="6" height="22" rx="1.5" fill="#94a3b8"/>
                                    <rect x="52" y="8" width="13" height="66" rx="3" fill="var(--accent-hex)" stroke="#ffffff" stroke-width="1.2"/>
                                    <rect x="38" y="12" width="12" height="58" rx="2.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/>
                                    <rect x="26" y="18" width="10" height="46" rx="2" fill="#eab308" stroke="#fef08a" stroke-width="1"/>
                                    <rect x="18" y="29" width="7" height="24" rx="1.5" fill="#e2e8f0" stroke="#0f172a" stroke-width="1"/>
                                </g>
                                <!-- Right Sleeve & Slamming Calibrated Plates -->
                                <g class="pb-plate-slam-r">
                                    <rect x="308" y="30" width="6" height="22" rx="1.5" fill="#94a3b8"/>
                                    <rect x="315" y="8" width="13" height="66" rx="3" fill="var(--accent-hex)" stroke="#ffffff" stroke-width="1.2"/>
                                    <rect x="330" y="12" width="12" height="58" rx="2.5" fill="#dc2626" stroke="#fca5a5" stroke-width="1.2"/>
                                    <rect x="344" y="18" width="10" height="46" rx="2" fill="#eab308" stroke="#fef08a" stroke-width="1"/>
                                    <rect x="355" y="29" width="7" height="24" rx="1.5" fill="#e2e8f0" stroke="#0f172a" stroke-width="1"/>
                                </g>
                            </svg>
                        </div>
                    </div>
                `;
                slamWrap.classList.remove('hidden');

                pbSlamHideTimer = setTimeout(() => {
                    slamWrap.classList.add('hidden');
                    slamWrap.innerHTML = '';
                }, 3850);
            }
        }

        function previewGymBroPbCelebration() {
            triggerGymBroPbCelebration({
                exerciseName: 'Flat Barbell Bench Press',
                weight: 140,
                reps: 5,
                e1rm: 163.3,
                prTagLabel: 'DOUBLE PB • MAX LOAD & 1RM'
            });
        }

        function launchCelebrationParticles(originX = null, originY = null, count = 48, gymBroMode = false) {
            const canvas = document.getElementById('celebration-particle-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            if (activeCelebrationRafId) {
                cancelAnimationFrame(activeCelebrationRafId);
                activeCelebrationRafId = null;
            }

            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            canvas.classList.remove('hidden');

            const startX = originX !== null ? originX : canvas.width * 0.5;
            const startY = originY !== null ? originY : canvas.height * 0.35;
            const palette = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#38bdf8'];
            const plateSpecs = [
                { kg: '25', color: '#ef4444', rim: '#fca5a5', r: 16 },
                { kg: '20', color: '#3b82f6', rim: '#93c5fd', r: 15 },
                { kg: '15', color: '#eab308', rim: '#fef08a', r: 14 },
                { kg: '10', color: '#22c55e', rim: '#86efac', r: 13 }
            ];

            const particles = Array.from({ length: count }, (_, idx) => {
                const angle = Math.random() * Math.PI * 2;
                const speed = gymBroMode ? (4.0 + Math.random() * 11.0) : (2.5 + Math.random() * 6.5);
                let kind = 'dot';
                if (gymBroMode) {
                    if (idx < 14) kind = 'plate';
                    else if (idx < 32) kind = 'chalk';
                    else if (idx < 50) kind = 'shrapnel';
                    else if (idx < 66) kind = 'serum';
                    else kind = 'spark';
                }
                const spec = plateSpecs[idx % plateSpecs.length];
                return {
                    kind,
                    spec,
                    x: startX + (kind === 'chalk' ? (Math.random() - 0.5) * 48 : (Math.random() - 0.5) * 18),
                    y: startY + (kind === 'chalk' ? (Math.random() - 0.5) * 28 : (Math.random() - 0.5) * 14),
                    vx: Math.cos(angle) * speed * (kind === 'chalk' ? 0.65 : 1.05),
                    vy: Math.sin(angle) * speed * (kind === 'chalk' ? 0.55 : 1.05) - (kind === 'plate' || kind === 'shrapnel' ? 4.8 : 2.8),
                    rot: Math.random() * Math.PI * 2,
                    vRot: (Math.random() - 0.5) * 0.34,
                    size: kind === 'chalk' ? (16 + Math.random() * 20) : (kind === 'shrapnel' ? (7 + Math.random() * 8) : (4 + Math.random() * 5)),
                    color: palette[Math.floor(Math.random() * palette.length)],
                    alpha: kind === 'chalk' ? 0.78 : 1,
                    decay: kind === 'chalk' ? (0.012 + Math.random() * 0.01) : (0.012 + Math.random() * 0.011)
                };
            });

            // Jagged electric lightning bolts for Gym-Bro PB Madness
            const lightningBolts = gymBroMode ? Array.from({ length: 7 }, (_, bIdx) => {
                const ang = (bIdx / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
                const len = 110 + Math.random() * 130;
                const segs = 6;
                const pts = [{ x: startX, y: startY }];
                for (let s = 1; s <= segs; s++) {
                    const frac = s / segs;
                    const jitter = s === segs ? 0 : (Math.random() - 0.5) * 34;
                    const perpX = -Math.sin(ang) * jitter;
                    const perpY = Math.cos(ang) * jitter;
                    pts.push({
                        x: startX + Math.cos(ang) * len * frac + perpX,
                        y: startY + Math.sin(ang) * len * frac + perpY
                    });
                }
                return { pts, alpha: 1 };
            }) : [];

            const step = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                let alive = 0;

                // Draw crackling electric lightning bolts
                lightningBolts.forEach(bolt => {
                    if (bolt.alpha <= 0) return;
                    alive++;
                    bolt.alpha -= 0.048;
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, bolt.alpha);
                    ctx.strokeStyle = '#fef08a';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    bolt.pts.forEach((pt, i) => {
                        if (i === 0) ctx.moveTo(pt.x, pt.y);
                        else ctx.lineTo(pt.x, pt.y);
                    });
                    ctx.stroke();
                    ctx.restore();
                });

                particles.forEach(p => {
                    if (p.alpha <= 0) return;
                    alive++;
                    p.x += p.vx;
                    p.y += p.vy;
                    p.rot += p.vRot;

                    if (p.kind === 'chalk') {
                        p.vx *= 0.94;
                        p.vy *= 0.94;
                        p.size += 0.65;
                        p.alpha -= p.decay;
                        ctx.save();
                        ctx.globalAlpha = Math.max(0, p.alpha * 0.45);
                        ctx.fillStyle = '#e2e8f0';
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                        return;
                    }

                    if (p.kind === 'plate') {
                        p.vy += 0.24;
                        p.alpha -= p.decay * 0.85;
                        ctx.save();
                        ctx.globalAlpha = Math.max(0, p.alpha);
                        ctx.translate(p.x, p.y);
                        ctx.rotate(p.rot);
                        const r = p.spec.r;
                        // Outer calibrated bumper plate
                        ctx.fillStyle = p.spec.color;
                        ctx.beginPath();
                        ctx.arc(0, 0, r, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.lineWidth = 2;
                        ctx.strokeStyle = p.spec.rim;
                        ctx.stroke();
                        // Inner hub & center sleeve hole
                        ctx.fillStyle = '#18181f';
                        ctx.beginPath();
                        ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = '#ffffff';
                        ctx.font = '900 8px "JetBrains Mono", monospace';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(p.spec.kg, 0, -r * 0.64);
                        ctx.restore();
                        return;
                    }

                    if (p.kind === 'shrapnel') {
                        p.vy += 0.28;
                        p.alpha -= p.decay * 0.9;
                        ctx.save();
                        ctx.globalAlpha = Math.max(0, p.alpha);
                        ctx.translate(p.x, p.y);
                        ctx.rotate(p.rot);
                        ctx.fillStyle = '#18181f';
                        ctx.strokeStyle = '#fbbf24';
                        ctx.lineWidth = 1.6;
                        ctx.beginPath();
                        ctx.moveTo(-p.size, -p.size * 0.6);
                        ctx.lineTo(p.size * 0.9, -p.size * 0.2);
                        ctx.lineTo(p.size * 0.3, p.size * 0.85);
                        ctx.lineTo(-p.size * 0.7, p.size * 0.4);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.restore();
                        return;
                    }

                    if (p.kind === 'serum') {
                        p.vy += 0.22;
                        p.alpha -= p.decay;
                        ctx.save();
                        ctx.globalAlpha = Math.max(0, p.alpha);
                        const accentHoverRgb = getComputedStyle(document.documentElement).getPropertyValue('--accent-hover-rgb').trim() || '96 165 250';
                        ctx.fillStyle = `rgb(${accentHoverRgb.split(/\s+/).join(', ')})`;
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                        return;
                    }

                    p.vy += 0.18;
                    p.alpha -= p.decay;
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.fillStyle = p.kind === 'spark' ? '#fbbf24' : p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                });

                if (alive > 0) {
                    activeCelebrationRafId = requestAnimationFrame(step);
                } else {
                    activeCelebrationRafId = null;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    canvas.classList.add('hidden');
                }
            };
            activeCelebrationRafId = requestAnimationFrame(step);
        }

        function getTodayIsoDate() {
            const now = new Date();
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        }

        function formatDisplayDate(isoStr) {
            if (!isoStr) return '';
            const parts = String(isoStr).split('-');
            if (parts.length !== 3) return isoStr;
            const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
            return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        }

        function escapeHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function escapeJsString(str) {
            return String(str ?? '')
                .replace(/\\/g, '\\\\')
                .replace(/'/g, "\\'")
                .replace(/"/g, '&quot;')
                .replace(/\n/g, '\\n');
        }


function toggleGymSpotlightMode(enabled) {
    userSettings.gymSpotlightMode = Boolean(enabled);
    document.documentElement.classList.toggle('gym-spotlight-mode', Boolean(enabled));
    saveSettingsToStorage();
    triggerHaptic(12);
    showToast(enabled ? 'Gym Spotlight glare mode enabled' : 'Gym Spotlight glare mode off');
}

let stickyDockScrollBound = false;
let headerJumpSuppressUntil = 0;

function unmergeHeaderActiveLift() {
    const headerEl = document.querySelector('header');
    const slotEl = document.getElementById('header-active-lift-slot');
    if (headerEl) headerEl.classList.remove('is-merged-active-lift');
    if (slotEl) slotEl.classList.add('hidden');
}

function scrollToCurrentActiveExercise() {
    if (!activeWorkout) return;
    const idx = (activeWorkout.exercises || []).findIndex(ex => Array.isArray(ex.sets) && ex.sets.some(s => !s.done));
    const targetIdx = idx === -1 ? 0 : idx;
    const el = document.querySelector(`[data-exercise-wrapper-idx="${targetIdx}"]`);
    headerJumpSuppressUntil = Date.now() + 750;
    unmergeHeaderActiveLift();
    if (el) {
        const headerEl = document.querySelector('header');
        const offset = (headerEl ? headerEl.getBoundingClientRect().height : 64) + 14;
        const targetTop = window.scrollY + el.getBoundingClientRect().top - offset;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
    setTimeout(syncStickyDockMergeState, 780);
}

function syncStickyDockMergeState() {
    const headerEl = document.querySelector('header');
    const slotEl = document.getElementById('header-active-lift-slot');
    if (!headerEl || !slotEl || !activeWorkout || activeTab !== 'log') {
        unmergeHeaderActiveLift();
        return;
    }
    if (Date.now() < headerJumpSuppressUntil) {
        unmergeHeaderActiveLift();
        return;
    }
    const exs = activeWorkout.exercises || [];
    const idx = exs.findIndex(ex => Array.isArray(ex.sets) && ex.sets.some(s => !s.done));
    if (idx === -1 || !exs[idx]) {
        unmergeHeaderActiveLift();
        return;
    }
    const cardEl = document.querySelector(`[data-exercise-wrapper-idx="${idx}"]`);
    if (!cardEl) {
        unmergeHeaderActiveLift();
        return;
    }
    const headerBottom = headerEl.getBoundingClientRect().bottom;
    const rect = cardEl.getBoundingClientRect();
    // Merge into existing header whenever the active lift is scrolled above or below the viewport
    const scrolledAway = rect.top < headerBottom - 6 || rect.bottom > window.innerHeight - 16;

    if (scrolledAway) {
        const ex = exs[idx];
        const nextSetIdx = ex.sets.findIndex(s => !s.done);
        const doneCount = ex.sets.filter(s => s.done).length;
        const nameEl = document.getElementById('header-merged-lift-name');
        const subEl = document.getElementById('header-merged-lift-sub');
        const jumpBtn = document.getElementById('header-merged-jump-btn');
        if (nameEl) nameEl.textContent = ex.name;
        if (subEl) subEl.textContent = `Set ${nextSetIdx + 1}/${ex.sets.length} • ${doneCount} done`;
        if (jumpBtn) jumpBtn.textContent = rect.top < headerBottom - 6 ? 'Jump ↑' : 'Jump ↓';
        headerEl.classList.add('is-merged-active-lift');
        slotEl.classList.remove('hidden');
    } else {
        unmergeHeaderActiveLift();
    }
}

function updateStickyActiveExerciseDock() {
    if (!activeWorkout || activeTab !== 'log') {
        unmergeHeaderActiveLift();
        return;
    }
    if (!stickyDockScrollBound) {
        stickyDockScrollBound = true;
        window.addEventListener('scroll', syncStickyDockMergeState, { passive: true });
        window.addEventListener('resize', syncStickyDockMergeState, { passive: true });
    }
    syncStickyDockMergeState();
}

function buildSetGhostDeltaBadge(exName, setIdx, currentWeight, currentReps) {
    const last = findLastSessionForExercise(exName);
    const prevSet = last?.exercise?.sets?.[setIdx];
    if (!prevSet) return '';
    const prevW = parseFloat(prevSet.weight);
    const currW = parseFloat(currentWeight);
    if (isNaN(prevW) || isNaN(currW)) return '';
    const diffW = Math.round((currW - prevW) * 100) / 100;
    if (diffW > 0) {
        return `<span class="set-ghost-delta bg-emerald-500/15 text-emerald-400">+${diffW}kg vs last</span>`;
    }
    if (diffW < 0) {
        return `<span class="set-ghost-delta bg-amber-500/15 text-amber-300">${diffW}kg vs last</span>`;
    }
    const prevR = parseInt(prevSet.reps, 10);
    const currR = parseInt(currentReps, 10);
    if (!isNaN(prevR) && !isNaN(currR) && currR !== prevR) {
        const diffR = currR - prevR;
        return `<span class="set-ghost-delta ${diffR > 0 ? 'bg-sky-500/15 text-sky-400' : 'bg-slatecard text-slate-400'}">${diffR > 0 ? '+' : ''}${diffR} rep</span>`;
    }
    return '';
}

async function sharePrPosterCard(exerciseName, weight, reps, e1rm, prTagLabel) {
    const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent-hex').trim() || '#3b82f6';
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const glow = ctx.createRadialGradient(540, 420, 40, 540, 420, 650);
    glow.addColorStop(0, accentHex + '55');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, 984, 1254);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(prTagLabel || 'PERSONAL BEST').toUpperCase(), 540, 220);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 112px "Anton", Impact, sans-serif';
    ctx.fillText('NEW PB', 540, 355);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.fillText(String(exerciseName || 'LIFT').slice(0, 34), 540, 500);

    ctx.fillStyle = accentHex;
    ctx.font = '900 108px "JetBrains Mono", monospace';
    ctx.fillText(`${weight} kg × ${reps}`, 540, 720);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 36px "JetBrains Mono", monospace';
    ctx.fillText(`EST. 1RM: ${e1rm || '—'} kg`, 540, 830);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 900 44px "Anton", Impact, sans-serif';
    ctx.fillText("SAMBO'S SLAMBO", 540, 1185);

    canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], 'sambo-pr-poster.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: "NEW PB — Sambo's Slambo" }); return; } catch (e) {}
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sambo-pr-poster.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, 'image/png');
}


// =====================================================================
// v2.43 SLAMBO WRAPPED & TIME-TRAVEL SESSION DIFF
// =====================================================================
let slamboWrappedSlideIdx = 0;

function computeSlamboWrappedData() {
    const totalSessions = sessions.length;
    const lifetime = computeLifetimeIronStats(sessions);
    let totalSets = 0;
    let failureSets = 0;
    let cableSets = 0;
    let supersetSessions = 0;
    const liftTonnage = new Map();
    const liftBestE1rm = new Map();

    sessions.forEach(sess => {
        const exs = sess.exercises || [];
        if (exs.some(e => e.supersetGroup)) supersetSessions++;
        exs.forEach(ex => {
            const meta = getExerciseMeta(ex.name);
            if (meta.isCableMachine) cableSets += (ex.sets || []).length;
            (ex.sets || []).forEach(s => {
                totalSets++;
                if (s.type === 'failure') failureSets++;
                const effW = getEffectiveSetLoad(ex.name, s.weight);
                const reps = Number(s.reps) || 0;
                const vol = effW * reps;
                liftTonnage.set(ex.name, (liftTonnage.get(ex.name) || 0) + vol);
                const e1 = computeOneRepMax(effW, reps);
                if (e1 > (liftBestE1rm.get(ex.name) || 0)) {
                    liftBestE1rm.set(ex.name, e1);
                }
            });
        });
    });

    const topLiftEntry = Array.from(liftTonnage.entries()).sort((a, b) => b[1] - a[1])[0] || ['None Yet', 0];
    const topE1rmEntry = Array.from(liftBestE1rm.entries()).sort((a, b) => b[1] - a[1])[0] || ['None Yet', 0];

    let persona = 'Tonnage Grinder';
    let personaDesc = 'Relentless working-set volume across every split.';
    if (totalSets > 0 && failureSets / totalSets >= 0.18) {
        persona = 'Failure Merchant';
        personaDesc = 'You tag [F] and squeeze every last fibre out of the stack.';
    } else if (totalSets > 0 && cableSets / totalSets >= 0.35) {
        persona = 'Pin-Stack Surgeon';
        personaDesc = 'Surgical micro-jumps across cable stacks and unilateral lines.';
    } else if (totalSessions > 0 && supersetSessions / totalSessions >= 0.5) {
        persona = 'Superset Speedrunner';
        personaDesc = 'Zero-rest pairings turning sessions into high-output bundles.';
    }

    return {
        totalSessions,
        totalSets,
        failureSets,
        totalKg: lifetime.totalKg,
        rankName: lifetime.currentRank.name,
        rankBadge: lifetime.currentRank.badge,
        topLiftName: topLiftEntry[0],
        topLiftKg: Math.round(topLiftEntry[1]),
        topE1rmName: topE1rmEntry[0],
        topE1rmKg: topE1rmEntry[1],
        persona,
        personaDesc
    };
}

function openSlamboWrappedModal(slideIdx = 0) {
    slamboWrappedSlideIdx = Math.max(0, Math.min(3, slideIdx));
    const d = computeSlamboWrappedData();
    const slides = [
        {
            kicker: 'SLIDE 1 / 4 • LIFETIME IRON',
            headline: `${d.totalKg.toLocaleString()} KG`,
            sub: `${d.rankBadge} • ${d.rankName}`,
            detail: `${d.totalSessions} sessions • ${d.totalSets} working sets logged`
        },
        {
            kicker: 'SLIDE 2 / 4 • GYM ARCHETYPE',
            headline: d.persona.toUpperCase(),
            sub: `${d.failureSets} [F] failure sets`,
            detail: d.personaDesc
        },
        {
            kicker: 'SLIDE 3 / 4 • HEAVYWEIGHT WORKHORSE',
            headline: d.topLiftName,
            sub: `${d.topLiftKg.toLocaleString()} kg cumulative volume`,
            detail: 'Highest total tonnage contribution in your logbook'
        },
        {
            kicker: 'SLIDE 4 / 4 • PEAK EST. 1RM',
            headline: `${d.topE1rmKg} KG`,
            sub: d.topE1rmName,
            detail: 'Top calculated one-rep max across all recorded lifts'
        }
    ];
    const curr = slides[slamboWrappedSlideIdx];

    openModal(`
        <div class="space-y-3.5">
            <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">${escapeHtml(curr.kicker)}</span>
                <button type="button" onclick="closeModal()" class="text-xs font-bold text-slate-400 hover:text-white px-2 py-1">✕</button>
            </div>
            <div class="wrapped-slide-card rounded-2xl p-6 text-center space-y-2.5">
                <div class="font-mono text-xs font-extrabold uppercase text-amber-400">${escapeHtml(curr.sub)}</div>
                <div class="slambo-wordmark text-3xl sm:text-4xl text-white break-words">${escapeHtml(curr.headline)}</div>
                <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(curr.detail)}</p>
            </div>
            <div class="flex items-center justify-between gap-2">
                <button type="button" onclick="openSlamboWrappedModal(${(slamboWrappedSlideIdx + 3) % 4})" class="px-3 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-extrabold text-slate-200">← Prev</button>
                <div class="flex items-center gap-1.5">
                    ${[0, 1, 2, 3].map(i => `<span class="h-1.5 rounded-full ${i === slamboWrappedSlideIdx ? 'w-5 bg-emerald-500' : 'w-1.5 bg-slate-600'}"></span>`).join('')}
                </div>
                <button type="button" onclick="openSlamboWrappedModal((${slamboWrappedSlideIdx} + 1) % 4)" class="px-3 py-2 rounded-xl bg-slatecard border border-slateborder text-xs font-extrabold text-slate-200">Next →</button>
            </div>
            <button type="button" onclick="exportSlamboWrappedSlidePng(${slamboWrappedSlideIdx})" class="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian text-xs font-extrabold shadow">
                Export Slide PNG
            </button>
        </div>
    `);
}

async function exportSlamboWrappedSlidePng(slideIdx) {
    const d = computeSlamboWrappedData();
    const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent-hex').trim() || '#3b82f6';
    const slides = [
        { kicker: 'SLAMBO WRAPPED • TOTAL IRON', big: `${d.totalKg.toLocaleString()} KG`, sub: `${d.rankBadge} ${d.rankName}`, foot: `${d.totalSessions} SESSIONS • ${d.totalSets} SETS` },
        { kicker: 'SLAMBO WRAPPED • PERSONA', big: d.persona.toUpperCase(), sub: `${d.failureSets} [F] SETS`, foot: d.personaDesc },
        { kicker: 'SLAMBO WRAPPED • TOP LIFT', big: d.topLiftName.slice(0, 24).toUpperCase(), sub: `${d.topLiftKg.toLocaleString()} KG VOLUME`, foot: "SAMBO'S SLAMBO" },
        { kicker: 'SLAMBO WRAPPED • PEAK 1RM', big: `${d.topE1rmKg} KG`, sub: d.topE1rmName.slice(0, 28).toUpperCase(), foot: "SAMBO'S SLAMBO" }
    ];
    const s = slides[slideIdx] || slides[0];

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const glow = ctx.createRadialGradient(840, 260, 30, 840, 260, 720);
    glow.addColorStop(0, accentHex + '66');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, 984, 1254);

    ctx.fillStyle = accentHex;
    ctx.font = '800 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.kicker, 540, 250);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 44px "JetBrains Mono", monospace';
    ctx.fillText(s.sub, 540, 440);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 104px "Anton", Impact, sans-serif';
    ctx.fillText(s.big, 540, 680);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 34px Inter, sans-serif';
    ctx.fillText(s.foot.slice(0, 46), 540, 1170);

    canvas.toBlob(async (blob) => {
        if (!blob) return;
        const fileName = `sambo-wrapped-slide-${slideIdx + 1}.png`;
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: "Sambo's Slambo Wrapped" }); return; } catch (e) {}
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, 'image/png');
}

function renderTimeTravelDiff() {
    const dateInput = document.getElementById('time-travel-diff-date');
    const resultsEl = document.getElementById('time-travel-diff-results');
    if (!resultsEl) return;

    const sortedDates = Array.from(new Set(sessions.map(s => s.date).filter(Boolean))).sort();
    if (dateInput && !dateInput.value) {
        dateInput.value = sortedDates[0] || getTodayIsoDate();
    }
    const cutoff = dateInput?.value || getTodayIsoDate();

    const pastSessions = sessions.filter(s => (s.date || '') <= cutoff);
    const pastStats = computeLifetimeIronStats(pastSessions);
    const nowStats = computeLifetimeIronStats(sessions);

    const deltaKg = nowStats.totalKg - pastStats.totalKg;
    const deltaSessions = sessions.length - pastSessions.length;

    const pastBest = new Map();
    const nowBest = new Map();
    const collectBest = (list, targetMap) => {
        list.forEach(sess => {
            (sess.exercises || []).forEach(ex => {
                (ex.sets || []).forEach(s => {
                    const e1 = computeOneRepMax(getEffectiveSetLoad(ex.name, s.weight), Number(s.reps) || 0);
                    if (e1 > (targetMap.get(ex.name) || 0)) targetMap.set(ex.name, e1);
                });
            });
        });
    };
    collectBest(pastSessions, pastBest);
    collectBest(sessions, nowBest);

    const movers = [];
    nowBest.forEach((nowVal, lift) => {
        const prevVal = pastBest.get(lift) || 0;
        if (prevVal > 0 && nowVal !== prevVal) {
            movers.push({ lift, diff: Math.round((nowVal - prevVal) * 10) / 10, nowVal });
        }
    });
    movers.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

    const moversHtml = movers.slice(0, 4).map(m => `
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-obsidian/80 border border-slateborder">
            <span class="font-bold text-white truncate">${escapeHtml(m.lift)}</span>
            <span class="px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${m.diff >= 0 ? 'diff-badge-up' : 'diff-badge-down'}">
                ${m.diff >= 0 ? '+' : ''}${m.diff} kg e1RM
            </span>
        </div>
    `).join('');

    resultsEl.innerHTML = `
        <div class="grid grid-cols-2 gap-2">
            <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder">
                <div class="text-[10px] font-bold uppercase text-slate-400">Tonnage Delta</div>
                <div class="font-mono font-extrabold text-sm ${deltaKg >= 0 ? 'text-emerald-400' : 'text-rose-400'} mt-0.5">
                    ${deltaKg >= 0 ? '+' : ''}${deltaKg.toLocaleString()} kg
                </div>
            </div>
            <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slateborder">
                <div class="text-[10px] font-bold uppercase text-slate-400">Sessions Added</div>
                <div class="font-mono font-extrabold text-sm text-white mt-0.5">+${deltaSessions}</div>
            </div>
        </div>
        ${moversHtml || `<div class="text-[11px] text-slate-400 text-center py-1">Pick an earlier logged date to see lift-by-lift e1RM movement.</div>`}
    `;
}
