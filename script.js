import { playInhaleSound, playHoldSound, playExhaleSound } from './sounds.js';

const body = document.body;
const circle = document.querySelector('.circle');
const glow = document.querySelector('.glow');
const phaseText = document.getElementById('phase-text');
const breathCountElement = document.getElementById('breath-count');
const sessionTimeElement = document.getElementById('session-time');
const modeSelect = document.getElementById('mode-select');
const modeDescription = document.getElementById('mode-description');
const startBtn = document.getElementById('start-btn');
const affirmationText = document.getElementById('affirmation-text');

const modes = {
    '478': {
        label: '4-7-8 Breathing',
        description: 'Inhale for 4, hold for 7, exhale for 8. Deep relaxation.',
        pattern: { inhale: 4000, hold: 7000, exhale: 8000 },
    },
    box: {
        label: 'Box Breathing',
        description: 'Inhale, hold, exhale, and pause evenly for 4 seconds.',
        pattern: { inhale: 4000, hold: 4000, exhale: 4000, holdAfterExhale: 4000 },
    },
    calm: {
        label: 'Big Deep Breaths',
        description: 'Simple 4-second inhale and 4-second exhale for deep, calming breaths.',
        pattern: { inhale: 4000, exhale: 4000 },
    },
};

let isRunning = false;
let breathCount = 0;
let sessionSeconds = 0;
let sessionTimerId = null;
let currentModeKey = '478';
const activeTimeouts = new Set();

const affirmations = [
    "You are enough",
    "Everything will be alright",
    "You are safe and secure",
    "You are doing your best",
    "You deserve peace and calm",
    "This moment is yours",
    "You are stronger than you know",
    "Take it one breath at a time",
    "You are exactly where you need to be",
    "You are worthy of rest",
    "You have everything you need",
    "You are capable and resilient",
    "Peace flows through you",
    "You are loved and supported",
    "You can handle whatever comes",
    "You are at peace with yourself",
    "Everything is working out",
    "You are healing and growing",
    "You trust the process",
    "You are present and mindful"
];

function updateBreathCountDisplay() {
    breathCountElement.textContent = breathCount.toString();
}

function clearActiveTimeouts() {
    activeTimeouts.forEach((id) => clearTimeout(id));
    activeTimeouts.clear();
}

function resetSession() {
    isRunning = false;
    clearActiveTimeouts();
    if (sessionTimerId !== null) {
        clearInterval(sessionTimerId);
        sessionTimerId = null;
    }
    circle.style.transform = 'scale(1)';
    glow.style.transform = 'scale(1)';
    breathCount = 0;
    sessionSeconds = 0;
    updateBreathCountDisplay();
    sessionTimeElement.textContent = '0s';
    body.classList.remove('phase-inhale', 'phase-hold', 'phase-exhale');
    startBtn.textContent = 'Start Session';
    if (phaseText) {
        phaseText.textContent = 'Ready...';
    }
    if (affirmationText) {
        affirmationText.textContent = '';
        affirmationText.classList.remove('visible');
    }
}

function stopSession() {
    if (!isRunning) return;
    isRunning = false;
    clearActiveTimeouts();
    if (sessionTimerId !== null) {
        clearInterval(sessionTimerId);
        sessionTimerId = null;
    }
    startBtn.textContent = 'Start Session';
}

function schedule(fn, delay) {
    const id = window.setTimeout(() => {
        activeTimeouts.delete(id);
        fn();
    }, delay);
    activeTimeouts.add(id);
    return id;
}

function showAffirmation() {
    if (!affirmationText) return;
    const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    affirmationText.textContent = randomAffirmation;
    affirmationText.classList.add('visible');
    
    // Fade out after 3 seconds
    schedule(() => {
        if (affirmationText) {
            affirmationText.classList.remove('visible');
        }
    }, 3000);
}

function setPhaseState(phase) {
    body.classList.remove('phase-inhale', 'phase-hold', 'phase-exhale');
    body.classList.add(`phase-${phase}`);

    if (phase === 'inhale') {
        if (phaseText) phaseText.textContent = 'Inhale';
        circle.style.transform = 'scale(1.35)'; // expand
        glow.style.transform = 'scale(1.1)';
        playInhaleSound();
    } else if (phase === 'hold') {
        if (phaseText) phaseText.textContent = 'Hold';
        circle.style.transform = 'scale(1.4)';
        glow.style.transform = 'scale(1.2)';
        playHoldSound();
    } else {
        if (phaseText) phaseText.textContent = 'Exhale';
        circle.style.transform = 'scale(0.9)'; // deflate
        glow.style.transform = 'scale(0.9)';
        playExhaleSound();
    }
}

function runBreathCycle() {
    if (!isRunning) return;

    const { pattern } = modes[currentModeKey];

    // Inhale
    setPhaseState('inhale');

    schedule(() => {
        if (!isRunning) return;

        // Hold (if pattern has hold)
        if (pattern.hold) {
            setPhaseState('hold');

            schedule(() => {
                if (!isRunning) return;
                runExhalePhase();
            }, pattern.hold);
        } else {
            // Skip hold for modes without it (like Big Deep Breaths)
            runExhalePhase();
        }
    }, pattern.inhale);

    function runExhalePhase() {
        if (!isRunning) return;

        // Exhale
        setPhaseState('exhale');

        schedule(() => {
            if (!isRunning) return;

            // Hold after exhale (for box breathing)
            if (pattern.holdAfterExhale) {
                setPhaseState('hold');

                schedule(() => {
                    if (!isRunning) return;
                    completeCycle();
                }, pattern.holdAfterExhale);
            } else {
                completeCycle();
            }
        }, pattern.exhale);
    }

    function completeCycle() {
        if (!isRunning) return;
        breathCount += 1;
        updateBreathCountDisplay();
        showAffirmation();
        runBreathCycle();
    }
}

function startSession() {
    if (isRunning) return;
    isRunning = true;
    startBtn.textContent = 'Stop Session';

    sessionTimerId = window.setInterval(() => {
        sessionSeconds += 1;
        sessionTimeElement.textContent = `${sessionSeconds}s`;
    }, 1000);

    runBreathCycle();
}

function updateMode(newMode) {
    currentModeKey = newMode;
    modeDescription.textContent = modes[newMode].description;
}

function attachEventHandlers() {
    modeSelect.addEventListener('change', (e) => {
        // Changing mode should reset and stop any running session
        resetSession();
        updateMode(e.target.value);
    });
    startBtn.addEventListener('click', () => {
        if (isRunning) {
            stopSession();
        } else {
            // resume or start without clearing breaths/time
            startSession();
        }
    });
}

function init() {
    circle.style.transform = 'scale(1)';
    glow.style.transform = 'scale(1)';
    updateMode(currentModeKey);
    updateBreathCountDisplay();
    sessionTimeElement.textContent = '0s';
    if (phaseText) {
        phaseText.textContent = 'Ready...';
    }
    if (affirmationText) {
        affirmationText.textContent = '';
    }
    attachEventHandlers();
}

init();