import React, { useEffect, useState } from 'react';
import { dataService } from '../services/dataService';
import type { Prenda, Venta } from '../types';
import { PdfPreviewModal } from './PdfPreviewModal';

export const DashboardView: React.FC = () => {
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [previewVenta, setPreviewVenta] = useState<Venta | null>(null);

  useEffect(() => {
    Promise.all([dataService.getPrendasStaff(), dataService.getVentas()])
      .then(([p, v]) => {
        setPrendas(p);
        setVentas(v);
      })
      .catch(console.error);
  }, []);

  const activas = prendas.filter((p) => p.activo);
  const totalStock = activas.reduce((sum, p) => sum + p.stock, 0);
  const stockCritico = activas.filter((p) => p.stock <= p.stockMinimo);
  const totalIngresos = ventas.reduce((sum, v) => sum + v.total, 0);

  const diasSemana = [
    { dia: 'Lun', monto: 320, prendas: 3 },
    { dia: 'Mar', monto: 450, prendas: 4 },
    { dia: 'Mié', monto: 290, prendas: 3 },
    { dia: 'Jue (Feria)', monto: 880, prendas: 8 },
    { dia: 'Vie', monto: 510, prendas: 5 },
    { dia: 'Sáb', monto: 640, prendas: 6 },
    { dia: 'Dom (Feria)', monto: 1250, prendas: 11 },
  ];

  const maxMonto = Math.max(...diasSemana.map((d) => d.monto));

  const chompasStock = activas.filter((p) => p.categoria === 'Chompas').reduce((s, p) => s + p.stock, 0);
  const polerasStock = activas.filter((p) => p.categoria === 'Poleras').reduce((s, p) => s + p.stock, 0);
  const totalUnidades = chompasStock + polerasStock || 1;

  const categorias = [
    {
      nombre: 'Poleras (Encaje, Guipur, Pedrería)',
      porcentaje: Math.round((polerasStock / totalUnidades) * 100),
      unidades: polerasStock,
    },
    {
      nombre: 'Chompas (Clásicas y Angora)',
      porcentaje: Math.round((chompasStock / totalUnidades) * 100),
      unidades: chompasStock,
    },
  ];

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3">
        <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">
          Estadísticas y Balance Comercial
        </h1>
        <p className="text-xs text-[#2B2627]/60">
          Resumen operativo de ventas e inventario de chompas y poleras en El Alto
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div className="rounded-xl border border-[#B89B72]/40 p-4 bg-white shadow-xs">
          <span className="font-bold uppercase text-[#7A283A] block text-[10px]">Ventas Totales</span>
          <p className="text-xl font-black font-mono mt-1 text-[#4A1525]">Bs. {totalIngresos.toFixed(2)}</p>
          <span className="text-[10px] text-[#2B2627]/60 mt-1 block">{ventas.length} notas emitidas</span>
        </div>

        <div className="rounded-xl border border-[#B89B72]/40 p-4 bg-white shadow-xs">
          <span className="font-bold uppercase text-[#7A283A] block text-[10px]">Stock en Tienda</span>
          <p className="text-xl font-black font-mono mt-1 text-[#4A1525]">{totalStock}</p>
          <span className="text-[10px] text-[#2B2627]/60 mt-1 block">Prendas físicas</span>
        </div>

        <div className="rounded-xl border border-[#B89B72]/40 p-4 bg-white shadow-xs">
          <span className="font-bold uppercase text-[#7A283A] block text-[10px]">Alertas Reposición</span>
          <p className="text-xl font-black font-mono mt-1 text-[#7A283A]">{stockCritico.length}</p>
          <span className="text-[10px] text-[#2B2627]/60 mt-1 block">Modelos bajo mínimo</span>
        </div>

        <div className="rounded-xl border border-[#B89B72]/40 p-4 bg-white shadow-xs">
          <span className="font-bold uppercase text-[#7A283A] block text-[10px]">Modelos Activos</span>
          <p className="text-xl font-black font-mono mt-1 text-[#4A1525]">{activas.length}</p>
          <span className="text-[10px] text-[#2B2627]/60 mt-1 block">
            {activas.reduce((s, p) => s + (p.variantes?.length || 1), 0)} variantes de color
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-[#B89B72]/40 p-5 bg-white space-y-4 shadow-xs">
          <div className="flex justify-between items-center border-b border-[#B89B72]/30 pb-2">
            <span className="font-bold text-xs uppercase text-[#4A1525]">Ventas por Día (Semanal)</span>
            <span className="font-mono text-xs font-bold text-[#7A283A]">Total ref.: Bs. 4,340</span>
          </div>

          <div className="pt-4 pb-2">
            <div className="h-48 flex items-end justify-between gap-2 border-b border-[#B89B72]/50 px-2">
              {diasSemana.map((d, i) => {
                const alturaPorcentaje = Math.round((d.monto / maxMonto) * 100);
                const esFeria = d.dia.includes('Feria');
                return (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-2 group">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#4A1525] text-white text-[10px] font-mono py-0.5 px-1.5 rounded whitespace-nowrap">
                      Bs. {d.monto} ({d.prendas} pzas)
                    </div>

                    <div
                      style={{ height: `${alturaPorcentaje}%` }}
                      className={`w-full max-w-[34px] rounded-t transition-all ${
                        esFeria
                          ? 'bg-[#7A283A] hover:bg-[#4A1525]'
                          : 'bg-[#B89B72] hover:bg-[#7A283A]'
                      }`}
                    />

                    <span className="text-[10px] font-bold text-center block max-w-[54px] truncate text-[#2B2627]">
                      {d.dia}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[10px] text-[#2B2627]/60">
            * Jueves y Domingo (en guindo) corresponden a los días de feria en El Alto con mayor movimiento.
          </p>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#B89B72]/40 p-5 bg-white space-y-4 flex flex-col justify-between shadow-xs">
          <div className="border-b border-[#B89B72]/30 pb-2">
            <span className="font-bold text-xs uppercase text-[#4A1525]">Composición del Stock</span>
          </div>

          <div className="space-y-4 my-auto">
            {categorias.map((cat, idx) => (
              <div key={idx} className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#2B2627]">{cat.nombre}</span>
                  <span className="font-mono font-bold text-[#7A283A]">
                    {cat.porcentaje}% ({cat.unidades})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#FAF7F5] overflow-hidden border border-[#B89B72]/30">
                  <div
                    style={{ width: `${cat.porcentaje}%` }}
                    className={`h-full ${idx === 0 ? 'bg-[#7A283A]' : 'bg-[#B89B72]'}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#B89B72]/40 bg-[#FAF7F5] p-3 text-[11px] text-[#2B2627]/80">
            <strong className="text-[#4A1525]">Alerta actual:</strong>{' '}
            {stockCritico.length > 0
              ? stockCritico.map((p) => `${p.nombre} (${p.stock} pzas)`).join(', ')
              : 'Todo el catálogo se encuentra sobre el stock mínimo.'}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#B89B72]/40 p-5 bg-white space-y-3 shadow-xs">
        <div className="border-b border-[#B89B72]/30 pb-2 flex justify-between items-center">
          <span className="font-bold text-xs uppercase text-[#4A1525]">Últimas Notas de Venta</span>
          <span className="text-xs text-[#2B2627]/60">Comprobantes PDF</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#B89B72]/40 uppercase text-[10px] text-[#7A283A]">
              <tr>
                <th className="py-2">Nº Nota</th>
                <th className="py-2">Fecha</th>
                <th className="py-2">Cliente</th>
                <th className="py-2">Vendedor</th>
                <th className="py-2">Método</th>
                <th className="py-2 text-right">Total</th>
                <th className="py-2 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89B72]/20">
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td className="py-2.5 font-mono font-bold text-[#4A1525]">{v.numeroNota}</td>
                  <td className="py-2.5 text-[#2B2627]/70">{v.fecha}</td>
                  <td className="py-2.5 font-semibold">{v.clienteNombre}</td>
                  <td className="py-2.5 text-[#2B2627]/70">{v.vendedor}</td>
                  <td className="py-2.5">{v.metodoPago}</td>
                  <td className="py-2.5 text-right font-mono font-bold text-[#7A283A]">
                    Bs. {v.total.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right">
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
      </div>

      <PdfPreviewModal
        data={previewVenta ? { tipo: 'venta', venta: previewVenta } : null}
        onClose={() => setPreviewVenta(null)}
      />
    </div>
  );
};
