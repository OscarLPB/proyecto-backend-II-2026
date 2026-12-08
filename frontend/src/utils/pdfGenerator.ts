import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Venta, Prenda } from '../types';

export const generarNotaVentaPDF = (venta: Venta) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5', // Formato estándar de nota de venta / recibo
  });

  // Encabezado guindo oscuro (#4A1525) de KatuStyle
  doc.setFillColor(74, 21, 37);
  doc.rect(0, 0, 148, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('KATUSTYLE', 10, 11);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Chompas y Poleras — El Alto', 10, 16);
  doc.text('Calle 7 y Jorge Carrasco, El Alto - La Paz, Bolivia | Cel: 76543210', 10, 21);

  // Recuadro de número de nota
  doc.setFillColor(250, 247, 245); // #FAF7F5
  doc.roundedRect(102, 5, 38, 16, 2, 2, 'F');
  doc.setTextColor(43, 38, 39);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('NOTA DE VENTA', 106, 11);
  doc.setFontSize(10);
  doc.setTextColor(122, 40, 58); // #7A283A
  doc.text(venta.numeroNota, 106, 17);

  // Datos de la venta
  doc.setTextColor(43, 38, 39);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');

  doc.text(`Fecha y Hora: ${venta.fecha}`, 10, 33);
  doc.text(`Atendido por: ${venta.vendedor}`, 10, 38);
  doc.text(`Método de Pago: ${venta.metodoPago}`, 10, 43);

  doc.text(`Cliente: ${venta.clienteNombre}`, 80, 33);
  doc.text(`CI / NIT: ${venta.clienteDocumento || 'S/N'}`, 80, 38);

  // Línea divisoria dorado arena (#B89B72)
  doc.setDrawColor(184, 155, 114);
  doc.line(10, 46, 138, 46);

  // Tabla de productos
  const tableData = venta.detalles.map((d) => [
    `${d.nombrePrenda} (${d.talla} - ${d.color})`,
    d.cantidad.toString(),
    `Bs. ${d.precioUnitario.toFixed(2)}`,
    `Bs. ${d.subtotal.toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 49,
    head: [['Prenda / Descripción', 'Cant.', 'P. Unit', 'Subtotal']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [122, 40, 58], // #7A283A
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 15, halign: 'center' },
      2: { cellWidth: 20, halign: 'right' },
      3: { cellWidth: 23, halign: 'right' },
    },
    margin: { left: 10, right: 10 },
  });

  // Total
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(74, 21, 37);
  doc.text(`TOTAL A PAGAR: Bs. ${venta.total.toFixed(2)}`, 75, finalY);

  // Pie de página
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text('¡Gracias por su compra! KatuStyle — Calle 7 y Jorge Carrasco, El Alto.', 25, finalY + 12);
  doc.text('No se aceptan devoluciones después de 48 hrs. Comprobante interno.', 22, finalY + 16);

  // Guardar y descargar
  doc.save(`${venta.numeroNota}_KatuStyle.pdf`);
};

export const generarReporteInventarioPDF = (prendas: Prenda[]) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'letter',
  });

  doc.setFillColor(74, 21, 37);
  doc.rect(0, 0, 280, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('KATUSTYLE — REPORTE DE INVENTARIO DE CHOMPAS Y POLERAS', 14, 13);

  doc.setTextColor(43, 38, 39);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado el: ${new Date().toLocaleString('es-BO')}`, 14, 28);
  doc.text(`Total de modelos registrados: ${prendas.length}`, 210, 28);

  const tableRows = prendas.map((p) => [
    p.codigo,
    p.nombre,
    p.categoria,
    p.material,
    p.tallasDisponibles.join(', '),
    p.variantes.map((v) => `${v.color} (${v.stock})`).join(' / '),
    `Bs. ${p.precioVenta.toFixed(2)}`,
    p.stock.toString(),
    p.activo ? 'Activo' : 'Baja Lógica',
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['Código', 'Prenda', 'Categoría', 'Material / Diseño', 'Tallas', 'Colores y Stock', 'P. Venta', 'Total', 'Estado']],
    body: tableRows,
    headStyles: {
      fillColor: [122, 40, 58],
      textColor: [255, 255, 255],
      fontSize: 8,
    },
    styles: { fontSize: 7.5 },
  });

  doc.save(`Inventario_KatuStyle_${new Date().toISOString().split('T')[0]}.pdf`);
};
