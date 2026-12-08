import type { Role, User } from '../types';

const CLAVE_TOKEN = 'katustyle_jwt_token';

export interface UsuarioSesionJwt {
  idUsuario: number;
  nombre: string;
  usuario: string;
  email: string;
  roles: Role[];
  debeCambiarPassword: boolean;
}

export function guardarToken(token: string) {
  localStorage.setItem(CLAVE_TOKEN, token);
}

export function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN);
}

export function borrarToken() {
  localStorage.removeItem(CLAVE_TOKEN);
}

export function leerUsuarioDesdeToken(): User | null {
  const token = obtenerToken();
  if (!token) return null;

  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));

    if (payload.exp && payload.exp * 1000 < Date.now()) {
      borrarToken();
      return null;
    }

    const role: Role = payload.roles?.includes('ADMIN')
      ? 'ADMIN'
      : payload.roles?.includes('VENDEDOR')
      ? 'VENDEDOR'
      : 'CLIENTE';

    return {
      id: String(payload.idUsuario),
      nombre: payload.nombre || payload.usuario,
      username: payload.usuario,
      email: payload.email,
      role,
      activo: true,
    };
  } catch {
    borrarToken();
    return null;
  }
}
