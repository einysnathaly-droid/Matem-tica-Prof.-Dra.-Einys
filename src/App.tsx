import React, { useState } from "react";
import { 
  Binary, 
  Compass, 
  FileText, 
  Layers, 
  GitMerge, 
  Bot, 
  Sparkles, 
  GraduationCap, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  MessageSquare,
  Bookmark,
  ExternalLink,
  BookOpen,
  X
} from "lucide-react";
import { LESSONS_DATA } from "./data/lessons";
import TruthTableGenerator from "./components/TruthTableGenerator";
import RelationsExplorer from "./components/RelationsExplorer";
import SetTheoryExplorer from "./components/SetTheoryExplorer";
import InteractiveExercise from "./components/InteractiveExercise";
import AITutorChat from "./components/AITutorChat";

// Icon mapping function for TypeScript safety
function getTopicIcon(iconName: string, className = "w-4 h-4") {
  switch (iconName) {
    case "Binary":
      return <Binary className={className} />;
    case "Compass":
      return <Compass className={className} />;
    case "FileText":
      return <FileText className={className} />;
    case "Layers":
      return <Layers className={className} />;
    case "GitMerge":
      return <GitMerge className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export default function App() {
  const [activeTopicId, setActiveTopicId] = useState("proposiciones");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [showQuizResult, setShowQuizResult] = useState<Record<string, boolean>>({});
  const [isTutorOpen, setIsTutorOpen] = useState(false);

  const activeTopic = LESSONS_DATA.find((t) => t.id === activeTopicId) || LESSONS_DATA[0];

  const handleSelectAnswer = (questionId: string, option: string) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: option }));
    setShowQuizResult((prev) => ({ ...prev, [questionId]: false })); // Reset checked state on change
  };

  const handleVerifyAnswer = (questionId: string) => {
    if (!quizAnswers[questionId]) {
      alert("Por favor, selecciona una opción antes de verificar.");
      return;
    }
    setShowQuizResult((prev) => ({ ...prev, [questionId]: true }));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1B] flex font-sans" id="app-root">
      {/* Left Vertical Rail */}
      <nav className="w-20 bg-[#1A1A1B] shrink-0 hidden md:flex flex-col items-center py-8 space-y-10 border-r border-[#1A1A1B]">
        <div className="w-10 h-10 logic-border bg-white flex items-center justify-center font-bold text-xl text-[#1A1A1B]">Σ</div>
        <div className="flex flex-col space-y-6">
          <button 
            onClick={() => {
              setActiveTopicId("proposiciones");
              setQuizAnswers({});
              setShowQuizResult({});
            }}
            title="Lógica Proposicional"
            className={`w-8 h-8 rounded-none border flex items-center justify-center cursor-pointer transition text-xs font-bold ${activeTopicId === 'proposiciones' ? 'bg-[#4DABF7] border-[#4DABF7] text-[#1A1A1B]' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
          >
            p
          </button>
          <button 
            onClick={() => {
              setActiveTopicId("cuantificadores");
              setQuizAnswers({});
              setShowQuizResult({});
            }}
            title="Cuantificadores"
            className={`w-8 h-8 rounded-none border flex items-center justify-center cursor-pointer transition text-xs font-bold ${activeTopicId === 'cuantificadores' ? 'bg-[#4DABF7] border-[#4DABF7] text-[#1A1A1B]' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
          >
            ∀
          </button>
          <button 
            onClick={() => {
              setActiveTopicId("conjuntos");
              setQuizAnswers({});
              setShowQuizResult({});
            }}
            title="Teoría de Conjuntos"
            className={`w-8 h-8 rounded-none border flex items-center justify-center cursor-pointer transition text-xs font-bold ${activeTopicId === 'conjuntos' ? 'bg-[#4DABF7] border-[#4DABF7] text-[#1A1A1B]' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
          >
            ∪
          </button>
          <button 
            onClick={() => {
              setActiveTopicId("relaciones");
              setQuizAnswers({});
              setShowQuizResult({});
            }}
            title="Relaciones"
            className={`w-8 h-8 rounded-none border flex items-center justify-center cursor-pointer transition text-xs font-bold ${activeTopicId === 'relaciones' ? 'bg-[#4DABF7] border-[#4DABF7] text-[#1A1A1B]' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
          >
            R
          </button>
        </div>
        <div className="mt-auto mb-4 text-[#CED4DA] text-[10px] tracking-widest vertical-rl rotate-180 uppercase font-semibold">Logic.v2.4</div>
      </nav>

      {/* Main Content wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Upper Navigation / Premium Header */}
        <header className="bg-white border-b border-[#1A1A1B] sticky top-0 z-40 px-6 py-4" id="main-header">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-[#1A1A1B] text-[#4DABF7] p-2.5 rounded-none border border-[#1A1A1B]">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  Curso Superior de Lógica <span className="text-[#4DABF7]">&</span> Matemática
                  <span className="text-[9px] bg-[#1A1A1B] text-white px-2 py-0.5 rounded-none font-bold uppercase tracking-widest border border-[#1A1A1B]">
                    Grado Científico
                  </span>
                </h1>
                <p className="text-[10px] tracking-wider uppercase text-gray-500 font-bold mt-0.5">
                  Módulo 04: Teoría de Modelos y Semántica de Primer Orden
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className="hidden md:flex items-center space-x-3 text-right mr-2">
                <div>
                  <p className="text-[9px] uppercase font-bold text-gray-400">Progreso del Curso</p>
                  <div className="flex items-center space-x-2 mt-0.5">
                    <span className="text-xs font-mono font-bold">68%</span>
                    <div className="w-24 h-1.5 bg-gray-100 rounded-none overflow-hidden border border-black/5">
                      <div className="h-full bg-[#1A1A1B] w-[68%]"></div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsTutorOpen(!isTutorOpen)}
                className="px-4 py-2 bg-white hover:bg-slate-50 text-[#1A1A1B] font-bold rounded-none border-2 border-[#1A1A1B] text-xs flex items-center gap-1.5 transition self-stretch sm:self-auto justify-center shadow-[3px_3px_0px_0px_#1A1A1B] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#1A1A1B] uppercase tracking-wider"
                id="toggle-tutor-sidebar"
              >
                <Bot className="w-4 h-4 text-[#4DABF7] animate-bounce" />
                {isTutorOpen ? "Ocultar Sofía" : "Consultar Sofía"}
              </button>
            </div>
          </div>
        </header>

        {/* Workspace body with custom blueprint background dots */}
        <div className="flex-1 overflow-y-auto math-grid">
          {/* Main Course Workspace Grid */}
          <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6" id="course-workspace">
            {/* Left column: Navigation Sidebar */}
            <nav className="lg:col-span-3 space-y-5" id="course-sidebar">
              <div className="bg-white border border-[#1A1A1B] rounded-none p-4 shadow-[4px_4px_0px_0px_#1A1A1B]">
                <h3 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-widest mb-3 px-1 border-b border-[#1A1A1B]/15 pb-1.5">
                  Índice de Materias
                </h3>
                <div className="space-y-1.5">
                  {LESSONS_DATA.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => {
                        setActiveTopicId(topic.id);
                        // Reset quiz answers when swapping lessons
                        setQuizAnswers({});
                        setShowQuizResult({});
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-none text-xs font-bold uppercase tracking-wider flex items-center justify-between transition border ${activeTopicId === topic.id ? "bg-[#1A1A1B] border-[#1A1A1B] text-white" : "hover:bg-slate-100/80 border-transparent text-slate-600"}`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <div className={`${activeTopicId === topic.id ? "text-[#4DABF7]" : "text-[#1A1A1B]"}`}>
                          {getTopicIcon(topic.iconName, "w-4 h-4")}
                        </div>
                        <span className="truncate">{topic.title.replace(/^\d+\.\s*/, "")}</span>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 opacity-60 shrink-0 ${activeTopicId === topic.id ? "translate-x-0.5 text-[#4DABF7]" : ""}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#1A1A1B] text-white rounded-none p-5 shadow-[4px_4px_0px_0px_#4DABF7] border border-[#1A1A1B] relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-2 -translate-y-2 text-[#4DABF7]/10 font-sans font-bold text-7xl select-none pointer-events-none">
                  ∀
                </div>
                <h4 className="text-xs font-bold text-[#4DABF7] uppercase tracking-wider mb-1.5 font-mono">Rigor y Deducción</h4>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  En las matemáticas superiores, demostrar no es estimar. Cada afirmación requiere una inferencia rigurosa respaldada por teoremas previamente validados.
                </p>
              </div>
            </nav>

            {/* Central column: Active Lesson Content & Interactive Playgrounds */}
            <div className="lg:col-span-6 space-y-6" id="lesson-content-area">
              {/* Theoretical Core Card */}
              <section className="bg-white border border-[#1A1A1B] rounded-none shadow-[6px_6px_0px_0px_#1A1A1B] p-6 space-y-5 relative" id="theoretical-core">
                <span className="absolute -top-3 left-4 bg-[#1A1A1B] text-white px-3 py-0.5 text-[9px] font-bold uppercase tracking-widest border border-[#1A1A1B]">
                  LECCIÓN ACTUAL
                </span>
                
                <div className="border-b border-[#1A1A1B]/15 pb-4 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-100 text-[#1A1A1B] p-1.5 border border-[#1A1A1B]">
                      {getTopicIcon(activeTopic.iconName, "w-5 h-5")}
                    </div>
                    <h2 className="text-xl font-bold font-serif-italic text-slate-800 italic">{activeTopic.title}</h2>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-none border border-[#1A1A1B]">
                    Módulo Teórico
                  </span>
                </div>

                {/* Render formatted theoretical logic text */}
                <div className="prose prose-sm text-slate-700 prose-headings:text-slate-800 prose-headings:font-bold prose-headings:text-sm prose-p:leading-relaxed select-text space-y-4">
                  {activeTopic.lessonContent.split("\n\n").map((chunk, idx) => {
                    if (chunk.startsWith("###")) {
                      return (
                        <h3 key={idx} className="text-xs font-bold text-[#1A1A1B] mt-4 border-b border-[#1A1A1B]/15 pb-1 flex items-center gap-1.5 uppercase tracking-wider">
                          <Bookmark className="w-3.5 h-3.5 text-[#4DABF7]" />
                          {chunk.replace("###", "").trim()}
                        </h3>
                      );
                    }
                    if (chunk.startsWith("####")) {
                      return (
                        <h4 key={idx} className="text-[11px] font-bold text-slate-700 mt-3 font-mono border-l-2 border-[#4DABF7] pl-1.5">
                          {chunk.replace("####", "").trim()}
                        </h4>
                      );
                    }
                    if (chunk.startsWith("*")) {
                      return (
                        <ul key={idx} className="space-y-1.5">
                          {chunk.split("\n").map((li, liIdx) => (
                            <li key={liIdx} className="text-xs text-slate-600 list-none pl-4 relative leading-normal">
                              <span className="absolute left-0 top-1.5 w-1.5 h-1.5 bg-[#4DABF7]"></span>
                              {li.replace("*", "").trim()}
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    if (chunk.startsWith("1.")) {
                      return (
                        <ol key={idx} className="space-y-1.5">
                          {chunk.split("\n").map((ol, olIdx) => (
                            <li key={olIdx} className="text-xs text-slate-600 list-decimal ml-5 leading-normal">
                              {ol.replace(/^\d+\.\s*/, "").trim()}
                            </li>
                          ))}
                        </ol>
                      );
                    }
                    return (
                      <p key={idx} className="text-xs text-slate-600 leading-relaxed font-sans">
                        {chunk}
                      </p>
                    );
                  })}
                </div>
              </section>

              {/* Practice & Interactive Sandbox Card (Swaps according to topic type) */}
              <section id="interactive-sandbox" className="space-y-4">
                <div className="flex items-center gap-1.5 border-l-4 border-[#1A1A1B] pl-2 py-0.5">
                  <Sparkles className="w-4 h-4 text-[#4DABF7]" />
                  <span className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wider">Laboratorio de Práctica Activa</span>
                </div>

                {activeTopic.playgroundType === "truth-table" && (
                  <TruthTableGenerator />
                )}

                {activeTopic.playgroundType === "relations" && (
                  <RelationsExplorer />
                )}

                {activeTopic.playgroundType === "venn-diagram" && (
                  <SetTheoryExplorer />
                )}

                {activeTopic.playgroundType === "proof-assistant" && (
                  <InteractiveExercise />
                )}

                {activeTopic.playgroundType === "quantifiers" && (
                  <div className="bg-white border border-[#1A1A1B] rounded-none p-6 shadow-[6px_6px_0px_0px_#1A1A1B] space-y-4">
                    <div className="flex flex-col gap-2">
                      <h4 className="text-sm font-bold text-[#1A1A1B] flex items-center gap-1.5 uppercase tracking-wider">
                        <Compass className="w-5 h-5 text-[#4DABF7]" />
                        Ejercitador de Traducción a Lógica de Predicados
                      </h4>
                      <p className="text-xs text-slate-500">
                        Traduce enunciados del lenguaje natural a fórmulas cuantificadas y comprueba sus equivalencias de negación.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-[#F8F9FA] border border-[#1A1A1B]/15 p-4 rounded-none space-y-2">
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Caso 1: Universal</span>
                        <p className="text-xs text-slate-700 font-medium">"Todo número par es divisible por 2"</p>
                        <div className="font-mono text-[11px] text-[#1A1A1B] bg-white p-2 rounded-none border border-[#1A1A1B]">
                          ∀x (Par(x) → Divisible(x, 2))
                        </div>
                        <p className="text-[10px] text-gray-500">Negación: ∃x (Par(x) ∧ ¬Divisible(x, 2))</p>
                      </div>

                      <div className="bg-[#F8F9FA] border border-[#1A1A1B]/15 p-4 rounded-none space-y-2">
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block">Caso 2: Existencial</span>
                        <p className="text-xs text-slate-700 font-medium">"Existe un número primo que es par"</p>
                        <div className="font-mono text-[11px] text-[#1A1A1B] bg-white p-2 rounded-none border border-[#1A1A1B]">
                          ∃x (Primo(x) ∧ Par(x))
                        </div>
                        <p className="text-[10px] text-gray-500">Negación: ∀x (Primo(x) → ¬Par(x))</p>
                      </div>
                    </div>

                    <div className="p-3 bg-[#4DABF7]/10 border border-[#4DABF7] rounded-none text-xs text-[#1A1A1B]">
                      <strong>Tip de traducción:</strong> El cuantificador universal ($\forall$) suele combinarse con el condicional ($\to$), mientras que el cuantificador existencial ($\exists$) suele emparejarse con la conjunción ($\land$).
                    </div>
                  </div>
                )}
              </section>

              {/* Quick Check Multiple-Choice Assessment */}
              <section className="bg-white border border-[#1A1A1B] rounded-none p-6 shadow-[6px_6px_0px_0px_#1A1A1B] space-y-4" id="quiz-assessment">
                <h3 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-widest flex items-center gap-1.5 border-b border-[#1A1A1B]/15 pb-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Autoevaluación de Conceptos Clave
                </h3>

                {activeTopic.exercises.map((question) => {
                  const selectedAnswer = quizAnswers[question.id];
                  const isCorrect = selectedAnswer === question.correctAnswer;
                  const hasChecked = showQuizResult[question.id];

                  return (
                    <div key={question.id} className="space-y-3 p-4 bg-[#F8F9FA] border border-[#1A1A1B]/10 rounded-none">
                      <h4 className="text-xs font-bold text-[#1A1A1B]">{question.question}</h4>
                      
                      {question.options && (
                        <div className="grid grid-cols-1 gap-2">
                          {question.options.map((option) => (
                            <button
                              key={option}
                              onClick={() => handleSelectAnswer(question.id, option)}
                              className={`w-full text-left px-3.5 py-2.5 text-xs rounded-none border transition flex justify-between items-center ${selectedAnswer === option ? "bg-[#4DABF7]/10 border-[#1A1A1B] text-[#1A1A1B] font-bold" : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"}`}
                            >
                              <span>{option}</span>
                              <span className={`w-4 h-4 rounded-none border flex items-center justify-center shrink-0 ${selectedAnswer === option ? "bg-[#1A1A1B] border-[#1A1A1B] text-[#4DABF7] text-[9px]" : "border-slate-300"}`}>
                                {selectedAnswer === option && "✓"}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-between items-center gap-2 pt-1">
                        <span className="text-[10px] text-slate-400">Selecciona una respuesta y valídala.</span>
                        <button
                          onClick={() => handleVerifyAnswer(question.id)}
                          className="px-3.5 py-1.5 text-xs font-bold bg-[#1A1A1B] hover:bg-black text-white rounded-none transition shadow-[2px_2px_0px_0px_#4DABF7]"
                        >
                          Verificar Respuesta
                        </button>
                      </div>

                      {hasChecked && (
                        <div className={`p-3.5 rounded-none border flex flex-col gap-1.5 ${isCorrect ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"}`}>
                          <div className="text-xs font-bold flex items-center gap-1">
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ¡Correcto! Excelente razonamiento formal.
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4 text-rose-600" />
                                Incorrecto. Te sugerimos repasar la lógica teórica.
                              </>
                            )}
                          </div>
                          <p className="text-[11px] leading-relaxed opacity-90">{question.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            </div>

            {/* Right column: Interactive Sofia Chat Panel */}
            <div className="lg:col-span-3 space-y-4" id="tutor-side-panel">
              {isTutorOpen ? (
                <div className="sticky top-20">
                  <AITutorChat />
                </div>
              ) : (
                <div className="bg-white border border-[#1A1A1B] rounded-none p-5 shadow-[4px_4px_0px_0px_#1A1A1B] flex flex-col items-center justify-center text-center py-8 space-y-4 sticky top-20">
                  <Bot className="w-12 h-12 text-[#1A1A1B] animate-bounce" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-[#1A1A1B]">¿Atascado en un paso?</h4>
                    <p className="text-[11px] text-slate-500 max-w-[180px] mx-auto">
                      La tutora de lógica Sofía puede ayudarte en tiempo real con deducciones o reglas de inferencia.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsTutorOpen(true)}
                    className="px-4 py-2 bg-[#1A1A1B] hover:bg-black text-white text-xs font-bold rounded-none transition shadow-[3px_3px_0px_0px_#4DABF7] flex items-center gap-1 uppercase tracking-wider"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#4DABF7]" />
                    Habilitar Chat
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>

        {/* Footer Timeline matching Geometric Balance */}
        <footer className="bg-white border-t border-[#1A1A1B] py-6 px-10 text-xs text-[#1A1A1B]" id="main-footer">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-8 overflow-x-auto w-full md:w-auto">
              <div className="flex items-center space-x-2 shrink-0">
                <span className="w-2.5 h-2.5 bg-black"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider">Semana 01</span>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="w-2.5 h-2.5 bg-black"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider">Semana 02</span>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="w-2.5 h-2.5 bg-[#4DABF7]"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#4DABF7]">Semana 03 (Actual)</span>
              </div>
              <div className="flex items-center space-x-2 opacity-20 shrink-0">
                <span className="w-2.5 h-2.5 bg-black"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider">Semana 04</span>
              </div>
            </div>
            
            <div className="text-[10px] font-mono text-gray-400 self-end md:self-center tracking-widest uppercase">
              COORDENADAS: [41.8781° N, 87.6298° W]
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
