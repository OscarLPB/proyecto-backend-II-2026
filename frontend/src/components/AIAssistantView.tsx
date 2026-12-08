import React, { useState } from 'react';
import { Bot, Send, User, Sparkles } from 'lucide-react';
import { dataService } from '../services/dataService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  texto: string;
  hora: string;
  fuente?: string;
}

export const AIAssistantView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'bot',
      texto:
        'Hola. Soy KatuBot, el asistente inteligente de KatuStyle conectado en vivo al backend y la base de datos. Puedo analizar stock de chompas y poleras, alertas de reposición, ventas registradas y pedidos pendientes.',
      hora: 'Inicio',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [ultimoMotor, setUltimoMotor] = useState<string>('Backend / PostgreSQL');

  const enviarConsulta = async (textoPregunta: string) => {
    const clean = textoPregunta.trim();
    if (!clean || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      texto: clean,
      hora: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
    };

    const historialPrevio = messages.slice(-6).map((m) => ({
      sender: m.sender,
      texto: m.texto,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const res = await dataService.preguntarAgente(clean, historialPrevio);
      setUltimoMotor(res.fuente === 'gemini' ? `Gemini IA (${res.modelo})` : 'Motor Inteligente BD');

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'bot',
        texto: res.respuesta,
        hora: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
        fuente: res.fuente === 'gemini' ? 'Gemini IA' : 'PostgreSQL BD',
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'bot',
        texto: `No se pudo consultar al asistente: ${(err as Error).message}`,
        hora: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    void enviarConsulta(inputText);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 text-[#2B2627]">
      <div className="border-b border-[#B89B72]/40 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-black uppercase tracking-tight text-[#4A1525]">
            KatuBot — Asistente Inteligente
          </h1>
          <p className="text-xs text-[#2B2627]/60 mt-0.5">
            Consultas en tiempo real sobre stock, chompas, poleras, ventas y reposición.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#B89B72] bg-white text-[10px] font-bold uppercase text-[#7A283A] w-fit">
          <Sparkles className="w-3 h-3" />
          <span>{ultimoMotor}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[10px] uppercase font-bold text-[#7A283A] shrink-0">Sugerencias:</span>
        <button
          onClick={() => void enviarConsulta('¿Qué prendas debemos reponer urgente?')}
          className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF7F5] border border-[#B89B72]/60 text-[#4A1525] text-xs font-bold transition-colors cursor-pointer"
        >
          ¿Qué reponer urgente?
        </button>
        <button
          onClick={() => void enviarConsulta('¿Cuántos pedidos pendientes tenemos y cuánto vendimos?')}
          className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF7F5] border border-[#B89B72]/60 text-[#4A1525] text-xs font-bold transition-colors cursor-pointer"
        >
          Pedidos y ventas reales
        </button>
        <button
          onClick={() => void enviarConsulta('Compara nuestras chompas clásicas vs angora')}
          className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF7F5] border border-[#B89B72]/60 text-[#4A1525] text-xs font-bold transition-colors cursor-pointer"
        >
          Chompas vs Angora
        </button>
        <button
          onClick={() => void enviarConsulta('¿Qué poleras elegantes tenemos disponibles?')}
          className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF7F5] border border-[#B89B72]/60 text-[#4A1525] text-xs font-bold transition-colors cursor-pointer"
        >
          Poleras disponibles
        </button>
      </div>

      <div className="rounded-2xl border border-[#B89B72]/50 bg-white flex flex-col h-[480px] overflow-hidden shadow-xs">
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'bot' && (
                <div className="w-7 h-7 rounded-lg bg-[#7A283A] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-md rounded-2xl p-3 text-xs leading-relaxed whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-[#7A283A] text-white rounded-tr-none'
                    : 'bg-[#FAF7F5] text-[#2B2627] border border-[#B89B72]/40 rounded-tl-none'
                }`}
              >
                {m.texto}
                <div
                  className={`text-[9px] mt-1.5 flex items-center justify-between gap-3 font-mono ${
                    m.sender === 'user' ? 'text-white/70 justify-end' : 'text-[#2B2627]/50'
                  }`}
                >
                  {m.fuente && <span>[{m.fuente}]</span>}
                  <span>{m.hora}</span>
                </div>
              </div>

              {m.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg border border-[#B89B72] bg-white text-[#4A1525] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="text-xs text-[#7A283A] italic font-mono pl-9">
              KatuBot está consultando la base de datos...
            </div>
          )}
        </div>

        <form onSubmit={handleSendMessage} className="p-3 border-t border-[#B89B72]/30 flex items-center gap-2 bg-[#FAF7F5]/40">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Pregunta sobre inventario, ventas, chompas, poleras o reposición..."
            className="flex-1 py-2 px-3 text-xs rounded-lg bg-white border border-[#B89B72]/60 focus:outline-none focus:border-[#7A283A]"
          />
          <button
            type="submit"
            disabled={isTyping}
            className="py-2 px-4 rounded-lg bg-[#7A283A] text-white hover:bg-[#4A1525] disabled:bg-neutral-300 text-xs font-bold uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Consultar</span>
          </button>
        </form>
      </div>
    </div>
  );
};
