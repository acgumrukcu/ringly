/// <reference types="jest" />
/// <reference types="node" />
import { fireEvent, render, screen } from 'nativewind/test';
import * as React from 'react';
import { LetterRing } from '@/components/game/letter-ring';
import type { LetterState } from '@/features/dashboard/types';

const config = require('../tailwind.config.js');
const flat = (s: unknown): Record<string, any> =>
  ([s].flat(Infinity as 1) as any[]).filter(Boolean).reduce((a: any, b: any) => ({ ...a, ...b }), {});

test('26 harf çember üzerinde, ayrı konumlarda ve doğru renklerle (Android stil motoru)', async () => {
  const states = Array<LetterState>(26).fill('idle');
  states[0] = 'correct';
  states[1] = 'wrong';
  await render(<LetterRing states={states} index={2}>{null}</LetterRing>, {
    config: {
      ...config,
      safelist: ['flex-1','items-center','justify-center','rounded-full','border-2','border-foreground','font-display',
        'bg-secondary','border-hairline','border-border','text-secondary-foreground','bg-accent','text-accent-foreground',
        'bg-success','text-success-foreground','bg-destructive','text-destructive-foreground','bg-warning','text-warning-foreground',
        'font-sans-semibold','text-label','text-foreground'],
    },
    css: require('fs').readFileSync(require('path').join(__dirname, '../global.css'), 'utf8'),
  });
  await fireEvent(screen.getByTestId('letter-ring'), 'layout', { nativeEvent: { layout: { width: 360, height: 360, x: 0, y: 0 } } });

  const out = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L) => {
    let n: any = screen.getByText(L, { includeHiddenElements: true }).parent;
    let bg: string | undefined;
    while (n) {
      const s = flat(n.props?.style);
      if (!bg && s.backgroundColor) bg = s.backgroundColor;
      if (s.position === 'absolute' && typeof s.left === 'number') return { L, left: s.left, top: s.top, w: s.width, bg };
      n = n.parent;
    }
    return { L, left: undefined, top: undefined, w: undefined, bg };
  });
  console.log(out.slice(0, 4).map((o) => JSON.stringify(o)).join('\n'));

  // her harfin kendi konumu var ve hepsi farklı
  expect(out.every((o) => typeof o.left === 'number' && o.w > 0)).toBe(true);
  expect(new Set(out.map((o) => `${Math.round(o.left!)},${Math.round(o.top!)}`)).size).toBe(26);
  // merkeze (180,180) uzaklıkları eşit → gerçekten bir daire
  const r = out.map((o) => Math.hypot(o.left! + o.w / 2 - 180, o.top! + o.w / 2 - 180));
  expect(Math.max(...r) - Math.min(...r)).toBeLessThan(0.5);
  // A en üstte
  expect(out[0].top).toBe(Math.min(...out.map((o) => o.top!)));
  // durum renkleri className'den çözülmüş (doğru ≠ yanlış ≠ bekleyen)
  expect(new Set([out[0].bg, out[1].bg, out[5].bg]).size).toBe(3);
});
