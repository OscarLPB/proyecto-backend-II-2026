import React, { useState } from 'react';
import { FileText, Download, X } from 'lucide-react';
import type { Prenda, Venta } from '../types';

type PdfPreviewData =
  | { tipo: 'venta'; venta: Venta; titulo?: string }
  | { tipo: 'inventario'; prendas: Prenda[] };

interface PdfPreviewModalProps {
  data: PdfPreviewData | null;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ data, onClose }) => {
  const [fechaGeneracion] = useState(() => new Date().toLocaleString('es-BO'));
  const [descargando, setDescargando] = useState(false);
  if (!data) return null;

  const handleDescargar = async () => {
    setDescargando(true);
    try {
      const { generarNotaVentaPDF, generarReporteInventarioPDF } = await import('../utils/pdfGenerator');
      if (data.tipo === 'venta') {
        generarNotaVentaPDF(data.venta);
      } else {
        generarReporteInventarioPDF(data.prendas);
      }
      onClose();
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2B2627]/60 flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl border border-[#B89B72] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl text-[#2B2627]">
        {/* Cabecera del Modal */}
        <div className="px-5 py-3.5 bg-[#4A1525] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-[#B89B72]" />
            <div>
              <h2 className="text-xs sm:text-sm font-black uppercase tracking-wide">
                Vista Previa antes de Generar PDF
              </h2>
              <p className="text-[10px] text-white/70">
                {data.tipo === 'venta'
                  ? data.titulo || `Nota de Venta ${data.venta.numeroNota}`
                  : `Reporte de Inventario (${data.prendas.length} modelos)`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista previa"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido de Vista Previa (Hoja simulada fiel al documento PDF) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#FAF7F5]">
          <div className="bg-white border border-[#B89B72]/50 rounded-xl shadow-xs overflow-hidden text-xs">
            {/* Encabezado de hoja igual al PDF generado */}
            <div className="bg-[#4A1525] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/logo2.jpeg"
                  alt="KatuStyle"
                  className="w-9 h-9 rounded bg-white p-0.5 object-contain shrink-0"
                />
                <div>
                  <span className="text-base font-black tracking-wide block leading-none">
                    KATUSTYLE
                  </span>
                  <span className="text-[10px] text-white/80 block mt-0.5">
                    Chompas y Poleras — Calle 7 y Jorge Carrasco, El Alto, La Paz | Cel: 76543210
                  </span>
                </div>
              </div>

              {data.tipo === 'venta' ? (
                <div className="bg-[#FAF7F5] text-[#2B2627] px-3 py-1.5 rounded-lg border border-[#B89B72] text-right shrink-0">
                  <span className="text-[9px] font-bold uppercase block">Nota / Comprobante</span>
                  <span className="font-mono font-black text-sm text-[#7A283A]">
                    {data.venta.numeroNota}
                  </span>
                </div>
              ) : (
                <div className="bg-[#FAF7F5] text-[#2B2627] px-3 py-1.5 rounded-lg border border-[#B89B72] text-right shrink-0">
                  <span className="text-[9px] font-bold uppercase block">Documento Interno</span>
                  <span className="font-mono font-bold text-xs text-[#7A283A]">
                    INVENTARIO GENERAL
                  </span>
                </div>
              )}
            </div>

            {data.tipo === 'venta' ? (
              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] border-b border-[#B89B72]/40 pb-3">
                  <div className="space-y-0.5">
                    <p>
                      <strong className="text-[#4A1525]">Fecha y Hora:</strong> {data.venta.fecha}
                    </p>
                    <p>
                      <strong className="text-[#4A1525]">Atendido por:</strong> {data.venta.vendedor}
                    </p>
                    <p>
                      <strong className="text-[#4A1525]">Método de Pago:</strong> {data.venta.metodoPago}
                    </p>
                  </div>
                  <div className="space-y-0.5 sm:text-right">
                    <p>
                      <strong className="text-[#4A1525]">Cliente:</strong> {data.venta.clienteNombre}
                    </p>
                    <p>
                      <strong className="text-[#4A1525]">CI / NIT / Tel:</strong>{' '}
                      {data.venta.clienteDocumento || 'S/N'}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#7A283A] text-white uppercase text-[10px]">
                      <tr>
                        <th className="py-2 px-3">Prenda / Descripción</th>
                        <th className="py-2 px-3 text-center">Cant.</th>
                        <th className="py-2 px-3 text-right">P. Unit</th>
                        <th className="py-2 px-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#B89B72]/20">
                      {data.venta.detalles.map((d, idx) => (
                        <tr key={`${d.prendaId}-${d.color}-${idx}`} className="even:bg-[#FAF7F5]/60">
                          <td className="py-2 px-3 font-medium">
                            {d.nombrePrenda} ({d.talla} - {d.color})
                          </td>
                          <td className="py-2 px-3 text-center font-mono">{d.cantidad}</td>
                          <td className="py-2 px-3 text-right font-mono">
                            Bs. {d.precioUnitario.toFixed(2)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-[#4A1525]">
                            Bs. {d.subtotal.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-[#B89B72]/40 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-[10px] italic text-[#2B2627]/60">
                    ¡Gracias por su compra! KatuStyle — Calle 7 y Jorge Carrasco, El Alto.
                  </p>
                  <div className="text-right font-black text-sm text-[#4A1525] font-mono">
                    TOTAL A PAGAR: Bs. {data.venta.total.toFixed(2)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap justify-between text-[11px] text-[#2B2627]/70 border-b border-[#B89B72]/40 pb-2">
                  <span>Generado el: {fechaGeneracion}</span>
                  <span>Total de modelos incluidos: {data.prendas.length}</span>
                </div>

                <div className="overflow-x-auto max-h-72">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-[#7A283A] text-white uppercase text-[10px] sticky top-0">
                      <tr>
                        <th className="py-2 px-2">Código</th>
                        <th className="py-2 px-2">Prenda</th>
                        <th className="py-2 px-2">Categoría</th>
                        <th className="py-2 px-2">Material</th>
                        <th className="py-2 px-2">Tallas</th>
                        <th className="py-2 px-2">Colores y Stock</th>
                        <th className="py-2 px-2 text-right">P. Venta</th>
                        <th className="py-2 px-2 text-center">Total</th>
                        <th className="py-2 px-2 text-center">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#B89B72]/20">
                      {data.prendas.map((p) => (
                        <tr key={p.id} className="even:bg-[#FAF7F5]/60">
                          <td className="py-1.5 px-2 font-mono">{p.codigo}</td>
                          <td className="py-1.5 px-2 font-bold text-[#4A1525]">{p.nombre}</td>
                          <td className="py-1.5 px-2">{p.categoria}</td>
                          <td className="py-1.5 px-2">{p.material}</td>
                          <td className="py-1.5 px-2 font-mono">{p.tallasDisponibles.join(', ')}</td>
                          <td className="py-1.5 px-2">
                            {p.variantes.map((v) => `${v.color} (${v.stock})`).join(' / ')}
                          </td>
                          <td className="py-1.5 px-2 text-right font-mono font-bold">
                            Bs. {p.precioVenta.toFixed(2)}
                          </td>
                          <td className="py-1.5 px-2 text-center font-mono">{p.stock}</td>
                          <td className="py-1.5 px-2 text-center">
                            {p.activo ? 'Activo' : 'Baja Lógica'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pie del Modal con botones */}
        <div className="px-5 py-3.5 bg-white border-t border-[#B89B72]/40 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#B89B72] text-[#2B2627] hover:bg-[#FAF7F5] text-xs font-bold uppercase cursor-pointer transition-colors"
          >
            Cerrar
          </button>
          <button
            type="button"
            disabled={descargando}
            onClick={() => void handleDescargar()}
            className="px-5 py-2 rounded-xl bg-[#7A283A] hover:bg-[#4A1525] disabled:bg-neutral-400 text-white text-xs font-bold uppercase flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-[#B89B72]" />
            <span>{descargando ? 'Generando PDF...' : 'Generar y Descargar PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
