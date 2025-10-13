// sketch.ts
// Your p5 sketch using fxhash-deterministic randomness.

import p5 from 'p5'
import { FX_SEED, fxrand, setFeatures, previewReady } from './fxhash'

// Deterministic palette helpers
function randInt(min: number, max: number) {
  return Math.floor(fxrand() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(fxrand() * arr.length)];
}

const PALETTES = [
  ['#ff004d', '#ffa300', '#f5d300', '#00e436', '#29adff'],
  ['#0f0f0f', '#bada55', '#ff3864', '#00d1b2', '#ffdd57'],
  ['#2e294e', '#541388', '#f1e9da', '#ffd400', '#d90368'],
  ['#011627', '#2ec4b6', '#e71d36', '#ff9f1c', '#fdfffc']
];

const palette = pick(PALETTES);

const sketch = (p: p5) => {
  p.setup = () => {
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.noLoop();
    p.colorMode(p.HSB, 360, 100, 100, 1);

    // Ensure deterministic noise / random for p5 API that uses p.random/p.noise
    p.randomSeed(FX_SEED);
    p.noiseSeed(FX_SEED);

    p.background('#000');

    // Draw a deterministic composition
    const count = randInt(120, 220);
    for (let i = 0; i < count; i++) {
      const x = fxrand() * p.width;
      const y = fxrand() * p.height;
      const r = 8 + fxrand() * 80;
      const col = pick(palette);
      p.noStroke();
      p.fill(col);
      p.circle(x, y, r);
    }

    // Feature reporting for fxhash
    setFeatures({
      Palette: palette.join(', '),
      Shapes: count,
      Seed: FX_SEED
    });

    // Tell fxhash thumbnail is ready
    previewReady();
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };
};

// Launch p5
new p5(sketch);
