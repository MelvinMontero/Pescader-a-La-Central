import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Inserta los parámetros legales CR 2026 si no existen.
 * Idempotente: si la fila ya existe, no la sobreescribe (respeta ediciones del usuario).
 */
export async function seedParametrosLegales(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM parametros_legales WHERE id = 1',
  );
  if (existing) return;

  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO parametros_legales (
      id, patrono_total, obrero_total,
      ivm_patrono, ivm_obrero, sem_patrono, sem_obrero, fcl_porcentaje, aguinaldo_factor,
      jornada_diurna_semanal, jornada_mixta_semanal, jornada_nocturna_semanal,
      recargo_hora_extra, recargo_feriado, max_horas_extra_dia,
      ivas_disponibles, ano_fiscal, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    26.83, // patrono_total
    10.83, // obrero_total
    5.58, // ivm_patrono
    4.33, // ivm_obrero
    9.25, // sem_patrono
    5.5, // sem_obrero
    3.0, // fcl_porcentaje
    12, // aguinaldo_factor
    48, // jornada_diurna_semanal
    42, // jornada_mixta_semanal
    36, // jornada_nocturna_semanal
    50, // recargo_hora_extra (%)
    100, // recargo_feriado (%) — pago doble
    4, // max_horas_extra_dia
    '0,1,2,4,13', // IVAs disponibles
    2026, // ano_fiscal
    now,
  );
}
