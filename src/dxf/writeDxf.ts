export type DxfUnit = 'mm' | 'in' | 'px';

export type DxfEntity =
  | { kind: 'polyline'; layer: string; closed: boolean; points: Array<{ x: number; y: number }> }
  | { kind: 'circle'; layer: string; cx: number; cy: number; radius: number };

const INSUNITS: Record<DxfUnit, number> = { px: 0, in: 1, mm: 4 };

export function writeDxf(entities: DxfEntity[], unit: DxfUnit): string {
  const layers = [...new Set(entities.map((entity) => entity.layer))];
  if (layers.length === 0) layers.push('0');
  const lines: string[] = [];
  const pair = (code: number, value: string | number) => {
    lines.push(String(code), String(value));
  };

  pair(0, 'SECTION');
  pair(2, 'HEADER');
  pair(9, '$ACADVER');
  pair(1, 'AC1009');
  pair(9, '$INSUNITS');
  pair(70, INSUNITS[unit]);
  pair(0, 'ENDSEC');

  pair(0, 'SECTION');
  pair(2, 'TABLES');
  pair(0, 'TABLE');
  pair(2, 'LAYER');
  pair(70, layers.length);
  for (const layer of layers) {
    pair(0, 'LAYER');
    pair(2, layer);
    pair(70, 0);
    pair(62, 7);
    pair(6, 'CONTINUOUS');
  }
  pair(0, 'ENDTAB');
  pair(0, 'ENDSEC');

  pair(0, 'SECTION');
  pair(2, 'ENTITIES');
  for (const entity of entities) {
    if (entity.kind === 'circle') {
      pair(0, 'CIRCLE');
      pair(8, entity.layer);
      pair(10, format(entity.cx));
      pair(20, format(entity.cy));
      pair(30, 0);
      pair(40, format(entity.radius));
      continue;
    }
    pair(0, 'POLYLINE');
    pair(8, entity.layer);
    pair(66, 1);
    pair(70, entity.closed ? 1 : 0);
    for (const point of entity.points) {
      pair(0, 'VERTEX');
      pair(8, entity.layer);
      pair(10, format(point.x));
      pair(20, format(point.y));
      pair(30, 0);
    }
    pair(0, 'SEQEND');
  }
  pair(0, 'ENDSEC');
  pair(0, 'EOF');
  return `${lines.join('\n')}\n`;
}

function format(value: number): string {
  return (Math.round(value * 10000) / 10000).toString();
}
