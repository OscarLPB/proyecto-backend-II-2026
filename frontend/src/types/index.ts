export type Role = 'ADMIN' | 'VENDEDOR' | 'CLIENTE';

export interface User {
  id: string;
  nombre: string;
  username: string;
  email: string;
  role: Role;
  activo: boolean;
}

export interface AccessLog {
  id: string;
  usuario: string;
  ip: string;
  evento: 'INGRESO_EXITOSO' | 'INTENTO_FALLIDO' | 'BLOQUEO_SEGURIDAD' | 'SALIDA_SISTEMA' | 'RECUPERACION_CLAVE';
  browser: string;
  fechaHora: string;
}

export type CategoriaPrenda = 'Chompas' | 'Poleras';
export type TallaPrenda = 'Estándar' | 'M' | 'L';

export interface VarianteColor {
  color: string;
  colorHex: string;
  imagen: string;
  stock: number;
}

export interface Prenda {
  id: string;
  codigo: string;
  nombre: string;
  categoria: CategoriaPrenda;
  material: string;
  tallasDisponibles: TallaPrenda[];
  talla: TallaPrenda; // Talla principal / referencia
  color: string; // Color principal / referencia
  imagen: string; // Imagen principal
  variantes: VarianteColor[];
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  activo: boolean; // para baja lógica (Soft Delete)
  eliminadoEn?: string | null;
  fechaRegistro: string;
}

export interface DetalleVenta {
  prendaId: string;
  nombrePrenda: string;
  talla: TallaPrenda;
  color: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Venta {
  id: string;
  numeroNota: string;
  fecha: string;
  vendedor: string;
  clienteNombre: string;
  clienteDocumento?: string;
  metodoPago: 'Efectivo' | 'QR / Transferencia';
  detalles: DetalleVenta[];
  total: number;
}

export interface PedidoCliente {
  id: string;
  numeroPedido: string;
  clienteNombre: string;
  clienteTelefono: string;
  direccionEntrega?: string;
  fecha: string;
  estado: 'PENDIENTE' | 'ATENDIDO' | 'CANCELADO';
  detalles: DetalleVenta[];
  total: number;
}
