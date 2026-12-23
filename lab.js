const moves = ['rock', 'paper', 'scissors'];
const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const icons = { rock: '🪨', paper: '📄', scissors: '✂️' };
const score = { you: 0, computer: 0, ties: 0 };
const history = { rock: 0, paper: 0, scissors: 0 };
const $ = (selector) => document.querySelector(selector);
const input = $('#move'), round = $('#round'), party = $('#celebration');
let lastComputer, gameOver = false;

function computerMove() {
  const max = Math.max(...moves.map((move) => history[move]));
  const common = moves.filter((move) => history[move] === max);
  const predicted = max ? common[Math.floor(Math.random() * common.length)] : null;
  let move = predicted ? moves.find((choice) => beats[choice] === predicted) : moves[Math.floor(Math.random() * 3)];
  if (move === lastComputer) move = moves.filter((choice) => choice !== lastComputer)[Math.floor(Math.random() * 2)];
  return lastComputer = move;
}

function pulse(id) {
  const point = $(`#${id}`);
  point.classList.remove('point');
  requestAnimationFrame(() => point.classList.add('point'));
}

function celebrate() {
  for (let i = 0; i < 18; i++) {
    const piece = document.createElement('span');
    piece.style.cssText = `left:${(i * 37) % 100}%;--drift:${(i % 5 - 2) * 18}px;animation-delay:${i % 6 * .06}s`;
    party.append(piece);
  }
  setTimeout(() => party.replaceChildren(), 1500);
}

function play(event) {
  event.preventDefault();
  if (gameOver) return;
  const player = input.value.trim().toLowerCase().replace(/^scissor$/, 'scissors');
  const feedback = $('#feedback');
  if (!moves.includes(player)) {
    feedback.textContent = 'Invalid move. Enter rock, paper, or scissors.';
    round.hidden = true;
    return;
  }

  const computer = computerMove();
  history[player]++;
  $('#player-choice').textContent = player;
  $('#computer-choice').textContent = computer;
  $('#player-image').textContent = icons[player];
  $('#computer-image').textContent = icons[computer];

  const result = player === computer ? 'ties' : beats[player] === computer ? 'you' : 'computer';
  score[result]++;
  round.dataset.result = { you: 'win', computer: 'loss', ties: 'tie' }[result];
  $('#winner').textContent = { you: 'You win!', computer: 'Computer wins!', ties: "It's a tie!" }[result];
  pulse(result);
  for (const name in score) $(`#${name}`).textContent = score[name];

  if (score.you === 10 || score.computer === 10) {
    gameOver = true;
    round.classList.add('match-over');
    round.dataset.match = score.you === 10 ? 'you' : 'computer';
    $('#winner').textContent = score.you === 10 ? 'You win the match!' : 'Computer wins the match!';
    $('#game-form button').disabled = true;
    document.querySelectorAll('[data-move]').forEach((button) => { button.disabled = true; });
    celebrate();
  }

  input.value = '';
  feedback.textContent = '';
  round.hidden = false;
  round.classList.remove('round');
  requestAnimationFrame(() => round.classList.add('round'));
}

$('#game-form').addEventListener('submit', play);
document.querySelectorAll('[data-move]').forEach((button) => {
  button.addEventListener('click', () => { input.value = button.dataset.move; });
});

$('#reset').addEventListener('click', () => {
  gameOver = false;
  for (const name in score) score[name] = 0, $(`#${name}`).textContent = 0;
  for (const move of moves) history[move] = 0;
  lastComputer = undefined;
  $('#game-form button').disabled = false;
  document.querySelectorAll('[data-move]').forEach((button) => { button.disabled = false; });
  input.value = '';
  round.hidden = true;
  round.classList.remove('match-over');
  delete round.dataset.result;
  delete round.dataset.match;
  party.replaceChildren();
  $('#feedback').textContent = 'Score reset. Choose again.';
});
