// Unified input: keyboard + mouse aim for desktop, virtual stick + buttons for touch.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouseX: 640, mouseY: 400,
    mouseDown: false, rightDown: false,
    stickX: 0, stickY: 0,
    touchAim: null,
  };

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) e.preventDefault();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => { input.keys.clear(); input.mouseDown = false; input.rightDown = false; });

  const toCanvas = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / rect.width * canvas.width,
      y: (clientY - rect.top) / rect.height * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e.clientX, e.clientY);
    input.mouseX = p.x; input.mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e.clientX, e.clientY);
    input.mouseX = p.x; input.mouseY = p.y;
    if (e.button === 0) { input.mouseDown = true; input.pressed.add('mouse0'); }
    if (e.button === 2) { input.rightDown = true; input.pressed.add('mouse2'); }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) input.mouseDown = false;
    if (e.button === 2) input.rightDown = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Touch: left stick moves, buttons act, tapping the world aims.
  const stick = document.getElementById('stick');
  const knob = document.getElementById('stick-knob');
  let stickId = null;
  const setStick = (clientX, clientY) => {
    const rect = stick.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy), max = rect.width / 2 - 8;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    input.stickX = dx / max; input.stickY = dy / max;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  stick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; document.body.classList.add('touch'); setStick(e.clientX, e.clientY); });
  window.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) setStick(e.clientX, e.clientY); });
  window.addEventListener('pointerup', (e) => {
    if (e.pointerId === stickId) {
      stickId = null; input.stickX = 0; input.stickY = 0;
      knob.style.transform = '';
    }
  });
  canvas.addEventListener('touchstart', () => document.body.classList.add('touch'), { passive: true });

  const actionKey = { attack: 'j', bow: 'k', interact: 'e', dash: ' ', map: 'm' };
  document.querySelectorAll('#touch-buttons button').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      document.body.classList.add('touch');
      input.pressed.add(actionKey[btn.dataset.act]);
      if (btn.dataset.act === 'attack') input.mouseDown = true;
    });
    btn.addEventListener('pointerup', () => { if (btn.dataset.act === 'attack') input.mouseDown = false; });
  });

  input.moveVector = () => {
    let x = input.stickX, y = input.stickY;
    if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
    if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
    if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
    if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y, moving: len > 0.12 };
  };

  input.wasPressed = (...keys) => keys.some((k) => input.pressed.has(k));
  input.endFrame = () => input.pressed.clear();
  return input;
}
