'use strict';

const ParticleRules = (() => {
  const TYPE_COUNT = 6;
  const TYPE_COLORS = [
    { name: 'Red',     hue: 0,   hex: '#ff4060', rgb: [255, 64, 96]  },
    { name: 'Green',   hue: 120, hex: '#40ff80', rgb: [64, 255, 128] },
    { name: 'Blue',    hue: 220, hex: '#4080ff', rgb: [64, 128, 255] },
    { name: 'Yellow',  hue: 50,  hex: '#ffdd40', rgb: [255, 221, 64] },
    { name: 'Cyan',    hue: 180, hex: '#40e0e0', rgb: [64, 224, 224] },
    { name: 'Magenta', hue: 300, hex: '#e040e0', rgb: [224, 64, 224] },
  ];

  function randomMatrix() {
    const m = [];
    for (let i = 0; i < TYPE_COUNT; i++) {
      m[i] = [];
      for (let j = 0; j < TYPE_COUNT; j++) {
        // Bias toward interesting values: mix uniform with extremes
        const r = Math.random();
        if (r < 0.3) {
          m[i][j] = (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.4);
        } else if (r < 0.6) {
          m[i][j] = (Math.random() * 2 - 1) * 0.8;
        } else {
          m[i][j] = Math.random() * 2 - 1;
        }
        m[i][j] = Math.round(m[i][j] * 100) / 100;
      }
    }
    return m;
  }

  const PRESETS = {
    ecosystem: () => {
      // Balanced food chain: each type chases next, runs from previous
      const m = [];
      for (let i = 0; i < TYPE_COUNT; i++) {
        m[i] = [];
        for (let j = 0; j < TYPE_COUNT; j++) {
          if (i === j) {
            m[i][j] = 0.15; // slight self-clustering
          } else if (j === (i + 1) % TYPE_COUNT) {
            m[i][j] = 0.7; // attracted to next in chain
          } else if (j === (i - 1 + TYPE_COUNT) % TYPE_COUNT) {
            m[i][j] = -0.6; // repelled by previous
          } else if (j === (i + 2) % TYPE_COUNT) {
            m[i][j] = 0.2;
          } else if (j === (i - 2 + TYPE_COUNT) % TYPE_COUNT) {
            m[i][j] = -0.2;
          } else {
            m[i][j] = 0;
          }
        }
      }
      return m;
    },

    swarm: () => {
      // All types attracted to type 0, type 0 mildly repels all
      const m = [];
      for (let i = 0; i < TYPE_COUNT; i++) {
        m[i] = [];
        for (let j = 0; j < TYPE_COUNT; j++) {
          if (i === j) {
            m[i][j] = -0.1;
          } else if (j === 0) {
            m[i][j] = 0.85;
          } else if (i === 0) {
            m[i][j] = -0.3;
          } else {
            m[i][j] = 0.05;
          }
        }
      }
      return m;
    },

    chaos: () => {
      const m = [];
      for (let i = 0; i < TYPE_COUNT; i++) {
        m[i] = [];
        for (let j = 0; j < TYPE_COUNT; j++) {
          m[i][j] = Math.round(((Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.3)) * 100) / 100;
        }
      }
      return m;
    },
  };

  function valueToColor(val) {
    if (val > 0) {
      const t = Math.min(val, 1);
      const r = Math.round(40 + t * 215);
      const g = Math.round(200 - t * 100);
      const b = Math.round(80 - t * 40);
      return `rgb(${r},${g},${b})`;
    } else if (val < 0) {
      const t = Math.min(-val, 1);
      const r = Math.round(80 - t * 40);
      const g = Math.round(120 - t * 40);
      const b = Math.round(40 + t * 215);
      return `rgb(${r},${g},${b})`;
    }
    return 'rgb(80,80,100)';
  }

  function renderMatrix(container, matrix, tooltip) {
    container.innerHTML = '';

    // Corner
    const corner = document.createElement('div');
    corner.className = 'matrix-corner matrix-label';
    container.appendChild(corner);

    // Top labels
    for (let j = 0; j < TYPE_COUNT; j++) {
      const label = document.createElement('div');
      label.className = 'matrix-label';
      label.style.color = TYPE_COLORS[j].hex;
      label.textContent = TYPE_COLORS[j].name[0];
      container.appendChild(label);
    }

    // Rows
    for (let i = 0; i < TYPE_COUNT; i++) {
      const rowLabel = document.createElement('div');
      rowLabel.className = 'matrix-label';
      rowLabel.style.color = TYPE_COLORS[i].hex;
      rowLabel.textContent = TYPE_COLORS[i].name[0];
      container.appendChild(rowLabel);

      for (let j = 0; j < TYPE_COUNT; j++) {
        const cell = document.createElement('div');
        cell.className = 'matrix-cell';
        cell.style.background = valueToColor(matrix[i][j]);
        cell.dataset.row = i;
        cell.dataset.col = j;

        cell.addEventListener('mouseenter', (e) => {
          const val = matrix[i][j];
          const sign = val >= 0 ? '+' : '';
          tooltip.textContent = `${TYPE_COLORS[i].name} → ${TYPE_COLORS[j].name}: ${sign}${val.toFixed(2)}`;
          tooltip.classList.add('visible');
          const rect = e.target.getBoundingClientRect();
          tooltip.style.left = rect.right + 8 + 'px';
          tooltip.style.top = rect.top + 'px';
        });

        cell.addEventListener('mouseleave', () => {
          tooltip.classList.remove('visible');
        });

        container.appendChild(cell);
      }
    }
  }

  return {
    TYPE_COUNT,
    TYPE_COLORS,
    randomMatrix,
    PRESETS,
    valueToColor,
    renderMatrix,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ParticleRules;
}
