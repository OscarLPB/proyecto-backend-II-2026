import { api } from './cliente';
import { borrarToken, guardarToken } from './token';
import type { Role, User } from '../types';

interface RespuestaAuth {
  token: string;
  idUsuario: number;
  nombre: string;
  usuario: string;
  email: string;
  roles: Role[];
}

function mapUser(data: RespuestaAuth): User {
  const role: Role = data.roles.includes('ADMIN')
    ? 'ADMIN'
    : data.roles.includes('VENDEDOR')
    ? 'VENDEDOR'
    : 'CLIENTE';

  return {
    id: String(data.idUsuario),
    nombre: data.nombre || data.usuario,
    username: data.usuario,
    email: data.email,
    role,
    activo: true,
  };
}

export async function loginApi(email: string, password: string, turnstileToken: string): Promise<User> {
  borrarToken();
  const { data } = await api.post<RespuestaAuth>(
    '/auth/login',
    { email, password },
    { headers: { 'cf-turnstile-response': turnstileToken } },
  );
  guardarToken(data.token);
  return mapUser(data);
}

export async function registerApi(
  nombre: string,
  email: string,
  password: string,
  turnstileToken: string,
): Promise<User> {
  const { data } = await api.post<RespuestaAuth>(
    '/auth/register',
    { nombre, email, password },
    { headers: { 'cf-turnstile-response': turnstileToken } },
  );
  guardarToken(data.token);
  return mapUser(data);
}

export async function logoutApi(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } finally {
    borrarToken();
  }
}

export async function sendRecoveryCodeApi(email: string): Promise<{ mensaje: string; codigoDev?: string }> {
  const { data } = await api.post('/auth/send-recovery-code', { email });
  return data;
}

export async function resetPasswordApi(email: string, codigo: string, newPassword: string): Promise<void> {
  await api.post('/auth/reset-password', { email, codigo, newPassword });
}
