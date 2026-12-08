import React from 'react';
import { ArrowRight, ShoppingBag, MapPin, Sparkles, Clock } from 'lucide-react';

interface HomeViewProps {
  onGoToCatalog: () => void;
  onGoToLogin?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onGoToCatalog, onGoToLogin }) => {
  return (
    <div className="space-y-10 text-[#2B2627] max-w-7xl mx-auto py-2">
      {/* SECCIÓN HERO */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl border border-[#B89B72]/40 p-6 sm:p-10 bg-white shadow-sm">
        {/* Columna Izquierda (5 de 12 columnas) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#B89B72] text-[11px] font-bold uppercase tracking-wider bg-[#FAF7F5] text-[#7A283A]">
            <span>Colección 2026 • El Alto</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08] text-[#4A1525]">
            Chompas y poleras con estilo propio
          </h1>

          {/* Descripción corta de la tienda */}
          <p className="text-sm font-semibold text-[#2B2627] leading-relaxed border-l-3 border-[#7A283A] pl-3">
            Tienda de ropa en El Alto (Calle 7 y Jorge Carrasco). Chompas de angora o tejido clásico y poleras con encaje, guipur y pedrería en tallas Estándar, M y L.
          </p>

          <p className="text-xs text-[#2B2627]/70 leading-relaxed">
            Encuentra prendas abrigadoras para el clima alteño y poleras con detalles delicados para cada ocasión. Consulta colores disponibles y reserva tu pedido directo para recoger en tienda.
          </p>

          {/* Botones de Acción */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onGoToCatalog}
              className="px-6 py-3.5 rounded-xl bg-[#7A283A] text-white hover:bg-[#4A1525] text-xs sm:text-sm font-bold uppercase flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#B89B72]" />
              <span>Comprar / Ver Catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onGoToLogin && (
              <button
                onClick={onGoToLogin}
                className="px-5 py-3.5 rounded-xl border border-[#B89B72] text-[#7A283A] hover:bg-[#FAF7F5] text-xs sm:text-sm font-bold uppercase transition-colors cursor-pointer"
              >
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>

        {/* Columna Derecha (7 de 12 columnas = ~59%): Vitrina real con prendas del catálogo */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#B89B72]/50 bg-[#FAF7F5] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#B89B72]/30 pb-2.5 text-[11px] font-bold uppercase text-[#7A283A]">
              <div className="flex items-center gap-2">
                <img src="/assets/logo2.jpeg" alt="KatuStyle" className="w-5 h-5 rounded object-contain" />
                <span>Destacados de Temporada</span>
              </div>
              <span className="text-[#2B2627]/60 font-medium">24 variantes en color</span>
            </div>

            {/* Mosaico real de 4 fotos seleccionadas */}
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={onGoToCatalog}
                className="group cursor-pointer bg-white rounded-xl border border-[#B89B72]/30 overflow-hidden shadow-xs hover:border-[#7A283A] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F5]">
                  <img
                    src="/assets/chompas/01_chompa_trenzas_guindo.jpg"
                    alt="Chompa Trenzas Guindo"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-[#2B2627] block truncate">Chompa Trenzas</span>
                    <span className="text-[10px] text-[#2B2627]/60">Guindo / Azul Marino</span>
                  </div>
                  <span className="font-bold text-[#7A283A] whitespace-nowrap">Bs. 110</span>
                </div>
              </div>

              <div
                onClick={onGoToCatalog}
                className="group cursor-pointer bg-white rounded-xl border border-[#B89B72]/30 overflow-hidden shadow-xs hover:border-[#7A283A] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F5]">
                  <img
                    src="/assets/chompas/07_chompa_angora_cuello_v_gris_carbon.jpg"
                    alt="Chompa Angora Cuello V"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-[#2B2627] block truncate">Chompa Angora V</span>
                    <span className="text-[10px] text-[#2B2627]/60">Gris Carbón / Café</span>
                  </div>
                  <span className="font-bold text-[#7A283A] whitespace-nowrap">Bs. 160</span>
                </div>
              </div>

              <div
                onClick={onGoToCatalog}
                className="group cursor-pointer bg-white rounded-xl border border-[#B89B72]/30 overflow-hidden shadow-xs hover:border-[#7A283A] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F5]">
                  <img
                    src="/assets/poleras/11_polera_pedreria_fucsia.jpg"
                    alt="Polera Pedrería Fucsia"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-[#2B2627] block truncate">Polera Pedrería</span>
                    <span className="text-[10px] text-[#2B2627]/60">Fucsia / Azul Rey</span>
                  </div>
                  <span className="font-bold text-[#7A283A] whitespace-nowrap">Bs. 130</span>
                </div>
              </div>

              <div
                onClick={onGoToCatalog}
                className="group cursor-pointer bg-white rounded-xl border border-[#B89B72]/30 overflow-hidden shadow-xs hover:border-[#7A283A] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF7F5]">
                  <img
                    src="/assets/poleras/01_polera_encaje_v_lila.jpg"
                    alt="Polera Encaje Cuello V"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-[#2B2627] block truncate">Polera Encaje V</span>
                    <span className="text-[10px] text-[#2B2627]/60">Lila / Azul Marino</span>
                  </div>
                  <span className="font-bold text-[#7A283A] whitespace-nowrap">Bs. 75</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN INFERIOR DE 3 BLOQUES */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-xl border border-[#B89B72]/40 p-5 bg-white space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-[#7A283A]">
            <MapPin className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-black uppercase tracking-wider">Ubicación en El Alto</h3>
          </div>
          <p className="text-xs font-bold text-[#2B2627]">
            Tienda física céntrica en Calle 7 y Jorge Carrasco, El Alto.
          </p>
          <p className="text-[11px] text-[#2B2627]/70 leading-relaxed">
            Visítanos para probarte tu prenda ideal o retira tus reservas hechas por internet de forma rápida en mostrador.
          </p>
        </div>

        <div className="rounded-xl border border-[#B89B72]/40 p-5 bg-white space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-[#7A283A]">
            <Sparkles className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-black uppercase tracking-wider">Chompas y Poleras Reales</h3>
          </div>
          <p className="text-xs font-bold text-[#2B2627]">
            Modelos desde Bs. 65 en poleras y Bs. 100 en chompas.
          </p>
          <p className="text-[11px] text-[#2B2627]/70 leading-relaxed">
            Desde tejido acrílico clásico hasta chompas de angora, y poleras con encaje, guipur, perlas o pedrería en tallas Estándar, M y L.
          </p>
        </div>

        <div className="rounded-xl border border-[#B89B72]/40 p-5 bg-white space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-[#7A283A]">
            <Clock className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-black uppercase tracking-wider">Reserva y Recojo Directo</h3>
          </div>
          <p className="text-xs font-bold text-[#2B2627]">
            Elige color, talla y arma tu pedido online.
          </p>
          <p className="text-[11px] text-[#2B2627]/70 leading-relaxed">
            Cada modelo cuenta con 2 variantes de color fotografiadas para que veas exactamente la prenda antes de reservarla.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#B89B72]/40 pt-6 pb-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#2B2627]/70 gap-3">
        <div className="flex items-center gap-3">
          <img src="/assets/logo2.jpeg" alt="KatuStyle" className="w-7 h-7 rounded object-contain border border-[#B89B72]/40 bg-white" />
          <div>
            <span className="font-bold uppercase text-[#4A1525]">KATUSTYLE</span> — Comercio Minorista de Ropa
            <div className="text-[10px]">Calle 7 y Jorge Carrasco, El Alto • Horario: Lun - Dom 08:00 - 20:00</div>
          </div>
        </div>
        <div className="text-[10px] font-medium text-[#7A283A]">
          KatuStyle El Alto • © 2026
        </div>
      </footer>
    </div>
  );
};
