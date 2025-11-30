// Simple chime sounds for each phase of the breath
const inhaleSound = new Audio('sounds/inhale.mp3');
const holdSound = new Audio('sounds/hold.mp3');
const exhaleSound = new Audio('sounds/exhale.mp3');

inhaleSound.volume = 0.7;
holdSound.volume = 0.7;
exhaleSound.volume = 0.7;

function playInhaleSound() {
    inhaleSound.currentTime = 0;
    inhaleSound.play().catch(() => {});
}

function playHoldSound() {
    holdSound.currentTime = 0;
    holdSound.play().catch(() => {});
}

function playExhaleSound() {
    exhaleSound.currentTime = 0;
    exhaleSound.play().catch(() => {});
}

export { playInhaleSound, playHoldSound, playExhaleSound };