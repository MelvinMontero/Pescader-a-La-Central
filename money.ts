import type { SQLiteDatabase } from 'expo-sqlite';

interface CamaraSeed {
  id: string;
  nombre: string;
  temperatura_min: number;
  temperatura_max: number;
}

const CAMARAS: CamaraSeed[] = [
  { id: 'cam-refri', nombre: 'Refrigerador principal', temperatura_min: 0, temperatura_max: 4 },
  { id: 'cam-cong', nombre: 'Congelador', temperatura_min: -22, temperatura_max: -18 },
  { id: 'cam-exhib', nombre: 'Exhibidor mostrador', temperatura_min: 2, temperatura_max: 6 },
];

export async function seedCamaras(db: SQLiteDatabase): Promise<void> {
  const now = new Date().toISOString();
  for (const c of CAMARAS) {
    await db.runAsync(
      `INSERT OR IGNORE INTO camaras
       (id, nombre, temperatura_min, temperatura_max, activa, created_at)
       VALUES (?, ?, ?, ?, 1, ?)`,
      c.id,
      c.nombre,
      c.temperatura_min,
      c.temperatura_max,
      now,
    );
  }
}
