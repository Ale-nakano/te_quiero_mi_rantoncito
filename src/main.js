import './style.css';
import { ParticleSystem } from './ParticleSystem.js';
import { ThreePlanet } from './ThreePlanet.js';

// Initialize
const canvas = document.getElementById('particle-canvas');
const uiLayer = document.getElementById('ui-layer');
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const questionText = document.getElementById('question-text');

// Init Three.js scene first in background
const threePlanet = new ThreePlanet('three-container');

const system = new ParticleSystem(canvas);
system.render(); // Start loop immediately for Starfield effect

// Logic
let noClickCount = 0;
const noMessages = [
  "¿Estás segura? 🥺",
  "Piénsalo otra vez 💭",
  "No puedes decir que no 😳",
  "Ándale di que sí 🥺",
  "Me vas a romper el corazón 💔",
  "Oye, piénsalo bien 😭",
  "Te lo suplico 🙏",
  "Última oportunidad... di que sí 🥺💖"
];

let yesSize = 1;

noBtn.addEventListener('mouseover', moveNoBtn);
noBtn.addEventListener('click', moveNoBtn);

function moveNoBtn() {
  noClickCount++;

  // Move "No" button
  const maxX = window.innerWidth - noBtn.offsetWidth - 40;
  const maxY = window.innerHeight - noBtn.offsetHeight - 40;

  const randomX = Math.max(20, Math.floor(Math.random() * maxX));
  const randomY = Math.max(20, Math.floor(Math.random() * maxY));

  noBtn.style.position = 'fixed';
  noBtn.style.left = `${randomX}px`;
  noBtn.style.top = `${randomY}px`;

  // Change text incrementally
  if (noClickCount <= noMessages.length) {
    questionText.innerText = noMessages[noClickCount - 1];
  } else {
    questionText.innerText = "¿Por qué sigues intentando? 😭";
  }

  // Grow "Yes" button
  yesSize += 0.2;
  yesBtn.style.transform = `scale(${yesSize})`;
}

const lovePhrases = [
  "🔥 Siempre tú",
  "👑 Mi cielo",
  "❤️ Mi amor",
  "✨ Brillas",
  "🪐 Universo",
  "💎 Eres todo",
  "☀️ Mi sol",
  "🌈 Alegría",
  "🕊️ Libertad",
  "🥰 Mi vida",
  "💖 Te amo"
];

function showPhrasesSequence(index) {
  if (index < lovePhrases.length) {
    system.formText(lovePhrases[index]);

    setTimeout(() => {
      system.explode();
      setTimeout(() => {
        showPhrasesSequence(index + 1);
      }, 1000);
    }, 4000); // Wait 4 seconds per phrase
  } else {
    // End of phrases, start the world animation
    system.startWorldAnimation();
  }
}

yesBtn.addEventListener('click', () => {
  // Hide UI and switch background to dark space
  document.body.classList.remove('pink-bg');
  uiLayer.style.opacity = '0';
  
  setTimeout(() => {
    uiLayer.style.display = 'none';
  }, 1000);

  // Set phrases to 3D and start Animation immediately
  threePlanet.setPhrases(lovePhrases);
  threePlanet.show();
  system.startWorldAnimation();
});
