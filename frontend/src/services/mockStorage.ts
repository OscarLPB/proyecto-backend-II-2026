import type { Prenda, Venta, AccessLog, User, PedidoCliente } from '../types';

const STORAGE_KEYS = {
  PRENDAS: 'katustyle_v2_prendas',
  VENTAS: 'katustyle_v2_ventas',
  PEDIDOS: 'katustyle_v2_pedidos',
  LOGS: 'katustyle_v2_logs',
  CURRENT_USER: 'katustyle_v2_current_user',
};

// Cuentas del sistema (simuladas antes de conectar NestJS)
export const USUARIOS_SISTEMA: (User & { password: string })[] = [
  {
    id: 'USR-01',
    nombre: 'Elena Sánchez',
    username: 'elena.admin',
    email: 'admin@katustyle.com',
    password: 'Admin123*',
    role: 'ADMIN',
    activo: true,
  },
  {
    id: 'USR-02',
    nombre: 'Oscar Felipe',
    username: 'oscar.vendedor',
    email: 'vendedor@katustyle.com',
    password: 'Ventas2026*',
    role: 'VENDEDOR',
    activo: true,
  },
  {
    id: 'USR-03',
    nombre: 'Marina Quispe',
    username: 'marina.cliente',
    email: 'cliente@gmail.com',
    password: 'Cliente123*',
    role: 'CLIENTE',
    activo: true,
  },
];

// 12 modelos reales (4 Chompas + 8 Poleras) con sus 24 imágenes y variantes de color
const PRENDAS_INICIALES: Prenda[] = [
  {
    id: 'PRD-001',
    codigo: 'CHM-TRZ-01',
    nombre: 'Chompa Trenzas Clásica',
    categoria: 'Chompas',
    material: 'Tejido acrílico suave',
    tallasDisponibles: ['M', 'L'],
    talla: 'M',
    color: 'Guindo',
    imagen: '/assets/chompas/01_chompa_trenzas_guindo.jpg',
    variantes: [
      {
        color: 'Guindo',
        colorHex: '#7A283A',
        imagen: '/assets/chompas/01_chompa_trenzas_guindo.jpg',
        stock: 8,
      },
      {
        color: 'Azul Marino',
        colorHex: '#1E3A5F',
        imagen: '/assets/chompas/02_chompa_trenzas_azul_marino.jpg',
        stock: 7,
      },
    ],
    precioCompra: 70,
    precioVenta: 110,
    stock: 15,
    stockMinimo: 5,
    activo: true,
    fechaRegistro: '2026-11-01',
  },
  {
    id: 'PRD-002',
    codigo: 'CHM-JAS-02',
    nombre: 'Chompa Jaspeada Cuello Alto',
    categoria: 'Chompas',
    material: 'Tejido sintético abrigador',
    tallasDisponibles: ['Estándar', 'M'],
    talla: 'Estándar',
    color: 'Guindo Morado',
    imagen: '/assets/chompas/03_chompa_jaspeada_cuello_guindo_morado.jpg',
    variantes: [
      {
        color: 'Guindo Morado',
        colorHex: '#6B2D5C',
        imagen: '/assets/chompas/03_chompa_jaspeada_cuello_guindo_morado.jpg',
        stock: 9,
      },
      {
        color: 'Verde Tierra',
        colorHex: '#4A5D4E',
        imagen: '/assets/chompas/04_chompa_jaspeada_cuello_verde_tierra.jpg',
        stock: 6,
      },
    ],
    precioCompra: 65,
    precioVenta: 100,
    stock: 15,
    stockMinimo: 5,
    activo: true,
    fechaRegistro: '2026-11-02',
  },
  {
    id: 'PRD-003',
    codigo: 'CHM-TGR-03',
    nombre: 'Chompa Trenzas Gruesa',
    categoria: 'Chompas',
    material: 'Tejido grueso invernal',
    tallasDisponibles: ['M', 'L'],
    talla: 'L',
    color: 'Rosa Viejo',
    imagen: '/assets/chompas/05_chompa_trenzas_gruesa_rosa_viejo.jpg',
    variantes: [
      {
        color: 'Rosa Viejo',
        colorHex: '#B57C82',
        imagen: '/assets/chompas/05_chompa_trenzas_gruesa_rosa_viejo.jpg',
        stock: 6,
      },
      {
        color: 'Gris Perla',
        colorHex: '#C8C8C8',
        imagen: '/assets/chompas/06_chompa_trenzas_gruesa_gris_perla.jpg',
        stock: 7,
      },
    ],
    precioCompra: 85,
    precioVenta: 130,
    stock: 13,
    stockMinimo: 4,
    activo: true,
    fechaRegistro: '2026-11-03',
  },
  {
    id: 'PRD-004',
    codigo: 'CHM-ANG-04',
    nombre: 'Chompa Angora Cuello V',
    categoria: 'Chompas',
    material: 'Angora premium',
    tallasDisponibles: ['M', 'L'],
    talla: 'M',
    color: 'Gris Carbón',
    imagen: '/assets/chompas/07_chompa_angora_cuello_v_gris_carbon.jpg',
    variantes: [
      {
        color: 'Gris Carbón',
        colorHex: '#3B3B3D',
        imagen: '/assets/chompas/07_chompa_angora_cuello_v_gris_carbon.jpg',
        stock: 2,
      },
      {
        color: 'Café Oscuro',
        colorHex: '#4E3629',
        imagen: '/assets/chompas/08_chompa_angora_cuello_v_cafe_oscuro.jpg',
        stock: 2,
      },
    ],
    precioCompra: 110,
    precioVenta: 160,
    stock: 4,
    stockMinimo: 5,
    activo: true,
    fechaRegistro: '2026-11-04',
  },
  {
    id: 'PRD-005',
    codigo: 'POL-TIR-01',
    nombre: 'Polera Tiras Cruzadas',
    categoria: 'Poleras',
    material: 'Algodón rib clásico',
    tallasDisponibles: ['Estándar'],
    talla: 'Estándar',
    color: 'Palo Rosa',
    imagen: '/assets/poleras/03_polera_tiras_cruzadas_palo_rosa.jpg',
    variantes: [
      {
        color: 'Palo Rosa',
        colorHex: '#C98A8B',
        imagen: '/assets/poleras/03_polera_tiras_cruzadas_palo_rosa.jpg',
        stock: 12,
      },
      {
        color: 'Verde Botella',
        colorHex: '#1F4E3D',
        imagen: '/assets/poleras/04_polera_tiras_cruzadas_verde_botella.jpg',
        stock: 10,
      },
    ],
    precioCompra: 40,
    precioVenta: 65,
    stock: 22,
    stockMinimo: 6,
    activo: true,
    fechaRegistro: '2026-11-05',
  },
  {
    id: 'PRD-006',
    codigo: 'POL-ENV-02',
    nombre: 'Polera Encaje Cuello V',
    categoria: 'Poleras',
    material: 'Algodón con encaje fino',
    tallasDisponibles: ['Estándar', 'M'],
    talla: 'Estándar',
    color: 'Lila',
    imagen: '/assets/poleras/01_polera_encaje_v_lila.jpg',
    variantes: [
      {
        color: 'Lila',
        colorHex: '#9E82B5',
        imagen: '/assets/poleras/01_polera_encaje_v_lila.jpg',
        stock: 11,
      },
      {
        color: 'Azul Marino',
        colorHex: '#1D2D50',
        imagen: '/assets/poleras/02_polera_encaje_v_azul_marino.jpg',
        stock: 9,
      },
    ],
    precioCompra: 45,
    precioVenta: 75,
    stock: 20,
    stockMinimo: 6,
    activo: true,
    fechaRegistro: '2026-11-06',
  },
  {
    id: 'PRD-007',
    codigo: 'POL-EBT-03',
    nombre: 'Polera Encaje con Botones',
    categoria: 'Poleras',
    material: 'Detalle botones y encaje',
    tallasDisponibles: ['M', 'L'],
    talla: 'M',
    color: 'Turquesa',
    imagen: '/assets/poleras/05_polera_encaje_botones_turquesa.jpg',
    variantes: [
      {
        color: 'Turquesa',
        colorHex: '#2B8A9C',
        imagen: '/assets/poleras/05_polera_encaje_botones_turquesa.jpg',
        stock: 8,
      },
      {
        color: 'Azul Petróleo',
        colorHex: '#1B4D5C',
        imagen: '/assets/poleras/06_polera_encaje_botones_azul_petroleo.jpg',
        stock: 7,
      },
    ],
    precioCompra: 52,
    precioVenta: 85,
    stock: 15,
    stockMinimo: 5,
    activo: true,
    fechaRegistro: '2026-11-07',
  },
  {
    id: 'PRD-008',
    codigo: 'POL-SOL-04',
    nombre: 'Polera Solapa Encaje',
    categoria: 'Poleras',
    material: 'Cuello solapa bordado',
    tallasDisponibles: ['Estándar', 'M'],
    talla: 'M',
    color: 'Mostaza',
    imagen: '/assets/poleras/13_polera_solapa_encaje_mostaza.jpg',
    variantes: [
      {
        color: 'Mostaza',
        colorHex: '#C9972C',
        imagen: '/assets/poleras/13_polera_solapa_encaje_mostaza.jpg',
        stock: 6,
      },
      {
        color: 'Café Chocolate',
        colorHex: '#5A3825',
        imagen: '/assets/poleras/14_polera_solapa_encaje_cafe_chocolate.jpg',
        stock: 8,
      },
    ],
    precioCompra: 58,
    precioVenta: 95,
    stock: 14,
    stockMinimo: 4,
    activo: true,
    fechaRegistro: '2026-11-08',
  },
  {
    id: 'PRD-009',
    codigo: 'POL-FLR-05',
    nombre: 'Polera Flor con Perlas',
    categoria: 'Poleras',
    material: 'Aplicación floral y perlas',
    tallasDisponibles: ['Estándar', 'M'],
    talla: 'Estándar',
    color: 'Rosa Pastel',
    imagen: '/assets/poleras/07_polera_flor_perlas_rosa_pastel.jpg',
    variantes: [
      {
        color: 'Rosa Pastel',
        colorHex: '#E6B8C3',
        imagen: '/assets/poleras/07_polera_flor_perlas_rosa_pastel.jpg',
        stock: 7,
      },
      {
        color: 'Beige',
        colorHex: '#D8C8B4',
        imagen: '/assets/poleras/08_polera_flor_perlas_beige.jpg',
        stock: 6,
      },
    ],
    precioCompra: 65,
    precioVenta: 105,
    stock: 13,
    stockMinimo: 4,
    activo: true,
    fechaRegistro: '2026-11-09',
  },
  {
    id: 'PRD-010',
    codigo: 'POL-PRD-06',
    nombre: 'Polera Perlas Dispersas',
    categoria: 'Poleras',
    material: 'Bordado delicado con perlas',
    tallasDisponibles: ['M', 'L'],
    talla: 'M',
    color: 'Verde Salvia',
    imagen: '/assets/poleras/15_polera_perlas_dispersas_verde_salvia.jpg',
    variantes: [
      {
        color: 'Verde Salvia',
        colorHex: '#7E9481',
        imagen: '/assets/poleras/15_polera_perlas_dispersas_verde_salvia.jpg',
        stock: 5,
      },
      {
        color: 'Morado Uva',
        colorHex: '#5E3A66',
        imagen: '/assets/poleras/16_polera_perlas_dispersas_morado_uva.jpg',
        stock: 6,
      },
    ],
    precioCompra: 72,
    precioVenta: 115,
    stock: 11,
    stockMinimo: 4,
    activo: true,
    fechaRegistro: '2026-11-10',
  },
  {
    id: 'PRD-011',
    codigo: 'POL-GUI-07',
    nombre: 'Polera Encaje Guipur',
    categoria: 'Poleras',
    material: 'Diseño completo en guipur',
    tallasDisponibles: ['Estándar', 'M'],
    talla: 'M',
    color: 'Blanca',
    imagen: '/assets/poleras/09_polera_guipur_blanca.jpg',
    variantes: [
      {
        color: 'Blanca',
        colorHex: '#F4F4F4',
        imagen: '/assets/poleras/09_polera_guipur_blanca.jpg',
        stock: 2,
      },
      {
        color: 'Negra',
        colorHex: '#222222',
        imagen: '/assets/poleras/10_polera_guipur_negra.jpg',
        stock: 1,
      },
    ],
    precioCompra: 78,
    precioVenta: 125,
    stock: 3,
    stockMinimo: 4,
    activo: true,
    fechaRegistro: '2026-11-11',
  },
  {
    id: 'PRD-012',
    codigo: 'POL-PED-08',
    nombre: 'Polera Pedrería Premium',
    categoria: 'Poleras',
    material: 'Pedrería artesanal de gala',
    tallasDisponibles: ['M', 'L'],
    talla: 'L',
    color: 'Fucsia',
    imagen: '/assets/poleras/11_polera_pedreria_fucsia.jpg',
    variantes: [
      {
        color: 'Fucsia',
        colorHex: '#B9295B',
        imagen: '/assets/poleras/11_polera_pedreria_fucsia.jpg',
        stock: 5,
      },
      {
        color: 'Azul Rey',
        colorHex: '#24468E',
        imagen: '/assets/poleras/12_polera_pedreria_azul_rey.jpg',
        stock: 4,
      },
    ],
    precioCompra: 82,
    precioVenta: 130,
    stock: 9,
    stockMinimo: 4,
    activo: true,
    fechaRegistro: '2026-11-12',
  },
];

const VENTAS_INICIALES: Venta[] = [
  {
    id: 'VNT-1001',
    numeroNota: 'NV-2026-001',
    fecha: '2026-11-14 11:20',
    vendedor: 'Oscar Felipe',
    clienteNombre: 'Marina Quispe',
    clienteDocumento: '6892341 LP',
    metodoPago: 'Efectivo',
    detalles: [
      {
        prendaId: 'PRD-001',
        nombrePrenda: 'Chompa Trenzas Clásica',
        talla: 'M',
        color: 'Guindo',
        cantidad: 1,
        precioUnitario: 110,
        subtotal: 110,
      },
      {
        prendaId: 'PRD-005',
        nombrePrenda: 'Polera Tiras Cruzadas',
        talla: 'Estándar',
        color: 'Palo Rosa',
        cantidad: 1,
        precioUnitario: 65,
        subtotal: 65,
      },
    ],
    total: 175,
  },
  {
    id: 'VNT-1002',
    numeroNota: 'NV-2026-002',
    fecha: '2026-11-15 15:45',
    vendedor: 'Elena Sánchez',
    clienteNombre: 'Lucía Condori',
    clienteDocumento: '4928172 LP',
    metodoPago: 'QR / Transferencia',
    detalles: [
      {
        prendaId: 'PRD-004',
        nombrePrenda: 'Chompa Angora Cuello V',
        talla: 'M',
        color: 'Gris Carbón',
        cantidad: 1,
        precioUnitario: 160,
        subtotal: 160,
      },
    ],
    total: 160,
  },
];

const PEDIDOS_INICIALES: PedidoCliente[] = [
  {
    id: 'PED-501',
    numeroPedido: 'PED-2026-001',
    clienteNombre: 'Marina Quispe',
    clienteTelefono: '77234891',
    direccionEntrega: 'Recojo en tienda (Calle 7 y Jorge Carrasco)',
    fecha: '2026-11-18 10:15',
    estado: 'PENDIENTE',
    detalles: [
      {
        prendaId: 'PRD-012',
        nombrePrenda: 'Polera Pedrería Premium',
        talla: 'L',
        color: 'Fucsia',
        cantidad: 1,
        precioUnitario: 130,
        subtotal: 130,
      },
    ],
    total: 130,
  },
];

const LOGS_INICIALES: AccessLog[] = [
  {
    id: 'LOG-001',
    usuario: 'admin@katustyle.com',
    ip: '190.129.84.12',
    evento: 'INGRESO_EXITOSO',
    browser: 'Chrome 131.0 - Windows',
    fechaHora: '2026-11-18 08:30:15',
  },
  {
    id: 'LOG-002',
    usuario: 'vendedor@katustyle.com',
    ip: '190.129.84.12',
    evento: 'INGRESO_EXITOSO',
    browser: 'Chrome Mobile 130.0 - Android',
    fechaHora: '2026-11-18 09:10:04',
  },
  {
    id: 'LOG-003',
    usuario: 'cliente@gmail.com',
    ip: '181.115.12.98',
    evento: 'INGRESO_EXITOSO',
    browser: 'Safari Mobile 18.0 - iOS',
    fechaHora: '2026-11-18 10:05:22',
  },
];

export const mockStorage = {
  // PRENDAS
  getPrendas(): Prenda[] {
    const raw = localStorage.getItem(STORAGE_KEYS.PRENDAS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PRENDAS, JSON.stringify(PRENDAS_INICIALES));
      return PRENDAS_INICIALES;
    }
    return JSON.parse(raw);
  },

  savePrendas(prendas: Prenda[]) {
    localStorage.setItem(STORAGE_KEYS.PRENDAS, JSON.stringify(prendas));
  },

  createPrenda(
    prenda: Omit<Prenda, 'id' | 'fechaRegistro' | 'activo' | 'tallasDisponibles' | 'variantes' | 'imagen'> & {
      imagen?: string;
    }
  ): Prenda {
    const prendas = this.getPrendas();
    const imgFallback =
      prenda.categoria === 'Chompas'
        ? '/assets/chompas/01_chompa_trenzas_guindo.jpg'
        : '/assets/poleras/01_polera_encaje_v_lila.jpg';
    const nueva: Prenda = {
      ...prenda,
      id: `PRD-${Date.now().toString().slice(-4)}`,
      tallasDisponibles: [prenda.talla],
      imagen: prenda.imagen || imgFallback,
      variantes: [
        {
          color: prenda.color,
          colorHex: '#7A283A',
          imagen: prenda.imagen || imgFallback,
          stock: prenda.stock,
        },
      ],
      activo: true,
      fechaRegistro: new Date().toISOString().split('T')[0],
    };
    prendas.unshift(nueva);
    this.savePrendas(prendas);
    return nueva;
  },

  updatePrenda(id: string, prendaActualizada: Partial<Prenda>): Prenda | null {
    const prendas = this.getPrendas();
    const index = prendas.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const actual = prendas[index];
    const updated: Prenda = { ...actual, ...prendaActualizada };

    if (prendaActualizada.talla && !prendaActualizada.tallasDisponibles) {
      updated.tallasDisponibles = updated.tallasDisponibles?.includes(prendaActualizada.talla)
        ? updated.tallasDisponibles
        : [prendaActualizada.talla, ...(updated.tallasDisponibles || [])];
    }

    if (Array.isArray(updated.variantes) && updated.variantes.length > 0 && !prendaActualizada.variantes) {
      const first = updated.variantes[0];
      updated.variantes = [
        {
          ...first,
          color: prendaActualizada.color ?? first.color,
          imagen: prendaActualizada.imagen ?? first.imagen,
          stock:
            prendaActualizada.stock !== undefined && updated.variantes.length === 1
              ? prendaActualizada.stock
              : first.stock,
        },
        ...updated.variantes.slice(1),
      ];
    }

    prendas[index] = updated;
    this.savePrendas(prendas);
    return prendas[index];
  },

  softDeletePrenda(id: string): boolean {
    const prendas = this.getPrendas();
    const index = prendas.findIndex((p) => p.id === id);
    if (index === -1) return false;
    prendas[index].activo = false;
    prendas[index].eliminadoEn = new Date().toLocaleString('es-BO');
    this.savePrendas(prendas);
    return true;
  },

  restorePrenda(id: string): boolean {
    const prendas = this.getPrendas();
    const index = prendas.findIndex((p) => p.id === id);
    if (index === -1) return false;
    prendas[index].activo = true;
    prendas[index].eliminadoEn = null;
    this.savePrendas(prendas);
    return true;
  },

  // VENTAS DE MOSTRADOR (POS)
  getVentas(): Venta[] {
    const raw = localStorage.getItem(STORAGE_KEYS.VENTAS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.VENTAS, JSON.stringify(VENTAS_INICIALES));
      return VENTAS_INICIALES;
    }
    return JSON.parse(raw);
  },

  createVenta(venta: Omit<Venta, 'id' | 'numeroNota' | 'fecha'>): Venta {
    const ventas = this.getVentas();
    const nueva: Venta = {
      ...venta,
      id: `VNT-${Date.now().toString().slice(-4)}`,
      numeroNota: `NV-2026-${(ventas.length + 1).toString().padStart(3, '0')}`,
      fecha: new Date().toLocaleString('es-BO'),
    };
    ventas.unshift(nueva);
    localStorage.setItem(STORAGE_KEYS.VENTAS, JSON.stringify(ventas));

    // Descontar stock del inventario y de la variante de color
    const prendas = this.getPrendas();
    venta.detalles.forEach((d) => {
      const p = prendas.find((item) => item.id === d.prendaId);
      if (p) {
        p.stock = Math.max(0, p.stock - d.cantidad);
        const variante = p.variantes?.find((v) => v.color === d.color);
        if (variante) {
          variante.stock = Math.max(0, variante.stock - d.cantidad);
        }
      }
    });
    this.savePrendas(prendas);

    return nueva;
  },

  // PEDIDOS ONLINE (CLIENTE -> TIENDA)
  getPedidos(): PedidoCliente[] {
    const raw = localStorage.getItem(STORAGE_KEYS.PEDIDOS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PEDIDOS, JSON.stringify(PEDIDOS_INICIALES));
      return PEDIDOS_INICIALES;
    }
    return JSON.parse(raw);
  },

  createPedido(pedido: Omit<PedidoCliente, 'id' | 'numeroPedido' | 'fecha' | 'estado'>): PedidoCliente {
    const pedidos = this.getPedidos();
    const nuevo: PedidoCliente = {
      ...pedido,
      id: `PED-${Date.now().toString().slice(-4)}`,
      numeroPedido: `PED-2026-${(pedidos.length + 1).toString().padStart(3, '0')}`,
      fecha: new Date().toLocaleString('es-BO'),
      estado: 'PENDIENTE',
    };
    pedidos.unshift(nuevo);
    localStorage.setItem(STORAGE_KEYS.PEDIDOS, JSON.stringify(pedidos));
    return nuevo;
  },

  updatePedidoEstado(id: string, estado: PedidoCliente['estado']) {
    const pedidos = this.getPedidos();
    const idx = pedidos.findIndex((p) => p.id === id);
    if (idx !== -1) {
      pedidos[idx].estado = estado;
      localStorage.setItem(STORAGE_KEYS.PEDIDOS, JSON.stringify(pedidos));
    }
  },

  // LOGS DE AUDITORÍA
  getLogs(): AccessLog[] {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(LOGS_INICIALES));
      return LOGS_INICIALES;
    }
    return JSON.parse(raw);
  },

  addLog(usuario: string, evento: AccessLog['evento']) {
    const logs = this.getLogs();
    const newLog: AccessLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      usuario,
      ip: '190.129.84.12',
      evento,
      browser: `${navigator.userAgent.includes('Mobile') ? 'Móvil' : 'Escritorio'} - ${navigator.userAgent.split(' ')[0]}`,
      fechaHora: new Date().toLocaleString('es-BO'),
    };
    logs.unshift(newLog);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs.slice(0, 100)));
  },

  // SESIÓN
  getCurrentUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) return null;
    return JSON.parse(raw);
  },

  setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },
};
