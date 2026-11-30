'use strict';

(function () {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  let matrix = ParticleRules.randomMatrix();
  let running = false;
  let lastTime = 0;
  let frameCount = 0;
  let fpsTime = 0;
  let currentFps = 0;

  const params = {
    friction: 0.15,
    forceRange: 80,
    strength: 1.0,
    countPerType: 50,
  };

  // DOM refs
  const btnPlay = document.getElementById('btn-play');
  const btnRerandomize = document.getElementById('btn-rerandomize');
  const btnResetPos = document.getElementById('btn-reset-pos');
  const btnFullReset = document.getElementById('btn-full-reset');
  const themeToggle = document.getElementById('theme-toggle');
  const matrixContainer = document.getElementById('matrix-container');
  const matrixTooltip = document.getElementById('matrix-tooltip');
  const statParticles = document.getElementById('stat-particles');
  const statFps = document.getElementById('stat-fps');

  const sliders = {
    friction: document.getElementById('slider-friction'),
    range: document.getElementById('slider-range'),
    strength: document.getElementById('slider-strength'),
    count: document.getElementById('slider-count'),
  };

  const vals = {
    friction: document.getElementById('val-friction'),
    range: document.getElementById('val-range'),
    strength: document.getElementById('val-strength'),
    count: document.getElementById('val-count'),
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    width = rect.width;
    height = rect.height;
  }

  function isDarkMode() {
    const theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return true;
  }

  function init() {
    if (!document.documentElement.getAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    resize();
    particles = ParticleSimulation.createParticles(params.countPerType, width, height);
    updateStats();
    renderMatrix();
    ParticleRenderer.draw(ctx, particles, width, height, isDarkMode());
  }

  function updateStats() {
    statParticles.textContent = `${particles.length} particles`;
    statFps.textContent = `${currentFps} fps`;
  }

  function renderMatrix() {
    ParticleRules.renderMatrix(matrixContainer, matrix, matrixTooltip);
  }

  function loop(timestamp) {
    if (!running) return;

    frameCount++;
    if (timestamp - fpsTime >= 1000) {
      currentFps = frameCount;
      frameCount = 0;
      fpsTime = timestamp;
      statFps.textContent = `${currentFps} fps`;
    }

    ParticleSimulation.step(particles, matrix, params, width, height);
    ParticleRenderer.draw(ctx, particles, width, height, isDarkMode());

    requestAnimationFrame(loop);
  }

  function togglePlay() {
    running = !running;
    btnPlay.textContent = running ? '⏸ Pause' : '▶ Play';
    if (running) {
      lastTime = performance.now();
      fpsTime = lastTime;
      frameCount = 0;
      requestAnimationFrame(loop);
    }
  }

  // Controls
  btnPlay.addEventListener('click', togglePlay);

  btnRerandomize.addEventListener('click', () => {
    matrix = ParticleRules.randomMatrix();
    renderMatrix();
  });

  btnResetPos.addEventListener('click', () => {
    ParticleSimulation.resetPositions(particles, width, height);
    if (!running) {
      ParticleRenderer.draw(ctx, particles, width, height, isDarkMode());
    }
  });

  btnFullReset.addEventListener('click', () => {
    matrix = ParticleRules.randomMatrix();
    particles = ParticleSimulation.createParticles(params.countPerType, width, height);
    renderMatrix();
    updateStats();
    if (!running) {
      ParticleRenderer.draw(ctx, particles, width, height, isDarkMode());
    }
  });

  // Presets
  document.querySelectorAll('.btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      if (ParticleRules.PRESETS[preset]) {
        matrix = ParticleRules.PRESETS[preset]();
        renderMatrix();
      }
    });
  });

  // Sliders
  sliders.friction.addEventListener('input', () => {
    params.friction = parseFloat(sliders.friction.value);
    vals.friction.textContent = params.friction.toFixed(2);
  });

  sliders.range.addEventListener('input', () => {
    params.forceRange = parseInt(sliders.range.value);
    vals.range.textContent = params.forceRange;
  });

  sliders.strength.addEventListener('input', () => {
    params.strength = parseFloat(sliders.strength.value);
    vals.strength.textContent = params.strength.toFixed(1);
  });

  sliders.count.addEventListener('input', () => {
    const newCount = parseInt(sliders.count.value);
    if (newCount !== params.countPerType) {
      params.countPerType = newCount;
      vals.count.textContent = newCount;
      particles = ParticleSimulation.createParticles(params.countPerType, width, height);
      updateStats();
      if (!running) {
        ParticleRenderer.draw(ctx, particles, width, height, isDarkMode());
      }
    }
  });

  // Theme toggle
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const isDark = isDarkMode();
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    if (!running) {
      ParticleRenderer.draw(ctx, particles, width, height, !isDark);
    }
  });

  // Resize
  window.addEventListener('resize', () => {
    const oldW = width;
    const oldH = height;
    resize();
    // Rescale particle positions
    if (oldW > 0 && oldH > 0) {
      for (let i = 0; i < particles.length; i++) {
        particles[i].x = (particles[i].x / oldW) * width;
        particles[i].y = (particles[i].y / oldH) * height;
      }
    }
    if (!running) {
      ParticleRenderer.draw(ctx, particles, width, height, isDarkMode());
    }
  });

  // Touch: tap canvas to toggle play
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      e.preventDefault();
      togglePlay();
    }
  }, { passive: false });

  // Click canvas to toggle play
  canvas.addEventListener('click', togglePlay);

  // Auto-start
  init();
  togglePlay();
})();
