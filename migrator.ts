import { getDb } from './client';
import { runMigrations } from './migrator';
import { seedCamaras } from './seeds/camaras';
import { seedCategorias } from './seeds/categorias';
import { seedParametrosLegales } from './seeds/parametros';
import type { Negocio, ParametrosLegales } from './types';

let initialized = false;
let initPromise: Promise<void> | null = null;

/**
 * Punto único de entrada para arrancar la DB.
 * - Abre la conexión (singleton)
 * - Aplica migraciones pendientes
 * - Corre seeds idempotentes: categorías, parámetros legales 2026, cámaras
 *
 * NO seedea productos automáticamente — eso lo decide el wizard.
 * Llamable múltiples veces sin efecto duplicado.
 */
export async function initDb(): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = await getDb();
    await runMigrations(db);
    await seedCategorias(db);
    await seedParametrosLegales(db);
    await seedCamaras(db);
    initialized = true;
  })();

  return initPromise;
}

// ──────────────────────────────────────────────────────────────
// Helpers de status / configuración
// ──────────────────────────────────────────────────────────────

export async function getNegocio(): Promise<Negocio | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Negocio>('SELECT * FROM negocio WHERE id = 1');
  return row ?? null;
}

export async function getParametrosLegales(): Promise<ParametrosLegales | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<ParametrosLegales>(
    'SELECT * FROM parametros_legales WHERE id = 1',
  );
  return row ?? null;
}

export async function getCategoriaProductoCount(): Promise<number> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM categorias_producto',
  );
  return r?.count ?? 0;
}

export async function getProductoCount(): Promise<number> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM productos WHERE activo = 1',
  );
  return r?.count ?? 0;
}

export async function isNegocioConfigurado(): Promise<boolean> {
  const n = await getNegocio();
  return n?.configurado === 1;
}

export async function hayUsuarioAdmin(): Promise<boolean> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM usuarios WHERE rol = 'admin' AND activo = 1",
  );
  return (r?.count ?? 0) > 0;
}

export { getDb, closeDb } from './client';
export type * from './types';
