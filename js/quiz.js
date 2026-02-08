/**
 * Квиз «Кто ты по профессии»: вопросы, подсчёт баллов, результат, график.
 */
(function () {
  'use strict';

  var TOTAL_STEPS = 10;
  var professionKeys = ['dev', 'design', 'analyst', 'manager', 'teacher', 'doctor', 'marketer', 'writer', 'entrepreneur', 'engineer'];

  var placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22400%22%3E%3Crect fill=%22%231a1a24%22 width=%22100%25%22 height=%22100%25%22/%3E%3Crect x=%224%22 y=%224%22 width=%2292%25%22 height=%2292%25%22 fill=%22none%22 stroke=%22%237c3aed%22 stroke-width=%222%22 rx=%2212%22/%3E%3C/svg%3E';
  var professions = {
    dev: {
      title: 'Разработчик',
      desc: 'Тебе близки логика, код и создание цифровых продуктов. Ты любишь решать задачи по шагам, чинить баги и видеть результат в программах и приложениях.',
      image: placeholderSvg
    },
    design: {
      title: 'Дизайнер',
      desc: 'Ты мыслишь образами и визуалом. Тебе важно, чтобы всё было понятно, красиво и удобно. Креатив и эстетика — твои сильные стороны.',
      image: placeholderSvg
    },
    analyst: {
      title: 'Аналитик данных',
      desc: 'Тебе нравится разбирать цифры, искать закономерности и помогать решениям на основе данных. Факты и метрики — твой язык.',
      image: placeholderSvg
    },
    manager: {
      title: 'Менеджер / Руководитель',
      desc: 'Тебе комфортно организовывать людей и процессы. Ты видишь общую картину, ставишь цели и ведёшь команду к результату.',
      image: placeholderSvg
    },
    teacher: {
      title: 'Преподаватель / Педагог',
      desc: 'Тебе нравится объяснять и помогать другим разбираться в теме. Ты умеешь доносить сложное простыми словами и видеть рост учеников.',
      image: placeholderSvg
    },
    doctor: {
      title: 'Врач / Медик',
      desc: 'Тебе важно заботиться о людях и их здоровье. Ты умеешь слушать, анализировать симптомы и находить решение для каждого человека.',
      image: placeholderSvg
    },
    marketer: {
      title: 'Маркетолог',
      desc: 'Ты знаешь, как рассказать о продукте так, чтобы его заметили. Аудитория, каналы, креатив и метрики — твоя зона ответственности.',
      image: placeholderSvg
    },
    writer: {
      title: 'Копирайтер / Писатель',
      desc: 'Ты чувствуешь силу слов. Тексты, сценарии, идеи — твой способ влиять на мысли и решения людей.',
      image: placeholderSvg
    },
    entrepreneur: {
      title: 'Предприниматель',
      desc: 'Тебе нравится придумывать идеи, брать на себя риск и вести проекты от задумки до результата. Ты создаёшь своё.',
      image: placeholderSvg
    },
    engineer: {
      title: 'Инженер',
      desc: 'Тебе важно понимать, как устроены системы, механизмы и конструкции. Надёжность, расчёты и «сделать чтобы работало» — твой подход.',
      image: placeholderSvg
    }
  };

  var currentStep = 0;
  var scores = {};
  professionKeys.forEach(function (k) { scores[k] = 0; });

  var progressFill = document.getElementById('progressFill');
  var progressNum = document.getElementById('progressNum');
  var form = document.getElementById('form');
  var steps = form.querySelectorAll('.step');
  var nextBtn = document.getElementById('nextBtn');
  var backBtn = document.getElementById('backBtn');
  var quiz = document.getElementById('quiz');
  var result = document.getElementById('result');
  var resultImage = document.getElementById('resultImage');
  var resultTitle = document.getElementById('resultTitle');
  var resultDesc = document.getElementById('resultDesc');
  var resultStats = document.getElementById('resultStats');
  var againBtn = document.getElementById('againBtn');
  var gameScreen = document.getElementById('game-screen');
  var mainScreen = document.getElementById('main-screen');
  var world = document.getElementById('world');

  function updateProgress() {
    var pct = ((currentStep + 1) / TOTAL_STEPS) * 100;
    progressFill.style.width = pct + '%';
    progressNum.textContent = currentStep + 1;
    nextBtn.textContent = currentStep === TOTAL_STEPS - 1 ? 'Узнать результат →' : 'Далее →';
  }

  function showStep(step) {
    steps.forEach(function (s, i) { s.classList.toggle('active', i === step); });
    currentStep = step;
    updateProgress();
    backBtn.style.display = step === 0 ? 'none' : 'block';
  }

  function getSelectedForStep(step) {
    var radio = form.querySelector('input[name="q' + step + '"]:checked');
    return radio ? radio.value : null;
  }

  nextBtn.addEventListener('click', function () {
    var selected = getSelectedForStep(currentStep);
    if (!selected) return;
    scores[selected] = (scores[selected] || 0) + 1;

    if (currentStep === TOTAL_STEPS - 1) {
      var sorted = professionKeys.map(function (k) { return { key: k, score: scores[k] }; }).sort(function (a, b) { return b.score - a.score; });
      var top = sorted[0];
      var data = professions[top.key];
      resultImage.src = data.image;
      resultImage.alt = data.title;
      resultTitle.textContent = data.title;
      resultDesc.textContent = data.desc;

      var top3 = sorted.slice(0, 3).filter(function (x) { return x.score > 0; });
      resultStats.innerHTML = top3.map(function (x, i) {
        return '<span class="stat-pill">' + (i + 1) + '. ' + professions[x.key].title + ' (' + x.score + ')</span>';
      }).join('');

      var resultGallery = document.getElementById('resultGallery');
      resultGallery.innerHTML = sorted.slice(0, 5).filter(function (x) { return x.score > 0; }).map(function (x) {
        return '<img src="' + professions[x.key].image + '" alt="' + professions[x.key].title + '" title="' + professions[x.key].title + '">';
      }).join('');

      var maxScore = Math.max(1, Math.max.apply(null, professionKeys.map(function (k) { return scores[k]; })));
      var chartBars = document.getElementById('chartBars');
      chartBars.innerHTML = professionKeys.map(function (k) {
        var pct = (scores[k] / maxScore) * 100;
        return '<div class="chart-row"><span class="chart-label">' + professions[k].title + '</span><div class="chart-bar-wrap"><div class="chart-bar" style="width:' + pct + '%"></div></div><span class="chart-value">' + scores[k] + '</span></div>';
      }).join('');

      quiz.style.display = 'none';
      result.classList.add('show');
      return;
    }
    showStep(currentStep + 1);
  });

  backBtn.addEventListener('click', function () {
    var selected = getSelectedForStep(currentStep);
    if (selected && scores[selected] > 0) scores[selected]--;
    showStep(currentStep - 1);
  });

  againBtn.addEventListener('click', function () {
    professionKeys.forEach(function (k) { scores[k] = 0; });
    form.reset();
    quiz.style.display = 'block';
    result.classList.remove('show');
    showStep(0);
    mainScreen.classList.remove('visible');
    gameScreen.classList.remove('hidden');
    setTimeout(function () { world.focus(); }, 100);
  });

  updateProgress();
})();
