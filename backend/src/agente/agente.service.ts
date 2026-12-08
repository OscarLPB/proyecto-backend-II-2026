import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrendaService } from '../prenda/prenda.service.js';
import { VentaService } from '../venta/venta.service.js';
import { PedidoService } from '../pedido/pedido.service.js';
import type { MensajeHistorialDto } from './dto/preguntar-agente.dto.js';
import { EstadoPedido } from '../pedido/entities/pedido.entity.js';

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

@Injectable()
export class AgenteService {
  private readonly logger = new Logger(AgenteService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prendaService: PrendaService,
    private readonly ventaService: VentaService,
    private readonly pedidoService: PedidoService,
  ) {}

  async responder(params: {
    pregunta: string;
    historial?: MensajeHistorialDto[];
    esAdmin: boolean;
    nombreUsuario: string;
  }) {
    const [prendas, ventas, pedidos] = await Promise.all([
      this.prendaService.findAllForStaff(params.esAdmin),
      this.ventaService.findAll(),
      this.pedidoService.findAll(),
    ]);

    const activas = prendas.filter((p) => p.activo);
    const criticas = activas.filter((p) => p.stock <= p.stockMinimo);
    const pedidosPendientes = pedidos.filter((p) => p.estado === EstadoPedido.PENDIENTE);
    const totalVentas = ventas.reduce((sum, v) => sum + Number(v.total), 0);

    const apiKey = this.config.get<string>('GEMINI_API_KEY')?.trim();
    const modelo = this.config.get<string>('GEMINI_MODEL') || 'gemini-3.5-flash-lite';

    if (apiKey) {
      try {
        const respuesta = await this.consultarGemini({
          apiKey,
          modelo,
          pregunta: params.pregunta,
          historial: params.historial,
          nombreUsuario: params.nombreUsuario,
          esAdmin: params.esAdmin,
          activas,
          criticas,
          totalVentas,
          cantVentas: ventas.length,
          pedidosPendientesCount: pedidosPendientes.length,
        });
        if (respuesta) {
          return {
            respuesta,
            fuente: 'gemini' as const,
            modelo,
          };
        }
      } catch (err) {
        this.logger.warn(`Fallo llamada a Gemini (${(err as Error).message}); usando motor de BD.`);
      }
    }

    const respuestaLocal = this.procesarConReglasBD({
      pregunta: params.pregunta,
      esAdmin: params.esAdmin,
      activas,
      criticas,
      totalVentas,
      cantVentas: ventas.length,
      pedidosPendientes,
    });

    return {
      respuesta: respuestaLocal,
      fuente: 'reglas-bd' as const,
      modelo: 'katustyle-postgres',
    };
  }

  private async consultarGemini(ctx: {
    apiKey: string;
    modelo: string;
    pregunta: string;
    historial?: MensajeHistorialDto[];
    nombreUsuario: string;
    esAdmin: boolean;
    activas: any[];
    criticas: any[];
    totalVentas: number;
    cantVentas: number;
    pedidosPendientesCount: number;
  }): Promise<string | null> {
    const catalogoResumen = ctx.activas
      .map((p) => {
        const vars = (p.variantes || []).map((v: any) => `${v.color}:${v.stock}`).join(', ');
        const costo = ctx.esAdmin ? ` | Compra Bs.${p.precioCompra}` : '';
        return `- [${p.codigo}] ${p.nombre} (${p.categoria?.nombre || ''}, ${p.material}) | Tallas: ${(p.tallasDisponibles || []).join('/')} | Venta: Bs.${p.precioVenta}${costo} | Stock total: ${p.stock} (Mín ${p.stockMinimo}) | Colores: ${vars}`;
      })
      .join('\n');

    const systemPrompt = [
      'Eres KatuBot, asistente inteligente oficial de la tienda de ropa KatuStyle (Calle 7 y Jorge Carrasco, El Alto, Bolivia).',
      `Estás conversando con ${ctx.nombreUsuario} (Rol: ${ctx.esAdmin ? 'ADMINISTRADOR' : 'VENDEDOR'}).`,
      'Responde en español claro, directo y amable (máximo 180 palabras). Usa ÚNICAMENTE los datos reales adjuntos; no inventes precios, tallas ni colores. Usa texto plano limpio sin Markdown (no uses ** ni ###), con viñetas simples (•).',
      ctx.esAdmin
        ? 'Puedes mencionar costos de compra y márgenes porque el usuario es ADMINISTRADOR.'
        : 'NUNCA reveles costos de compra ni márgenes internos porque el usuario es VENDEDOR.',
      '',
      `RESUMEN OPERATIVO ACTUAL: Ventas emitidas=${ctx.cantVentas} (Bs. ${ctx.totalVentas.toFixed(2)}), Pedidos online pendientes=${ctx.pedidosPendientesCount}, Alertas stock bajo=${ctx.criticas.length}.`,
      'INVENTARIO ACTIVO EN POSTGRESQL:',
      catalogoResumen,
    ].join('\n');

    const contents = [
      ...(ctx.historial || []).slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.texto }],
      })),
      { role: 'user', parts: [{ text: ctx.pregunta }] },
    ];

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${ctx.modelo}:generateContent?key=${ctx.apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as GeminiApiResponse;
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  }

  private procesarConReglasBD(ctx: {
    pregunta: string;
    esAdmin: boolean;
    activas: any[];
    criticas: any[];
    totalVentas: number;
    cantVentas: number;
    pedidosPendientes: any[];
  }): string {
    const q = ctx.pregunta.toLowerCase();

    if (q.includes('stock bajo') || q.includes('reponer') || q.includes('urgente') || q.includes('agotando')) {
      if (ctx.criticas.length === 0) {
        return 'Todo el inventario de chompas y poleras en PostgreSQL está por encima del stock mínimo.';
      }
      return `Prendas prioritarias para reponer en tienda:\n${ctx.criticas
        .map(
          (p) =>
            `• ${p.nombre} [${p.codigo}]: quedan ${p.stock} u. (mínimo ${p.stockMinimo}) — ${(p.variantes || []).map((v: any) => `${v.color}: ${v.stock}`).join(', ')}`,
        )
        .join('\n')}`;
    }

    if (q.includes('pedido') || q.includes('venta') || q.includes('vendimo') || q.includes('ingreso') || q.includes('resumen')) {
      const detallePedidos =
        ctx.pedidosPendientes.length > 0
          ? `\nPendientes por despachar:\n${ctx.pedidosPendientes
              .slice(0, 5)
              .map((ped) => `• ${ped.numeroPedido} — ${ped.clienteNombre} (Bs. ${Number(ped.total).toFixed(2)})`)
              .join('\n')}`
          : '\nNo hay pedidos web pendientes por despachar.';
      return `Estado comercial real en base de datos:\n• Notas de venta emitidas: ${ctx.cantVentas} (Total recaudado: Bs. ${ctx.totalVentas.toFixed(2)})\n• Pedidos online pendientes: ${ctx.pedidosPendientes.length}${detallePedidos}`;
    }

    if (q.includes('chompa') || q.includes('angora') || q.includes('trenza') || q.includes('jaspeada')) {
      const chompas = ctx.activas.filter((p) => p.categoria?.nombre === 'Chompas');
      return `Chompas activas en PostgreSQL (${chompas.length} modelos):\n${chompas
        .map((c) => {
          const margen = ctx.esAdmin ? ` | Compra Bs.${c.precioCompra}` : '';
          return `• ${c.nombre} [${c.material}] — Tallas ${(c.tallasDisponibles || []).join('/')}: Venta Bs. ${Number(c.precioVenta).toFixed(2)}${margen} (${(c.variantes || []).map((v: any) => `${v.color}: ${v.stock}`).join(', ')})`;
        })
        .join('\n')}`;
    }

    if (
      q.includes('polera') ||
      q.includes('encaje') ||
      q.includes('guipur') ||
      q.includes('pedrer') ||
      q.includes('perla') ||
      q.includes('elegante')
    ) {
      const poleras = ctx.activas.filter((p) => p.categoria?.nombre === 'Poleras');
      return `Poleras activas en PostgreSQL (${poleras.length} modelos):\n${poleras
        .map(
          (p) =>
            `• ${p.nombre} [${p.material}] — Tallas ${(p.tallasDisponibles || []).join('/')}: Bs. ${Number(p.precioVenta).toFixed(2)} (${(p.variantes || []).map((v: any) => `${v.color}: ${v.stock}`).join(', ')})`,
        )
        .join('\n')}`;
    }

    if (q.includes('talla') || q.includes('estandar') || q.includes('estándar')) {
      const talla = q.includes(' l') || q.endsWith('l') ? 'L' : q.includes(' m') || q.endsWith('m') ? 'M' : 'Estándar';
      const filtradas = ctx.activas.filter((p) => (p.tallasDisponibles || []).includes(talla));
      return `Modelos disponibles en talla ${talla}:\n${filtradas
        .map((p) => `• ${p.nombre} (${p.categoria?.nombre}): Bs. ${Number(p.precioVenta).toFixed(2)} — Stock total ${p.stock}`)
        .join('\n')}`;
    }

    const totalUnidades = ctx.activas.reduce((s, p) => s + Number(p.stock), 0);
    return (
      `Inventario en PostgreSQL: ${totalUnidades} prendas físicas en ${ctx.activas.length} modelos activos.\n` +
      'Puedes preguntarme por:\n' +
      '• "¿Qué prendas debemos reponer urgente?"\n' +
      '• "¿Cuántos pedidos pendientes tenemos y cuánto vendimos?"\n' +
      '• "Compara nuestras chompas clásicas vs angora"\n' +
      '• "¿Qué poleras tenemos disponibles?"'
    );
  }
}
