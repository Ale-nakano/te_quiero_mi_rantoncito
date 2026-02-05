import './style.css';
import { ParticleSystem } from './ParticleSystem.js';

// Configuration
const PHRASES = [
  "Hola mi ratoncito te amo",
  "Eres lo mejor que me ha pasado",
  "Cada momento contigo es magia",
  "Te quiero mi ratoncito",
  "Para siempre juntos",
  "Quieres ser mi san valentin?"
];

// Initialize
const canvas = document.getElementById('particle-canvas');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const uiLayer = document.getElementById('ui-layer');

const system = new ParticleSystem(canvas);
system.render(); // Start loop immediately for Starfield effect

// Interaction
startBtn.addEventListener('click', () => {
  startBtn.classList.add('hidden');
  uiLayer.style.pointerEvents = 'none';
  startSequence(0);
});

restartBtn.addEventListener('click', () => {
  restartBtn.classList.add('hidden');
  uiLayer.style.pointerEvents = 'none';
  system.explode(); // Reset particles
  setTimeout(() => {
    startSequence(0);
  }, 500);
});

function startSequence(index) {
  if (index < PHRASES.length) {
    // Show Phrase
    system.formText(PHRASES[index]);

    // Wait then next
    setTimeout(() => {
      // Explode briefly before forming next text handles better visual flow
      system.explode();

      setTimeout(() => {
        startSequence(index + 1);
      }, 1000); // Time traversing/exploding

    }, 4000); // Time reading the phrase
  } else {
    // Final Heart
    showHeart();
  }
}

function showHeart() {
  system.formHeart();

  // Show Restart Button after some time
  setTimeout(() => {
    restartBtn.classList.remove('hidden');
    uiLayer.style.pointerEvents = 'auto'; // Re-enable clicks
  }, 5000);
}
