// Tipos TypeScript que reflejan el schema SQLite de la pescadería.
// SQLite no tiene booleanos: usamos 0 | 1 para flags.
// Todos los montos van en CENTAVOS (INTEGER).
// Todas las cantidades de peso van en MILIGRAMOS INTERNOS (INTEGER) — ver docs/units.md.

export type SqliteBoolean = 0 | 1;

export type Regimen = 'tradicional' | 'simplificado' | 'especial_agropecuario';
export type Rol = 'admin' | 'cajero' | 'empleado';
export type UnidadMedida = 'kg' | 'gramo' | 'libra' | 'unidad' | 'paquete';
export type TipoVenta = 'peso_variable' | 'unidad_fija';
export type TipoMovimiento = 'entrada' | 'salida_venta' | 'salida_merma' | 'ajuste';
export type MetodoPago = 'efectivo' | 'sinpe' | 'tarjeta';
export type TipoJornada = 'diurna' | 'nocturna' | 'mixta';
export type ModalidadSalario = 'por_hora' | 'salario_fijo_semanal' | 'salario_fijo_mensual';
export type MotivoMerma = 'vencimiento' | 'fileteo' | 'danio' | 'otro';
export type EstadoPedido = 'borrador' | 'enviado' | 'recibido' | 'cancelado';
export type TipoRespaldo = 'manual' | 'automatico' | 'restauracion';

export interface Negocio {
  id: 1;
  nombre: string;
  cedula: string | null;
  codigo_actividad: string | null;
  direccion: string | null;
  telefono: string | null;
  regimen: Regimen;
  moneda: string;
  configurado: SqliteBoolean;
  created_at: string;
  updated_at: string;
}

export interface ParametrosLegales {
  id: 1;
  patrono_total: number;
  obrero_total: number;
  ivm_patrono: number;
  ivm_obrero: number;
  sem_patrono: number;
  sem_obrero: number;
  fcl_porcentaje: number;
  aguinaldo_factor: number;
  jornada_diurna_semanal: number;
  jornada_mixta_semanal: number;
  jornada_nocturna_semanal: number;
  recargo_hora_extra: number;
  recargo_feriado: number;
  max_horas_extra_dia: number;
  ivas_disponibles: string; // CSV: "0,1,2,4,13"
  ano_fiscal: number;
  updated_at: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  pin_hash: string;
  rol: Rol;
  activo: SqliteBoolean;
  ultimo_login: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoriaProducto {
  id: string;
  nombre: string;
  icono: string | null;
  color: string | null;
  orden: number;
  archivada: SqliteBoolean;
  created_at: string;
}

export interface CategoriaGasto {
  id: string;
  nombre: string;
  icono: string | null;
  color: string | null;
  orden: number;
  archivada: SqliteBoolean;
  created_at: string;
}

export interface Proveedor {
  id: string;
  nombre: string;
  contacto: string | null;
  telefono: string | null;
  email: string | null;
  dias_entrega_promedio: number;
  activo: SqliteBoolean;
  created_at: string;
  updated_at: string;
}

export interface Producto {
  id: string;
  sku: string | null;
  codigo_barras: string | null;
  nombre: string;
  descripcion: string | null;
  categoria_id: string;
  proveedor_id: string | null;
  unidad_medida: UnidadMedida;
  tipo_venta: TipoVenta;
  costo_unitario_cents: number;
  precio_venta_cents: number;
  iva_porcentaje: number;
  merma_esperada_porcentaje: number;
  vida_util_dias: number;
  temperatura_min: number | null;
  temperatura_max: number | null;
  stock_minimo_mg: number;
  dias_buffer_seguridad: number;
  dias_cobertura_pedido: number;
  cabys_codigo: string | null;
  activo: SqliteBoolean;
  created_at: string;
  updated_at: string;
}

export interface Lote {
  id: string;
  producto_id: string;
  fecha_entrada: string;
  fecha_vencimiento: string;
  cantidad_inicial_mg: number;
  cantidad_actual_mg: number;
  costo_unitario_cents: number;
  proveedor_id: string | null;
  referencia_compra: string | null;
  pedido_id: string | null;
  cerrado: SqliteBoolean;
  created_at: string;
  updated_at: string;
}

export interface MovimientoInventario {
  id: string;
  producto_id: string;
  lote_id: string | null;
  tipo: TipoMovimiento;
  cantidad_mg: number;
  costo_unitario_cents: number;
  fecha: string;
  referencia: string | null;
  usuario_id: string | null;
  created_at: string;
}

export interface Venta {
  id: string;
  fecha: string;
  hora: string;
  subtotal_cents: number;
  iva_total_cents: number;
  total_cents: number;
  metodo_pago: MetodoPago;
  cliente_nombre: string | null;
  cliente_cedula: string | null;
  nota: string | null;
  anulada: SqliteBoolean;
  anulada_motivo: string | null;
  cerrada: SqliteBoolean;
  cierre_caja_id: string | null;
  usuario_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface VentaDetalle {
  id: string;
  venta_id: string;
  producto_id: string;
  lote_id: string | null;
  cantidad_mg: number;
  unidad_medida: UnidadMedida;
  precio_unitario_cents: number;
  subtotal_cents: number;
  iva_porcentaje: number;
  iva_monto_cents: number;
  costo_unitario_lote_cents: number;
  created_at: string;
}

export interface CierreCaja {
  id: string;
  fecha: string;
  total_efectivo_sistema_cents: number;
  total_efectivo_contado_cents: number;
  diferencia_efectivo_cents: number;
  total_sinpe_sistema_cents: number;
  total_sinpe_confirmado_cents: number;
  diferencia_sinpe_cents: number;
  total_tarjeta_sistema_cents: number;
  total_tarjeta_voucher_cents: number;
  diferencia_tarjeta_cents: number;
  observaciones: string | null;
  hora_cierre: string;
  usuario_id: string | null;
  created_at: string;
}

export interface Gasto {
  id: string;
  fecha: string;
  categoria_id: string;
  proveedor_id: string | null;
  proveedor_nombre: string | null;
  descripcion: string | null;
  monto_cents: number;
  iva_cents: number;
  aplica_deduccion_iva: SqliteBoolean;
  metodo_pago: MetodoPago;
  nota: string | null;
  comprobante_path: string | null;
  es_recurrente: SqliteBoolean;
  referencia_pedido_id: string | null;
  usuario_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Empleado {
  id: string;
  nombre: string;
  cedula: string | null;
  fecha_nacimiento: string | null;
  telefono: string | null;
  direccion: string | null;
  contacto_emergencia_nombre: string | null;
  contacto_emergencia_telefono: string | null;
  puesto: string;
  fecha_ingreso: string;
  tipo_jornada: TipoJornada;
  modalidad_salario: ModalidadSalario;
  salario_cents: number;
  horario_json: string | null;
  aguinaldo_acumulado_cents: number;
  fcl_acumulado_cents: number;
  vacaciones_dias_acumulados: number;
  activo: SqliteBoolean;
  foto_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface Asistencia {
  id: string;
  empleado_id: string;
  fecha: string;
  hora_entrada: string | null;
  hora_salida: string | null;
  horas_trabajadas: number | null;
  es_feriado: SqliteBoolean;
  nota: string | null;
  created_at: string;
}

export interface Planilla {
  id: string;
  empleado_id: string;
  semana_inicio: string;
  semana_fin: string;
  horas_ordinarias: number;
  horas_extra: number;
  horas_feriado: number;
  tarifa_hora_cents: number;
  bruto_cents: number;
  deduccion_obrera_cents: number;
  otras_deducciones_cents: number;
  otras_deducciones_json: string | null;
  neto_cents: number;
  costo_patronal_cents: number;
  costo_total_cents: number;
  aguinaldo_incremento_cents: number;
  fcl_incremento_cents: number;
  pagada: SqliteBoolean;
  fecha_pago: string | null;
  created_at: string;
  updated_at: string;
}

export interface Merma {
  id: string;
  producto_id: string;
  lote_id: string | null;
  cantidad_mg: number;
  costo_total_cents: number;
  motivo: MotivoMerma;
  fecha: string;
  observaciones: string | null;
  usuario_id: string | null;
  created_at: string;
}

export interface Pedido {
  id: string;
  proveedor_id: string;
  fecha_creacion: string;
  fecha_envio: string | null;
  fecha_recepcion: string | null;
  fecha_esperada: string | null;
  estado: EstadoPedido;
  total_estimado_cents: number;
  total_recibido_cents: number;
  nota: string | null;
  usuario_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PedidoDetalle {
  id: string;
  pedido_id: string;
  producto_id: string;
  cantidad_pedida_mg: number;
  cantidad_recibida_mg: number;
  costo_unitario_cents: number;
  subtotal_estimado_cents: number;
  fecha_vencimiento_lote: string | null;
  lote_id_generado: string | null;
  created_at: string;
}

export interface Camara {
  id: string;
  nombre: string;
  temperatura_min: number;
  temperatura_max: number;
  activa: SqliteBoolean;
  created_at: string;
}

export interface TemperaturaRegistro {
  id: string;
  camara_id: string;
  fecha: string;
  hora: string;
  temperatura: number;
  fuera_de_rango: SqliteBoolean;
  accion_correctiva: string | null;
  usuario_id: string | null;
  created_at: string;
}

export interface RespaldoLog {
  id: string;
  tipo: TipoRespaldo;
  archivo_uri: string | null;
  tamano_bytes: number | null;
  checksum: string | null;
  exitoso: SqliteBoolean;
  observaciones: string | null;
  created_at: string;
}
