import { describe, expect, it } from 'vitest';
import { zipStore } from './zip';

describe('zip store', () => {
  it('writes a zip that starts with a local file header and ends with the central directory', () => {
    const zip = zipStore([{ name: 'photo.jpg', data: new Uint8Array([1, 2, 3]) }]);
    expect(String.fromCharCode(...zip.slice(0, 2))).toBe('PK');
    expect(zip[0]).toBe(0x50);
    expect(zip[1]).toBe(0x4b);
    const tail = zip.slice(-22);
    expect(tail[0]).toBe(0x50);
    expect(tail[1]).toBe(0x4b);
    expect(tail[2]).toBe(0x05);
    expect(tail[3]).toBe(0x06);
  });
});
