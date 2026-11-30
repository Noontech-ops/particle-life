'use strict';

const ParticleSimulation = (() => {

  class SpatialHash {
    constructor(cellSize, width, height) {
      this.cellSize = cellSize;
      this.width = width;
      this.height = height;
      this.cols = Math.ceil(width / cellSize);
      this.rows = Math.ceil(height / cellSize);
      this.grid = new Array(this.cols * this.rows);
      this.clear();
    }

    clear() {
      for (let i = 0; i < this.grid.length; i++) {
        if (this.grid[i]) {
          this.grid[i].length = 0;
        } else {
          this.grid[i] = [];
        }
      }
    }

    _key(cx, cy) {
      // Wrap cell coordinates for toroidal space
      cx = ((cx % this.cols) + this.cols) % this.cols;
      cy = ((cy % this.rows) + this.rows) % this.rows;
      return cy * this.cols + cx;
    }

    insert(particle) {
      const cx = Math.floor(particle.x / this.cellSize);
      const cy = Math.floor(particle.y / this.cellSize);
      this.grid[this._key(cx, cy)].push(particle);
    }

    query(x, y, range) {
      const results = [];
      const cr = Math.ceil(range / this.cellSize);
      const cx0 = Math.floor(x / this.cellSize);
      const cy0 = Math.floor(y / this.cellSize);

      for (let dy = -cr; dy <= cr; dy++) {
        for (let dx = -cr; dx <= cr; dx++) {
          const bucket = this.grid[this._key(cx0 + dx, cy0 + dy)];
          for (let i = 0; i < bucket.length; i++) {
            results.push(bucket[i]);
          }
        }
      }
      return results;
    }
  }

  function createParticles(countPerType, width, height) {
    const particles = [];
    for (let type = 0; type < ParticleRules.TYPE_COUNT; type++) {
      for (let i = 0; i < countPerType; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          type: type,
        });
      }
    }
    return particles;
  }

  function resetPositions(particles, width, height) {
    for (let i = 0; i < particles.length; i++) {
      particles[i].x = Math.random() * width;
      particles[i].y = Math.random() * height;
      particles[i].vx = 0;
      particles[i].vy = 0;
    }
  }

  function wrapCoord(val, max) {
    return ((val % max) + max) % max;
  }

  function shortestDelta(a, b, size) {
    let d = b - a;
    if (d > size * 0.5) d -= size;
    else if (d < -size * 0.5) d += size;
    return d;
  }

  function step(particles, matrix, params, width, height) {
    const { friction, forceRange, strength } = params;
    const hash = new SpatialHash(forceRange, width, height);

    for (let i = 0; i < particles.length; i++) {
      hash.insert(particles[i]);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let fx = 0;
      let fy = 0;

      const neighbors = hash.query(p.x, p.y, forceRange);

      for (let n = 0; n < neighbors.length; n++) {
        const q = neighbors[n];
        if (p === q) continue;

        const dx = shortestDelta(p.x, q.x, width);
        const dy = shortestDelta(p.y, q.y, height);
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 1 || dist > forceRange) continue;

        const attraction = matrix[p.type][q.type];
        const force = attraction * (1 - dist / forceRange) * strength;

        fx += (dx / dist) * force;
        fy += (dy / dist) * force;
      }

      p.vx = (p.vx + fx) * (1 - friction);
      p.vy = (p.vy + fy) * (1 - friction);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x = wrapCoord(p.x + p.vx, width);
      p.y = wrapCoord(p.y + p.vy, height);
    }
  }

  return {
    SpatialHash,
    createParticles,
    resetPositions,
    wrapCoord,
    shortestDelta,
    step,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ParticleSimulation;
}
