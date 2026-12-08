import React, { useEffect, useState } from 'react';
import { Search, Filter, RotateCcw, Globe, Monitor } from 'lucide-react';
import { dataService } from '../services/dataService';
import type { AccessLog } from '../types';

export const AuditLogsView: React.FC = () => {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [filtroEvento, setFiltroEvento] = useState<string>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  const reloadLogs = async () => {
    try {
      const lista = await dataService.getLogs();
      setLogs(lista);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    dataService.getLogs().then(setLogs).catch(console.error);
  }, []);

  const getEventoBadge = (evento: AccessLog['evento']) => {
    switch (evento) {
      case 'INGRESO_EXITOSO':
        return (
          <span className="inline-block px-2 py-0.5 rounded-full border border-[#7A283A] bg-[#7A283A] text-white text-[10px] font-bold uppercase font-mono">
            Ingreso Exitoso
          </span>
        );
      case 'INTENTO_FALLIDO':
        return (
          <span className="inline-block px-2 py-0.5 rounded-full border border-[#B89B72] bg-[#FAF7F5] text-[#4A1525] text-[10px] font-bold uppercase font-mono">
            Intento Fallido
          </span>
        );
      case 'BLOQUEO_SEGURIDAD':
        return (
          <span className="inline-block px-2 py-0.5 rounded-full border border-[#4A1525] bg-[#4A1525] text-white text-[10px] font-black uppercase font-mono">
            Bloqueo (3 Intentos)
          </span>
        );
      case 'SALIDA_SISTEMA':
        return (
          <span className="inline-block px-2 py-0.5 rounded-full border border-[#B89B72]/60 text-[#2B2627]/70 text-[10px] uppercase font-mono">
            Salida (Logout)
          </span>
        );
      case 'RECUPERACION_CLAVE':
        return (
          <span className="inline-block px-2 py-0.5 rounded-full border border-[#B89B72] text-[#7A283A] text-[10px] uppercase font-mono font-semibold">
            Token Recuperación
          </span>
        );
      default:
        return null;
    }
  };

  const logsFiltrados = logs.filter((log) => {
    const coincideEvento = filtroEvento === 'TODOS' || log.evento === filtroEvento;
    const coincideTexto =
      log.usuario.toLowerCase().includes(busqueda.toLowerCase()) ||
      log.ip.toLowerCase().includes(busqueda.toLowerCase()) ||
      log.browser.toLowerCase().includes(busqueda.toLowerCase());
    return coincideEvento && coincideTexto;
  });

  return (
    <div className="space-y-6 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">
            Registro de Accesos y Auditoría
          </h1>
          <p className="text-xs text-[#2B2627]/60 mt-0.5">
            Monitoreo en tiempo real de ingresos, salidas, bloqueos de seguridad, IP y navegador.
          </p>
        </div>

        <button
          onClick={() => void reloadLogs()}
          className="flex items-center gap-1.5 py-2 px-3 rounded-lg border border-[#7A283A] text-[#7A283A] hover:bg-[#7A283A] hover:text-white text-xs font-bold uppercase transition-colors w-fit cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Actualizar Logs</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#7A283A]" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por usuario, dirección IP o navegador..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
          />
        </div>

        <div className="relative">
          <Filter className="w-4 h-4 absolute left-3 top-2.5 text-[#7A283A]" />
          <select
            value={filtroEvento}
            onChange={(e) => setFiltroEvento(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A] uppercase font-mono"
          >
            <option value="TODOS">Todos los eventos</option>
            <option value="INGRESO_EXITOSO">Ingreso Exitoso</option>
            <option value="INTENTO_FALLIDO">Intento Fallido</option>
            <option value="BLOQUEO_SEGURIDAD">Bloqueo de Seguridad (3 intentos)</option>
            <option value="RECUPERACION_CLAVE">Recuperación de Contraseña</option>
            <option value="SALIDA_SISTEMA">Salida del Sistema</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-[#B89B72]/40 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F5] border-b border-[#B89B72]/40 text-[#4A1525] font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-3">Fecha y Hora</th>
                <th className="py-3 px-3">Usuario</th>
                <th className="py-3 px-3">Evento de Seguridad</th>
                <th className="py-3 px-3">Dirección IP</th>
                <th className="py-3 px-3">Navegador / Dispositivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89B72]/20 font-mono">
              {logsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#2B2627]/40 font-sans">
                    No se encontraron registros de auditoría.
                  </td>
                </tr>
              ) : (
                logsFiltrados.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF7F5]/60 transition-colors">
                    <td className="py-2.5 px-3 text-[#2B2627]/70 whitespace-nowrap">{log.fechaHora}</td>
                    <td className="py-2.5 px-3 font-bold text-[#4A1525] font-sans">{log.usuario}</td>
                    <td className="py-2.5 px-3 font-sans">{getEventoBadge(log.evento)}</td>
                    <td className="py-2.5 px-3 text-[#2B2627]/80">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#B89B72] shrink-0" />
                        <span>{log.ip}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[#2B2627]/80 font-sans">
                      <div className="flex items-center gap-1.5">
                        <Monitor className="w-3.5 h-3.5 text-[#7A283A] shrink-0" />
                        <span className="truncate max-w-xs">{log.browser}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
