import { describe, expect, it } from 'vitest';
import { detectarNavegador, limpiarIp } from './acceso.utils.js';

describe('acceso.utils', () => {
  it('limpia prefijo IPv6 mapeado a IPv4 y loopback', () => {
    expect(limpiarIp('::1')).toBe('127.0.0.1');
    expect(limpiarIp('::ffff:190.129.84.12')).toBe('190.129.84.12');
    expect(limpiarIp(undefined)).toBe('127.0.0.1');
  });

  it('detecta navegadores principales desde User-Agent', () => {
    expect(detectarNavegador('Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36')).toBe('Chrome');
    expect(detectarNavegador('Mozilla/5.0 Firefox/132.0')).toBe('Firefox');
    expect(detectarNavegador('Mozilla/5.0 Chrome/131.0.0.0 Edg/131.0.0.0')).toBe('Edge');
    expect(detectarNavegador(undefined)).toBe('Desconocido');
  });
});
