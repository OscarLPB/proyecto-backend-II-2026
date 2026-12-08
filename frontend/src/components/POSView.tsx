import React, { useEffect, useState } from 'react';
import type { Prenda, DetalleVenta, Venta, TallaPrenda } from '../types';
import { dataService } from '../services/dataService';
import { PdfPreviewModal } from './PdfPreviewModal';

export const POSView: React.FC = () => {
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [selectedTalla, setSelectedTalla] = useState<Record<string, TallaPrenda>>({});
  const [carrito, setCarrito] = useState<DetalleVenta[]>([]);
  const [clienteNombre, setClienteNombre] = useState('Cliente Mostrador');
  const [clienteDocumento, setClienteDocumento] = useState('');
  const [metodoPago, setMetodoPago] = useState<'Efectivo' | 'QR / Transferencia'>('Efectivo');
  const [busqueda, setBusqueda] = useState('');
  const [ultimaVenta, setUltimaVenta] = useState<Venta | null>(null);
  const [previewVenta, setPreviewVenta] = useState<Venta | null>(null);

  const cargarPrendas = async () => {
    try {
      const lista = await dataService.getPrendasPublic();
      setPrendas(lista);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    dataService.getPrendasPublic().then(setPrendas).catch(console.error);
  }, []);

  const prendasFiltradas = prendas.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.categoria.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.variantes.some((v) => v.color.toLowerCase().includes(busqueda.toLowerCase())),
  );

  const agregarVariante = (p: Prenda, color: string, stockVariante: number) => {
    if (stockVariante <= 0) {
      alert(`No queda stock en color ${color}.`);
      return;
    }

    const tallaElegida = selectedTalla[p.id] || p.tallasDisponibles[0] || p.talla;
    const item = carrito.find((i) => i.prendaId === p.id && i.color === color && i.talla === tallaElegida);

    const totalDelColorEnCarrito = carrito
      .filter((i) => i.prendaId === p.id && i.color === color)
      .reduce((s, i) => s + i.cantidad, 0);

    if (totalDelColorEnCarrito >= stockVariante) {
      alert(`Stock máximo alcanzado para ${color} (${stockVariante} pzas).`);
      return;
    }

    if (item) {
      setCarrito(
        carrito.map((i) =>
          i.prendaId === p.id && i.color === color && i.talla === tallaElegida
            ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precioUnitario }
            : i,
        ),
      );
    } else {
      setCarrito([
        ...carrito,
        {
          prendaId: p.id,
          nombrePrenda: p.nombre,
          talla: tallaElegida,
          color,
          cantidad: 1,
          precioUnitario: p.precioVenta,
          subtotal: p.precioVenta,
        },
      ]);
    }
  };

  const modificar = (prendaId: string, color: string, talla: TallaPrenda, delta: number) => {
    const p = prendas.find((x) => x.id === prendaId);
    const maxVar = p?.variantes.find((v) => v.color === color)?.stock ?? p?.stock ?? 99;
    const totalColor = carrito
      .filter((i) => i.prendaId === prendaId && i.color === color)
      .reduce((s, i) => s + i.cantidad, 0);

    setCarrito(
      carrito
        .map((i) => {
          if (i.prendaId === prendaId && i.color === color && i.talla === talla) {
            if (delta > 0 && totalColor >= maxVar) return i;
            const nueva = i.cantidad + delta;
            return { ...i, cantidad: nueva, subtotal: nueva * i.precioUnitario };
          }
          return i;
        })
        .filter((i) => i.cantidad > 0),
    );
  };

  const eliminar = (prendaId: string, color: string, talla: TallaPrenda) => {
    setCarrito(carrito.filter((i) => !(i.prendaId === prendaId && i.color === color && i.talla === talla)));
  };

  const total = carrito.reduce((sum, i) => sum + i.subtotal, 0);

  const handleCobrar = async () => {
    if (carrito.length === 0) return;

    try {
      const user = dataService.getSessionUser();
      const venta = await dataService.createVenta({
        vendedor: user ? user.nombre : 'Vendedor Mostrador',
        clienteNombre: clienteNombre.trim() || 'Cliente Mostrador',
        clienteDocumento: clienteDocumento.trim() || undefined,
        metodoPago,
        detalles: carrito,
        total,
      });

      setUltimaVenta(venta);
      setPreviewVenta(venta); // Abre vista previa antes de generar PDF
      setCarrito([]);
      setClienteNombre('Cliente Mostrador');
      setClienteDocumento('');
      await cargarPrendas();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">Punto de Venta (POS)</h1>
          <p className="text-xs text-[#2B2627]/60">
            Registro rápido en mostrador (Calle 7 y Jorge Carrasco) con descuento de stock y vista previa de nota en PDF
          </p>
        </div>

        {ultimaVenta && (
          <div className="rounded-lg border border-[#7A283A] bg-white px-3 py-2 text-xs flex items-center gap-2">
            <span>
              Última nota: <strong className="text-[#7A283A]">{ultimaVenta.numeroNota}</strong>
            </span>
            <button
              onClick={() => setPreviewVenta(ultimaVenta)}
              className="underline font-bold uppercase text-[10px] text-[#4A1525] cursor-pointer"
            >
              Ver / Descargar PDF
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar chompa, polera, código o color..."
            className="w-full p-2.5 rounded-lg bg-white border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-1">
            {prendasFiltradas.map((p) => {
              const tallaActiva = selectedTalla[p.id] || p.tallasDisponibles[0] || p.talla;
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#B89B72]/40 p-3 bg-white flex flex-col justify-between gap-2.5 shadow-xs"
                >
                  <div className="flex gap-3">
                    <img
                      src={p.imagen}
                      alt={p.nombre}
                      className="w-14 h-14 rounded-lg object-cover border border-[#B89B72]/30 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-start text-[10px] font-mono text-[#2B2627]/60">
                        <span>{p.codigo}</span>
                        <span className="font-bold text-[#7A283A]">Total: {p.stock}</span>
                      </div>
                      <h3 className="font-bold text-xs text-[#4A1525] truncate mt-0.5">{p.nombre}</h3>
                      <p className="text-[11px] font-mono font-black text-[#2B2627] mt-0.5">
                        Bs. {p.precioVenta.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Selector rápido de talla */}
                  <div className="flex items-center gap-1 text-[10px]">
                    <span className="font-bold uppercase text-[#2B2627]/60 mr-1">Talla:</span>
                    {p.tallasDisponibles.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTalla({ ...selectedTalla, [p.id]: t })}
                        className={`px-2 py-0.5 rounded border font-bold cursor-pointer ${
                          tallaActiva === t
                            ? 'bg-[#4A1525] text-white border-[#4A1525]'
                            : 'bg-white text-[#2B2627] border-[#B89B72]/50'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#B89B72]/20">
                    {p.variantes.map((v) => (
                      <button
                        key={v.color}
                        type="button"
                        disabled={v.stock <= 0}
                        onClick={() => agregarVariante(p, v.color, v.stock)}
                        className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border border-[#B89B72]/50 hover:border-[#7A283A] hover:bg-[#FAF7F5] disabled:opacity-40 text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1 truncate">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          <span className="truncate">{v.color}</span>
                        </span>
                        <span className="font-mono text-[#7A283A] font-bold">({v.stock})</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#B89B72]/50 p-5 bg-white space-y-4 flex flex-col justify-between text-xs shadow-xs">
          <div>
            <div className="border-b border-[#B89B72]/40 pb-2.5 flex justify-between items-center font-black uppercase text-[#4A1525]">
              <span>Nota de Venta Actual</span>
              <span className="font-mono text-[#7A283A]">{carrito.length} ítems</span>
            </div>

            <div className="grid grid-cols-2 gap-2 my-3">
              <div>
                <label className="block text-[10px] font-bold uppercase mb-0.5">Cliente</label>
                <input
                  type="text"
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  className="w-full p-2 rounded-lg border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase mb-0.5">CI / NIT</label>
                <input
                  type="text"
                  value={clienteDocumento}
                  onChange={(e) => setClienteDocumento(e.target.value)}
                  placeholder="Opcional"
                  className="w-full p-2 rounded-lg border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto divide-y divide-[#B89B72]/20">
              {carrito.length === 0 ? (
                <div className="py-10 text-center text-[#2B2627]/40">
                  Toca un color de prenda para añadirla al ticket.
                </div>
              ) : (
                carrito.map((item) => (
                  <div
                    key={`${item.prendaId}-${item.color}-${item.talla}`}
                    className="pt-2 flex justify-between items-center gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#4A1525] truncate">{item.nombrePrenda}</p>
                      <span className="text-[10px] text-[#2B2627]/60">
                        {item.talla} • {item.color} • Bs. {item.precioUnitario}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 font-mono">
                      <button
                        onClick={() => modificar(item.prendaId, item.color, item.talla, -1)}
                        className="w-6 h-6 rounded border border-[#B89B72] flex items-center justify-center font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-bold">{item.cantidad}</span>
                      <button
                        onClick={() => modificar(item.prendaId, item.color, item.talla, 1)}
                        className="w-6 h-6 rounded border border-[#B89B72] flex items-center justify-center font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-mono font-bold w-16 text-right text-[#4A1525]">
                      Bs. {item.subtotal.toFixed(2)}
                    </span>

                    <button
                      onClick={() => eliminar(item.prendaId, item.color, item.talla)}
                      className="text-neutral-400 hover:text-[#7A283A] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border-t border-[#B89B72]/40 pt-3 space-y-3">
            <div>
              <label className="block text-[10px] font-bold uppercase mb-1">Método de Cobro</label>
              <div className="grid grid-cols-2 gap-2 font-bold uppercase text-[11px]">
                <button
                  type="button"
                  onClick={() => setMetodoPago('Efectivo')}
                  className={`p-2 rounded-lg border text-center cursor-pointer transition-colors ${
                    metodoPago === 'Efectivo'
                      ? 'bg-[#7A283A] text-white border-[#7A283A]'
                      : 'bg-white text-[#2B2627] border-[#B89B72]/60'
                  }`}
                >
                  Efectivo
                </button>
                <button
                  type="button"
                  onClick={() => setMetodoPago('QR / Transferencia')}
                  className={`p-2 rounded-lg border text-center cursor-pointer transition-colors ${
                    metodoPago === 'QR / Transferencia'
                      ? 'bg-[#7A283A] text-white border-[#7A283A]'
                      : 'bg-white text-[#2B2627] border-[#B89B72]/60'
                  }`}
                >
                  QR / Transferencia
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#B89B72]/50 p-3 bg-[#FAF7F5] flex justify-between items-center gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#2B2627]/60 block">Total a Cobrar</span>
                <span className="font-mono font-black text-xl text-[#4A1525]">Bs. {total.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCobrar}
                disabled={carrito.length === 0}
                className="py-2.5 px-4 rounded-xl bg-[#7A283A] text-white hover:bg-[#4A1525] disabled:bg-neutral-300 disabled:text-neutral-500 uppercase font-bold text-xs cursor-pointer transition-colors"
              >
                Cobrar y Ver Nota
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Vista Previa PDF */}
      <PdfPreviewModal
        data={previewVenta ? { tipo: 'venta', venta: previewVenta } : null}
        onClose={() => setPreviewVenta(null)}
      />
    </div>
  );
};
