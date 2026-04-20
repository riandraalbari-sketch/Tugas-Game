/* ============================
   MEMORYPOP! — game.js
   ============================ */

// === EMOJI POOL ===
const EMOJI_POOL = [
  '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼',
  '🐨','🐯','🦁','🐮','🐸','🐵','🐔','🐧',
  '🐦','🦆','🦅','🦉','🦋','🐛','🐝','🐞',
  '🦄','🐙','🦑','🦀','🐡','🐠','🐟','🐬',
  '🍎','🍊','🍋','🍇','🍓','🍑','🍒','🥝',
  '⚽','🏀','🎾','🏈','🎱','🏐','🎯','🎮'
];

// === STATE ===
let cards = [];
let flipped = [];
let matched = [];
let moves = 0;
let pairsTotal = 8;
let pairsFound = 0;
let timerInterval = null;
let seconds = 0;
let canFlip = true;
let gameStarted = false;

// === DOM ===
const board       = document.getElementById('board');
const timerEl     = document.getElementById('timer');
const movesEl     = document.getElementById('moves');
const pairsEl     = document.getElementById('pairs');
const restartBtn  = document.getElementById('restartBtn');
const playAgainBtn= document.getElementById('playAgainBtn');
const winModal    = document.getElementById('winModal');
const finalTime   = document.getElementById('finalTime');
const finalMoves  = document.getElementById('finalMoves');
const finalStars  = document.getElementById('finalStars');
const diffBtns    = document.querySelectorAll('.diff-btn');

// === INIT ===
function initGame() {
  clearInterval(timerInterval);
  seconds = 0;
  moves = 0;
  pairsFound = 0;
  flipped = [];
  matched = [];
  canFlip = true;
  gameStarted = false;

  timerEl.textContent = '00:00';
  movesEl.textContent = '0';
  pairsEl.textContent = `0 / ${pairsTotal}`;

  winModal.classList.remove('show');
  buildBoard();
}

// === BUILD BOARD ===
function buildBoard() {
  board.innerHTML = '';

  // pick random emojis
  const pool = [...EMOJI_POOL].sort(() => Math.random() - 0.5).slice(0, pairsTotal);
  const items = [...pool, ...pool].sort(() => Math.random() - 0.5);

  // set grid columns
  const cols = pairsTotal <= 6 ? 4 : pairsTotal <= 8 ? 4 : 5;
  board.setAttribute('data-cols', cols);
  board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  cards = items.map((emoji, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = i;
    card.dataset.emoji = emoji;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back"></div>
        <div class="card-face card-front">${emoji}</div>
      </div>
    `;
    card.addEventListener('click', () => onCardClick(card));
    board.appendChild(card);
    return card;
  });
}

// === CARD CLICK ===
function onCardClick(card) {
  if (!canFlip) return;
  if (card.classList.contains('flipped')) return;
  if (card.classList.contains('matched')) return;

  // start timer on first click
  if (!gameStarted) {
    gameStarted = true;
    timerInterval = setInterval(() => {
      seconds++;
      timerEl.textContent = formatTime(seconds);
    }, 1000);
  }

  card.classList.add('flipped');
  flipped.push(card);

  if (flipped.length === 2) {
    canFlip = false;
    moves++;
    movesEl.textContent = moves;
    checkMatch();
  }
}

// === CHECK MATCH ===
function checkMatch() {
  const [a, b] = flipped;
  const isMatch = a.dataset.emoji === b.dataset.emoji;

  if (isMatch) {
    setTimeout(() => {
      a.classList.add('matched');
      b.classList.add('matched');
      flipped = [];
      canFlip = true;
      pairsFound++;
      pairsEl.textContent = `${pairsFound} / ${pairsTotal}`;

      if (pairsFound === pairsTotal) {
        setTimeout(showWin, 600);
      }
    }, 400);
  } else {
    setTimeout(() => {
      a.classList.add('wrong');
      b.classList.add('wrong');
      setTimeout(() => {
        a.classList.remove('flipped', 'wrong');
        b.classList.remove('flipped', 'wrong');
        flipped = [];
        canFlip = true;
      }, 500);
    }, 700);
  }
}

// === WIN ===
function showWin() {
  clearInterval(timerInterval);
  const stars = calcStars();

  finalTime.textContent  = formatTime(seconds);
  finalMoves.textContent = moves;
  finalStars.textContent = '⭐'.repeat(stars);

  winModal.classList.add('show');
  launchConfetti();
}

function calcStars() {
  const ratio = moves / pairsTotal;
  if (ratio <= 1.4) return 3;
  if (ratio <= 2.0) return 2;
  return 1;
}

// === CONFETTI ===
function launchConfetti() {
  const colors = ['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff','#ff9f1c'];
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.width  = (Math.random() * 8 + 6) + 'px';
      el.style.height = (Math.random() * 8 + 6) + 'px';
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      el.style.animationDuration = (Math.random() * 2 + 2) + 's';
      el.style.animationDelay = '0s';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4500);
    }, i * 40);
  }
}

// === HELPERS ===
function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

// === DIFFICULTY BUTTONS ===
diffBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    diffBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    pairsTotal = parseInt(btn.dataset.pairs);
    initGame();
  });
});

// === RESTART ===
restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

// === START ===
initGame();