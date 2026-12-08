export function limpiarIp(rawIp?: string): string {
  if (!rawIp) return '127.0.0.1';
  if (rawIp === '::1') return '127.0.0.1';
  return rawIp.replace(/^::ffff:/, '');
}

export function detectarNavegador(userAgent?: string): string {
  if (!userAgent) return 'Desconocido';
  if (userAgent.includes('Edg/')) return 'Edge';
  if (userAgent.includes('Chrome/') && !userAgent.includes('Chromium')) return 'Chrome';
  if (userAgent.includes('Firefox/')) return 'Firefox';
  if (userAgent.includes('Safari/') && !userAgent.includes('Chrome/')) return 'Safari';
  return userAgent.slice(0, 30);
}
