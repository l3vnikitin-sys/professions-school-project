/**
 * Мини-игры: Память, Поймай профессии, Угадай профессию, Скорость реакции.
 * Открываются через openMinigame(type) из world.js.
 */
(function () {
  'use strict';

  const minigameOverlay = document.getElementById('minigameOverlay');
  const minigameMemory = document.getElementById('minigameMemory');
  const minigameCatch = document.getElementById('minigameCatch');
  const minigameGuess = document.getElementById('minigameGuess');
  const minigameSpeed = document.getElementById('minigameSpeed');
  const memoryGrid = document.getElementById('memoryGrid');
  const memoryStatus = document.getElementById('memoryStatus');
  const catchArena = document.getElementById('catchArena');
  const catchScoreEl = document.getElementById('catchScore');
  const catchTimeEl = document.getElementById('catchTime');
  const catchStartBtn = document.getElementById('catchStart');

  const MEMORY_EMOJIS = ['💻', '🎨', '📊', '📚'];
  let memoryCards = [];
  let memoryFlipped = [];
  let memoryMatched = 0;
  let catchScore = 0;
  let catchTimer = null;
  let catchSeconds = 30;
  let catchSpawnInterval = null;

  function hideAllMinigamePanels() {
    minigameMemory.style.display = 'none';
    minigameCatch.style.display = 'none';
    minigameGuess.style.display = 'none';
    minigameSpeed.style.display = 'none';
  }

  window.openMinigame = function (type) {
    minigameOverlay.classList.add('open');
    hideAllMinigamePanels();
    if (type === 'memory') {
      minigameMemory.style.display = 'block';
      initMemoryGame();
    } else if (type === 'catch') {
      minigameCatch.style.display = 'block';
      catchScore = 0;
      catchSeconds = 30;
      catchScoreEl.textContent = 'Очки: 0';
      catchTimeEl.textContent = 'Время: 30 с';
      catchStartBtn.style.display = 'block';
      catchStartBtn.textContent = 'Старт';
      catchArena.innerHTML = '';
    } else if (type === 'guess') {
      minigameGuess.style.display = 'block';
      initGuessGame();
    } else if (type === 'speed') {
      minigameSpeed.style.display = 'block';
      speedRound = 0;
      speedScore = 0;
      document.getElementById('speedRound').textContent = 'Раунд: 0 / 10';
      document.getElementById('speedCenter').textContent = '?';
      document.querySelectorAll('.speed-corner').forEach(function (el) {
        el.textContent = '';
        el.classList.remove('active');
      });
      document.getElementById('speedStart').style.display = 'block';
    }
  };

  window.closeMinigame = function () {
    minigameOverlay.classList.remove('open');
    if (catchTimer) clearInterval(catchTimer);
    if (catchSpawnInterval) clearInterval(catchSpawnInterval);
  };

  document.getElementById('closeMinigame').addEventListener('click', window.closeMinigame);
  document.getElementById('closeMinigame2').addEventListener('click', window.closeMinigame);
  document.getElementById('closeMinigame3').addEventListener('click', window.closeMinigame);
  document.getElementById('closeMinigame4').addEventListener('click', window.closeMinigame);
  minigameOverlay.addEventListener('click', function (e) {
    if (e.target === minigameOverlay) window.closeMinigame();
  });

  function initMemoryGame() {
    memoryMatched = 0;
    memoryFlipped = [];
    memoryCards = MEMORY_EMOJIS.concat(MEMORY_EMOJIS).sort(function () { return Math.random() - 0.5; });
    memoryGrid.innerHTML = '';
    memoryStatus.textContent = 'Пар найдено: 0 / 4';
    memoryCards.forEach(function (emoji, i) {
      var card = document.createElement('div');
      card.className = 'memory-card';
      card.dataset.index = i;
      card.dataset.emoji = emoji;
      card.innerHTML = '<span class="front">?</span><span class="back">' + emoji + '</span>';
      card.addEventListener('click', function () { flipMemoryCard(i); });
      memoryGrid.appendChild(card);
    });
  }

  function flipMemoryCard(index) {
    var card = memoryGrid.querySelector('[data-index="' + index + '"]');
    if (!card || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (memoryFlipped.length === 2) return;
    card.classList.add('flipped');
    memoryFlipped.push({ index: index, emoji: memoryCards[index] });
    if (memoryFlipped.length === 2) {
      if (memoryFlipped[0].emoji === memoryFlipped[1].emoji) {
        memoryMatched++;
        memoryStatus.textContent = 'Пар найдено: ' + memoryMatched + ' / 4';
        memoryGrid.querySelector('[data-index="' + memoryFlipped[0].index + '"]').classList.add('matched');
        memoryGrid.querySelector('[data-index="' + memoryFlipped[1].index + '"]').classList.add('matched');
        memoryFlipped = [];
        if (memoryMatched === 4) setTimeout(function () { alert('Победа! Все пары найдены!'); }, 300);
      } else {
        setTimeout(function () {
          memoryGrid.querySelector('[data-index="' + memoryFlipped[0].index + '"]').classList.remove('flipped');
          memoryGrid.querySelector('[data-index="' + memoryFlipped[1].index + '"]').classList.remove('flipped');
          memoryFlipped = [];
        }, 600);
      }
    }
  }

  document.getElementById('memoryRestart').addEventListener('click', initMemoryGame);

  function startCatchGame() {
    catchStartBtn.style.display = 'none';
    catchScore = 0;
    catchSeconds = 30;
    catchScoreEl.textContent = 'Очки: 0';
    catchArena.innerHTML = '';
    var emojis = ['💻', '🎨', '📊', '📋', '📚', '🩺', '📢', '✍️', '🚀', '⚙️'];
    function spawn() {
      var el = document.createElement('div');
      el.className = 'catch-emoji';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = Math.random() * (catchArena.offsetWidth - 40) + 'px';
      el.style.top = '-40px';
      el.addEventListener('click', function () {
        catchScore++;
        catchScoreEl.textContent = 'Очки: ' + catchScore;
        el.remove();
      });
      catchArena.appendChild(el);
      var y = -40;
      var fall = setInterval(function () {
        y += 4;
        el.style.top = y + 'px';
        if (y > catchArena.offsetHeight) {
          clearInterval(fall);
          el.remove();
        }
      }, 50);
    }
    catchSpawnInterval = setInterval(spawn, 800);
    catchTimer = setInterval(function () {
      catchSeconds--;
      catchTimeEl.textContent = 'Время: ' + catchSeconds + ' с';
      if (catchSeconds <= 0) {
        clearInterval(catchTimer);
        clearInterval(catchSpawnInterval);
        catchTimer = null;
        catchSpawnInterval = null;
        catchStartBtn.style.display = 'block';
        catchStartBtn.textContent = 'Играть снова (Очки: ' + catchScore + ')';
        alert('Время вышло! Очки: ' + catchScore);
      }
    }, 1000);
  }

  catchStartBtn.addEventListener('click', startCatchGame);

  var GUESS_QUESTIONS = [
    { desc: 'Создаёт программы, сайты и приложения. Любит логику и код.', key: 'dev', emoji: '💻' },
    { desc: 'Думает образами и визуалом. Делает интерфейсы красивыми и удобными.', key: 'design', emoji: '🎨' },
    { desc: 'Разбирает цифры, строит отчёты и ищет закономерности в данных.', key: 'analyst', emoji: '📊' },
    { desc: 'Организует людей и процессы. Ведёт команду к целям.', key: 'manager', emoji: '📋' },
    { desc: 'Объясняет и учит. Помогает другим разбираться в теме.', key: 'teacher', emoji: '📚' }
  ];
  var GUESS_OPTIONS = [
    { key: 'dev', title: 'Разработчик', emoji: '💻' },
    { key: 'design', title: 'Дизайнер', emoji: '🎨' },
    { key: 'analyst', title: 'Аналитик', emoji: '📊' },
    { key: 'manager', title: 'Менеджер', emoji: '📋' },
    { key: 'teacher', title: 'Преподаватель', emoji: '📚' },
    { key: 'doctor', title: 'Врач', emoji: '🩺' },
    { key: 'marketer', title: 'Маркетолог', emoji: '📢' },
    { key: 'writer', title: 'Писатель', emoji: '✍️' },
    { key: 'entrepreneur', title: 'Предприниматель', emoji: '🚀' },
    { key: 'engineer', title: 'Инженер', emoji: '⚙️' }
  ];
  var guessCurrent = 0;
  var guessRight = 0;
  var guessOrder = [];

  function initGuessGame() {
    guessCurrent = 0;
    guessRight = 0;
    guessOrder = GUESS_QUESTIONS.slice().sort(function () { return Math.random() - 0.5; });
    showGuessQuestion();
    document.getElementById('guessRestart').style.display = 'none';
  }

  function showGuessQuestion() {
    if (guessCurrent >= guessOrder.length) {
      document.getElementById('guessScore').textContent = 'Итог: ' + guessRight + ' из ' + guessOrder.length;
      document.getElementById('guessQuestion').textContent = 'Отлично!';
      document.getElementById('guessOptions').innerHTML = '';
      document.getElementById('guessRestart').style.display = 'block';
      return;
    }
    var q = guessOrder[guessCurrent];
    document.getElementById('guessScore').textContent = 'Вопрос ' + (guessCurrent + 1) + ' из ' + guessOrder.length + ' (верно: ' + guessRight + ')';
    document.getElementById('guessQuestion').textContent = q.desc;
    var opts = GUESS_OPTIONS.filter(function (o) { return o.key !== q.key; }).sort(function () { return Math.random() - 0.5; }).slice(0, 2);
    opts.push(GUESS_OPTIONS.find(function (o) { return o.key === q.key; }));
    opts.sort(function () { return Math.random() - 0.5; });
    var html = opts.map(function (o) {
      return '<button type="button" class="guess-btn" data-key="' + o.key + '"><span class="guess-emoji">' + o.emoji + '</span><span>' + o.title + '</span></button>';
    }).join('');
    document.getElementById('guessOptions').innerHTML = html;
    document.getElementById('guessOptions').querySelectorAll('.guess-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var correct = btn.dataset.key === q.key;
        btn.classList.add(correct ? 'correct' : 'wrong');
        if (correct) guessRight++;
        var correctBtn = document.querySelector('.guess-options [data-key="' + q.key + '"]');
        if (!correct && correctBtn) correctBtn.classList.add('correct');
        document.querySelectorAll('.guess-options .guess-btn').forEach(function (b) { b.style.pointerEvents = 'none'; });
        setTimeout(function () {
          guessCurrent++;
          showGuessQuestion();
        }, 800);
      });
    });
  }

  document.getElementById('guessRestart').addEventListener('click', initGuessGame);

  var SPEED_EMOJIS = ['💻', '🎨', '📊', '📋', '📚', '🩺', '📢', '✍️', '🚀', '⚙️'];
  var speedRound = 0;
  var speedScore = 0;
  var speedTargetIdx = 0;
  var speedTimeout = null;
  var speedAdvanceTimeout = null;

  document.getElementById('speedStart').addEventListener('click', function () {
    document.getElementById('speedStart').style.display = 'none';
    speedRound = 0;
    speedScore = 0;
    runSpeedRound();
  });

  function runSpeedRound() {
    if (speedTimeout) clearTimeout(speedTimeout);
    document.getElementById('speedRound').textContent = 'Раунд: ' + (speedRound + 1) + ' / 10';
    var corners = document.querySelectorAll('#speedArena .speed-corner');
    corners.forEach(function (c) {
      c.textContent = '';
      c.classList.remove('active');
      c.onclick = null;
    });
    var emoji = SPEED_EMOJIS[Math.floor(Math.random() * SPEED_EMOJIS.length)];
    document.getElementById('speedCenter').textContent = emoji;
    speedTargetIdx = Math.floor(Math.random() * 4);
    var advanceRound = function (scored) {
      if (speedAdvanceTimeout) clearTimeout(speedAdvanceTimeout);
      if (scored) speedScore++;
      speedRound++;
      if (speedRound >= 10) {
        document.getElementById('speedCenter').textContent = '✓';
        document.getElementById('speedRound').textContent = 'Готово! Очки: ' + speedScore + ' / 10';
        document.getElementById('speedStart').style.display = 'block';
        document.getElementById('speedStart').textContent = 'Играть снова';
        return;
      }
      runSpeedRound();
    };
    var showTarget = function () {
      corners[speedTargetIdx].textContent = emoji;
      corners[speedTargetIdx].classList.add('active');
      corners[speedTargetIdx].onclick = function () { advanceRound(true); };
      speedAdvanceTimeout = setTimeout(function () { advanceRound(false); }, 2500);
    };
    speedTimeout = setTimeout(showTarget, 800 + Math.random() * 700);
  }
})();
