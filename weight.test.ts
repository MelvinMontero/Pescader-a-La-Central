import type { SQLiteDatabase } from 'expo-sqlite';

interface CategoriaSeed {
  id: string;
  nombre: string;
  icono: string;
  color: string;
  orden: number;
}

const CATEGORIAS_PRODUCTO: CategoriaSeed[] = [
  { id: 'catp-pescado', nombre: 'Pescado', icono: 'fish', color: '#0891b2', orden: 1 },
  { id: 'catp-mariscos', nombre: 'Mariscos', icono: 'shell', color: '#06b6d4', orden: 2 },
  { id: 'catp-pollo', nombre: 'Pollo', icono: 'drumstick', color: '#f59e0b', orden: 3 },
  { id: 'catp-res', nombre: 'Res', icono: 'beef', color: '#dc2626', orden: 4 },
  { id: 'catp-cerdo', nombre: 'Cerdo', icono: 'ham', color: '#ec4899', orden: 5 },
  { id: 'catp-embutidos', nombre: 'Embutidos', icono: 'sausage', color: '#a855f7', orden: 6 },
  { id: 'catp-quesos', nombre: 'Quesos', icono: 'milk', color: '#fbbf24', orden: 7 },
  { id: 'catp-huevos', nombre: 'Huevos', icono: 'egg', color: '#facc15', orden: 8 },
  { id: 'catp-otros', nombre: 'Otros', icono: 'shopping-basket', color: '#6b7280', orden: 9 },
];

const CATEGORIAS_GASTO: CategoriaSeed[] = [
  { id: 'catg-mercaderia', nombre: 'Mercadería', icono: 'package', color: '#0891b2', orden: 1 },
  { id: 'catg-servicios', nombre: 'Servicios públicos', icono: 'zap', color: '#f59e0b', orden: 2 },
  { id: 'catg-alquiler', nombre: 'Alquiler', icono: 'home', color: '#8b5cf6', orden: 3 },
  { id: 'catg-salarios', nombre: 'Salarios', icono: 'users', color: '#10b981', orden: 4 },
  { id: 'catg-ccss', nombre: 'Cargas sociales (CCSS)', icono: 'shield', color: '#0ea5e9', orden: 5 },
  { id: 'catg-frio', nombre: 'Mantenimiento de cámaras', icono: 'snowflake', color: '#06b6d4', orden: 6 },
  { id: 'catg-hielo', nombre: 'Hielo y empaque', icono: 'box', color: '#94a3b8', orden: 7 },
  { id: 'catg-combustible', nombre: 'Combustible / transporte', icono: 'truck', color: '#ef4444', orden: 8 },
  { id: 'catg-suministros', nombre: 'Bolsas y suministros', icono: 'shopping-bag', color: '#6366f1', orden: 9 },
  { id: 'catg-impuestos', nombre: 'Impuestos', icono: 'landmark', color: '#dc2626', orden: 10 },
  { id: 'catg-mermas', nombre: 'Mermas', icono: 'trash-2', color: '#f87171', orden: 11 },
  { id: 'catg-otros', nombre: 'Otros', icono: 'more-horizontal', color: '#6b7280', orden: 12 },
];

/**
 * Inserta categorías iniciales si no existen. Idempotente.
 */
export async function seedCategorias(db: SQLiteDatabase): Promise<void> {
  const now = new Date().toISOString();

  for (const c of CATEGORIAS_PRODUCTO) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categorias_producto
       (id, nombre, icono, color, orden, archivada, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
      c.id,
      c.nombre,
      c.icono,
      c.color,
      c.orden,
      now,
    );
  }

  for (const c of CATEGORIAS_GASTO) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categorias_gasto
       (id, nombre, icono, color, orden, archivada, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
      c.id,
      c.nombre,
      c.icono,
      c.color,
      c.orden,
      now,
    );
  }
}
