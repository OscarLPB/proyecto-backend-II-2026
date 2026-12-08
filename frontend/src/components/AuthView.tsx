import React, { useState, useEffect, useRef } from 'react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { dataService } from '../services/dataService';
import type { User } from '../types';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
  onLoginSuccess: (user: User) => void;
  onCancel: () => void;
}

const crearCodigoCaptcha = () => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let res = '';
  for (let i = 0; i < 5; i++) {
    res += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return res;
};

export const AuthView: React.FC<AuthViewProps> = ({
  initialMode = 'login',
  onLoginSuccess,
  onCancel,
}) => {
  const useApi = dataService.isApiEnabled();
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [loading, setLoading] = useState(false);

  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState(() => crearCodigoCaptcha());
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const [intentosRestantes, setIntentosRestantes] = useState(3);
  const [bloqueadoHasta, setBloqueadoHasta] = useState<number | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Registro
  const [regNombre, setRegNombre] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  // Recuperación
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [tempCode, setTempCode] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  const generarCaptcha = () => {
    setCaptchaCode(crearCodigoCaptcha());
    setCaptchaInput('');
  };

  const cambiarModo = (nuevoModo: 'login' | 'register' | 'forgot') => {
    setMode(nuevoModo);
    setForgotStep(1);
    setErrorMsg(null);
    setForgotMsg(null);
    setTurnstileToken(null);
    turnstileRef.current?.reset();
  };

  useEffect(() => {
    if (!bloqueadoHasta) return;

    const interval = setInterval(() => {
      const ahora = Date.now();
      const restante = Math.ceil((bloqueadoHasta - ahora) / 1000);
      if (restante <= 0) {
        setBloqueadoHasta(null);
        setSegundosRestantes(0);
        setIntentosRestantes(3);
        setErrorMsg(null);
        generarCaptcha();
        clearInterval(interval);
      } else {
        setSegundosRestantes(restante);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [bloqueadoHasta]);

  const evaluarPassword = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (pass.length === 0) return { nivel: '', barras: 0, color: '' };
    if (score <= 1) return { nivel: 'Débil', barras: 1, color: 'bg-red-600' };
    if (score <= 3) return { nivel: 'Intermedia', barras: 2, color: 'bg-[#B89B72]' };
    return { nivel: 'Fuerte', barras: 3, color: 'bg-[#7A283A]' };
  };

  const fuerza = evaluarPassword(regPassword);
  const fuerzaReset = evaluarPassword(newPass);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (bloqueadoHasta) return;

    if (useApi) {
      if (!turnstileToken) {
        setErrorMsg('Completa la verificación de seguridad Turnstile.');
        return;
      }
    } else if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setErrorMsg('Código de verificación incorrecto.');
      generarCaptcha();
      return;
    }

    setLoading(true);
    try {
      const user = await dataService.login(email, password, turnstileToken || undefined);
      onLoginSuccess(user);
    } catch (err) {
      const msg = (err as Error).message;
      if (useApi) {
        setErrorMsg(msg);
        turnstileRef.current?.reset();
        setTurnstileToken(null);
      } else {
        const nuevos = intentosRestantes - 1;
        setIntentosRestantes(nuevos);
        if (nuevos <= 0) {
          setBloqueadoHasta(Date.now() + 60 * 1000);
          setSegundosRestantes(60);
          setErrorMsg('Acceso bloqueado por seguridad tras 3 intentos fallidos.');
        } else {
          setErrorMsg(`${msg} Le quedan ${nuevos} de 3 intentos.`);
          generarCaptcha();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (fuerza.nivel === 'Débil') {
      setErrorMsg('La contraseña es muy débil. Incluya mayúsculas, números o símbolos.');
      return;
    }
    if (useApi && !turnstileToken) {
      setErrorMsg('Completa la verificación de seguridad Turnstile.');
      return;
    }

    setLoading(true);
    try {
      const nuevoUsuario = await dataService.register(
        regNombre,
        regEmail,
        regPassword,
        turnstileToken || undefined,
      );
      setRegSuccess(true);
      setTimeout(() => {
        onLoginSuccess(nuevoUsuario);
      }, 600);
    } catch (err) {
      setErrorMsg((err as Error).message);
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await dataService.sendRecoveryCode(forgotEmail);
      if (res.codigoDev) {
        setTempCode(res.codigoDev);
        setForgotMsg(`Código de verificación enviado: ${res.codigoDev}`);
      } else {
        setForgotMsg(res.mensaje);
      }
      setForgotStep(2);
    } catch (err) {
      setForgotMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fuerzaReset.nivel === 'Débil' || newPass.length < 8) {
      setForgotMsg('La nueva contraseña debe tener mínimo 8 caracteres e incluir mayúsculas, números o símbolos.');
      return;
    }
    if (!useApi && inputCode.trim() !== tempCode) {
      setForgotMsg('Código de verificación incorrecto.');
      return;
    }
    setLoading(true);
    try {
      await dataService.resetPassword(forgotEmail, inputCode.trim(), newPass);
      setForgotMsg('Contraseña restablecida con éxito. Inicie sesión.');
      setTimeout(() => {
        setMode('login');
        setForgotStep(1);
        setForgotMsg(null);
      }, 1200);
    } catch (err) {
      setForgotMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const cargarDemo = (rol: 'admin' | 'vendedor' | 'cliente') => {
    if (rol === 'admin') {
      setEmail('admin@katustyle.com');
      setPassword('Admin123*');
    } else if (rol === 'vendedor') {
      setEmail('vendedor@katustyle.com');
      setPassword('Ventas2026*');
    } else {
      setEmail('cliente@gmail.com');
      setPassword('Cliente123*');
    }
    setErrorMsg(null);
  };

  return (
    <div className="min-h-[75vh] w-full flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#B89B72]/50 p-6 sm:p-8 space-y-6 shadow-md text-[#2B2627]">
        <div className="border-b border-[#B89B72]/30 pb-4 text-center space-y-2">
          <img src="/assets/logo1.jpeg" alt="KatuStyle" className="h-11 mx-auto object-contain" />
          <h1 className="text-lg font-black tracking-tight text-[#4A1525] uppercase">
            {mode === 'login' ? 'Iniciar Sesión' : mode === 'register' ? 'Registrar Cuenta' : 'Recuperar Cuenta'}
          </h1>
          <p className="text-xs text-[#2B2627]/60">Tienda de Ropa — Calle 7 y Jorge Carrasco, El Alto</p>
        </div>

        {bloqueadoHasta && (
          <div className="rounded-xl border border-[#7A283A] bg-[#7A283A]/10 p-3 text-xs text-[#4A1525] space-y-1">
            <p className="font-bold uppercase">Acceso Bloqueado (3 Intentos Fallidos)</p>
            <p>Por seguridad intente nuevamente en: <strong>{segundosRestantes} segundos</strong></p>
          </div>
        )}

        {errorMsg && !bloqueadoHasta && (
          <div className="rounded-xl border border-[#7A283A]/40 p-3 text-xs text-[#7A283A] bg-[#FAF7F5] font-medium">
            {errorMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[#4A1525] uppercase mb-1">Correo Electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!!bloqueadoHasta}
                placeholder="usuario@correo.com"
                className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A] disabled:bg-[#FAF7F5]"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-[#4A1525] uppercase">Contraseña</label>
                <button
                  type="button"
                  onClick={() => cambiarModo('forgot')}
                  className="text-[11px] underline text-[#7A283A] hover:text-[#4A1525] cursor-pointer"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!!bloqueadoHasta}
                placeholder="••••••••"
                className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A] disabled:bg-[#FAF7F5]"
              />
            </div>

            {useApi ? (
              <div className="flex justify-center py-1">
                <Turnstile
                  ref={turnstileRef}
                  siteKey={siteKey}
                  onSuccess={setTurnstileToken}
                  onExpire={() => setTurnstileToken(null)}
                  onError={() => setTurnstileToken(null)}
                />
              </div>
            ) : (
              <div className="rounded-xl border border-[#B89B72]/50 p-3 space-y-2 bg-[#FAF7F5]">
                <div className="flex justify-between items-center">
                  <span className="font-bold uppercase text-[#4A1525]">Verificación CAPTCHA</span>
                  <button
                    type="button"
                    onClick={generarCaptcha}
                    className="text-[11px] underline text-[#7A283A] hover:text-[#4A1525] cursor-pointer"
                  >
                    Cambiar código
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="rounded-lg border border-[#7A283A]/40 bg-white px-4 py-2 font-mono font-bold tracking-widest text-base text-[#7A283A] select-none line-through">
                    {captchaCode}
                  </div>
                  <input
                    type="text"
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    disabled={!!bloqueadoHasta}
                    placeholder="Escriba el código"
                    className="flex-1 p-2 rounded-lg border border-[#B89B72]/60 bg-white uppercase font-mono text-center focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
              </div>
            )}

            {!useApi && (
              <div className="flex justify-between text-[11px] text-[#2B2627]/70">
                <span>Intentos restantes:</span>
                <span className="font-bold text-[#7A283A]">{intentosRestantes} de 3</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !!bloqueadoHasta || (useApi && !turnstileToken)}
              className="w-full py-2.5 rounded-xl bg-[#7A283A] text-white font-bold uppercase hover:bg-[#4A1525] disabled:bg-neutral-300 disabled:text-neutral-500 transition-colors cursor-pointer"
            >
              {loading ? 'Verificando...' : bloqueadoHasta ? 'Bloqueado' : 'Ingresar'}
            </button>

            <div className="border-t border-[#B89B72]/30 pt-3 flex justify-between items-center">
              <button
                type="button"
                onClick={onCancel}
                className="text-[#2B2627]/70 underline hover:text-[#7A283A] cursor-pointer"
              >
                Volver a la tienda
              </button>
              <button
                type="button"
                onClick={() => cambiarModo('register')}
                className="font-bold underline text-[#7A283A] hover:text-[#4A1525] cursor-pointer"
              >
                Crear una cuenta
              </button>
            </div>

            <div className="rounded-xl border border-[#B89B72]/40 p-2.5 bg-[#FAF7F5] text-[10px] space-y-1">
              <p className="font-bold text-[#4A1525] uppercase">Cuentas de acceso rápido:</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => cargarDemo('admin')} className="underline text-[#7A283A] font-semibold cursor-pointer">
                  Admin
                </button>
                <span>•</span>
                <button type="button" onClick={() => cargarDemo('vendedor')} className="underline text-[#7A283A] font-semibold cursor-pointer">
                  Vendedor
                </button>
                <span>•</span>
                <button type="button" onClick={() => cargarDemo('cliente')} className="underline text-[#7A283A] font-semibold cursor-pointer">
                  Cliente
                </button>
              </div>
            </div>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4 text-xs">
            {regSuccess && (
              <div className="rounded-lg border border-[#7A283A] p-2.5 bg-[#FAF7F5] text-[#4A1525] font-bold">
                ¡Cuenta registrada con éxito! Ingresando...
              </div>
            )}

            <div>
              <label className="block font-bold text-[#4A1525] uppercase mb-1">Nombre Completo</label>
              <input
                type="text"
                required
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                placeholder="Ej. Sonia Mamani"
                className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#4A1525] uppercase mb-1">Correo Electrónico</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="sonia@gmail.com"
                className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#4A1525] uppercase mb-1">Contraseña</label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
              />

              {regPassword.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span>Seguridad de contraseña:</span>
                    <span className="font-bold text-[#4A1525]">{fuerza.nivel}</span>
                  </div>
                  <div className="flex gap-1 h-1.5 w-full bg-[#FAF7F5] rounded overflow-hidden">
                    <div className={`h-full transition-all ${fuerza.barras >= 1 ? `${fuerza.color} w-1/3` : 'w-0'}`} />
                    <div className={`h-full transition-all ${fuerza.barras >= 2 ? `${fuerza.color} w-1/3` : 'w-0'}`} />
                    <div className={`h-full transition-all ${fuerza.barras === 3 ? `${fuerza.color} w-1/3` : 'w-0'}`} />
                  </div>
                  <p className="text-[10px] text-[#2B2627]/60">
                    Mínimo 8 caracteres, mayúscula, número y símbolo.
                  </p>
                </div>
              )}
            </div>

            {useApi && (
              <div className="flex justify-center py-1">
                <Turnstile
                  ref={turnstileRef}
                  siteKey={siteKey}
                  onSuccess={setTurnstileToken}
                  onExpire={() => setTurnstileToken(null)}
                  onError={() => setTurnstileToken(null)}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (useApi && !turnstileToken)}
              className="w-full py-2.5 rounded-xl bg-[#7A283A] text-white font-bold uppercase hover:bg-[#4A1525] disabled:bg-neutral-300 transition-colors cursor-pointer"
            >
              {loading ? 'Registrando...' : 'Registrarse'}
            </button>

            <div className="border-t border-[#B89B72]/30 pt-3 text-center">
              <button
                type="button"
                onClick={() => cambiarModo('login')}
                className="font-bold underline text-[#7A283A] cursor-pointer"
              >
                ¿Ya tienes una cuenta? Iniciar Sesión
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <div className="space-y-4 text-xs">
            {forgotMsg && (
              <div className="rounded-lg border border-[#B89B72] p-2.5 bg-[#FAF7F5] font-mono text-[#4A1525]">
                {forgotMsg}
              </div>
            )}

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotRequest} className="space-y-3">
                <p className="text-[#2B2627]/70">
                  Ingrese su correo electrónico para recibir un código de verificación.
                </p>
                <div>
                  <label className="block font-bold text-[#4A1525] uppercase mb-1">Correo Electrónico</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#7A283A] text-white font-bold uppercase hover:bg-[#4A1525] cursor-pointer"
                >
                  {loading ? 'Enviando...' : 'Solicitar Código'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPass} className="space-y-3">
                <div>
                  <label className="block font-bold text-[#4A1525] uppercase mb-1">Código de 6 dígitos</label>
                  <input
                    type="text"
                    required
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 font-mono text-center focus:outline-none focus:border-[#7A283A]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4A1525] uppercase mb-1">Nueva Contraseña</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full p-2.5 rounded-lg border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
                  />
                  {newPass.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span>Seguridad de contraseña:</span>
                        <span className="font-bold text-[#4A1525]">{fuerzaReset.nivel}</span>
                      </div>
                      <div className="flex gap-1 h-1.5 w-full bg-[#FAF7F5] rounded overflow-hidden">
                        <div className={`h-full transition-all ${fuerzaReset.barras >= 1 ? `${fuerzaReset.color} w-1/3` : 'w-0'}`} />
                        <div className={`h-full transition-all ${fuerzaReset.barras >= 2 ? `${fuerzaReset.color} w-1/3` : 'w-0'}`} />
                        <div className={`h-full transition-all ${fuerzaReset.barras === 3 ? `${fuerzaReset.color} w-1/3` : 'w-0'}`} />
                      </div>
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#7A283A] text-white font-bold uppercase hover:bg-[#4A1525] cursor-pointer"
                >
                  {loading ? 'Guardando...' : 'Restablecer Contraseña'}
                </button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="text-[11px] underline text-[#2B2627]/70 hover:text-[#7A283A] cursor-pointer"
                  >
                    Solicitar un nuevo código
                  </button>
                </div>
              </form>
            )}

            <div className="border-t border-[#B89B72]/30 pt-3 text-center">
              <button
                type="button"
                onClick={() => cambiarModo('login')}
                className="underline text-[#7A283A] cursor-pointer"
              >
                Volver a Iniciar Sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
