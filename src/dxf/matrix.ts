export type Matrix = [number, number, number, number, number, number];

export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

export function multiply(left: Matrix, right: Matrix): Matrix {
  return [
    left[0] * right[0] + left[2] * right[1],
    left[1] * right[0] + left[3] * right[1],
    left[0] * right[2] + left[2] * right[3],
    left[1] * right[2] + left[3] * right[3],
    left[0] * right[4] + left[2] * right[5] + left[4],
    left[1] * right[4] + left[3] * right[5] + left[5],
  ];
}

export function apply(matrix: Matrix, x: number, y: number): { x: number; y: number } {
  return {
    x: matrix[0] * x + matrix[2] * y + matrix[4],
    y: matrix[1] * x + matrix[3] * y + matrix[5],
  };
}

export function parseTransform(value: string | undefined): Matrix {
  if (!value) return IDENTITY;
  let matrix = IDENTITY;
  const pattern = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/gi;
  for (const match of value.matchAll(pattern)) {
    const kind = match[1].toLowerCase();
    const nums = match[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (nums.some((num) => !Number.isFinite(num))) continue;
    matrix = multiply(matrix, transformOf(kind, nums));
  }
  return matrix;
}

function transformOf(kind: string, nums: number[]): Matrix {
  if (kind === 'matrix' && nums.length >= 6) return [nums[0], nums[1], nums[2], nums[3], nums[4], nums[5]];
  if (kind === 'translate') return [1, 0, 0, 1, nums[0] ?? 0, nums[1] ?? 0];
  if (kind === 'scale') return [nums[0] ?? 1, 0, 0, nums[1] ?? nums[0] ?? 1, 0, 0];
  if (kind === 'rotate') {
    const angle = ((nums[0] ?? 0) * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const rotation: Matrix = [cos, sin, -sin, cos, 0, 0];
    if (nums.length >= 3) {
      return multiply(multiply([1, 0, 0, 1, nums[1], nums[2]], rotation), [1, 0, 0, 1, -nums[1], -nums[2]]);
    }
    return rotation;
  }
  if (kind === 'skewx') return [1, 0, Math.tan(((nums[0] ?? 0) * Math.PI) / 180), 1, 0, 0];
  if (kind === 'skewy') return [1, Math.tan(((nums[0] ?? 0) * Math.PI) / 180), 0, 1, 0, 0];
  return IDENTITY;
}

export function uniformScale(matrix: Matrix): number | null {
  const sx = Math.hypot(matrix[0], matrix[1]);
  const sy = Math.hypot(matrix[2], matrix[3]);
  if (sx < 1e-9 || sy < 1e-9) return null;
  if (Math.abs(sx - sy) > 1e-6 * Math.max(sx, sy)) return null;
  const dot = matrix[0] * matrix[2] + matrix[1] * matrix[3];
  if (Math.abs(dot) > 1e-6 * sx * sy) return null;
  return sx;
}
