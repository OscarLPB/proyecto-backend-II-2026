import { api, resolveImagenUrl, USE_API } from '../api/cliente';
import {
  loginApi,
  logoutApi,
  registerApi,
  resetPasswordApi,
  sendRecoveryCodeApi,
} from '../api/authService';
import { leerUsuarioDesdeToken } from '../api/token';
import { mockStorage, USUARIOS_SISTEMA } from './mockStorage';
import type {
  AccessLog,
  CategoriaPrenda,
  DetalleVenta,
  PedidoCliente,
  Prenda,
  TallaPrenda,
  User,
  Venta,
} from '../types';

function mapPrendaFromApi(raw: any): Prenda {
  const categoriaNombre =
    typeof raw.categoria === 'object' ? raw.categoria?.nombre : raw.categoria;
  return {
    id: String(raw.idPrenda ?? raw.id),
    codigo: raw.codigo,
    nombre: raw.nombre,
    categoria: (categoriaNombre === 'Poleras' ? 'Poleras' : 'Chompas') as CategoriaPrenda,
    material: raw.material || 'Estándar',
    tallasDisponibles: raw.tallasDisponibles || [raw.talla || 'Estándar'],
    talla: (raw.talla || 'Estándar') as TallaPrenda,
    color: raw.color,
    imagen: resolveImagenUrl(raw.imagen),
    variantes: (raw.variantes || []).map((v: any) => ({
      ...v,
      imagen: resolveImagenUrl(v.imagen),
    })),
    precioCompra: Number(raw.precioCompra ?? 0),
    precioVenta: Number(raw.precioVenta),
    stock: Number(raw.stock),
    stockMinimo: Number(raw.stockMinimo ?? 4),
    activo: Boolean(raw.activo),
    eliminadoEn: raw.eliminadoEn ? new Date(raw.eliminadoEn).toLocaleString('es-BO') : null,
    fechaRegistro: raw.fechaRegistro
      ? String(raw.fechaRegistro).split('T')[0]
      : new Date().toISOString().split('T')[0],
  };
}

function mapVentaFromApi(raw: any): Venta {
  return {
    id: String(raw.idVenta ?? raw.id),
    numeroNota: raw.numeroNota,
    fecha: raw.fecha ? new Date(raw.fecha).toLocaleString('es-BO') : '',
    vendedor: raw.vendedor,
    clienteNombre: raw.clienteNombre,
    clienteDocumento: raw.clienteDocumento || undefined,
    metodoPago: raw.metodoPago,
    detalles: (raw.detalles || []).map((d: any) => ({
      prendaId: String(d.idPrenda ?? d.prendaId),
      nombrePrenda: d.nombrePrenda,
      talla: d.talla,
      color: d.color,
      cantidad: Number(d.cantidad),
      precioUnitario: Number(d.precioUnitario),
      subtotal: Number(d.subtotal),
    })),
    total: Number(raw.total),
  };
}

function mapPedidoFromApi(raw: any): PedidoCliente {
  return {
    id: String(raw.idPedido ?? raw.id),
    numeroPedido: raw.numeroPedido,
    clienteNombre: raw.clienteNombre,
    clienteTelefono: raw.clienteTelefono,
    direccionEntrega: raw.direccionEntrega,
    fecha: raw.fecha ? new Date(raw.fecha).toLocaleString('es-BO') : '',
    estado: raw.estado,
    detalles: (raw.detalles || []).map((d: any) => ({
      prendaId: String(d.idPrenda ?? d.prendaId),
      nombrePrenda: d.nombrePrenda,
      talla: d.talla,
      color: d.color,
      cantidad: Number(d.cantidad),
      precioUnitario: Number(d.precioUnitario),
      subtotal: Number(d.subtotal),
    })),
    total: Number(raw.total),
  };
}

export const dataService = {
  isApiEnabled: () => USE_API,

  getSessionUser(): User | null {
    if (USE_API) return leerUsuarioDesdeToken();
    return mockStorage.getCurrentUser();
  },

  async login(email: string, password: string, turnstileToken?: string): Promise<User> {
    if (USE_API) {
      return loginApi(email, password, turnstileToken || '');
    }
    const user = USUARIOS_SISTEMA.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!user) {
      mockStorage.addLog(email || 'desconocido', 'INTENTO_FALLIDO');
      throw new Error('Credenciales incorrectas.');
    }
    mockStorage.addLog(user.email, 'INGRESO_EXITOSO');
    mockStorage.setCurrentUser(user);
    return user;
  },

  async register(nombre: string, email: string, password: string, turnstileToken?: string): Promise<User> {
    if (USE_API) {
      return registerApi(nombre, email, password, turnstileToken || '');
    }
    const nuevoUsuario: User = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      nombre: nombre.trim(),
      username: email.split('@')[0],
      email: email.trim(),
      role: 'CLIENTE',
      activo: true,
    };
    mockStorage.addLog(nuevoUsuario.email, 'INGRESO_EXITOSO');
    mockStorage.setCurrentUser(nuevoUsuario);
    return nuevoUsuario;
  },

  async logout(user: User | null): Promise<void> {
    if (USE_API) {
      await logoutApi();
      return;
    }
    if (user) mockStorage.addLog(user.email, 'SALIDA_SISTEMA');
    mockStorage.setCurrentUser(null);
  },

  async sendRecoveryCode(email: string) {
    if (USE_API) {
      return sendRecoveryCodeApi(email);
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    mockStorage.addLog(email, 'RECUPERACION_CLAVE');
    return { mensaje: 'Código generado', codigoDev: code };
  },

  async resetPassword(email: string, codigo: string, newPassword: string) {
    if (USE_API) {
      await resetPasswordApi(email, codigo, newPassword);
    }
  },

  async getPrendasPublic(): Promise<Prenda[]> {
    if (USE_API) {
      const { data } = await api.get<any[]>('/prenda');
      return data.map(mapPrendaFromApi).filter((p) => p.activo && p.stock > 0);
    }
    return mockStorage.getPrendas().filter((p) => p.activo && p.stock > 0);
  },

  async getPrendasStaff(): Promise<Prenda[]> {
    if (USE_API) {
      const { data } = await api.get<any[]>('/prenda/admin');
      return data.map(mapPrendaFromApi);
    }
    return mockStorage.getPrendas();
  },

  async uploadPrendaImagen(file: File): Promise<string> {
    if (USE_API) {
      const formData = new FormData();
      formData.append('imagen', file);
      const { data } = await api.post<{ imagen: string }>('/prenda/upload-imagen', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.imagen;
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen'));
      reader.readAsDataURL(file);
    });
  },

  async createPrenda(input: {
    codigo: string;
    nombre: string;
    categoria: CategoriaPrenda;
    material: string;
    talla: TallaPrenda;
    tallasDisponibles?: TallaPrenda[];
    color: string;
    imagen?: string;
    precioCompra: number;
    precioVenta: number;
    stock: number;
    stockMinimo: number;
  }): Promise<Prenda> {
    if (USE_API) {
      const { data: cats } = await api.get<any[]>('/categoria');
      const cat = cats.find((c) => c.nombre === input.categoria) || cats[0];
      const { data } = await api.post('/prenda', {
        codigo: input.codigo,
        nombre: input.nombre,
        idCategoria: cat.idCategoria,
        material: input.material,
        talla: input.talla,
        tallasDisponibles: input.tallasDisponibles,
        color: input.color,
        imagen: input.imagen,
        precioCompra: input.precioCompra,
        precioVenta: input.precioVenta,
        stock: input.stock,
        stockMinimo: input.stockMinimo,
      });
      return mapPrendaFromApi(data);
    }
    return mockStorage.createPrenda(input);
  },

  async updatePrenda(id: string, input: Partial<Prenda>): Promise<void> {
    if (USE_API) {
      const payload: Record<string, any> = {};
      if (input.codigo !== undefined) payload.codigo = input.codigo;
      if (input.nombre !== undefined) payload.nombre = input.nombre;
      if (input.material !== undefined) payload.material = input.material;
      if (input.talla !== undefined) payload.talla = input.talla;
      if (input.tallasDisponibles !== undefined) payload.tallasDisponibles = input.tallasDisponibles;
      if (input.color !== undefined) payload.color = input.color;
      if (input.imagen !== undefined) {
        payload.imagen = input.imagen.startsWith(api.defaults.baseURL?.replace('/api', '') || '')
          ? input.imagen.replace(api.defaults.baseURL?.replace('/api', '') || '', '')
          : input.imagen;
      }
      if (input.precioCompra !== undefined) payload.precioCompra = input.precioCompra;
      if (input.precioVenta !== undefined) payload.precioVenta = input.precioVenta;
      if (input.stock !== undefined) payload.stock = input.stock;
      if (input.stockMinimo !== undefined) payload.stockMinimo = input.stockMinimo;
      if (input.categoria) {
        const { data: cats } = await api.get<any[]>('/categoria');
        const cat = cats.find((c) => c.nombre === input.categoria);
        if (cat) payload.idCategoria = cat.idCategoria;
      }
      await api.patch(`/prenda/${id}`, payload);
      return;
    }
    mockStorage.updatePrenda(id, input);
  },

  async softDeletePrenda(id: string): Promise<void> {
    if (USE_API) {
      await api.delete(`/prenda/${id}`);
      return;
    }
    mockStorage.softDeletePrenda(id);
  },

  async restorePrenda(id: string): Promise<void> {
    if (USE_API) {
      await api.patch(`/prenda/${id}/restore`);
      return;
    }
    mockStorage.restorePrenda(id);
  },

  async getVentas(): Promise<Venta[]> {
    if (USE_API) {
      const { data } = await api.get<any[]>('/venta');
      return data.map(mapVentaFromApi);
    }
    return mockStorage.getVentas();
  },

  async createVenta(input: {
    vendedor: string;
    clienteNombre: string;
    clienteDocumento?: string;
    metodoPago: 'Efectivo' | 'QR / Transferencia';
    detalles: DetalleVenta[];
    total: number;
  }): Promise<Venta> {
    if (USE_API) {
      const { data } = await api.post('/venta', {
        clienteNombre: input.clienteNombre,
        clienteDocumento: input.clienteDocumento,
        metodoPago: input.metodoPago,
        detalles: input.detalles.map((d) => ({
          idPrenda: Number(d.prendaId),
          talla: d.talla,
          color: d.color,
          cantidad: d.cantidad,
        })),
      });
      return mapVentaFromApi(data);
    }
    return mockStorage.createVenta(input);
  },

  async getPedidos(esCliente: boolean): Promise<PedidoCliente[]> {
    if (USE_API) {
      const endpoint = esCliente ? '/pedido/mis-pedidos' : '/pedido';
      const { data } = await api.get<any[]>(endpoint);
      return data.map(mapPedidoFromApi);
    }
    return mockStorage.getPedidos();
  },

  async createPedido(input: {
    clienteNombre: string;
    clienteTelefono: string;
    direccionEntrega: string;
    detalles: DetalleVenta[];
    total: number;
  }): Promise<PedidoCliente> {
    if (USE_API) {
      const { data } = await api.post('/pedido', {
        clienteNombre: input.clienteNombre,
        clienteTelefono: input.clienteTelefono,
        direccionEntrega: input.direccionEntrega,
        detalles: input.detalles.map((d) => ({
          idPrenda: Number(d.prendaId),
          talla: d.talla,
          color: d.color,
          cantidad: d.cantidad,
        })),
      });
      return mapPedidoFromApi(data);
    }
    return mockStorage.createPedido(input);
  },

  async despacharPedido(pedido: PedidoCliente, vendedor: string): Promise<Venta> {
    if (USE_API) {
      const { data } = await api.patch<{ venta: any }>(`/pedido/${pedido.id}/despachar`);
      return mapVentaFromApi(data.venta);
    }
    const venta = mockStorage.createVenta({
      vendedor,
      clienteNombre: pedido.clienteNombre,
      clienteDocumento: pedido.clienteTelefono,
      metodoPago: 'Efectivo',
      detalles: pedido.detalles,
      total: pedido.total,
    });
    mockStorage.updatePedidoEstado(pedido.id, 'ATENDIDO');
    return venta;
  },

  async getLogs(): Promise<AccessLog[]> {
    if (USE_API) {
      const { data } = await api.get<any[]>('/log-acceso');
      return data.map((l) => ({
        id: String(l.idLogAcceso),
        usuario: l.usuarioEmail,
        ip: l.ip,
        evento: l.evento,
        browser: l.navegador,
        fechaHora: l.fechaHora ? new Date(l.fechaHora).toLocaleString('es-BO') : '',
      }));
    }
    return mockStorage.getLogs();
  },

  async preguntarAgente(
    pregunta: string,
    historial: { sender: 'user' | 'bot'; texto: string }[],
  ): Promise<{ respuesta: string; fuente: 'gemini' | 'reglas-bd' | 'local'; modelo: string }> {
    if (USE_API) {
      const { data } = await api.post<{
        respuesta: string;
        fuente: 'gemini' | 'reglas-bd';
        modelo: string;
      }>('/agente/preguntar', { pregunta, historial });
      return data;
    }

    const prendas = mockStorage.getPrendas().filter((p) => p.activo);
    const criticas = prendas.filter((p) => p.stock <= p.stockMinimo);
    const q = pregunta.toLowerCase();

    if (q.includes('stock bajo') || q.includes('reponer') || q.includes('urgente')) {
      return {
        respuesta:
          criticas.length === 0
            ? 'Todo el stock se encuentra por encima del mínimo.'
            : `Prendas a reponer:\n${criticas.map((p) => `• ${p.nombre}: ${p.stock} u.`).join('\n')}`,
        fuente: 'local',
        modelo: 'mock-local',
      };
    }

    const totalStock = prendas.reduce((s, p) => s + p.stock, 0);
    return {
      respuesta: `Inventario local: ${totalStock} prendas en ${prendas.length} modelos activos.`,
      fuente: 'local',
      modelo: 'mock-local',
    };
  },
};
