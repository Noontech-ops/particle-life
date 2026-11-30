'use strict';

const tests = [];
let passed = 0;
let failed = 0;

function test(name, fn) {
  tests.push({ name, fn });
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'Assertion failed');
}

function assertClose(a, b, epsilon, msg) {
  if (Math.abs(a - b) > epsilon) {
    throw new Error(msg || `Expected ${a} to be close to ${b} (epsilon=${epsilon})`);
  }
}

// === Rules tests ===

test('randomMatrix returns 6x6 matrix', () => {
  const m = ParticleRules.randomMatrix();
  assert(m.length === 6, 'Should have 6 rows');
  for (let i = 0; i < 6; i++) {
    assert(m[i].length === 6, `Row ${i} should have 6 cols`);
  }
});

test('randomMatrix values in [-1, 1]', () => {
  const m = ParticleRules.randomMatrix();
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      assert(m[i][j] >= -1 && m[i][j] <= 1, `m[${i}][${j}]=${m[i][j]} out of range`);
    }
  }
});

test('randomMatrix values are not all zero', () => {
  const m = ParticleRules.randomMatrix();
  let anyNonZero = false;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      if (m[i][j] !== 0) anyNonZero = true;
    }
  }
  assert(anyNonZero, 'Matrix should not be all zeros');
});

test('TYPE_COLORS has 6 entries', () => {
  assert(ParticleRules.TYPE_COLORS.length === 6);
});

test('TYPE_COUNT is 6', () => {
  assert(ParticleRules.TYPE_COUNT === 6);
});

test('ecosystem preset returns valid matrix', () => {
  const m = ParticleRules.PRESETS.ecosystem();
  assert(m.length === 6);
  // Self-attraction should be 0.15
  assertClose(m[0][0], 0.15, 0.001);
  // Chain: type 0 attracted to type 1
  assertClose(m[0][1], 0.7, 0.001);
});

test('swarm preset: all attracted to type 0', () => {
  const m = ParticleRules.PRESETS.swarm();
  for (let i = 1; i < 6; i++) {
    assert(m[i][0] > 0.5, `Type ${i} should be attracted to type 0`);
  }
});

test('chaos preset values are extreme', () => {
  const m = ParticleRules.PRESETS.chaos();
  let extremeCount = 0;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      if (Math.abs(m[i][j]) >= 0.7) extremeCount++;
    }
  }
  assert(extremeCount >= 20, `Should have mostly extreme values, got ${extremeCount}`);
});

test('valueToColor returns valid CSS color', () => {
  const c1 = ParticleRules.valueToColor(0.5);
  assert(c1.startsWith('rgb('), `Positive should be rgb, got ${c1}`);
  const c2 = ParticleRules.valueToColor(-0.5);
  assert(c2.startsWith('rgb('), `Negative should be rgb, got ${c2}`);
  const c3 = ParticleRules.valueToColor(0);
  assert(c3.startsWith('rgb('), `Zero should be rgb, got ${c3}`);
});

// === Simulation tests ===

test('createParticles creates correct count', () => {
  const p = ParticleSimulation.createParticles(10, 500, 500);
  assert(p.length === 60, `Expected 60, got ${p.length}`);
});

test('createParticles distributes types evenly', () => {
  const p = ParticleSimulation.createParticles(20, 500, 500);
  const counts = [0, 0, 0, 0, 0, 0];
  p.forEach(pt => counts[pt.type]++);
  for (let i = 0; i < 6; i++) {
    assert(counts[i] === 20, `Type ${i} should have 20, got ${counts[i]}`);
  }
});

test('particles start within bounds', () => {
  const p = ParticleSimulation.createParticles(50, 800, 600);
  p.forEach(pt => {
    assert(pt.x >= 0 && pt.x <= 800, `x=${pt.x} out of bounds`);
    assert(pt.y >= 0 && pt.y <= 600, `y=${pt.y} out of bounds`);
  });
});

test('particles start with zero velocity', () => {
  const p = ParticleSimulation.createParticles(10, 500, 500);
  p.forEach(pt => {
    assert(pt.vx === 0, `vx should be 0, got ${pt.vx}`);
    assert(pt.vy === 0, `vy should be 0, got ${pt.vy}`);
  });
});

test('wrapCoord wraps correctly', () => {
  assertClose(ParticleSimulation.wrapCoord(10, 100), 10, 0.001);
  assertClose(ParticleSimulation.wrapCoord(110, 100), 10, 0.001);
  assertClose(ParticleSimulation.wrapCoord(-10, 100), 90, 0.001);
  assertClose(ParticleSimulation.wrapCoord(0, 100), 0, 0.001);
});

test('shortestDelta computes shortest path in toroidal space', () => {
  assertClose(ParticleSimulation.shortestDelta(10, 20, 100), 10, 0.001);
  assertClose(ParticleSimulation.shortestDelta(90, 10, 100), 20, 0.001);
  assertClose(ParticleSimulation.shortestDelta(10, 90, 100), -20, 0.001);
});

test('shortestDelta is zero for same position', () => {
  assertClose(ParticleSimulation.shortestDelta(50, 50, 100), 0, 0.001);
});

test('SpatialHash inserts and queries', () => {
  const hash = new ParticleSimulation.SpatialHash(50, 200, 200);
  const p1 = { x: 25, y: 25, type: 0 };
  const p2 = { x: 30, y: 30, type: 1 };
  const p3 = { x: 150, y: 150, type: 2 };
  hash.insert(p1);
  hash.insert(p2);
  hash.insert(p3);

  const near = hash.query(25, 25, 50);
  assert(near.includes(p1), 'Should find p1');
  assert(near.includes(p2), 'Should find p2');
});

test('SpatialHash wraps around edges', () => {
  const hash = new ParticleSimulation.SpatialHash(50, 200, 200);
  const p1 = { x: 5, y: 5, type: 0 };
  const p2 = { x: 195, y: 195, type: 1 };
  hash.insert(p1);
  hash.insert(p2);

  const near = hash.query(5, 5, 50);
  assert(near.includes(p1), 'Should find p1');
  assert(near.includes(p2), 'Should find p2 across boundary');
});

test('step applies friction', () => {
  const p = [
    { x: 100, y: 100, vx: 10, vy: 10, type: 0 },
  ];
  const m = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  ParticleSimulation.step(p, m, { friction: 0.5, forceRange: 80, strength: 1 }, 500, 500);
  assertClose(p[0].vx, 5, 0.001, 'Velocity should be halved by friction');
});

test('step moves particles', () => {
  const p = [
    { x: 100, y: 100, vx: 5, vy: 0, type: 0 },
  ];
  const m = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  ParticleSimulation.step(p, m, { friction: 0, forceRange: 80, strength: 1 }, 500, 500);
  assertClose(p[0].x, 105, 0.001, 'Particle should move right');
});

test('step wraps particles at boundary', () => {
  const p = [
    { x: 498, y: 100, vx: 5, vy: 0, type: 0 },
  ];
  const m = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  ParticleSimulation.step(p, m, { friction: 0, forceRange: 80, strength: 1 }, 500, 500);
  assert(p[0].x < 10, `Particle should wrap, got x=${p[0].x}`);
});

test('attraction force brings particles closer', () => {
  const p = [
    { x: 100, y: 100, vx: 0, vy: 0, type: 0 },
    { x: 140, y: 100, vx: 0, vy: 0, type: 1 },
  ];
  const m = [[0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  ParticleSimulation.step(p, m, { friction: 0, forceRange: 80, strength: 1 }, 500, 500);
  assert(p[0].vx > 0, `Type 0 should be attracted toward type 1, vx=${p[0].vx}`);
});

test('repulsion force pushes particles apart', () => {
  const p = [
    { x: 100, y: 100, vx: 0, vy: 0, type: 0 },
    { x: 140, y: 100, vx: 0, vy: 0, type: 1 },
  ];
  const m = [[0, -1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  ParticleSimulation.step(p, m, { friction: 0, forceRange: 80, strength: 1 }, 500, 500);
  assert(p[0].vx < 0, `Type 0 should be repelled from type 1, vx=${p[0].vx}`);
});

test('force falls off with distance', () => {
  // Particle at distance 20 should feel stronger force than at distance 60
  const p1 = [
    { x: 100, y: 100, vx: 0, vy: 0, type: 0 },
    { x: 120, y: 100, vx: 0, vy: 0, type: 1 },
  ];
  const p2 = [
    { x: 100, y: 100, vx: 0, vy: 0, type: 0 },
    { x: 160, y: 100, vx: 0, vy: 0, type: 1 },
  ];
  const m = [[0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  const params = { friction: 0, forceRange: 80, strength: 1 };
  ParticleSimulation.step(p1, m, params, 500, 500);
  ParticleSimulation.step(p2, m, params, 500, 500);
  assert(p1[0].vx > p2[0].vx, 'Closer particle should feel stronger force');
});

test('no force beyond forceRange', () => {
  const p = [
    { x: 100, y: 100, vx: 0, vy: 0, type: 0 },
    { x: 200, y: 100, vx: 0, vy: 0, type: 1 },
  ];
  const m = [[0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
             [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  ParticleSimulation.step(p, m, { friction: 0, forceRange: 80, strength: 1 }, 500, 500);
  assertClose(p[0].vx, 0, 0.001, 'No force beyond range');
});

test('resetPositions re-randomizes positions', () => {
  const p = ParticleSimulation.createParticles(10, 500, 500);
  const originalX = p.map(pt => pt.x);
  ParticleSimulation.resetPositions(p, 500, 500);
  let anyChanged = false;
  p.forEach((pt, i) => {
    if (pt.x !== originalX[i]) anyChanged = true;
  });
  assert(anyChanged, 'Positions should change after reset');
});

test('resetPositions zeroes velocities', () => {
  const p = [{ x: 100, y: 100, vx: 10, vy: -5, type: 0 }];
  ParticleSimulation.resetPositions(p, 500, 500);
  assert(p[0].vx === 0 && p[0].vy === 0, 'Velocities should be zeroed');
});

// Run tests
function runTests() {
  passed = 0;
  failed = 0;
  const results = [];

  for (const t of tests) {
    try {
      t.fn();
      passed++;
      results.push(`  PASS: ${t.name}`);
    } catch (e) {
      failed++;
      results.push(`  FAIL: ${t.name} — ${e.message}`);
    }
  }

  const summary = `\n${passed + failed} tests: ${passed} passed, ${failed} failed\n`;
  console.log(summary);
  results.forEach(r => console.log(r));

  if (typeof window !== 'undefined') {
    window.__testResults = { passed, failed, total: passed + failed };
  }

  return { passed, failed, total: passed + failed };
}

if (typeof window !== 'undefined') {
  window.runParticleLifeTests = runTests;
}
