import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { PrendaService } from '../prenda/prenda.service.js';

@Injectable()
export class ReporteService {
  constructor(private readonly prendaService: PrendaService) {}

  async reporteInventario(): Promise<Buffer> {
    const prendas = await this.prendaService.findAllForStaff(true);
    const doc = new PDFDocument({ size: 'letter', margin: 40, layout: 'landscape' });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    const terminado = new Promise<Buffer>((resolve) =>
      doc.on('end', () => resolve(Buffer.concat(chunks))),
    );

    doc.fontSize(18).fillColor('#4A1525').text('KATUSTYLE — REPORTE DE INVENTARIO', { align: 'center' });
    doc.moveDown(0.5);
    doc
      .fontSize(9)
      .fillColor('#2B2627')
      .text(`Generado el: ${new Date().toLocaleString('es-BO')} • Calle 7 y Jorge Carrasco, El Alto`, {
        align: 'right',
      });
    doc.moveDown();

    doc.table({
      columnStyles: [65, '*', 65, 110, 75, 65, 65, 55, 65],
      rowStyles: (i) => {
        if (i === 0) return { backgroundColor: '#7A283A', textColor: '#ffffff' };
        if (i % 2 === 0) return { backgroundColor: '#FAF7F5' };
      },
      data: [
        ['Código', 'Prenda', 'Categoría', 'Material', 'Tallas', 'P. Compra', 'P. Venta', 'Stock', 'Estado'],
        ...prendas.map((p) => [
          p.codigo,
          p.nombre,
          p.categoria?.nombre || '-',
          p.material,
          (p.tallasDisponibles || []).join(', '),
          `Bs. ${Number(p.precioCompra).toFixed(2)}`,
          `Bs. ${Number(p.precioVenta).toFixed(2)}`,
          String(p.stock),
          p.activo ? 'Activo' : 'Baja Lógica',
        ]),
      ],
    });

    doc.end();
    return terminado;
  }
}
