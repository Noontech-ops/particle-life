'use strict';

const ParticleRenderer = (() => {
  const PARTICLE_RADIUS = 3;

  function draw(ctx, particles, width, height, isDark) {
    if (isDark) {
      ctx.fillStyle = '#0a0a0f';
    } else {
      ctx.fillStyle = '#f0f0f5';
    }
    ctx.fillRect(0, 0, width, height);

    const colors = ParticleRules.TYPE_COLORS;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const c = colors[p.type];

      const gradient = ctx.createRadialGradient(
        p.x, p.y, 0,
        p.x, p.y, PARTICLE_RADIUS * 2.5
      );
      gradient.addColorStop(0, c.hex);
      gradient.addColorStop(0.4, c.hex + 'cc');
      gradient.addColorStop(1, c.hex + '00');

      ctx.beginPath();
      ctx.arc(p.x, p.y, PARTICLE_RADIUS * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, PARTICLE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = c.hex;
      ctx.fill();
    }
  }

  return { draw, PARTICLE_RADIUS };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ParticleRenderer;
}
