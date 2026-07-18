import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, Loader2, Sparkles, HelpCircle, X } from "lucide-react";

interface Message {
  sender: "user" | "sofia";
  text: string;
}

export default function AITutorChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "sofia",
      text: "¡Hola! Soy Sofía, tu tutora de lógica y matemática. ¿Tienes alguna duda con las lecciones, tablas de verdad, diagramas de Venn o alguna demostración matemática formal? Pregúntame con toda libertad.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/ask-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userText,
          context: "Estudiante de curso de Lógica y Matemática.",
        }),
      });

      if (!res.ok) {
        throw new Error("No se pudo obtener respuesta de Sofía.");
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { sender: "sofia", text: data.answer }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "sofia",
          text: "Lo siento, tuve un problema de conexión al intentar responder. Verifica que tengas tu API Key de Gemini configurada.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadPresetQuestion = (q: string) => {
    setInput(q);
  };

  return (
    <div className="bg-white border border-[#1A1A1B] rounded-none shadow-[5px_5px_0px_0px_#1A1A1B] flex flex-col h-[520px]" id="ai-tutor-chat">
      {/* Chat Header */}
      <div className="p-4 border-b border-[#1A1A1B] bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-[#1A1A1B] text-white p-1.5 rounded-none border border-[#1A1A1B]">
            <Bot className="w-4 h-4 text-[#4DABF7]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wide">Sofía: Tutora de IA</h4>
            <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-none bg-emerald-500 animate-pulse"></span>
              En línea y lista para razonar
            </p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-[#4DABF7]" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F9FA] select-text">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2.5 ${m.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
            <div className={`w-6 h-6 rounded-none border shrink-0 flex items-center justify-center text-xs font-bold ${m.sender === "user" ? "bg-[#4DABF7] border-[#1A1A1B] text-[#1A1A1B]" : "bg-[#1A1A1B] border-[#1A1A1B] text-white"}`}>
              {m.sender === "user" ? <User className="w-3.5 h-3.5" /> : "S"}
            </div>
            <div className={`p-3 rounded-none max-w-[85%] text-xs leading-relaxed border ${m.sender === "user" ? "bg-[#1A1A1B] border-[#1A1A1B] text-white shadow-[2px_2px_0px_0px_#4DABF7]" : "bg-white border-[#1A1A1B] text-[#1A1A1B] shadow-[2px_2px_0px_0px_#1A1A1B] whitespace-pre-line"}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-6 h-6 rounded-none bg-[#1A1A1B] border border-[#1A1A1B] text-white flex items-center justify-center font-bold text-xs">
              S
            </div>
            <div className="bg-white border border-[#1A1A1B] p-3 rounded-none text-xs text-slate-500 flex items-center gap-2 shadow-[2px_2px_0px_0px_#1A1A1B]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4DABF7]" />
              <span className="font-mono text-[10px] uppercase">Sofía está pensando la prueba formal...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Preset helper questions */}
      {messages.length === 1 && (
        <div className="p-3 bg-white border-t border-[#1A1A1B] space-y-1.5">
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Temas sugeridos para preguntar:</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              "¿Qué es una contradicción lógica?",
              "¿Cómo demuestro por inducción?",
              "Explícame las leyes de De Morgan",
            ].map((q, idx) => (
              <button
                key={idx}
                onClick={() => loadPresetQuestion(q)}
                className="text-[10px] bg-[#F8F9FA] hover:bg-slate-100 border border-[#1A1A1B] text-[#1A1A1B] px-2 py-1 rounded-none transition text-left font-semibold uppercase tracking-wider"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Input */}
      <form onSubmit={handleSend} className="p-3 border-t border-[#1A1A1B] bg-white flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu consulta lógica o matemática..."
          className="flex-1 px-3 py-1.5 border border-[#1A1A1B] rounded-none text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#4DABF7]"
        />
        <button
          type="submit"
          className="bg-[#1A1A1B] hover:bg-black text-white p-2 rounded-none flex items-center justify-center transition border border-[#1A1A1B] shadow-[2px_2px_0px_0px_#4DABF7]"
        >
          <Send className="w-3.5 h-3.5 text-[#4DABF7]" />
        </button>
      </form>
    </div>
  );
}
