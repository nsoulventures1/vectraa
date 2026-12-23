/** Replace a plain background that touches the edges. Works best on an already even backdrop. */
export function replacePlainBackground(data: Uint8ClampedArray, width: number, height: number, threshold = 42): number {
  const samples = [
    pixel(data, width, 2, 2),
    pixel(data, width, width - 3, 2),
    pixel(data, width, 2, height - 3),
    pixel(data, width, width - 3, height - 3),
  ];
  const background = {
    r: Math.round(samples.reduce((sum, sample) => sum + sample.r, 0) / samples.length),
    g: Math.round(samples.reduce((sum, sample) => sum + sample.g, 0) / samples.length),
    b: Math.round(samples.reduce((sum, sample) => sum + sample.b, 0) / samples.length),
  };
  const seen = new Uint8Array(width * height);
  const stack: number[] = [];
  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const index = y * width + x;
    if (seen[index]) return;
    seen[index] = 1;
    const color = pixel(data, width, x, y);
    if (distance(color, background) > threshold) return;
    stack.push(index);
  };
  for (let x = 0; x < width; x += 1) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    push(0, y);
    push(width - 1, y);
  }
  let changed = 0;
  while (stack.length) {
    const index = stack.pop()!;
    const x = index % width;
    const y = Math.floor(index / width);
    const offset = index * 4;
    data[offset] = 255;
    data[offset + 1] = 255;
    data[offset + 2] = 255;
    data[offset + 3] = 255;
    changed += 1;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  return changed;
}

function pixel(data: Uint8ClampedArray, width: number, x: number, y: number) {
  const offset = (y * width + x) * 4;
  return { r: data[offset], g: data[offset + 1], b: data[offset + 2] };
}

function distance(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }): number {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}
