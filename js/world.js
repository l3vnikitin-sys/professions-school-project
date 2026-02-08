/**
 * Игровой мир: персонаж, движение, предметы, взаимодействие (E).
 */
(function () {
  'use strict';

  var world = document.getElementById('world');
  var character = document.getElementById('character');
  var gameScreen = document.getElementById('game-screen');
  var mainScreen = document.getElementById('main-screen');

  var WORLD_W = 900;
  var WORLD_H = 420;
  var CHAR_W = 44;
  var CHAR_H = 44;
  var SPEED = 5;
  var INTERACT_DIST = 70;

  var charX = WORLD_W / 2 - CHAR_W / 2;
  var charY = WORLD_H / 2 - CHAR_H / 2;
  var keys = { w: false, a: false, s: false, d: false, ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
  var face = 'right';

  var objects = [
    { el: document.getElementById('obj1'), x: 0.12, y: 0.25, action: 'start_quiz' },
    { el: document.getElementById('obj2'), x: 0.75, y: 0.20, action: 'minigame_guess' },
    { el: document.getElementById('obj3'), x: 0.35, y: 0.60, action: 'minigame_memory' },
    { el: document.getElementById('obj4'), x: 0.65, y: 0.55, action: 'minigame_catch' },
    { el: document.getElementById('obj5'), x: 0.08, y: 0.55, action: 'hint' },
    { el: document.getElementById('obj6'), x: 0.50, y: 0.15, action: 'minigame_speed' }
  ];

  var hints = {
    obj2: '«Профессии будущего» — скоро здесь появятся подсказки!',
    obj5: 'Растение полито. Оно говорит: пройди тест и узнай, кто ты по профессии!'
  };

  function getObjPixelPos(obj) {
    return {
      centerX: obj.x * WORLD_W + 25,
      centerY: obj.y * WORLD_H + 25
    };
  }

  function updateCharacterPosition() {
    var dx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0);
    var dy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
    var isMoving = dx !== 0 || dy !== 0;
    if (dx !== 0) face = dx > 0 ? 'right' : 'left';
    if (dy !== 0) face = dy > 0 ? 'down' : 'up';
    charX = Math.max(0, Math.min(WORLD_W - CHAR_W, charX + dx * SPEED));
    charY = Math.max(0, Math.min(WORLD_H - CHAR_H, charY + dy * SPEED));
    character.className = 'character face-' + face + (isMoving ? ' walking' : '');
  }

  function getNearObject() {
    var cx = charX + CHAR_W / 2;
    var cy = charY + CHAR_H / 2;
    var nearest = null;
    var minD = INTERACT_DIST;
    objects.forEach(function (obj) {
      var pos = getObjPixelPos(obj);
      var d = Math.hypot(pos.centerX - cx, pos.centerY - cy);
      if (d < minD) {
        minD = d;
        nearest = { obj: obj, id: obj.el.id };
      }
    });
    return nearest;
  }

  function updateNearHint() {
    var near = getNearObject();
    objects.forEach(function (o) { o.el.classList.remove('near'); });
    if (near) near.obj.el.classList.add('near');
  }

  var isInteracting = false;
  function doInteract() {
    var near = getNearObject();
    if (!near || isInteracting) return;
    isInteracting = true;
    character.classList.add('interacting');
    near.obj.el.classList.add('interacting');
    var bubble = document.getElementById('interactBubble');
    bubble.textContent = near.obj.action === 'start_quiz' ? '📋' : near.obj.action.indexOf('minigame') === 0 ? '🎮' : '👆';
    setTimeout(function () {
      character.classList.remove('interacting');
      near.obj.el.classList.remove('interacting');
      isInteracting = false;
      if (near.obj.action === 'start_quiz') {
        gameScreen.classList.add('hidden');
        mainScreen.classList.add('visible');
        return;
      }
      if (near.obj.action === 'minigame_memory') { window.openMinigame('memory'); return; }
      if (near.obj.action === 'minigame_catch') { window.openMinigame('catch'); return; }
      if (near.obj.action === 'minigame_guess') { window.openMinigame('guess'); return; }
      if (near.obj.action === 'minigame_speed') { window.openMinigame('speed'); return; }
      if (near.obj.action === 'hint' && hints[near.id]) alert(hints[near.id]);
    }, 520);
  }

  var worldRect = null;
  var characterShadow = document.getElementById('characterShadow');

  function gameLoop() {
    worldRect = world.getBoundingClientRect();
    var scaleX = worldRect.width / WORLD_W;
    var scaleY = worldRect.height / WORLD_H;
    var cx = charX * scaleX;
    var cy = charY * scaleY;
    var cw = CHAR_W * scaleX;
    var ch = CHAR_H * scaleY;
    character.style.left = cx + 'px';
    character.style.top = cy + 'px';
    character.style.width = cw + 'px';
    character.style.height = ch + 'px';
    characterShadow.style.left = (cx + cw / 2 - 18) + 'px';
    characterShadow.style.top = (cy + ch - 4) + 'px';
    updateCharacterPosition();
    updateNearHint();
    requestAnimationFrame(gameLoop);
  }

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(k) !== -1) {
      e.preventDefault();
      keys[k] = true;
    }
    if (k === 'e' || k === 'E' || k === 'у' || k === 'У') {
      e.preventDefault();
      doInteract();
    }
  });
  document.addEventListener('keyup', function (e) {
    var k = e.key;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(k) !== -1) keys[k] = false;
  });

  world.addEventListener('click', function () { world.focus(); });
  if (world.tabIndex === undefined) world.setAttribute('tabIndex', 0);
  world.focus();

  (function initCharPos() {
    var r = world.getBoundingClientRect();
    var scaleX = r.width / WORLD_W;
    var scaleY = r.height / WORLD_H;
    charX = WORLD_W / 2 - CHAR_W / 2;
    charY = WORLD_H / 2 - CHAR_H / 2;
    var cx = charX * scaleX;
    var cy = charY * scaleY;
    var cw = CHAR_W * scaleX;
    var ch = CHAR_H * scaleY;
    character.style.left = cx + 'px';
    character.style.top = cy + 'px';
    character.style.width = cw + 'px';
    character.style.height = ch + 'px';
    var characterShadowEl = document.getElementById('characterShadow');
    if (characterShadowEl) {
      characterShadowEl.style.left = (cx + cw / 2 - 18) + 'px';
      characterShadowEl.style.top = (cy + ch - 4) + 'px';
    }
  })();
  requestAnimationFrame(gameLoop);
})();
