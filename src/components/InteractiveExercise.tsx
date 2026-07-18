import React, { useState } from "react";
import { Sparkles, BrainCircuit, Eye, EyeOff, CheckCircle2, ChevronRight, MessageSquare, Loader2, RefreshCw, HelpCircle, ArrowRight } from "lucide-react";

interface ExerciseData {
  statement: string;
  hints: string[];
  solution: string;
}

export default function InteractiveExercise() {
  const [topic, setTopic] = useState("Lógica Proposicional y Equivalencias");
  const [difficulty, setDifficulty] = useState("Intermedio");
  const [exercise, setExercise] = useState<ExerciseData | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [visibleHintsCount, setVisibleHintsCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [userSubmission, setUserSubmission] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const topicsList = [
    "Lógica Proposicional y Equivalencias",
    "Cuantificadores y Lógica de Predicados",
    "Métodos de Demostración (Inducción, Contradicción)",
    "Álgebra de Conjuntos e Identidades",
    "Propiedades de Funciones (Inyectiva, Sobreyectiva)",
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg(null);
    setExercise(null);
    setVisibleHintsCount(0);
    setShowSolution(false);
    setUserSubmission("");
    setFeedback(null);

    try {
      const res = await fetch("/api/gemini/generate-problem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, difficulty }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "No se pudo conectar con el servidor.");
      }

      const data = await res.json();
      setExercise(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Error al solicitar el ejercicio a Sofía.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!userSubmission.trim()) {
      alert("Por favor, escribe tu intento de demostración o respuesta para que Sofía pueda analizarlo.");
      return;
    }

    setVerifying(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/gemini/verify-proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theorem: exercise?.statement,
          proof: userSubmission,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Error al comunicar con la tutora.");
      }

      const data = await res.json();
      setFeedback(data.feedback);
    } catch (err: any) {
      alert(err.message || "Error al verificar la demostración.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="bg-white border border-[#1A1A1B] rounded-none shadow-[6px_6px_0px_0px_#1A1A1B] p-6" id="interactive-exercise-generator">
      <div className="flex flex-col gap-2 mb-6 border-b border-[#1A1A1B]/15 pb-4">
        <h3 className="text-base font-bold text-[#1A1A1B] flex items-center gap-2 uppercase tracking-wider">
          <BrainCircuit className="w-5 h-5 text-[#4DABF7]" />
          Generador de Ejercicios y Tutor de Demostraciones IA
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Usa inteligencia artificial para generar un problema personalizado. Redacta tu paso a paso formal y envíalo para recibir un veredicto de rigor matemático.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Configuración Izquierda */}
        <div className="lg:col-span-4 space-y-4">
          <div>
            <label htmlFor="topic-select" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Selecciona el Tema</label>
            <select
              id="topic-select"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 border border-[#1A1A1B] rounded-none text-slate-700 text-xs font-semibold uppercase tracking-wider focus:outline-none focus:ring-1 focus:ring-[#4DABF7]"
            >
              {topicsList.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Dificultad del Desafío</label>
            <div className="grid grid-cols-3 gap-2">
              {["Básico", "Intermedio", "Avanzado"].map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider rounded-none border transition ${difficulty === level ? "bg-[#1A1A1B] border-[#1A1A1B] text-white" : "bg-white hover:bg-slate-50 border-slate-300 text-slate-600"}`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#1A1A1B] hover:bg-black disabled:bg-slate-300 text-white font-bold rounded-none text-xs flex items-center justify-center gap-2 transition border border-[#1A1A1B] shadow-[3px_3px_0px_0px_#4DABF7] uppercase tracking-widest"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#4DABF7]" />
                Sofía redactando problema...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#4DABF7]" />
                Generar Desafío con IA
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-none text-rose-700 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="bg-[#4DABF7]/5 border border-[#1A1A1B] rounded-none p-4 space-y-2">
            <h4 className="text-[10px] font-bold text-[#1A1A1B] uppercase tracking-wider flex items-center gap-1 font-mono">
              <HelpCircle className="w-3.5 h-3.5 text-[#4DABF7]" />
              ¿Cómo demostrar?
            </h4>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Expresa tus deducciones formalmente línea por línea. Por ejemplo:
            </p>
            <div className="font-mono text-[9px] bg-white border border-[#1A1A1B]/20 p-2 rounded-none text-[#1A1A1B] leading-normal">
              1. Asumo p ∧ q como hipótesis.<br />
              2. Por simplificación, deduzco p.<br />
              3. Por adición, deduzco p ∨ r. Q.E.D.
            </div>
          </div>
        </div>

        {/* Panel de Trabajo Derecho */}
        <div className="lg:col-span-8">
          {!exercise ? (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-400 border border-dashed border-[#1A1A1B] rounded-none p-8 bg-[#F8F9FA]">
              <BrainCircuit className="w-12 h-12 text-[#1A1A1B] mb-2 opacity-60" />
              <p className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wider">Prepara tu mente para la lógica formal</p>
              <p className="text-xs text-slate-400 max-w-sm text-center mt-1">
                Elige un tema, establece la dificultad y solicita a Sofía un ejercicio. Se generarán enunciados únicos para retar tus habilidades deductivas.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Enunciado */}
              <div className="bg-[#4DABF7]/10 border border-[#1A1A1B] rounded-none p-5 space-y-2 relative">
                <span className="text-[9px] bg-[#1A1A1B] text-white px-2 py-0.5 rounded-none font-bold uppercase tracking-widest absolute -top-3 left-4">
                  Tema: {topic} ({difficulty})
                </span>
                <h4 className="text-[#1A1A1B] font-mono text-sm leading-relaxed select-all pt-1 font-bold">
                  {exercise.statement}
                </h4>
              </div>

              {/* Pistas */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pistas Educativas</span>
                  {visibleHintsCount < exercise.hints.length && (
                    <button
                      onClick={() => setVisibleHintsCount((c) => c + 1)}
                      className="text-xs text-[#1A1A1B] hover:text-[#4DABF7] font-bold flex items-center gap-0.5 uppercase tracking-wider"
                    >
                      Revelar pista ({visibleHintsCount}/{exercise.hints.length})
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {visibleHintsCount > 0 && (
                  <div className="space-y-1.5">
                    {exercise.hints.slice(0, visibleHintsCount).map((hint, idx) => (
                      <div key={idx} className="p-2.5 bg-amber-50/60 border border-[#1A1A1B] rounded-none text-slate-800 text-xs flex gap-2">
                        <span className="font-bold shrink-0 font-mono text-[#1A1A1B]">Pista {idx + 1}:</span>
                        <span>{hint}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Área de Resolución */}
              <div className="space-y-2">
                <label htmlFor="student-proof-input" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Tu Resolución / Demostración Formal
                </label>
                <textarea
                  id="student-proof-input"
                  value={userSubmission}
                  onChange={(e) => setUserSubmission(e.target.value)}
                  rows={4}
                  placeholder="Escribe aquí tu razonamiento matemático o deductivo..."
                  className="w-full p-3 border border-[#1A1A1B] rounded-none text-xs text-[#1A1A1B] font-mono focus:outline-none focus:ring-1 focus:ring-[#4DABF7] bg-white"
                />

                <div className="flex flex-wrap gap-2 justify-between items-center">
                  <button
                    onClick={() => setShowSolution(!showSolution)}
                    className="px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-[#1A1A1B] border border-[#1A1A1B] bg-white rounded-none flex items-center gap-1.5 transition uppercase tracking-wider shadow-[2px_2px_0px_0px_#1A1A1B]"
                  >
                    {showSolution ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Ocultar Solución
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Ver Solución Detallada
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleVerify}
                    disabled={verifying}
                    className="px-4 py-1.5 text-xs font-bold bg-[#1A1A1B] hover:bg-black disabled:bg-slate-300 text-white rounded-none flex items-center gap-1.5 transition shadow-[2px_2px_0px_0px_#4DABF7] uppercase tracking-wider"
                  >
                    {verifying ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Analizando demostración...
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-3.5 h-3.5 text-[#4DABF7]" />
                        Enviar Demostración
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Solución Revelada */}
              {showSolution && (
                <div className="bg-emerald-50/50 border border-[#1A1A1B] rounded-none p-4 space-y-2">
                  <h5 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Solución de Referencia Formal
                  </h5>
                  <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-mono bg-white p-3 border border-[#1A1A1B]/10">
                    {exercise.solution}
                  </p>
                </div>
              )}

              {/* Feedback de Sofía */}
              {feedback && (
                <div className="bg-[#F8F9FA] border border-[#1A1A1B] rounded-none p-5 space-y-3 shadow-[4px_4px_0px_0px_#1A1A1B]">
                  <div className="flex items-center justify-between border-b border-[#1A1A1B]/15 pb-2">
                    <span className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                      <BrainCircuit className="w-4 h-4 text-[#4DABF7]" />
                      Revisión de Sofía (Tutora de IA)
                    </span>
                    <span className="text-[9px] bg-[#1A1A1B] text-[#4DABF7] px-1.5 py-0.5 rounded-none font-mono font-bold">
                      Analizador de Rigor v1.2
                    </span>
                  </div>
                  <div className="prose prose-sm text-slate-700 prose-headings:text-slate-800 prose-headings:font-bold prose-headings:text-sm prose-p:leading-relaxed select-text space-y-3">
                    {/* Render raw markdown manually with linebreaks */}
                    {feedback.split("\n").map((line, idx) => {
                      if (line.startsWith("###")) {
                        return <h4 key={idx} className="text-xs font-bold text-[#1A1A1B] mt-3 uppercase tracking-wider font-mono border-b border-[#1A1A1B]/10 pb-1">{line.replace("###", "").trim()}</h4>;
                      }
                      if (line.startsWith("-")) {
                        return <li key={idx} className="ml-4 list-disc text-xs text-slate-600 mt-1">{line.replace("-", "").trim()}</li>;
                      }
                      if (line.trim() === "") {
                        return <div key={idx} className="h-1" />;
                      }
                      return <p key={idx} className="text-xs text-slate-600 leading-relaxed font-sans">{line}</p>;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
