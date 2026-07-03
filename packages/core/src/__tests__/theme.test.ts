import { describe, it, expect } from 'vitest';
import {
  parseCssColor,
  relativeLuminance,
  isDarkColor,
  isTransparent,
  pickColorFromVars,
} from '../theme/index.js';

describe('parseCssColor', () => {
  it('#rrggbb をパースできる', () => {
    expect(parseCssColor('#3b82f6')).toEqual({ r: 59, g: 130, b: 246, a: 1 });
  });

  it('#rgb 短縮形を展開できる', () => {
    expect(parseCssColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
  });

  it('#rrggbbaa の alpha を 0-1 に正規化する', () => {
    const c = parseCssColor('#00000080');
    expect(c?.a).toBeCloseTo(0.5, 1);
  });

  it('rgb() カンマ区切りをパースできる', () => {
    expect(parseCssColor('rgb(255, 0, 0)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
  });

  it('rgba() の alpha をパースできる', () => {
    expect(parseCssColor('rgba(0, 0, 0, 0.5)')).toEqual({ r: 0, g: 0, b: 0, a: 0.5 });
  });

  it('モダン空白区切り構文（rgb(255 0 0 / 50%)）をパースできる', () => {
    expect(parseCssColor('rgb(255 0 0 / 50%)')).toEqual({ r: 255, g: 0, b: 0, a: 0.5 });
  });

  it('transparent は alpha 0 を返す', () => {
    expect(parseCssColor('transparent')?.a).toBe(0);
  });

  it('パースできない値（hsl / shadcn 形式の断片）は null を返す', () => {
    expect(parseCssColor('hsl(240, 10%, 3.9%)')).toBeNull();
    expect(parseCssColor('240 10% 3.9%')).toBeNull();
    expect(parseCssColor('')).toBeNull();
  });
});

describe('relativeLuminance / isDarkColor', () => {
  it('白は輝度 1、黒は輝度 0', () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255, a: 1 })).toBeCloseTo(1);
    expect(relativeLuminance({ r: 0, g: 0, b: 0, a: 1 })).toBeCloseTo(0);
  });

  it('ダーク背景（#18181b）を dark と判定する', () => {
    expect(isDarkColor(parseCssColor('#18181b')!)).toBe(true);
  });

  it('ライト背景（#ffffff）を dark と判定しない', () => {
    expect(isDarkColor(parseCssColor('#ffffff')!)).toBe(false);
  });
});

describe('isTransparent', () => {
  it('alpha 0 は透明', () => {
    expect(isTransparent({ r: 0, g: 0, b: 0, a: 0 })).toBe(true);
  });
  it('alpha 1 は不透明', () => {
    expect(isTransparent({ r: 0, g: 0, b: 0, a: 1 })).toBe(false);
  });
});

describe('pickColorFromVars', () => {
  it('候補の中から最初の有効な色を返す', () => {
    const vars: Record<string, string> = {
      '--primary': '',
      '--accent': '#8b5cf6',
    };
    expect(pickColorFromVars(name => vars[name] ?? '')).toBe('#8b5cf6');
  });

  it('色としてパースできない値（shadcn の HSL 断片など）はスキップする', () => {
    const vars: Record<string, string> = {
      '--primary': '240 5.9% 10%',
      '--brand-color': 'rgb(16, 185, 129)',
    };
    expect(pickColorFromVars(name => vars[name] ?? '')).toBe('rgb(16, 185, 129)');
  });

  it('有効な色が1つもなければ undefined', () => {
    expect(pickColorFromVars(() => '')).toBeUndefined();
  });
});
