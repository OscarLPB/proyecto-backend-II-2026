import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { PedidoCliente, User, Venta } from '../types';
import { PdfPreviewModal } from './PdfPreviewModal';

interface OrdersManagementViewProps {
  currentUser?: User | null;
}

export const OrdersManagementView: React.FC<OrdersManagementViewProps> = ({ currentUser }) => {
  const [pedidos, setPedidos] = useState<PedidoCliente[]>([]);
  const [previewData, setPreviewData] = useState<{ venta: Venta; titulo: string } | null>(null);
  const isCliente = currentUser?.role === 'CLIENTE';

  const cargar = async () => {
    try {
      const lista = await dataService.getPedidos(isCliente);
      setPedidos(lista);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    dataService.getPedidos(isCliente).then(setPedidos).catch(console.error);
  }, [isCliente]);

  const handleDespachar = async (pedido: PedidoCliente) => {
    try {
      const user = dataService.getSessionUser();
      const venta = await dataService.despacharPedido(
        pedido,
        user ? user.nombre : 'Vendedor Mostrador',
      );
      await cargar();
      setPreviewData({ venta, titulo: `Nota de Venta ${venta.numeroNota} (Pedido Despachado)` });
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleVerComprobante = (pedido: PedidoCliente) => {
    setPreviewData({
      titulo: `Comprobante de Reserva ${pedido.numeroPedido}`,
      venta: {
        id: pedido.id,
        numeroNota: pedido.numeroPedido,
        fecha: pedido.fecha,
        clienteNombre: pedido.clienteNombre,
        clienteDocumento: pedido.clienteTelefono,
        vendedor: 'Sistema Web KatuStyle',
        metodoPago: 'Efectivo',
        detalles: pedido.detalles,
        total: pedido.total,
      },
    });
  };

  const pedidosAMostrar =
    isCliente && currentUser && !dataService.isApiEnabled()
      ? pedidos.filter(
          (p) =>
            p.clienteNombre.toLowerCase().includes(currentUser.nombre.toLowerCase()) ||
            p.clienteTelefono.includes(currentUser.email),
        )
      : pedidos;

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3">
        <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">
          {isCliente ? 'Mis Pedidos de Ropa' : 'Pedidos de Clientes (En Línea)'}
        </h1>
        <p className="text-xs text-[#2B2627]/60">
          {isCliente
            ? 'Historial y estado de tus reservas en KatuStyle'
            : 'Gestión de pedidos reservados por clientes a través de la tienda web'}
        </p>
      </div>

      <div className="rounded-xl border border-[#B89B72]/40 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#B89B72]/40 uppercase text-[10px] bg-[#FAF7F5] text-[#4A1525]">
            <tr>
              <th className="py-3 px-3">Nº Pedido</th>
              <th className="py-3 px-3">Fecha</th>
              {!isCliente && <th className="py-3 px-3">Cliente</th>}
              <th className="py-3 px-3">Contacto / Entrega</th>
              <th className="py-3 px-3">Prendas Solicitadas</th>
              <th className="py-3 px-3 text-center">Estado</th>
              <th className="py-3 px-3 text-right">Total</th>
              <th className="py-3 px-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#B89B72]/20">
            {pedidosAMostrar.length === 0 ? (
              <tr>
                <td colSpan={isCliente ? 7 : 8} className="py-8 text-center text-[#2B2627]/50 font-sans">
                  {isCliente
                    ? 'Aún no has realizado pedidos. Explora el catálogo de chompas y poleras para reservar.'
                    : 'No hay pedidos registrados en la tienda.'}
                </td>
              </tr>
            ) : (
              pedidosAMostrar.map((ped) => (
                <tr key={ped.id} className="hover:bg-[#FAF7F5]/60">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#4A1525]">{ped.numeroPedido}</td>
                  <td className="py-2.5 px-3 text-[#2B2627]/70">{ped.fecha}</td>
                  {!isCliente && <td className="py-2.5 px-3 font-bold">{ped.clienteNombre}</td>}
                  <td className="py-2.5 px-3 text-[#2B2627]/70">
                    <div>Tel: {ped.clienteTelefono}</div>
                    <div className="text-[10px] text-[#2B2627]/50">{ped.direccionEntrega}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[#2B2627]">
                    {ped.detalles
                      .map((d) => `${d.cantidad}x ${d.nombrePrenda} (${d.color} • ${d.talla})`)
                      .join(', ')}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] uppercase font-mono font-bold ${
                        ped.estado === 'PENDIENTE'
                          ? 'border-[#7A283A] bg-[#7A283A] text-white'
                          : 'border-[#B89B72] text-[#4A1525] bg-[#FAF7F5]'
                      }`}
                    >
                      {ped.estado}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-[#7A283A]">
                    Bs. {ped.total.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {!isCliente ? (
                      ped.estado === 'PENDIENTE' ? (
                        <button
                          onClick={() => handleDespachar(ped)}
                          className="px-2.5 py-1 rounded bg-[#7A283A] text-white hover:bg-[#4A1525] text-[10px] uppercase font-bold transition-colors cursor-pointer"
                        >
                          Despachar y Ver Nota
                        </button>
                      ) : (
                        <button
                          onClick={() => handleVerComprobante(ped)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#B89B72] text-[#4A1525] hover:bg-[#FAF7F5] text-[10px] uppercase font-bold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Ver PDF</span>
                        </button>
                      )
                    ) : (
                      <button
                        onClick={() => handleVerComprobante(ped)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7A283A] text-[#7A283A] hover:bg-[#7A283A] hover:text-white text-[10px] uppercase font-bold transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Ver Comprobante</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PdfPreviewModal
        data={previewData ? { tipo: 'venta', venta: previewData.venta, titulo: previewData.titulo } : null}
        onClose={() => setPreviewData(null)}
      />
    </div>
  );
};
