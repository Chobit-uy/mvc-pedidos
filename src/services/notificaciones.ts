interface ItemConfirmacion {
  descripcion: string;
  cantidad_solicitada: number;
  disponible_stock: number | null;
  unidad?: string | null;
}

interface DatosConfirmacion {
  cliente_nombre: string;
  items: ItemConfirmacion[];
  notas?: string | null;
}

export function generarMensajeConfirmacion(datos: DatosConfirmacion): string {
  const { cliente_nombre, items, notas } = datos;
  const nombre = cliente_nombre?.split(' ')[0] || 'cliente';

  const disponibles = items.filter(i => i.disponible_stock === 1 || (i.disponible_stock !== null && i.disponible_stock > 0));
  const sinStock   = items.filter(i => i.disponible_stock === 0);

  const lineasOk = disponibles.map(i => {
    const u = i.unidad ? ` ${i.unidad}` : '';
    return `- ${i.cantidad_solicitada}${u} ${i.descripcion} ✓`;
  });

  const lineasSinStock = sinStock.map(i => {
    const u = i.unidad ? ` ${i.unidad}` : '';
    return `- ${i.cantidad_solicitada}${u} ${i.descripcion} ✗ (sin stock)`;
  });

  let msg = `Hola ${nombre}! Tu pedido fue recibido ✓\n\n`;

  if (lineasOk.length > 0) {
    msg += lineasOk.join('\n') + '\n';
  }

  if (lineasSinStock.length > 0) {
    msg += '\nSin stock por el momento:\n' + lineasSinStock.join('\n') + '\n';
    msg += '\nTe avisamos cuando estén disponibles.';
  } else {
    msg += '\nEstará listo en aprox. 2 horas. ¡Gracias!';
  }

  if (notas) {
    msg += `\n\n📝 ${notas}`;
  }

  return msg;
}
