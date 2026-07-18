import React, { useState, useMemo } from "react";
import { Info, Sparkles, CircleDot, RefreshCw } from "lucide-react";

interface SetRegion {
  id: string; // binary signature like "100" (A yes, B no, C no), "111" (all yes), etc.
  label: string;
  pathD: string;
}

export default function SetTheoryExplorer() {
  const [activeOperation, setActiveOperation] = useState<string>("A_AND_B");

  // Mathematical definitions for operations
  const operations = [
    {
      id: "A_AND_B",
      name: "Intersección: A ∩ B",
      formula: "A \\cap B",
      builder: "{ x | x ∈ A ∧ x ∈ B }",
      description: "El conjunto de todos los elementos que pertenecen tanto a A como a B simultáneamente.",
      activeRegions: ["110", "111"],
    },
    {
      id: "A_OR_B",
      name: "Unión: A ∪ B",
      formula: "A \\cup B",
      builder: "{ x | x ∈ A ∨ x ∈ B }",
      description: "El conjunto de todos los elementos que pertenecen a A, a B, o a ambos.",
      activeRegions: ["100", "010", "110", "101", "011", "111"],
    },
    {
      id: "A_MINUS_B",
      name: "Diferencia: A \\ B",
      formula: "A \\setminus B",
      builder: "{ x | x ∈ A ∧ x ∉ B }",
      description: "El conjunto de los elementos que pertenecen a A pero no pertenecen a B.",
      activeRegions: ["100", "101"],
    },
    {
      id: "A_XOR_B",
      name: "Diferencia Simétrica: A Δ B",
      formula: "A \\Delta B",
      builder: "{ x | (x ∈ A ∧ x ∉ B) ∨ (x ∈ B ∧ x ∉ A) }",
      description: "Elementos que están en A o en B, pero no en ambos (exclusivo).",
      activeRegions: ["100", "010", "101", "011"],
    },
    {
      id: "A_AND_B_AND_C",
      name: "Intersección Triple: A ∩ B ∩ C",
      formula: "A \\cap B \\cap C",
      builder: "{ x | x ∈ A ∧ x ∈ B ∧ x ∈ C }",
      description: "El núcleo común: elementos que pertenecen simultáneamente a los tres conjuntos.",
      activeRegions: ["111"],
    },
    {
      id: "A_AND_B_MINUS_C",
      name: "Diferencia con Tercero: (A ∩ B) \\ C",
      formula: "(A \\cap B) \\setminus C",
      builder: "{ x | x ∈ A ∧ x ∈ B ∧ x ∉ C }",
      description: "Elementos que están en la intersección de A y B, pero excluyen a C.",
      activeRegions: ["110"],
    },
    {
      id: "COMPLEMENT_A",
      name: "Complemento de A",
      formula: "A^c",
      builder: "{ x ∈ U | x ∉ A }",
      description: "Todos los elementos del universo de discurso U que no pertenecen a A.",
      activeRegions: ["010", "001", "011", "000"], // 000 is background (universe)
    },
    {
      id: "A_OR_B_OR_C",
      name: "Unión de Tres: A ∪ B ∪ C",
      formula: "A \\cup B \\cup C",
      builder: "{ x | x ∈ A ∨ x ∈ B ∨ x ∈ C }",
      description: "La unión total de todos los elementos contenidos en cualquiera de los tres conjuntos.",
      activeRegions: ["100", "010", "001", "110", "101", "011", "111"],
    },
  ];

  const activeOpData = useMemo(() => {
    return operations.find((o) => o.id === activeOperation) || operations[0];
  }, [activeOperation]);

  return (
    <div className="bg-white border border-[#1A1A1B] rounded-none shadow-[6px_6px_0px_0px_#1A1A1B] p-6" id="set-theory-explorer">
      <div className="flex flex-col gap-2 mb-6 border-b border-[#1A1A1B]/15 pb-4">
        <h3 className="text-base font-bold text-[#1A1A1B] flex items-center gap-2 uppercase tracking-wider">
          <CircleDot className="w-5 h-5 text-[#4DABF7]" />
          Diagramas de Venn Interactivos de 3 Conjuntos
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Visualiza relaciones de conjuntos y operaciones lógicas de álgebra de Boole en un diagrama de Venn sombreado.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Selector de Operaciones */}
        <div className="md:col-span-5 space-y-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Operaciones Disponibles</span>
          <div className="grid grid-cols-1 gap-1.5 max-h-[300px] overflow-y-auto pr-1">
            {operations.map((op) => (
              <button
                key={op.id}
                onClick={() => setActiveOperation(op.id)}
                className={`w-full text-left px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-none border transition flex justify-between items-center ${activeOperation === op.id ? "bg-[#1A1A1B] border-[#1A1A1B] text-white" : "bg-white hover:bg-slate-50 border-slate-300 text-slate-700"}`}
              >
                <span>{op.name}</span>
                <span className={`px-1.5 py-0.5 rounded-none font-mono text-[9px] ${activeOperation === op.id ? "bg-[#4DABF7] text-[#1A1A1B]" : "bg-[#1A1A1B]/10 text-slate-700"}`}>
                  {op.id === "COMPLEMENT_A" ? "A'" : op.id === "A_MINUS_B" ? "A-B" : op.id.split("_").slice(1).join(" ")}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Visualización de Venn (Venn diagram SVG) */}
        <div className="md:col-span-4 flex flex-col items-center justify-center">
          <div className="relative p-2 border border-[#1A1A1B] bg-[#F8F9FA] rounded-none shadow-[3px_3px_0px_0px_#1A1A1B]">
            {/* Legend indicators */}
            <div className="absolute top-2 left-2 text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wider">
              Universo (U)
            </div>

            <svg viewBox="0 0 300 260" className="w-64 h-56 overflow-visible">
              {/* Universe background frame border */}
              <rect x="5" y="5" width="290" height="250" rx="0" fill="none" stroke="#1A1A1B" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Shading representation of Universe Complement region (000) */}
              {activeOpData.activeRegions.includes("000") && (
                <rect x="6" y="6" width="288" height="248" rx="0" fill="#4DABF7" fillOpacity="0.15" />
              )}

              {/* Let's construct sets:
                  Circle A: center (110, 100), radius 65
                  Circle B: center (190, 100), radius 65
                  Circle C: center (150, 160), radius 65
              */}

              {/* Region 100: A only */}
              <path
                d="M 110 35 A 65 65 0 0 1 144.3 155.3 A 65 65 0 0 0 110 35"
                fill={activeOpData.activeRegions.includes("100") ? "#4DABF7" : "transparent"}
                fillOpacity={activeOpData.activeRegions.includes("100") ? "0.3" : "0"}
              />

              {/* Circle A (Outline & Label) */}
              <circle cx="115" cy="100" r="62" fill={activeOpData.activeRegions.includes("100") ? "#4DABF7" : "transparent"} fillOpacity="0.15" stroke="#1A1A1B" strokeWidth="1.5" />

              {/* Circle B (Outline & Label) */}
              <circle cx="185" cy="100" r="62" fill={activeOpData.activeRegions.includes("010") ? "#4DABF7" : "transparent"} fillOpacity="0.15" stroke="#1A1A1B" strokeWidth="1.5" />

              {/* Circle C (Outline & Label) */}
              <circle cx="150" cy="155" r="62" fill={activeOpData.activeRegions.includes("001") ? "#4DABF7" : "transparent"} fillOpacity="0.15" stroke="#1A1A1B" strokeWidth="1.5" />

              {/* Overlap Shading Markers based on activeOpData */}
              {/* Overlap A-B (Region 110) */}
              {activeOpData.activeRegions.includes("110") && (
                <path
                  d="M 150 48 A 62 62 0 0 1 177 138 A 62 62 0 0 1 123 138 A 62 62 0 0 1 150 48"
                  fill="#4DABF7"
                  fillOpacity="0.5"
                />
              )}

              {/* Overlap A-C (Region 101) */}
              {activeOpData.activeRegions.includes("101") && (
                <path
                  d="M 113 148 A 62 62 0 0 1 177 114 A 62 62 0 0 1 150 208"
                  fill="#4DABF7"
                  fillOpacity="0.5"
                />
              )}

              {/* Overlap B-C (Region 011) */}
              {activeOpData.activeRegions.includes("011") && (
                <path
                  d="M 187 148 A 62 62 0 0 0 123 114 A 62 62 0 0 0 150 208"
                  fill="#4DABF7"
                  fillOpacity="0.5"
                />
              )}

              {/* Central intersection A-B-C (Region 111) */}
              {activeOpData.activeRegions.includes("111") && (
                <path
                  d="M 150 112 A 62 62 0 0 1 168 138 A 62 62 0 0 1 132 138 A 62 62 0 0 1 150 112"
                  fill="#4DABF7"
                  fillOpacity="0.8"
                  stroke="#1A1A1B"
                  strokeWidth="0.5"
                />
              )}

              {/* Labels */}
              <text x="65" y="60" fill="#1A1A1B" className="font-mono font-bold text-xs">A</text>
              <text x="235" y="60" fill="#1A1A1B" className="font-mono font-bold text-xs">B</text>
              <text x="150" y="240" fill="#1A1A1B" className="font-mono font-bold text-xs" textAnchor="middle">C</text>

              {/* Region variable helper marks just to look mathematical */}
              <text x="110" y="95" className="font-mono text-[9px] text-[#1A1A1B] font-semibold" opacity="0.4">A</text>
              <text x="190" y="95" className="font-mono text-[9px] text-[#1A1A1B] font-semibold" opacity="0.4">B</text>
              <text x="150" y="165" className="font-mono text-[9px] text-[#1A1A1B] font-semibold" opacity="0.4" textAnchor="middle">C</text>
            </svg>
          </div>
        </div>

        {/* Explicaciones y Notación */}
        <div className="md:col-span-3 space-y-4">
          <div className="bg-[#F8F9FA] border border-[#1A1A1B] rounded-none p-4 shadow-[2px_2px_0px_0px_#1A1A1B]">
            <h4 className="text-[10px] font-bold text-[#1A1A1B] uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#4DABF7]" />
              Notación de Conjuntos
            </h4>
            <div className="font-mono text-xs font-bold text-[#1A1A1B] bg-white border border-[#1A1A1B]/15 px-3 py-2.5 rounded-none mt-2 text-center select-all shadow-[inset_1px_1px_3px_rgba(0,0,0,0.05)]">
              {activeOpData.builder}
            </div>
          </div>

          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-[#1A1A1B] uppercase tracking-widest flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#4DABF7]" />
              Definición Pedagógica
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              {activeOpData.description}
            </p>
          </div>

          <div className="text-[10px] text-slate-500 bg-[#F8F9FA] p-3 rounded-none border border-[#1A1A1B]/15 leading-relaxed">
            <strong>Tip matemático:</strong> Prueba a combinar mentalmente el complemento con otras operaciones de Morgan:
            <code className="block mt-1.5 font-mono text-[9px] bg-[#4DABF7]/15 px-1.5 py-1 text-[#1A1A1B] border-l-2 border-[#1A1A1B]">
              (A ∪ B)' = A' ∩ B'
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
