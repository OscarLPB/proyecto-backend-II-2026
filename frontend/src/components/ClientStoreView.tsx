import React, { useState, useEffect } from 'react';
import { ShoppingBag } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { Prenda, CategoriaPrenda, TallaPrenda, DetalleVenta, PedidoCliente, User } from '../types';

const CATEGORIAS: ('TODAS' | CategoriaPrenda)[] = ['TODAS', 'Chompas', 'Poleras'];

interface ClientStoreViewProps {
  currentUser: User | null;
  onRequireLogin: () => void;
}

export const ClientStoreView: React.FC<ClientStoreViewProps> = ({ currentUser, onRequireLogin }) => {
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [categoria, setCategoria] = useState<string>('TODAS');
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState<DetalleVenta[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [selectedColorIdx, setSelectedColorIdx] = useState<Record<string, number>>({});
  const [selectedTalla, setSelectedTalla] = useState<Record<string, TallaPrenda>>({});

  const [clienteNombre, setClienteNombre] = useState(currentUser?.nombre || '');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [direccion, setDireccion] = useState('Recojo en tienda (Calle 7 y Jorge Carrasco)');
  const [pedidoExitoso, setPedidoExitoso] = useState<PedidoCliente | null>(null);

  useEffect(() => {
    dataService.getPrendasPublic().then(setPrendas).catch(console.error);
  }, []);

  const nombreParaPedido = clienteNombre || currentUser?.nombre || '';

  const agregar = (p: Prenda) => {
    const varIdx = selectedColorIdx[p.id] ?? 0;
    const variante = p.variantes[varIdx] || { color: p.color, imagen: p.imagen, stock: p.stock };
    const tallaElegida = selectedTalla[p.id] || p.tallasDisponibles[0] || p.talla;

    if (variante.stock <= 0) {
      alert(`El color ${variante.color} se encuentra temporalmente agotado.`);
      return;
    }

    const item = carrito.find(
      (i) => i.prendaId === p.id && i.color === variante.color && i.talla === tallaElegida,
    );
    if (item) {
      if (item.cantidad >= variante.stock) {
        alert(`Disculpe, solo quedan ${variante.stock} unidades en color ${variante.color}.`);
        return;
      }
      setCarrito(
        carrito.map((i) =>
          i.prendaId === p.id && i.color === variante.color && i.talla === tallaElegida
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
          color: variante.color,
          cantidad: 1,
          precioUnitario: p.precioVenta,
          subtotal: p.precioVenta,
        },
      ]);
    }
    setIsCartOpen(true);
  };

  const modificar = (prendaId: string, color: string, talla: TallaPrenda, delta: number) => {
    setCarrito(
      carrito
        .map((i) => {
          if (i.prendaId === prendaId && i.color === color && i.talla === talla) {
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

  const handleConfirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (carrito.length === 0) return;

    if (!currentUser) {
      onRequireLogin();
      return;
    }

    try {
      const nuevo = await dataService.createPedido({
        clienteNombre: clienteNombre.trim() || currentUser.nombre,
        clienteTelefono: clienteTelefono.trim(),
        direccionEntrega: direccion.trim(),
        detalles: carrito,
        total,
      });

      setPedidoExitoso(nuevo);
      setCarrito([]);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const prendasFiltradas = prendas.filter((p) => {
    const matchCat = categoria === 'TODAS' || p.categoria === categoria;
    const matchText =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.material.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.variantes.some((v) => v.color.toLowerCase().includes(busqueda.toLowerCase()));
    return matchCat && matchText;
  });

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="rounded-2xl border border-[#B89B72]/40 p-6 bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A283A]">
            Catálogo Oficial KatuStyle
          </span>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#4A1525]">
            Chompas y Poleras de Temporada
          </h1>
          <p className="text-xs text-[#2B2627]/70 max-w-xl">
            Selecciona el color de cada prenda para ver su fotografía real, elige tu talla y reserva directo para recoger en Calle 7 y Jorge Carrasco, El Alto.
          </p>
        </div>

        <button
          onClick={() => setIsCartOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#7A283A] text-white hover:bg-[#4A1525] text-xs font-bold uppercase flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
        >
          <ShoppingBag className="w-4 h-4 text-[#B89B72]" />
          <span>Mi Carrito ({carrito.reduce((s, i) => s + i.cantidad, 0)})</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 text-xs">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoria(cat)}
              className={`px-4 py-2 rounded-lg border uppercase font-bold whitespace-nowrap transition-colors cursor-pointer ${
                categoria === cat
                  ? 'bg-[#7A283A] text-white border-[#7A283A]'
                  : 'bg-white text-[#2B2627] border-[#B89B72]/50 hover:border-[#7A283A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar chompa, polera o color..."
          className="p-2.5 rounded-lg bg-white border border-[#B89B72]/60 text-xs w-full sm:w-72 focus:outline-none focus:border-[#7A283A]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {prendasFiltradas.map((p) => {
          const varIdx = selectedColorIdx[p.id] ?? 0;
          const varianteActiva = p.variantes[varIdx] || {
            color: p.color,
            colorHex: '#7A283A',
            imagen: p.imagen,
            stock: p.stock,
          };
          const tallaActiva = selectedTalla[p.id] || p.tallasDisponibles[0] || p.talla;

          return (
            <div
              key={p.id}
              className="rounded-2xl border border-[#B89B72]/40 bg-white overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#7A283A]/70 transition-all"
            >
              <div>
                <div className="relative aspect-[4/4] bg-[#FAF7F5] overflow-hidden border-b border-[#B89B72]/20">
                  <img
                    src={varianteActiva.imagen}
                    alt={`${p.nombre} - ${varianteActiva.color}`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#4A1525]/90 text-white text-[10px] font-bold uppercase tracking-wider">
                    {p.categoria}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-white/95 border border-[#B89B72]/50 text-[10px] font-bold text-[#2B2627]">
                    Stock: {varianteActiva.stock}
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div>
                    <h2 className="font-black text-sm text-[#4A1525] leading-tight">{p.nombre}</h2>
                    <p className="text-[11px] text-[#2B2627]/60 mt-0.5">{p.material}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-[#2B2627]/70 block">
                      Color: <strong className="text-[#7A283A]">{varianteActiva.color}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      {p.variantes.map((v, idx) => (
                        <button
                          key={v.color}
                          type="button"
                          onClick={() => setSelectedColorIdx({ ...selectedColorIdx, [p.id]: idx })}
                          title={v.color}
                          className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-semibold cursor-pointer transition-all ${
                            varIdx === idx
                              ? 'border-[#7A283A] bg-[#FAF7F5] text-[#4A1525] ring-1 ring-[#7A283A]'
                              : 'border-[#B89B72]/40 text-[#2B2627]/70 hover:border-[#7A283A]/60'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          <span className="truncate max-w-[85px]">{v.color}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="text-[10px] font-bold uppercase text-[#2B2627]/70 mr-1">Talla:</span>
                    {p.tallasDisponibles.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTalla({ ...selectedTalla, [p.id]: t })}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer transition-colors ${
                          tallaActiva === t
                            ? 'bg-[#4A1525] text-white border-[#4A1525]'
                            : 'bg-white text-[#2B2627] border-[#B89B72]/50 hover:border-[#7A283A]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#B89B72]/20 bg-[#FAF7F5]/60 flex justify-between items-center">
                <span className="font-mono font-black text-base text-[#4A1525]">
                  Bs. {p.precioVenta.toFixed(2)}
                </span>
                <button
                  onClick={() => agregar(p)}
                  className="py-2 px-3.5 rounded-lg bg-[#7A283A] text-white hover:bg-[#4A1525] text-xs font-bold uppercase transition-colors cursor-pointer"
                >
                  + Agregar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {carrito.length > 0 && !isCartOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 z-40 rounded-xl bg-[#7A283A] hover:bg-[#4A1525] text-white border border-[#B89B72] py-3 px-5 font-bold text-xs uppercase shadow-lg cursor-pointer transition-colors"
        >
          Ver Carrito ({carrito.reduce((s, i) => s + i.cantidad, 0)}) — Bs. {total.toFixed(2)}
        </button>
      )}

      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-[#2B2627]/50 flex items-center justify-end">
          <div className="bg-white border-l border-[#B89B72]/50 w-full max-w-md h-full p-6 flex flex-col justify-between overflow-y-auto text-xs shadow-2xl">
            <div>
              <div className="border-b border-[#B89B72]/40 pb-3 flex justify-between items-center font-bold uppercase text-[#4A1525]">
                <span>Mi Carrito de Pedido</span>
                <button onClick={() => setIsCartOpen(false)} className="text-base font-bold cursor-pointer">
                  ✕
                </button>
              </div>

              {pedidoExitoso ? (
                <div className="py-12 text-center space-y-3">
                  <h3 className="font-black uppercase text-base text-[#7A283A]">Pedido Registrado</h3>
                  <p className="font-mono font-bold text-sm">Nº {pedidoExitoso.numeroPedido}</p>
                  <p className="text-[#2B2627]/80">
                    Total: <strong className="font-mono text-[#4A1525]">Bs. {pedidoExitoso.total.toFixed(2)}</strong>
                  </p>
                  <p className="text-[#2B2627]/60 text-[11px]">
                    Su pedido ha sido reservado en el sistema. Puede recogerlo en tienda (Calle 7 y Jorge Carrasco).
                  </p>
                  <div className="mx-auto max-w-[220px] rounded-xl border border-[#B89B72]/50 bg-[#FAF7F5] p-3 space-y-2">
                    <p className="text-[10px] font-bold uppercase text-[#4A1525]">Paga con QR</p>
                    <img
                      src="/assets/qr-pago.png"
                      alt="Código QR para pagar en KatuStyle"
                      className="w-full rounded-lg bg-white"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <p className="text-[10px] text-[#2B2627]/70">
                      Monto a pagar: <strong className="font-mono">Bs. {pedidoExitoso.total.toFixed(2)}</strong>
                    </p>
                    <p className="text-[10px] text-[#2B2627]/60">
                      Escanea desde la app de tu banco y presenta tu comprobante de pago en tienda al recoger el pedido.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setPedidoExitoso(null);
                      setIsCartOpen(false);
                    }}
                    className="mt-4 py-2.5 px-5 rounded-xl bg-[#7A283A] text-white font-bold uppercase cursor-pointer"
                  >
                    Aceptar
                  </button>
                </div>
              ) : carrito.length === 0 ? (
                <div className="py-16 text-center text-[#2B2627]/50 space-y-2">
                  <ShoppingBag className="w-8 h-8 mx-auto text-[#B89B72]" />
                  <p>Tu carrito está vacío. Elige una chompa o polera del catálogo.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 my-4 max-h-60 overflow-y-auto divide-y divide-[#B89B72]/20">
                    {carrito.map((item) => (
                      <div
                        key={`${item.prendaId}-${item.color}-${item.talla}`}
                        className="pt-2.5 flex justify-between items-center gap-2"
                      >
                        <div className="flex-1">
                          <p className="font-bold text-[#4A1525]">{item.nombrePrenda}</p>
                          <span className="text-[10px] text-[#2B2627]/60">
                            Talla {item.talla} • {item.color}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 font-mono">
                          <button
                            onClick={() => modificar(item.prendaId, item.color, item.talla, -1)}
                            className="w-6 h-6 rounded border border-[#B89B72] flex items-center justify-center font-bold hover:bg-[#FAF7F5] cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-bold">{item.cantidad}</span>
                          <button
                            onClick={() => modificar(item.prendaId, item.color, item.talla, 1)}
                            className="w-6 h-6 rounded border border-[#B89B72] flex items-center justify-center font-bold hover:bg-[#FAF7F5] cursor-pointer"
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
                    ))}
                  </div>

                  <form onSubmit={handleConfirmar} className="border-t border-[#B89B72]/40 pt-3 space-y-3">
                    <p className="font-bold uppercase text-[11px] text-[#4A1525]">Datos de Contacto para el Recojo:</p>

                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-0.5">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        value={nombreParaPedido}
                        onChange={(e) => setClienteNombre(e.target.value)}
                        className="w-full p-2 rounded-lg border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-0.5">Celular / WhatsApp</label>
                      <input
                        type="tel"
                        required
                        value={clienteTelefono}
                        onChange={(e) => setClienteTelefono(e.target.value)}
                        placeholder="78912345"
                        className="w-full p-2 rounded-lg border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-0.5">Punto de Entrega</label>
                      <input
                        type="text"
                        required
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        className="w-full p-2 rounded-lg border border-[#B89B72]/60 text-xs focus:outline-none focus:border-[#7A283A]"
                      />
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between items-center py-2 font-bold">
                        <span className="uppercase">Total Pedido:</span>
                        <span className="font-mono text-base text-[#7A283A]">Bs. {total.toFixed(2)}</span>
                      </div>

                      {currentUser ? (
                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-[#7A283A] text-white font-bold uppercase hover:bg-[#4A1525] transition-colors cursor-pointer"
                        >
                          Confirmar Pedido
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setIsCartOpen(false);
                            onRequireLogin();
                          }}
                          className="w-full py-2.5 rounded-xl bg-[#7A283A] text-white font-bold uppercase hover:bg-[#4A1525] transition-colors cursor-pointer"
                        >
                          Iniciar Sesión para Confirmar
                        </button>
                      )}
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
