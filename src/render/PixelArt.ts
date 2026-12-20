// High-craft 16/32-bit Indie Pixel Art procedural drawing primitives:
// Hue-shifted shading ramps, Bayer-style checkerboard dithering, beveled 3D blocks,
// textured roofs/bricks/wood, specular rim highlights, and emissive pixel glows.

export const INK = '#191624'; // Deep cool dark-indigo outline (matches modern indie pixel art)
export const INK_SOFT = '#2c253b';

export function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

export function flipCanvasX(src: HTMLCanvasElement): HTMLCanvasElement {
  const [c, ctx] = createCanvas(src.width, src.height);
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return c;
}

export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

/**
 * Draws a crisp outlined rectangle with 3-tone bevel shading (highlight top/left, shadow bottom/right).
 */
export function shadedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  hi: string,
  lo: string,
  outline = INK
): void {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iw = Math.floor(w);
  const ih = Math.floor(h);
  px(ctx, ix, iy, iw, ih, outline);
  if (iw <= 2 || ih <= 2) return;
  px(ctx, ix + 1, iy + 1, iw - 2, ih - 2, base);
  // Top & left crisp rim highlight
  px(ctx, ix + 1, iy + 1, iw - 2, 1, hi);
  px(ctx, ix + 1, iy + 1, 1, ih - 3, hi);
  // Bottom & right cool shadow
  px(ctx, ix + 1, iy + ih - 2, iw - 2, 1, lo);
  px(ctx, ix + iw - 2, iy + 2, 1, ih - 3, lo);
}

/**
 * Draws a dithered 50% checkerboard fill inside a rectangle (classic 16-bit texture blending).
 */
export function ditherRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colorA: string,
  colorB?: string
): void {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iw = Math.floor(w);
  const ih = Math.floor(h);
  for (let dy = 0; dy < ih; dy++) {
    for (let dx = 0; dx < iw; dx++) {
      if (((ix + dx) ^ (iy + dy)) & 1) {
        ctx.fillStyle = colorA;
        ctx.fillRect(ix + dx, iy + dy, 1, 1);
      } else if (colorB) {
        ctx.fillStyle = colorB;
        ctx.fillRect(ix + dx, iy + dy, 1, 1);
      }
    }
  }
}

/**
 * Draws a soft grounded elliptical contact shadow (ambient occlusion).
 */
export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): void {
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const n = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (n <= 1) {
        ctx.fillStyle = n < 0.6 ? 'rgba(20, 18, 34, 0.34)' : 'rgba(20, 18, 34, 0.18)';
        ctx.fillRect(Math.floor(cx + dx), Math.floor(cy + dy), 1, 1);
      }
    }
  }
}

/**
 * Draws a 3D hue-shifted pixel sphere with top-left light source, dithering band, specular dot, and outline.
 */
export function shadedSphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  hi: string,
  mid: string,
  lo: string,
  outline = INK
): void {
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r * r) continue;
      const x = Math.floor(cx + dx);
      const y = Math.floor(cy + dy);
      if (d2 >= (r - 1.15) * (r - 1.15)) {
        ctx.fillStyle = outline;
      } else {
        // Directional lighting from top-left (-0.6, -0.7)
        const light = (-dx * 0.6 - dy * 0.75) / r;
        if (light > 0.36) {
          ctx.fillStyle = hi;
        } else if (light > 0.22 && ((x + y) & 1) === 0) {
          ctx.fillStyle = hi;
        } else if (light < -0.28) {
          ctx.fillStyle = lo;
        } else if (light < -0.14 && ((x + y) & 1) === 0) {
          ctx.fillStyle = lo;
        } else {
          ctx.fillStyle = mid;
        }
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

/**
 * Draws an emissive pixel-art light bulb / neon node with a crisp halo (inspired by sci-fi/indie glow).
 */
export function pixelGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  coreColor: string,
  haloColor: string,
  radius = 2
): void {
  const ix = Math.floor(cx);
  const iy = Math.floor(cy);
  ctx.save();
  ctx.fillStyle = haloColor;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(ix - radius, iy - radius, radius * 2 + 1, radius * 2 + 1);
  ctx.globalAlpha = 0.65;
  ctx.fillRect(ix - 1, iy - 1, 3, 3);
  ctx.globalAlpha = 1;
  ctx.fillStyle = coreColor;
  ctx.fillRect(ix, iy, 1, 1);
  ctx.restore();
}

/**
 * Draws a crisp Bresenham pixel line of thickness 1..2.
 */
export function pixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size = 1
): void {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;

  ctx.fillStyle = color;
  while (true) {
    ctx.fillRect(ix0, iy0, size, size);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

/**
 * Draws textured brick/stone wall with alternating staggered mortar lines.
 */
export function brickWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  brick: string,
  hi: string,
  mortar: string,
  outline = INK
): void {
  shadedBox(ctx, x, y, w, h, brick, hi, mortar, outline);
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iw = Math.floor(w);
  const ih = Math.floor(h);
  for (let row = 4; row < ih - 2; row += 4) {
    px(ctx, ix + 1, iy + row, iw - 2, 1, mortar);
    const offset = (row / 4) % 2 === 0 ? 0 : 4;
    for (let col = 2 + offset; col < iw - 3; col += 8) {
      px(ctx, ix + col, iy + row - 3, 1, 3, mortar);
      if (col + 2 < iw - 2) {
        px(ctx, ix + col + 1, iy + row - 3, 2, 1, hi);
      }
    }
  }
}

/**
 * Draws a shaded striped awning with scalloped overhang and cast shadow underneath.
 */
export function stripedAwning(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colA: string,
  colAHi: string,
  colB: string,
  colBShadow: string,
  stripeW = 4
): void {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iw = Math.floor(w);
  const ih = Math.floor(h);

  // Cast shadow right beneath awning
  px(ctx, ix + 1, iy + ih + 1, iw - 2, 2, 'rgba(25, 22, 36, 0.35)');
  // Top outline
  px(ctx, ix, iy, iw, ih + 1, INK);

  for (let dx = 1; dx < iw - 1; dx++) {
    const isA = Math.floor((dx - 1) / stripeW) % 2 === 0;
    px(ctx, ix + dx, iy + 1, 1, ih - 1, isA ? colA : colB);
    // Top-ridge highlight
    px(ctx, ix + dx, iy + 1, 1, 2, isA ? colAHi : '#ffffff');
    // Bottom shaded lip
    px(ctx, ix + dx, iy + ih - 2, 1, 2, isA ? INK_SOFT : colBShadow);
  }

  // Scallop drops along bottom edge
  for (let dx = 1; dx < iw - 2; dx += stripeW) {
    const isA = Math.floor((dx - 1) / stripeW) % 2 === 0;
    const sw = Math.min(stripeW - 1, iw - 1 - dx);
    if (sw > 0) {
      px(ctx, ix + dx, iy + ih, sw, 1, isA ? colA : colB);
      px(ctx, ix + dx, iy + ih + 1, sw, 1, INK);
    }
  }
}
