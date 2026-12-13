// Input: keyboard + mouse/touch, translated into named game actions.
// The game logic in main.js decides what each action means per mode.

export function createInput(canvas, handlers) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'spacebar') {
      event.preventDefault();
      handlers.press();
    } else {
      handlers.key(key);
    }
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'spacebar') {
      event.preventDefault();
      handlers.release();
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const pos = toGameCoords(event);
    if (!handlers.click(pos.x, pos.y)) handlers.press();
  });
  window.addEventListener('pointerup', () => handlers.release());
  window.addEventListener('pointercancel', () => handlers.release()); // cancelled touch must not stick held
  window.addEventListener('blur', () => handlers.release());
  canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
}
