import {
  formatWeight,
  fromInternalMg,
  gramsToMg,
  kgToMg,
  lbToMg,
  mgToKg,
  mgToLb,
  parseWeight,
  toInternalMg,
  unitsToMg,
} from './weight';

describe('kgToMg / mgToKg', () => {
  it('convierte 1 kg = 1_000_000 mg', () => {
    expect(kgToMg(1)).toBe(1_000_000);
    expect(mgToKg(1_000_000)).toBe(1);
  });

  it('preserva 3 decimales típicos de pescadería (0,750 kg)', () => {
    expect(kgToMg(0.75)).toBe(750_000);
    expect(mgToKg(750_000)).toBe(0.75);
  });

  it('preserva pesos típicos del mostrador', () => {
    expect(kgToMg(1.25)).toBe(1_250_000);
    expect(mgToKg(1_250_000)).toBe(1.25);
  });

  it('redondea al mg más cercano (no trunca)', () => {
    // 0.7505 kg → 750.5 g → 750.500 mg → redondea half-up a 750_500
    expect(kgToMg(0.7505)).toBe(750_500);
  });

  it('lanza error en valores no finitos', () => {
    expect(() => kgToMg(NaN)).toThrow();
    expect(() => mgToKg(Infinity)).toThrow();
  });
});

describe('gramsToMg / lbToMg', () => {
  it('convierte gramos correctamente', () => {
    expect(gramsToMg(500)).toBe(500_000);
  });

  it('convierte libras correctamente (1 lb ≈ 0.4536 kg)', () => {
    expect(lbToMg(1)).toBe(453_592);
    expect(lbToMg(2)).toBe(907_184);
  });

  it('roundtrip libras es aproximado pero estable', () => {
    expect(Math.abs(mgToLb(lbToMg(1)) - 1)).toBeLessThan(1e-5);
  });
});

describe('unitsToMg / fromInternalMg', () => {
  it('1 unidad = 1_000_000 mg internos (convención)', () => {
    expect(unitsToMg(1)).toBe(1_000_000);
    expect(unitsToMg(3)).toBe(3_000_000);
  });

  it('fromInternalMg respeta unidad', () => {
    expect(fromInternalMg(1_250_000, 'kg')).toBe(1.25);
    expect(fromInternalMg(3_000_000, 'unidad')).toBe(3);
  });
});

describe('toInternalMg con UnidadMedida', () => {
  it('soporta todas las unidades', () => {
    expect(toInternalMg(1.5, 'kg')).toBe(1_500_000);
    expect(toInternalMg(500, 'gramo')).toBe(500_000);
    expect(toInternalMg(2, 'libra')).toBe(907_184);
    expect(toInternalMg(3, 'unidad')).toBe(3_000_000);
    expect(toInternalMg(1, 'paquete')).toBe(1_000_000);
  });
});

describe('formatWeight', () => {
  it('formatea kg con 3 decimales por defecto', () => {
    const result = formatWeight(1_250_000, 'kg');
    expect(result).toMatch(/1[,.]25/); // "1,250 kg" (es-CR usa coma)
    expect(result).toContain('kg');
  });

  it('formatea gramos sin decimales mostrados (entero)', () => {
    const result = formatWeight(500_000, 'gramo');
    expect(result).toContain('500');
    expect(result).toContain('g');
  });

  it('formatea unidad singular vs plural', () => {
    expect(formatWeight(1_000_000, 'unidad')).toContain('1 unidad');
    expect(formatWeight(3_000_000, 'unidad')).toContain('3 unidades');
  });

  it('respeta withUnit=false', () => {
    const result = formatWeight(1_250_000, 'kg', { withUnit: false });
    expect(result).not.toContain('kg');
  });
});

describe('parseWeight', () => {
  it('parsea coma decimal (es-CR)', () => {
    expect(parseWeight('1,250')).toBeCloseTo(1.25, 5);
  });

  it('parsea punto decimal (en-US)', () => {
    expect(parseWeight('1.250')).toBeCloseTo(1.25, 5);
  });

  it('ignora unidades', () => {
    expect(parseWeight('1,250 kg')).toBeCloseTo(1.25, 5);
  });

  it('lanza error en peso negativo', () => {
    expect(() => parseWeight('-1')).toThrow();
  });

  it('lanza error en entrada vacía', () => {
    expect(() => parseWeight('')).toThrow();
  });
});

describe('roundtrip kgToMg → mgToKg', () => {
  it('es lossless para 3 decimales (precisión típica de pescadería)', () => {
    const pesos = [0, 0.001, 0.75, 1.25, 2.5, 10.123, 99.999];
    for (const kg of pesos) {
      expect(mgToKg(kgToMg(kg))).toBe(kg);
    }
  });
});
