/**
 * Helpers de peso.
 *
 * Regla de oro: internamente almacenamos los pesos como ENTEROS en miligramos
 * (Math.round, no truncado). El usuario ve y captura kg con 3 decimales
 * (ej. "1,250 kg"). Esto evita errores de coma flotante al sumar/restar
 * múltiples ventas o lotes.
 *
 * Conversiones:
 *   1 kg     = 1_000_000 mg internos
 *   1 gramo  = 1_000 mg internos
 *   1 libra  = 453_592 mg internos (1 lb = 453.592 g)
 *   1 unidad = 1_000_000 mg internos (convención: "1 unidad" se trata como 1 kg para cálculos)
 *
 * Para productos vendidos por "unidad" (huevos, bolsas) usamos las funciones
 * `toUnits` / `fromUnits` que NO involucran kg.
 */

import type { UnidadMedida } from '@/shared/db/types';

const MG_PER_KG = 1_000_000;
const MG_PER_GRAM = 1_000;
const MG_PER_LB = 453_592; // 1 libra = 453.59237 gramos, redondeado

/** Convierte kg (decimal, ej. 1.250) → mg internos (1_250_000). */
export function kgToMg(kg: number): number {
  if (!Number.isFinite(kg)) {
    throw new Error(`kg inválido: ${kg}`);
  }
  return Math.round(kg * MG_PER_KG);
}

/** Convierte mg internos → kg (decimal). */
export function mgToKg(mg: number): number {
  if (!Number.isFinite(mg)) {
    throw new Error(`mg inválido: ${mg}`);
  }
  return mg / MG_PER_KG;
}

/** Convierte gramos → mg internos. */
export function gramsToMg(grams: number): number {
  return Math.round(grams * MG_PER_GRAM);
}

/** Convierte libras → mg internos. */
export function lbToMg(lb: number): number {
  return Math.round(lb * MG_PER_LB);
}

/** Convierte mg internos → libras (decimal). */
export function mgToLb(mg: number): number {
  return mg / MG_PER_LB;
}

/** Convierte unidades enteras → mg internos (1 unidad ≡ 1 kg para cálculos). */
export function unitsToMg(units: number): number {
  return Math.round(units) * MG_PER_KG;
}

/** Convierte mg internos → cantidad de unidades enteras. */
export function mgToUnits(mg: number): number {
  return Math.round(mg / MG_PER_KG);
}

/**
 * Convierte un valor expresado en la unidad de un producto → mg internos.
 * Útil cuando el form captura "0.75 kg" o "3 unidades" o "1.5 lb".
 */
export function toInternalMg(value: number, unidad: UnidadMedida): number {
  switch (unidad) {
    case 'kg':
      return kgToMg(value);
    case 'gramo':
      return gramsToMg(value);
    case 'libra':
      return lbToMg(value);
    case 'unidad':
    case 'paquete':
      return unitsToMg(value);
    default: {
      const _exhaustive: never = unidad;
      throw new Error(`Unidad de medida desconocida: ${String(_exhaustive)}`);
    }
  }
}

/** Convierte mg internos → valor en la unidad del producto. */
export function fromInternalMg(mg: number, unidad: UnidadMedida): number {
  switch (unidad) {
    case 'kg':
      return mgToKg(mg);
    case 'gramo':
      return mg / MG_PER_GRAM;
    case 'libra':
      return mgToLb(mg);
    case 'unidad':
    case 'paquete':
      return mgToUnits(mg);
    default: {
      const _exhaustive: never = unidad;
      throw new Error(`Unidad de medida desconocida: ${String(_exhaustive)}`);
    }
  }
}

export interface FormatWeightOptions {
  locale?: string;
  /** Mostrar la unidad después del número (default true). */
  withUnit?: boolean;
  /** Decimales a mostrar (default 3 para kg/lb, 0 para unidades/paquetes). */
  maximumFractionDigits?: number;
}

/**
 * Formatea un valor en mg internos como string legible según la unidad del producto.
 * Ej.:
 *   formatWeight(1250000, 'kg') → "1,250 kg"
 *   formatWeight(3000000, 'unidad') → "3 unidades"
 *   formatWeight(750000, 'gramo') → "750 g"
 */
export function formatWeight(
  mg: number,
  unidad: UnidadMedida,
  options: FormatWeightOptions = {},
): string {
  const { locale = 'es-CR', withUnit = true } = options;
  const isUnitlike = unidad === 'unidad' || unidad === 'paquete';
  const defaultDecimals = isUnitlike ? 0 : 3;
  const maxDecimals = options.maximumFractionDigits ?? defaultDecimals;
  const value = fromInternalMg(mg, unidad);

  const numStr = new Intl.NumberFormat(locale, {
    minimumFractionDigits: isUnitlike ? 0 : 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);

  if (!withUnit) return numStr;

  switch (unidad) {
    case 'kg':
      return `${numStr} kg`;
    case 'gramo':
      return `${numStr} g`;
    case 'libra':
      return `${numStr} lb`;
    case 'unidad':
      return value === 1 ? `${numStr} unidad` : `${numStr} unidades`;
    case 'paquete':
      return value === 1 ? `${numStr} paquete` : `${numStr} paquetes`;
    default: {
      const _e: never = unidad;
      throw new Error(String(_e));
    }
  }
}

/**
 * Parsea un string de entrada de peso a número decimal en la unidad capturada.
 * Tolera coma o punto decimal (es-CR o en-US).
 */
export function parseWeight(input: string): number {
  if (typeof input !== 'string' || input.trim().length === 0) {
    throw new Error('Entrada vacía');
  }

  const cleaned = input.replace(/[^\d,.-]/g, '');
  if (cleaned.length === 0) {
    throw new Error(`Entrada sin dígitos: ${input}`);
  }

  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');

  let normalized: string;
  if (lastComma === -1 && lastDot === -1) {
    normalized = cleaned;
  } else if (lastComma > lastDot) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else {
    normalized = cleaned.replace(/,/g, '');
  }

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Entrada inválida: ${input}`);
  }
  if (parsed < 0) {
    throw new Error(`Peso no puede ser negativo: ${input}`);
  }
  return parsed;
}
