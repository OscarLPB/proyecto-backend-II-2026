import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import type { Venta } from '../types';
import { PdfPreviewModal } from './PdfPreviewModal';

export const SalesHistoryView: React.FC = () => {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [previewVenta, setPreviewVenta] = useState<Venta | null>(null);

  useEffect(() => {
    dataService.getVentas().then(setVentas).catch(console.error);
  }, []);

  const ventasFiltradas = ventas.filter(
    (v) =>
      v.numeroNota.toLowerCase().includes(busqueda.toLowerCase()) ||
      v.clienteNombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      v.vendedor.toLowerCase().includes(busqueda.toLowerCase()),
  );

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3">
        <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">
          Historial de Ventas Emitidas
        </h1>
        <p className="text-xs text-[#2B2627]/60">
          Registro histórico de transacciones y notas de venta de KatuStyle
        </p>
      </div>

      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por número de nota, cliente o vendedor..."
        className="w-full p-2.5 rounded-lg bg-white border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
      />

      <div className="rounded-xl border border-[#B89B72]/40 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#B89B72]/40 uppercase text-[10px] bg-[#FAF7F5] text-[#4A1525]">
            <tr>
              <th className="py-3 px-3">Nº Nota</th>
              <th className="py-3 px-3">Fecha y Hora</th>
              <th className="py-3 px-3">Cliente</th>
              <th className="py-3 px-3">Vendedor</th>
              <th className="py-3 px-3">Método Pago</th>
              <th className="py-3 px-3">Prendas Vendidas</th>
              <th className="py-3 px-3 text-right">Total (Bs.)</th>
              <th className="py-3 px-3 text-right">Comprobante</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#B89B72]/20">
            {ventasFiltradas.map((v) => (
              <tr key={v.id} className="hover:bg-[#FAF7F5]/60">
                <td className="py-2.5 px-3 font-mono font-bold text-[#4A1525]">{v.numeroNota}</td>
                <td className="py-2.5 px-3 text-[#2B2627]/70">{v.fecha}</td>
                <td className="py-2.5 px-3 font-bold">{v.clienteNombre}</td>
                <td className="py-2.5 px-3 text-[#2B2627]/70">{v.vendedor}</td>
                <td className="py-2.5 px-3">{v.metodoPago}</td>
                <td className="py-2.5 px-3 text-[#2B2627]/80">
                  {v.detalles
                    .map((d) => `${d.cantidad}x ${d.nombrePrenda} (${d.color} • ${d.talla})`)
                    .join(', ')}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-[#7A283A]">
                  Bs. {v.total.toFixed(2)}
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    onClick={() => setPreviewVenta(v)}
                    className="px-2.5 py-1 rounded border border-[#7A283A] text-[#7A283A] hover:bg-[#7A283A] hover:text-white uppercase font-bold text-[10px] cursor-pointer transition-colors"
                  >
                    Vista Previa / PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PdfPreviewModal
        data={previewVenta ? { tipo: 'venta', venta: previewVenta } : null}
        onClose={() => setPreviewVenta(null)}
      />
    </div>
  );
};
