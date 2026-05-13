import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { TipoVenta, UnidadMedida } from '../types';

/**
 * Catálogo de ejemplo para pescadería en CR.
 * Cada producto trae su % de IVA según la Canasta Básica Tributaria (Decreto 43790-MH):
 *   - 1% → Pescado, pollo, res, cerdo, embutidos básicos, queso fresco, huevos (sin preparar)
 *   - 13% → Mariscos, productos preparados, bolsas, hielo, accesorios
 *
 * Los costos y precios quedan en 0 — el usuario los ajusta tras la primera entrada de mercadería.
 */

interface ProductoSeed {
  nombre: string;
  categoria_id: string;
  unidad_medida: UnidadMedida;
  tipo_venta: TipoVenta;
  iva_porcentaje: number;
  vida_util_dias: number;
  merma_esperada_porcentaje?: number;
  temperatura_min?: number;
  temperatura_max?: number;
}

const PRODUCTOS_EJEMPLO: ProductoSeed[] = [
  // ───── Pescado (CBT 1%) ─────
  { nombre: 'Corvina filete', categoria_id: 'catp-pescado', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    merma_esperada_porcentaje: 35, temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Tilapia entera', categoria_id: 'catp-pescado', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Atún', categoria_id: 'catp-pescado', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Robalo entero', categoria_id: 'catp-pescado', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Pargo', categoria_id: 'catp-pescado', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },

  // ───── Pollo (CBT 1%) ─────
  { nombre: 'Pechuga de pollo', categoria_id: 'catp-pollo', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Muslo de pollo', categoria_id: 'catp-pollo', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Pollo entero', categoria_id: 'catp-pollo', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Alas de pollo', categoria_id: 'catp-pollo', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },

  // ───── Res y cerdo (CBT 1%, excluye lomo/lomito) ─────
  { nombre: 'Bistec de res', categoria_id: 'catp-res', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Costilla de cerdo', categoria_id: 'catp-cerdo', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Chuleta de cerdo', categoria_id: 'catp-cerdo', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 3,
    temperatura_min: 0, temperatura_max: 4 },

  // ───── Embutidos (CBT 1% si no son ahumados ni salami) ─────
  { nombre: 'Mortadela', categoria_id: 'catp-embutidos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 14,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Salchicha', categoria_id: 'catp-embutidos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 14,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Chorizo', categoria_id: 'catp-embutidos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 7,
    temperatura_min: 0, temperatura_max: 4 },

  // ───── Quesos (CBT 1% solo Turrialba/palmito/fresco no madurado) ─────
  { nombre: 'Queso Turrialba', categoria_id: 'catp-quesos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 10,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Queso palmito', categoria_id: 'catp-quesos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 1, vida_util_dias: 10,
    temperatura_min: 0, temperatura_max: 4 },

  // ───── Mariscos (FUERA de CBT → 13%) ─────
  { nombre: 'Camarón', categoria_id: 'catp-mariscos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 13, vida_util_dias: 2,
    temperatura_min: 0, temperatura_max: 4 },
  { nombre: 'Calamar', categoria_id: 'catp-mariscos', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 13, vida_util_dias: 2,
    temperatura_min: 0, temperatura_max: 4 },

  // ───── Huevos (CBT 1%) ─────
  { nombre: 'Huevos blancos', categoria_id: 'catp-huevos', unidad_medida: 'unidad',
    tipo_venta: 'unidad_fija', iva_porcentaje: 1, vida_util_dias: 21 },

  // ───── Accesorios (13%) ─────
  { nombre: 'Bolsa plástica', categoria_id: 'catp-otros', unidad_medida: 'unidad',
    tipo_venta: 'unidad_fija', iva_porcentaje: 13, vida_util_dias: 365 },
  { nombre: 'Hielo', categoria_id: 'catp-otros', unidad_medida: 'kg',
    tipo_venta: 'peso_variable', iva_porcentaje: 13, vida_util_dias: 30,
    temperatura_min: -22, temperatura_max: -10 },
];

/**
 * Inserta el catálogo de ejemplo. NO es idempotente por nombre — el usuario
 * decide en el wizard si quiere precargarlo o no. Solo se llama explícitamente.
 */
export async function seedProductosEjemplo(db: SQLiteDatabase): Promise<number> {
  const now = new Date().toISOString();
  let count = 0;

  for (const p of PRODUCTOS_EJEMPLO) {
    const exists = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM productos WHERE nombre = ? LIMIT 1',
      p.nombre,
    );
    if (exists) continue;

    const id = Crypto.randomUUID();
    await db.runAsync(
      `INSERT INTO productos (
        id, sku, codigo_barras, nombre, descripcion,
        categoria_id, proveedor_id, unidad_medida, tipo_venta,
        costo_unitario_cents, precio_venta_cents, iva_porcentaje,
        merma_esperada_porcentaje, vida_util_dias,
        temperatura_min, temperatura_max,
        stock_minimo_mg, dias_buffer_seguridad, dias_cobertura_pedido,
        cabys_codigo, activo, created_at, updated_at
      ) VALUES (?, NULL, NULL, ?, NULL, ?, NULL, ?, ?, 0, 0, ?, ?, ?, ?, ?, 0, 2, 5, NULL, 1, ?, ?)`,
      id,
      p.nombre,
      p.categoria_id,
      p.unidad_medida,
      p.tipo_venta,
      p.iva_porcentaje,
      p.merma_esperada_porcentaje ?? 0,
      p.vida_util_dias,
      p.temperatura_min ?? null,
      p.temperatura_max ?? null,
      now,
      now,
    );
    count++;
  }

  return count;
}
