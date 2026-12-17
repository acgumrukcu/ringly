/// <reference types="jest" />
/// <reference types="node" />
import { fireEvent, render, screen } from 'nativewind/test';
import * as React from 'react';
import { LetterRing } from '@/components/game/letter-ring';
import type { LetterState } from '@/features/dashboard/types';

const config = require('../tailwind.config.js');
const flat = (s: unknown): Record<string, any> =>
  ([s].flat(Infinity as 1) as any[]).filter(Boolean).reduce((a: any, b: any) => ({ ...a, ...b }), {});

test('kadran: 26 harf halkada ayrı konumlarda, durum renkleri ayrışıyor, sıradaki harf ibreye dönmüş (Android stil motoru)', async () => {
  const states = Array<LetterState>(26).fill('idle');
  states[0] = 'correct';
  states[1] = 'wrong';
  await render(<LetterRing states={states} index={2}>{null}</LetterRing>, {
    config: {
      ...config,
      safelist: ['font-display','text-dial-foreground/80','text-accent','text-dial-correct','text-dial-wrong','line-through',
        'text-dial-foreground/45','bg-dial','border-dial-rim','border-4','rounded-full','bg-face','border-t-accent','bg-dial-foreground/30'],
    },
    css: require('fs').readFileSync(require('path').join(__dirname, '../global.css'), 'utf8'),
  });
  await fireEvent(screen.getByTestId('letter-ring'), 'layout', { nativeEvent: { layout: { width: 360, height: 360, x: 0, y: 0 } } });

  const out = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L) => {
    const t = screen.getByText(L, { includeHiddenElements: true });
    const color = flat(t.props.style).color;
    let n: any = t.parent;
    while (n) {
      const s = flat(n.props?.style);
      if (s.position === 'absolute' && typeof s.left === 'number') return { L, left: s.left, top: s.top, w: s.width, color, layer: n.parent };
      n = n.parent;
    }
    return { L, left: undefined as any, top: undefined as any, w: 0, color, layer: null };
  });

  // Her harfin kendi konumu var ve hepsi farklı
  expect(out.every((o) => typeof o.left === 'number' && o.w > 0)).toBe(true);
  expect(new Set(out.map((o) => `${Math.round(o.left)},${Math.round(o.top)}`)).size).toBe(26);
  // Dönen katmanın merkezine uzaklıklar eşit → gerçekten bir daire
  let layer: any = out[0].layer;
  while (layer && !(typeof flat(layer.props?.style).width === 'number')) layer = layer.parent;
  const D = flat(layer.props.style).width as number;
  const r = out.map((o) => Math.hypot(o.left + o.w / 2 - D / 2, o.top + o.w / 2 - D / 2));
  expect(Math.max(...r) - Math.min(...r)).toBeLessThan(0.5);
  // Döndürülmeden önce A en üstte
  expect(out[0].top).toBe(Math.min(...out.map((o) => o.top)));
  // Durum renkleri className'den çözülmüş: doğru ≠ yanlış ≠ bekleyen ≠ aktif
  expect(new Set([out[0].color, out[1].color, out[5].color, out[2].color]).size).toBe(4);
  // Katman, C (index 2) tepeye gelecek kadar dönmüş: −2 × 360/26 derece
  const rotate = (flat(layer.props.style).transform ?? []).find((t: any) => t.rotate)?.rotate as string;
  expect(parseFloat(rotate)).toBeCloseTo((-2 * 360) / 26, 1);
});
