import React, { useEffect, useState } from 'react';
import { Upload, Eye } from 'lucide-react';
import type { Prenda, CategoriaPrenda, TallaPrenda, Role } from '../types';
import { dataService } from '../services/dataService';
import { resolveImagenUrl } from '../api/cliente';
import { PdfPreviewModal } from './PdfPreviewModal';

const CATEGORIAS: CategoriaPrenda[] = ['Chompas', 'Poleras'];
const TALLAS: TallaPrenda[] = ['Estándar', 'M', 'L'];

interface ProductsViewProps {
  userRole?: Role;
}

export const ProductsView: React.FC<ProductsViewProps> = ({ userRole }) => {
  const currentUser = dataService.getSessionUser();
  const esAdmin = (userRole || currentUser?.role) === 'ADMIN';

  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('TODAS');
  const [verEliminados, setVerEliminados] = useState(false);

  // Vista previa PDF
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  // Modal Crear / Editar
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPrenda, setEditingPrenda] = useState<Prenda | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [formCodigo, setFormCodigo] = useState('');
  const [formNombre, setFormNombre] = useState('');
  const [formCategoria, setFormCategoria] = useState<CategoriaPrenda>('Chompas');
  const [formMaterial, setFormMaterial] = useState('');
  const [formTalla, setFormTalla] = useState<TallaPrenda>('Estándar');
  const [formTallasDisp, setFormTallasDisp] = useState<TallaPrenda[]>(['Estándar']);
  const [formColor, setFormColor] = useState('');
  const [formImagen, setFormImagen] = useState('');
  const [formPrecioCompra, setFormPrecioCompra] = useState('');
  const [formPrecioVenta, setFormPrecioVenta] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formStockMinimo, setFormStockMinimo] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const reloadPrendas = async () => {
    try {
      const lista = await dataService.getPrendasStaff();
      setPrendas(lista);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    dataService.getPrendasStaff().then(setPrendas).catch(console.error);
  }, []);

  const handleOpenCreate = () => {
    setEditingPrenda(null);
    setFormCodigo(`KTS-${Math.floor(100 + Math.random() * 900)}`);
    setFormNombre('');
    setFormCategoria('Chompas');
    setFormMaterial('');
    setFormTalla('Estándar');
    setFormTallasDisp(['Estándar', 'M']);
    setFormColor('');
    setFormImagen('/assets/chompas/01_chompa_trenzas_guindo.jpg');
    setFormPrecioCompra('');
    setFormPrecioVenta('');
    setFormStock('');
    setFormStockMinimo('4');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Prenda) => {
    setEditingPrenda(p);
    setFormCodigo(p.codigo);
    setFormNombre(p.nombre);
    setFormCategoria(p.categoria);
    setFormMaterial(p.material);
    setFormTalla(p.talla);
    setFormTallasDisp(p.tallasDisponibles?.length ? p.tallasDisponibles : [p.talla]);
    setFormColor(p.color);
    setFormImagen(p.imagen);
    setFormPrecioCompra(p.precioCompra.toString());
    setFormPrecioVenta(p.precioVenta.toString());
    setFormStock(p.stock.toString());
    setFormStockMinimo(p.stockMinimo.toString());
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleToggleTalla = (t: TallaPrenda) => {
    if (formTallasDisp.includes(t)) {
      if (formTallasDisp.length === 1) return;
      const next = formTallasDisp.filter((x) => x !== t);
      setFormTallasDisp(next);
      if (formTalla === t) setFormTalla(next[0]);
    } else {
      setFormTallasDisp([...formTallasDisp, t]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingImg(true);
    try {
      const ruta = await dataService.uploadPrendaImagen(file);
      setFormImagen(ruta);
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formNombre.trim()) {
      setFormError('El nombre de la prenda es obligatorio.');
      return;
    }
    const compra = parseFloat(formPrecioCompra);
    const venta = parseFloat(formPrecioVenta);
    const stock = parseInt(formStock, 10);
    const minStock = parseInt(formStockMinimo, 10);

    if (isNaN(compra) || compra <= 0) {
      setFormError('El precio de compra debe ser positivo.');
      return;
    }
    if (isNaN(venta) || venta <= 0) {
      setFormError('El precio de venta debe ser positivo.');
      return;
    }
    if (venta < compra) {
      setFormError('El precio de venta no puede ser menor al de compra.');
      return;
    }
    if (isNaN(stock) || stock < 0) {
      setFormError('El stock debe ser 0 o mayor.');
      return;
    }
    if (isNaN(minStock) || minStock <= 0) {
      setFormError('El stock mínimo debe ser mayor a 0.');
      return;
    }

    try {
      if (editingPrenda) {
        await dataService.updatePrenda(editingPrenda.id, {
          codigo: formCodigo,
          nombre: formNombre.trim(),
          categoria: formCategoria,
          material: formMaterial.trim() || 'Estándar',
          talla: formTalla,
          tallasDisponibles: formTallasDisp,
          color: formColor.trim(),
          imagen: formImagen.trim(),
          precioCompra: compra,
          precioVenta: venta,
          stock,
          stockMinimo: minStock,
        });
      } else {
        await dataService.createPrenda({
          codigo: formCodigo,
          nombre: formNombre.trim(),
          categoria: formCategoria,
          material: formMaterial.trim() || 'Estándar',
          talla: formTalla,
          tallasDisponibles: formTallasDisp,
          color: formColor.trim(),
          imagen: formImagen.trim(),
          precioCompra: compra,
          precioVenta: venta,
          stock,
          stockMinimo: minStock,
        });
      }

      await reloadPrendas();
      setIsModalOpen(false);
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  const handleSoftDelete = async (id: string, nombre: string) => {
    if (
      window.confirm(
        `¿Dar de baja lógica la prenda "${nombre}"?\nEl registro permanecerá en el sistema para resguardar el historial contable.`,
      )
    ) {
      await dataService.softDeletePrenda(id);
      await reloadPrendas();
    }
  };

  const handleRestore = async (id: string) => {
    await dataService.restorePrenda(id);
    await reloadPrendas();
  };

  const prendasFiltradas = prendas.filter((p) => {
    const coincideEstado = verEliminados ? !p.activo : p.activo;
    const coincideCategoria = categoriaFiltro === 'TODAS' || p.categoria === categoriaFiltro;
    const coincideTexto =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.material.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.variantes.some((v) => v.color.toLowerCase().includes(busqueda.toLowerCase()));
    return coincideEstado && coincideCategoria && coincideTexto;
  });

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">
            Inventario de Chompas y Poleras
          </h1>
          <p className="text-xs text-[#2B2627]/60">
            {esAdmin
              ? 'Gestión total de catálogo, fotografías, costos y bajas lógicas'
              : 'Consulta de existencias, tallas y colores disponibles en tienda'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPdfPreviewOpen(true)}
            className="py-2 px-3 rounded-lg border border-[#B89B72] bg-white hover:bg-[#FAF7F5] text-xs font-bold uppercase text-[#4A1525] flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#7A283A]" />
            <span>Exportar Inventario (PDF)</span>
          </button>

          {esAdmin && (
            <button
              onClick={handleOpenCreate}
              className="py-2 px-3 rounded-lg bg-[#7A283A] text-white hover:bg-[#4A1525] text-xs font-bold uppercase cursor-pointer"
            >
              + Nueva Prenda
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre, material, código o color..."
          className="p-2.5 rounded-lg bg-white border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
        />

        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A] bg-white"
        >
          <option value="TODAS">Todas las categorías</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button
          onClick={() => setVerEliminados(!verEliminados)}
          className={`p-2.5 rounded-lg border uppercase font-bold text-center transition-colors cursor-pointer ${
            verEliminados
              ? 'bg-[#4A1525] text-white border-[#4A1525]'
              : 'bg-white text-[#7A283A] border-[#B89B72]/60 hover:bg-[#FAF7F5]'
          }`}
        >
          {verEliminados ? 'Viendo: Papelera (Bajas Lógicas)' : 'Viendo: Prendas Activas'}
        </button>
      </div>

      <div className="rounded-xl border border-[#B89B72]/40 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#B89B72]/40 uppercase text-[10px] bg-[#FAF7F5] text-[#4A1525]">
            <tr>
              <th className="py-3 px-3">Foto</th>
              <th className="py-3 px-3">Código</th>
              <th className="py-3 px-3">Prenda y Material</th>
              <th className="py-3 px-3">Categoría</th>
              <th className="py-3 px-3">Tallas</th>
              <th className="py-3 px-3">Variantes de Color</th>
              {esAdmin && <th className="py-3 px-3 text-right">P. Compra</th>}
              <th className="py-3 px-3 text-right">P. Venta</th>
              <th className="py-3 px-3 text-center">Stock</th>
              <th className="py-3 px-3 text-center">Estado</th>
              <th className="py-3 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#B89B72]/20">
            {prendasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center text-[#2B2627]/50">
                  No se encontraron prendas con los filtros indicados.
                </td>
              </tr>
            ) : (
              prendasFiltradas.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF7F5]/60">
                  <td className="py-2 px-3">
                    <img
                      src={p.imagen}
                      alt={p.nombre}
                      className="w-10 h-10 rounded-lg object-cover border border-[#B89B72]/40"
                    />
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">{p.codigo}</td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold block text-[#4A1525]">{p.nombre}</span>
                    <span className="text-[10px] text-[#2B2627]/60">{p.material}</span>
                  </td>
                  <td className="py-2.5 px-3 font-medium">{p.categoria}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">{p.tallasDisponibles.join(', ')}</td>
                  <td className="py-2.5 px-3 text-[11px]">
                    <div className="space-y-0.5">
                      {p.variantes.map((v) => (
                        <div key={v.color} className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          <span>
                            {v.color} ({v.stock})
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                  {esAdmin && (
                    <td className="py-2.5 px-3 text-right font-mono text-[#2B2627]/60">
                      Bs. {p.precioCompra.toFixed(2)}
                    </td>
                  )}
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-[#7A283A]">
                    Bs. {p.precioVenta.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono">
                    <span
                      className={
                        p.stock <= p.stockMinimo
                          ? 'px-1.5 py-0.5 rounded bg-[#7A283A] text-white font-bold'
                          : 'font-bold'
                      }
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[10px]">
                    {p.activo ? (
                      <span className="rounded-full border border-[#B89B72] px-2 py-0.5 uppercase text-[#4A1525] font-semibold">
                        Activo
                      </span>
                    ) : (
                      <span className="rounded-full border border-neutral-300 text-neutral-500 px-2 py-0.5 uppercase line-through">
                        Baja Lógica
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {p.activo ? (
                        <>
                          {esAdmin ? (
                            <>
                              <button
                                onClick={() => handleOpenEdit(p)}
                                className="px-2.5 py-1 rounded border border-[#B89B72] text-[10px] font-bold uppercase hover:bg-[#FAF7F5] cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => handleSoftDelete(p.id, p.nombre)}
                                className="px-2.5 py-1 rounded bg-[#7A283A] text-white text-[10px] font-bold uppercase hover:bg-[#4A1525] cursor-pointer"
                              >
                                Dar de baja
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-[#2B2627]/40 uppercase">Solo lectura</span>
                          )}
                        </>
                      ) : (
                        esAdmin && (
                          <button
                            onClick={() => handleRestore(p.id)}
                            className="px-2.5 py-1 rounded border border-[#7A283A] text-[#7A283A] uppercase text-[10px] font-bold hover:bg-[#7A283A] hover:text-white cursor-pointer"
                          >
                            Restaurar
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CREAR / EDITAR PRENDA CON SUBIDA DE FOTO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#2B2627]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#B89B72]/50 max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-4 text-xs shadow-xl">
            <div className="border-b border-[#B89B72]/30 pb-2 flex justify-between items-center">
              <span className="font-black uppercase text-sm text-[#4A1525]">
                {editingPrenda ? 'Editar Prenda' : 'Registrar Prenda'}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="font-bold text-sm cursor-pointer">
                ✕
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-[#7A283A] p-2.5 bg-[#FAF7F5] text-[#7A283A] font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3">
              {/* Foto de la Prenda */}
              <div className="rounded-xl border border-[#B89B72]/50 bg-[#FAF7F5] p-3 flex items-center gap-4">
                <img
                  src={resolveImagenUrl(formImagen)}
                  alt="Vista previa de prenda"
                  className="w-16 h-16 rounded-lg object-cover border border-[#B89B72]/60 bg-white shrink-0"
                />
                <div className="flex-1 space-y-1.5 min-w-0">
                  <label className="block font-bold uppercase text-[#4A1525]">
                    Fotografía de la Prenda
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A283A] hover:bg-[#4A1525] text-white font-bold uppercase text-[10px] cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImg ? 'Subiendo foto...' : 'Subir Foto desde PC'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={uploadingImg}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={formImagen}
                    onChange={(e) => setFormImagen(e.target.value)}
                    placeholder="/assets/... o ruta subida"
                    className="w-full p-1.5 rounded bg-white border border-[#B89B72]/50 text-[10px] font-mono focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1">Código</label>
                  <input
                    type="text"
                    required
                    value={formCodigo}
                    onChange={(e) => setFormCodigo(e.target.value)}
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Categoría</label>
                  <select
                    value={formCategoria}
                    onChange={(e) => setFormCategoria(e.target.value as CategoriaPrenda)}
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 bg-white focus:outline-none focus:border-[#7A283A]"
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Nombre de la Prenda</label>
                <input
                  type="text"
                  required
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  placeholder="Ej. Chompa Angora Cuello V"
                  className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Material / Diseño</label>
                <input
                  type="text"
                  value={formMaterial}
                  onChange={(e) => setFormMaterial(e.target.value)}
                  placeholder="Ej. Angora premium, Encaje y perlas..."
                  className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1">Tallas Disponibles</label>
                  <div className="flex gap-1.5 pt-1">
                    {TALLAS.map((t) => {
                      const active = formTallasDisp.includes(t);
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleToggleTalla(t)}
                          className={`px-2.5 py-1.5 rounded border text-[10px] font-bold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#4A1525] text-white border-[#4A1525]'
                              : 'bg-white text-[#2B2627] border-[#B89B72]/60'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Color Principal</label>
                  <input
                    type="text"
                    required
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    placeholder="Ej. Guindo, Lila"
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1">P. Compra (Bs.)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formPrecioCompra}
                    onChange={(e) => setFormPrecioCompra(e.target.value)}
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">P. Venta (Bs.)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formPrecioVenta}
                    onChange={(e) => setFormPrecioVenta(e.target.value)}
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold uppercase mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Alerta Stock Mínimo</label>
                  <input
                    type="number"
                    required
                    value={formStockMinimo}
                    onChange={(e) => setFormStockMinimo(e.target.value)}
                    className="w-full p-2 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
              </div>

              <div className="border-t border-[#B89B72]/30 pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#B89B72] uppercase font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploadingImg}
                  className="px-4 py-2 rounded-lg bg-[#7A283A] text-white hover:bg-[#4A1525] disabled:bg-neutral-300 uppercase font-bold cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE VISTA PREVIA DE INVENTARIO PDF */}
      <PdfPreviewModal
        data={pdfPreviewOpen ? { tipo: 'inventario', prendas } : null}
        onClose={() => setPdfPreviewOpen(false)}
      />
    </div>
  );
};
