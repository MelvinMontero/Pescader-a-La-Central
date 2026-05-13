// Migraciones versionadas. Para añadir una nueva, empuja un objeto con la
// siguiente versión consecutiva — NUNCA modifiques una ya publicada.
// El migrator usa PRAGMA user_version para saber dónde quedó la DB.

export interface Migration {
  version: number;
  description: string;
  sql: string;
}

export const migrations: Migration[] = [
  {
    version: 1,
    description:
      'esquema inicial pescadería: negocio, parámetros legales, catálogo, lotes, ventas, gastos, planilla, mermas, pedidos, cámaras',
    sql: `
      -- ============================================================
      -- CONFIGURACIÓN GLOBAL
      -- ============================================================

      CREATE TABLE IF NOT EXISTS negocio (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        nombre TEXT NOT NULL,
        cedula TEXT,
        codigo_actividad TEXT,
        direccion TEXT,
        telefono TEXT,
        regimen TEXT NOT NULL DEFAULT 'tradicional'
          CHECK(regimen IN ('tradicional','simplificado','especial_agropecuario')),
        moneda TEXT NOT NULL DEFAULT 'CRC',
        configurado INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Parámetros legales CR 2026 — editables desde la app.
      -- Todos los porcentajes guardados como REAL (ej. 26.83).
      CREATE TABLE IF NOT EXISTS parametros_legales (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        -- Cargas sociales 2026
        patrono_total REAL NOT NULL DEFAULT 26.83,
        obrero_total REAL NOT NULL DEFAULT 10.83,
        ivm_patrono REAL NOT NULL DEFAULT 5.58,
        ivm_obrero REAL NOT NULL DEFAULT 4.33,
        sem_patrono REAL NOT NULL DEFAULT 9.25,
        sem_obrero REAL NOT NULL DEFAULT 5.50,
        fcl_porcentaje REAL NOT NULL DEFAULT 3.00,
        aguinaldo_factor INTEGER NOT NULL DEFAULT 12,
        -- Jornadas máximas
        jornada_diurna_semanal REAL NOT NULL DEFAULT 48,
        jornada_mixta_semanal REAL NOT NULL DEFAULT 42,
        jornada_nocturna_semanal REAL NOT NULL DEFAULT 36,
        -- Recargos
        recargo_hora_extra REAL NOT NULL DEFAULT 50,
        recargo_feriado REAL NOT NULL DEFAULT 100,
        max_horas_extra_dia REAL NOT NULL DEFAULT 4,
        -- IVAs disponibles (CSV con tarifas legales CR)
        ivas_disponibles TEXT NOT NULL DEFAULT '0,1,2,4,13',
        ano_fiscal INTEGER NOT NULL DEFAULT 2026,
        updated_at TEXT NOT NULL
      );

      -- Histórico de cambios a parámetros para auditoría
      CREATE TABLE IF NOT EXISTS parametros_legales_log (
        id TEXT PRIMARY KEY,
        campo TEXT NOT NULL,
        valor_anterior TEXT,
        valor_nuevo TEXT,
        motivo TEXT,
        usuario_id TEXT,
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- USUARIOS (multi-rol con PIN)
      -- ============================================================

      CREATE TABLE IF NOT EXISTS usuarios (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        pin_hash TEXT NOT NULL,
        rol TEXT NOT NULL CHECK(rol IN ('admin','cajero','empleado')),
        activo INTEGER NOT NULL DEFAULT 1,
        ultimo_login TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- ============================================================
      -- CATÁLOGO DE PRODUCTOS
      -- ============================================================

      CREATE TABLE IF NOT EXISTS categorias_producto (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        icono TEXT,
        color TEXT,
        orden INTEGER NOT NULL DEFAULT 0,
        archivada INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS categorias_gasto (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        icono TEXT,
        color TEXT,
        orden INTEGER NOT NULL DEFAULT 0,
        archivada INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS proveedores (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        contacto TEXT,
        telefono TEXT,
        email TEXT,
        dias_entrega_promedio INTEGER NOT NULL DEFAULT 1,
        activo INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Producto: el corazón del catálogo de la pescadería.
      -- Precios y costos en CENTAVOS (INTEGER). Cantidades de peso variable
      -- en "milligramos" (INTEGER, /1000 = gramos, /1000000 = kg) para evitar
      -- pérdida de precisión decimal. 1 unidad = 1000000 si producto por unidad.
      -- En la app convertimos para mostrar (1,250 kg = 1250000 mg internos).
      CREATE TABLE IF NOT EXISTS productos (
        id TEXT PRIMARY KEY,
        sku TEXT UNIQUE,
        codigo_barras TEXT,
        nombre TEXT NOT NULL,
        descripcion TEXT,
        categoria_id TEXT NOT NULL REFERENCES categorias_producto(id),
        proveedor_id TEXT REFERENCES proveedores(id),
        unidad_medida TEXT NOT NULL
          CHECK(unidad_medida IN ('kg','gramo','libra','unidad','paquete')),
        tipo_venta TEXT NOT NULL CHECK(tipo_venta IN ('peso_variable','unidad_fija')),
        costo_unitario_cents INTEGER NOT NULL DEFAULT 0,
        precio_venta_cents INTEGER NOT NULL DEFAULT 0,
        iva_porcentaje REAL NOT NULL DEFAULT 1.0,
        merma_esperada_porcentaje REAL NOT NULL DEFAULT 0,
        vida_util_dias INTEGER NOT NULL DEFAULT 7,
        temperatura_min REAL,
        temperatura_max REAL,
        stock_minimo_mg INTEGER NOT NULL DEFAULT 0,
        dias_buffer_seguridad INTEGER NOT NULL DEFAULT 2,
        dias_cobertura_pedido INTEGER NOT NULL DEFAULT 5,
        cabys_codigo TEXT,
        activo INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Lotes: clave del FEFO y trazabilidad.
      -- cantidad_inicial_mg y cantidad_actual_mg en mg internos.
      CREATE TABLE IF NOT EXISTS lotes (
        id TEXT PRIMARY KEY,
        producto_id TEXT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
        fecha_entrada TEXT NOT NULL,
        fecha_vencimiento TEXT NOT NULL,
        cantidad_inicial_mg INTEGER NOT NULL,
        cantidad_actual_mg INTEGER NOT NULL,
        costo_unitario_cents INTEGER NOT NULL,
        proveedor_id TEXT REFERENCES proveedores(id),
        referencia_compra TEXT,
        pedido_id TEXT,
        cerrado INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Movimiento de inventario (entradas, salidas por venta, mermas, ajustes).
      CREATE TABLE IF NOT EXISTS movimientos_inventario (
        id TEXT PRIMARY KEY,
        producto_id TEXT NOT NULL REFERENCES productos(id),
        lote_id TEXT REFERENCES lotes(id),
        tipo TEXT NOT NULL CHECK(tipo IN ('entrada','salida_venta','salida_merma','ajuste')),
        cantidad_mg INTEGER NOT NULL,
        costo_unitario_cents INTEGER NOT NULL,
        fecha TEXT NOT NULL,
        referencia TEXT,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- VENTAS
      -- ============================================================

      CREATE TABLE IF NOT EXISTS ventas (
        id TEXT PRIMARY KEY,
        fecha TEXT NOT NULL,
        hora TEXT NOT NULL,
        subtotal_cents INTEGER NOT NULL,
        iva_total_cents INTEGER NOT NULL,
        total_cents INTEGER NOT NULL,
        metodo_pago TEXT NOT NULL CHECK(metodo_pago IN ('efectivo','sinpe','tarjeta')),
        cliente_nombre TEXT,
        cliente_cedula TEXT,
        nota TEXT,
        anulada INTEGER NOT NULL DEFAULT 0,
        anulada_motivo TEXT,
        cerrada INTEGER NOT NULL DEFAULT 0,
        cierre_caja_id TEXT,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Líneas de cada venta. Una línea puede consumir un solo lote
      -- (si se necesita partir entre varios lotes, se crean varias líneas).
      CREATE TABLE IF NOT EXISTS venta_detalle (
        id TEXT PRIMARY KEY,
        venta_id TEXT NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
        producto_id TEXT NOT NULL REFERENCES productos(id),
        lote_id TEXT REFERENCES lotes(id),
        cantidad_mg INTEGER NOT NULL,
        unidad_medida TEXT NOT NULL,
        precio_unitario_cents INTEGER NOT NULL,
        subtotal_cents INTEGER NOT NULL,
        iva_porcentaje REAL NOT NULL,
        iva_monto_cents INTEGER NOT NULL,
        costo_unitario_lote_cents INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS cierres_caja (
        id TEXT PRIMARY KEY,
        fecha TEXT NOT NULL UNIQUE,
        total_efectivo_sistema_cents INTEGER NOT NULL,
        total_efectivo_contado_cents INTEGER NOT NULL,
        diferencia_efectivo_cents INTEGER NOT NULL,
        total_sinpe_sistema_cents INTEGER NOT NULL,
        total_sinpe_confirmado_cents INTEGER NOT NULL,
        diferencia_sinpe_cents INTEGER NOT NULL,
        total_tarjeta_sistema_cents INTEGER NOT NULL,
        total_tarjeta_voucher_cents INTEGER NOT NULL,
        diferencia_tarjeta_cents INTEGER NOT NULL,
        observaciones TEXT,
        hora_cierre TEXT NOT NULL,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- GASTOS
      -- ============================================================

      CREATE TABLE IF NOT EXISTS gastos (
        id TEXT PRIMARY KEY,
        fecha TEXT NOT NULL,
        categoria_id TEXT NOT NULL REFERENCES categorias_gasto(id),
        proveedor_id TEXT REFERENCES proveedores(id),
        proveedor_nombre TEXT,
        descripcion TEXT,
        monto_cents INTEGER NOT NULL,
        iva_cents INTEGER NOT NULL DEFAULT 0,
        aplica_deduccion_iva INTEGER NOT NULL DEFAULT 0,
        metodo_pago TEXT NOT NULL CHECK(metodo_pago IN ('efectivo','sinpe','tarjeta')),
        nota TEXT,
        comprobante_path TEXT,
        es_recurrente INTEGER NOT NULL DEFAULT 0,
        referencia_pedido_id TEXT,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- ============================================================
      -- EMPLEADOS Y PLANILLA
      -- ============================================================

      CREATE TABLE IF NOT EXISTS empleados (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        cedula TEXT,
        fecha_nacimiento TEXT,
        telefono TEXT,
        direccion TEXT,
        contacto_emergencia_nombre TEXT,
        contacto_emergencia_telefono TEXT,
        puesto TEXT NOT NULL,
        fecha_ingreso TEXT NOT NULL,
        tipo_jornada TEXT NOT NULL CHECK(tipo_jornada IN ('diurna','nocturna','mixta')),
        modalidad_salario TEXT NOT NULL
          CHECK(modalidad_salario IN ('por_hora','salario_fijo_semanal','salario_fijo_mensual')),
        salario_cents INTEGER NOT NULL,
        horario_json TEXT,
        aguinaldo_acumulado_cents INTEGER NOT NULL DEFAULT 0,
        fcl_acumulado_cents INTEGER NOT NULL DEFAULT 0,
        vacaciones_dias_acumulados REAL NOT NULL DEFAULT 0,
        activo INTEGER NOT NULL DEFAULT 1,
        foto_path TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS asistencias (
        id TEXT PRIMARY KEY,
        empleado_id TEXT NOT NULL REFERENCES empleados(id) ON DELETE CASCADE,
        fecha TEXT NOT NULL,
        hora_entrada TEXT,
        hora_salida TEXT,
        horas_trabajadas REAL,
        es_feriado INTEGER NOT NULL DEFAULT 0,
        nota TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS planillas (
        id TEXT PRIMARY KEY,
        empleado_id TEXT NOT NULL REFERENCES empleados(id),
        semana_inicio TEXT NOT NULL,
        semana_fin TEXT NOT NULL,
        horas_ordinarias REAL NOT NULL,
        horas_extra REAL NOT NULL,
        horas_feriado REAL NOT NULL DEFAULT 0,
        tarifa_hora_cents INTEGER NOT NULL,
        bruto_cents INTEGER NOT NULL,
        deduccion_obrera_cents INTEGER NOT NULL,
        otras_deducciones_cents INTEGER NOT NULL DEFAULT 0,
        otras_deducciones_json TEXT,
        neto_cents INTEGER NOT NULL,
        costo_patronal_cents INTEGER NOT NULL,
        costo_total_cents INTEGER NOT NULL,
        aguinaldo_incremento_cents INTEGER NOT NULL,
        fcl_incremento_cents INTEGER NOT NULL,
        pagada INTEGER NOT NULL DEFAULT 0,
        fecha_pago TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(empleado_id, semana_inicio)
      );

      -- ============================================================
      -- MERMAS
      -- ============================================================

      CREATE TABLE IF NOT EXISTS mermas (
        id TEXT PRIMARY KEY,
        producto_id TEXT NOT NULL REFERENCES productos(id),
        lote_id TEXT REFERENCES lotes(id),
        cantidad_mg INTEGER NOT NULL,
        costo_total_cents INTEGER NOT NULL,
        motivo TEXT NOT NULL CHECK(motivo IN ('vencimiento','fileteo','danio','otro')),
        fecha TEXT NOT NULL,
        observaciones TEXT,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- PEDIDOS A PROVEEDORES
      -- ============================================================

      CREATE TABLE IF NOT EXISTS pedidos (
        id TEXT PRIMARY KEY,
        proveedor_id TEXT NOT NULL REFERENCES proveedores(id),
        fecha_creacion TEXT NOT NULL,
        fecha_envio TEXT,
        fecha_recepcion TEXT,
        fecha_esperada TEXT,
        estado TEXT NOT NULL CHECK(estado IN ('borrador','enviado','recibido','cancelado')),
        total_estimado_cents INTEGER NOT NULL DEFAULT 0,
        total_recibido_cents INTEGER NOT NULL DEFAULT 0,
        nota TEXT,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS pedido_detalle (
        id TEXT PRIMARY KEY,
        pedido_id TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
        producto_id TEXT NOT NULL REFERENCES productos(id),
        cantidad_pedida_mg INTEGER NOT NULL,
        cantidad_recibida_mg INTEGER NOT NULL DEFAULT 0,
        costo_unitario_cents INTEGER NOT NULL,
        subtotal_estimado_cents INTEGER NOT NULL,
        fecha_vencimiento_lote TEXT,
        lote_id_generado TEXT REFERENCES lotes(id),
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- CADENA DE FRÍO
      -- ============================================================

      CREATE TABLE IF NOT EXISTS camaras (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        temperatura_min REAL NOT NULL,
        temperatura_max REAL NOT NULL,
        activa INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS temperaturas (
        id TEXT PRIMARY KEY,
        camara_id TEXT NOT NULL REFERENCES camaras(id) ON DELETE CASCADE,
        fecha TEXT NOT NULL,
        hora TEXT NOT NULL,
        temperatura REAL NOT NULL,
        fuera_de_rango INTEGER NOT NULL DEFAULT 0,
        accion_correctiva TEXT,
        usuario_id TEXT REFERENCES usuarios(id),
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- RESPALDOS
      -- ============================================================

      CREATE TABLE IF NOT EXISTS respaldos_log (
        id TEXT PRIMARY KEY,
        tipo TEXT NOT NULL CHECK(tipo IN ('manual','automatico','restauracion')),
        archivo_uri TEXT,
        tamano_bytes INTEGER,
        checksum TEXT,
        exitoso INTEGER NOT NULL DEFAULT 1,
        observaciones TEXT,
        created_at TEXT NOT NULL
      );

      -- ============================================================
      -- ÍNDICES
      -- ============================================================

      CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha);
      CREATE INDEX IF NOT EXISTS idx_ventas_metodo ON ventas(metodo_pago);
      CREATE INDEX IF NOT EXISTS idx_venta_detalle_venta ON venta_detalle(venta_id);
      CREATE INDEX IF NOT EXISTS idx_venta_detalle_producto ON venta_detalle(producto_id);
      CREATE INDEX IF NOT EXISTS idx_lotes_producto ON lotes(producto_id);
      CREATE INDEX IF NOT EXISTS idx_lotes_vencimiento ON lotes(fecha_vencimiento);
      CREATE INDEX IF NOT EXISTS idx_lotes_activos ON lotes(producto_id, cerrado, fecha_vencimiento);
      CREATE INDEX IF NOT EXISTS idx_mov_inv_producto ON movimientos_inventario(producto_id, fecha);
      CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha);
      CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON gastos(categoria_id);
      CREATE INDEX IF NOT EXISTS idx_asistencias_empleado_fecha ON asistencias(empleado_id, fecha);
      CREATE INDEX IF NOT EXISTS idx_planillas_empleado ON planillas(empleado_id, semana_inicio);
      CREATE INDEX IF NOT EXISTS idx_mermas_fecha ON mermas(fecha);
      CREATE INDEX IF NOT EXISTS idx_temperaturas_camara_fecha ON temperaturas(camara_id, fecha);
      CREATE INDEX IF NOT EXISTS idx_productos_activos ON productos(activo, categoria_id);
    `,
  },
];
