import React, { useState, useMemo } from "react";
import { Check, X, Info, HelpCircle, Activity, Sparkles } from "lucide-react";

export default function RelationsExplorer() {
  const [setRawInput, setSetRawInput] = useState("1, 2, 3, 4");
  const [relationRawInput, setRelationRawInput] = useState("(1,1), (2,2), (3,3), (4,4), (1,2), (2,1)");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Parse set input
  const parsedSet = useMemo(() => {
    return setRawInput
      .split(",")
      .map((x) => x.trim())
      .filter((x) => x.length > 0);
  }, [setRawInput]);

  // Parse relation input: extracts pairs of strings
  const parsedRelation = useMemo(() => {
    setErrorMessage(null);
    try {
      const pairs: [string, string][] = [];
      // regex matches parenthesis patterns: (a, b) or (a,b) or {a,b}
      const pairRegex = /\(([^,)]+),([^)]+)\)/g;
      let match;
      const cleanInput = relationRawInput.replace(/\s+/g, "");

      while ((match = pairRegex.exec(cleanInput)) !== null) {
        const u = match[1].trim();
        const v = match[2].trim();
        pairs.push([u, v]);
      }

      // Validate pairs are in set
      const invalidPairs = pairs.filter(([u, v]) => !parsedSet.includes(u) || !parsedSet.includes(v));
      if (invalidPairs.length > 0) {
        throw new Error(
          `Los elementos en los pares ${invalidPairs.map(([u, v]) => `(${u},${v})`).join(", ")} no se encuentran en el conjunto A.`
        );
      }

      return pairs;
    } catch (e: any) {
      setErrorMessage(e.message || "Error al analizar la relación.");
      return [];
    }
  }, [relationRawInput, parsedSet]);

  // Compute Properties
  const properties = useMemo(() => {
    if (parsedSet.length === 0 || parsedRelation.length === 0 || errorMessage) {
      return null;
    }

    const set = parsedSet;
    const rel = parsedRelation;

    // Helper: checks if a pair exists in relation
    const hasPair = (u: string, v: string) => rel.some(([x, y]) => x === u && y === v);

    // 1. Reflexive check
    const reflexiveMissing: string[] = [];
    set.forEach((x) => {
      if (!hasPair(x, x)) {
        reflexiveMissing.push(`(${x},${x})`);
      }
    });
    const isReflexive = reflexiveMissing.length === 0;

    // 2. Symmetric check
    const symmetricMissing: string[] = [];
    rel.forEach(([x, y]) => {
      if (!hasPair(y, x)) {
        symmetricMissing.push(`(${y},${x}) para el par (${x},${y})`);
      }
    });
    const isSymmetric = symmetricMissing.length === 0;

    // 3. Transitive check
    const transitiveMissing: string[] = [];
    // O(N^3) check over set elements
    set.forEach((x) => {
      set.forEach((y) => {
        set.forEach((z) => {
          if (hasPair(x, y) && hasPair(y, z) && !hasPair(x, z)) {
            const checkStr = `(${x},${z}) ya que existen (${x},${y}) y (${y},${z})`;
            if (!transitiveMissing.includes(checkStr)) {
              transitiveMissing.push(checkStr);
            }
          }
        });
      });
    });
    const isTransitive = transitiveMissing.length === 0;

    // 4. Antisymmetric check
    const antisymmetricViolations: string[] = [];
    rel.forEach(([x, y]) => {
      if (x !== y && hasPair(y, x)) {
        const violation = `Se cumple (${x},${y}) y (${y},${x}) pero ${x} ≠ ${y}`;
        if (!antisymmetricViolations.includes(violation)) {
          antisymmetricViolations.push(violation);
        }
      }
    });
    const isAntisymmetric = antisymmetricViolations.length === 0;

    // Classification
    let classification = "Relación ordinaria";
    let classDesc = "La relación no encaja en clasificaciones algebraicas estándar.";

    if (isReflexive && isSymmetric && isTransitive) {
      classification = "Relación de Equivalencia";
      classDesc = "Divide al conjunto en clases de equivalencia disjuntas.";
    } else if (isReflexive && isAntisymmetric && isTransitive) {
      classification = "Relación de Orden Parcial";
      classDesc = "Permite ordenar total o parcialmente los elementos (como un conjunto ordenado).";
    }

    return {
      isReflexive,
      reflexiveMissing,
      isSymmetric,
      symmetricMissing,
      isTransitive,
      transitiveMissing,
      isAntisymmetric,
      antisymmetricViolations,
      classification,
      classDesc,
    };
  }, [parsedSet, parsedRelation, errorMessage]);

  // Node Positions for Circular Layout in SVG
  const nodePositions = useMemo(() => {
    const radius = 90;
    const centerX = 120;
    const centerY = 120;
    return parsedSet.map((node, index) => {
      const angle = (2 * Math.PI * index) / parsedSet.length - Math.PI / 2;
      return {
        id: node,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    }, []);
  }, [parsedSet]);

  const loadExample = (set: string, rel: string) => {
    setSetRawInput(set);
    setRelationRawInput(rel);
  };

  return (
    <div className="bg-white border border-[#1A1A1B] rounded-none shadow-[6px_6px_0px_0px_#1A1A1B] p-6" id="relations-explorer">
      <div className="flex flex-col gap-2 mb-6 border-b border-[#1A1A1B]/15 pb-4">
        <h3 className="text-base font-bold text-[#1A1A1B] flex items-center gap-2 uppercase tracking-wider">
          <Activity className="w-5 h-5 text-[#4DABF7]" />
          Explorador de Propiedades de Relaciones
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Ingresa un conjunto finito $A$ y una relación binaria $R \subseteq A \times A$ para estudiar sus propiedades formalmente y visualizar su grafo dirigido.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel Izquierdo: Inputs */}
        <div className="space-y-4 lg:col-span-1">
          <div>
            <label htmlFor="set-input" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
              Conjunto A (separado por comas)
            </label>
            <input
              id="set-input"
              type="text"
              value={setRawInput}
              onChange={(e) => setSetRawInput(e.target.value)}
              className="w-full px-3 py-2 border border-[#1A1A1B] rounded-none text-xs text-[#1A1A1B] font-mono focus:outline-none focus:ring-1 focus:ring-[#4DABF7]"
              placeholder="1, 2, 3, 4"
            />
          </div>

          <div>
            <label htmlFor="relation-input" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
              Relación R (pares ordenados)
            </label>
            <textarea
              id="relation-input"
              value={relationRawInput}
              onChange={(e) => setRelationRawInput(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-[#1A1A1B] rounded-none text-xs text-[#1A1A1B] font-mono focus:outline-none focus:ring-1 focus:ring-[#4DABF7]"
              placeholder="(1,1), (2,2), (3,3), (1,2)"
            />
          </div>

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-none text-rose-700 text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          <div>
            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ejemplos Clásicos</span>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => loadExample("1, 2, 3, 4", "(1,1), (2,2), (3,3), (4,4), (1,2), (2,1)")}
                className="text-left px-3.5 py-2.5 border border-[#1A1A1B] rounded-none bg-white hover:bg-slate-50 text-slate-700 transition shadow-[2px_2px_0px_0px_#1A1A1B]"
              >
                <div className="font-bold text-xs uppercase tracking-wider text-[#1A1A1B]">Relación de Equivalencia</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">Reflexiva, Simétrica, Transitiva</div>
              </button>

              <button
                onClick={() => loadExample("1, 2, 3", "(1,1), (2,2), (3,3), (1,2), (2,3), (1,3)")}
                className="text-left px-3.5 py-2.5 border border-[#1A1A1B] rounded-none bg-white hover:bg-slate-50 text-slate-700 transition shadow-[2px_2px_0px_0px_#1A1A1B]"
              >
                <div className="font-bold text-xs uppercase tracking-wider text-[#1A1A1B]">Relación de Orden Parcial</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">Reflexiva, Antisimétrica, Transitiva</div>
              </button>

              <button
                onClick={() => loadExample("1, 2, 3", "(1,2), (2,1)")}
                className="text-left px-3.5 py-2.5 border border-[#1A1A1B] rounded-none bg-white hover:bg-slate-50 text-slate-700 transition shadow-[2px_2px_0px_0px_#1A1A1B]"
              >
                <div className="font-bold text-xs uppercase tracking-wider text-[#1A1A1B]">Relación Simétrica Pura</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">Simétrica pura, no reflexiva ni transitiva</div>
              </button>
            </div>
          </div>
        </div>

        {/* Panel Central: Grafo de SVG */}
        <div className="lg:col-span-1 flex flex-col items-center justify-center bg-[#F8F9FA] rounded-none p-4 border border-[#1A1A1B] min-h-[250px] shadow-[inset_1px_1px_3px_rgba(0,0,0,0.05)]">
          <span className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Grafo Dirigido G(R)</span>
          {parsedSet.length === 0 || parsedRelation.length === 0 || errorMessage ? (
            <div className="text-center text-slate-400 text-xs p-8 flex flex-col items-center font-sans">
              <HelpCircle className="w-8 h-8 text-[#1A1A1B] opacity-40 mb-1" />
              <span>Define el conjunto y los pares para generar el digrafo interactivo.</span>
            </div>
          ) : (
            <div className="relative bg-white border border-[#1A1A1B]/15 p-2 rounded-none shadow-[2px_2px_0px_0px_#1A1A1B]">
              <svg width="240" height="240" className="overflow-visible">
                <defs>
                  {/* Arrow marker for self loops */}
                  <marker
                    id="arrow-self"
                    viewBox="0 0 10 10"
                    refX="6"
                    refY="3"
                    markerWidth="4"
                    markerHeight="4"
                    orient="auto-start-reverse"
                  >
                    <path d="M0,0 L10,3 L0,6 Z" fill="#1A1A1B" />
                  </marker>
                  {/* Arrow marker for standard links */}
                  <marker
                    id="arrow"
                    viewBox="0 0 10 10"
                    refX="18"
                    refY="3"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M0,0 L10,3 L0,6 Z" fill="#1A1A1B" />
                  </marker>
                </defs>

                {/* Draw standard links */}
                {parsedRelation.map(([u, v], i) => {
                  if (u === v) return null; // self loops handled separately
                  const posU = nodePositions.find((n) => n.id === u);
                  const posV = nodePositions.find((n) => n.id === v);
                  if (!posU || !posV) return null;

                  // Compute link curving slightly if symmetric pairs exist to prevent overlaps
                  const hasInverse = parsedRelation.some(([x, y]) => x === v && y === u);
                  let pathD = "";
                  if (hasInverse) {
                    // Quadratic Bezier curve
                    const midX = (posU.x + posV.x) / 2;
                    const midY = (posU.y + posV.y) / 2;
                    // Normal vector for curve offset
                    const dx = posV.x - posU.x;
                    const dy = posV.y - posU.y;
                    const len = Math.sqrt(dx * dx + dy * dy);
                    const nx = -dy / len;
                    const ny = dx / len;
                    const curveAmount = 15;
                    const ctrlX = midX + nx * curveAmount;
                    const ctrlY = midY + ny * curveAmount;
                    pathD = `M ${posU.x} ${posU.y} Q ${ctrlX} ${ctrlY} ${posV.x} ${posV.y}`;
                  } else {
                    // Straight line
                    pathD = `M ${posU.x} ${posU.y} L ${posV.x} ${posV.y}`;
                  }

                  return (
                    <path
                      key={`edge-${i}`}
                      d={pathD}
                      fill="none"
                      stroke="#1A1A1B"
                      strokeWidth="1.5"
                      markerEnd="url(#arrow)"
                      opacity="0.85"
                    />
                  );
                })}

                {/* Draw self-loops (relations x R x) */}
                {parsedRelation.map(([u, v], i) => {
                  if (u !== v) return null;
                  const pos = nodePositions.find((n) => n.id === u);
                  if (!pos) return null;

                  // Create loop path from node pointing outward from center
                  const centerX = 120;
                  const centerY = 120;
                  const dx = pos.x - centerX;
                  const dy = pos.y - centerY;
                  const angle = Math.atan2(dy, dx);

                  // Compute loop parameters
                  const loopRadius = 12;
                  const startX = pos.x + 8 * Math.cos(angle - 0.5);
                  const startY = pos.y + 8 * Math.sin(angle - 0.5);
                  const endX = pos.x + 8 * Math.cos(angle + 0.5);
                  const endY = pos.y + 8 * Math.sin(angle + 0.5);

                  // SVG path for loop
                  const ctrlX1 = pos.x + 24 * Math.cos(angle - 0.4);
                  const ctrlY1 = pos.y + 24 * Math.sin(angle - 0.4);
                  const ctrlX2 = pos.x + 24 * Math.cos(angle + 0.4);
                  const ctrlY2 = pos.y + 24 * Math.sin(angle + 0.4);

                  return (
                    <path
                      key={`loop-${i}`}
                      d={`M ${startX} ${startY} C ${ctrlX1} ${ctrlY1} ${ctrlX2} ${ctrlY2} ${endX} ${endY}`}
                      fill="none"
                      stroke="#4DABF7"
                      strokeWidth="1.5"
                      markerEnd="url(#arrow-self)"
                      opacity="0.9"
                    />
                  );
                })}

                {/* Draw nodes */}
                {nodePositions.map((node) => (
                  <g key={node.id} className="cursor-default select-none">
                    <circle cx={node.x} cy={node.y} r="12" fill="#fff" stroke="#1A1A1B" strokeWidth="2" />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      className="font-mono font-bold text-[10px] fill-[#1A1A1B]"
                    >
                      {node.id}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </div>

        {/* Panel Derecho: Propiedades */}
        <div className="lg:col-span-1 space-y-4">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Propiedades Algebraicas</span>

          {!properties ? (
            <div className="bg-[#F8F9FA] rounded-none p-4 text-center text-slate-400 text-xs border border-dashed border-[#1A1A1B]/20 font-sans">
              Carga un conjunto y pares de la relación para ver el veredicto formal de sus propiedades lógicas.
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className={`p-3.5 rounded-none border border-[#1A1A1B] shadow-[2px_2px_0px_0px_#1A1A1B] ${properties.classification.includes("Equivalencia") ? "bg-[#4DABF7]/10" : properties.classification.includes("Orden") ? "bg-amber-50" : "bg-[#F8F9FA]"}`}>
                <div className="text-xs font-bold uppercase tracking-wide text-[#1A1A1B] font-mono">{properties.classification}</div>
                <div className="text-[10px] text-slate-500 font-semibold mt-0.5">{properties.classDesc}</div>
              </div>

              {/* 1. Reflexiva */}
              <div className="flex gap-2.5 items-start">
                <div className="mt-0.5 shrink-0">
                  {properties.isReflexive ? (
                    <div className="bg-emerald-50 text-emerald-700 p-0.5 rounded-none border border-emerald-600"><Check className="w-3.5 h-3.5" /></div>
                  ) : (
                    <div className="bg-rose-50 text-rose-700 p-0.5 rounded-none border border-rose-600"><X className="w-3.5 h-3.5" /></div>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wide">Reflexiva</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">∀x ∈ A, (x, x) ∈ R</p>
                  {!properties.isReflexive && (
                    <p className="text-[9px] text-rose-600 mt-1 italic font-mono font-bold">Faltan: {properties.reflexiveMissing.join(", ")}</p>
                  )}
                </div>
              </div>

              {/* 2. Simétrica */}
              <div className="flex gap-2.5 items-start">
                <div className="mt-0.5 shrink-0">
                  {properties.isSymmetric ? (
                    <div className="bg-emerald-50 text-emerald-700 p-0.5 rounded-none border border-emerald-600"><Check className="w-3.5 h-3.5" /></div>
                  ) : (
                    <div className="bg-rose-50 text-rose-700 p-0.5 rounded-none border border-rose-600"><X className="w-3.5 h-3.5" /></div>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wide">Simétrica</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">(x, y) ∈ R → (y, x) ∈ R</p>
                  {!properties.isSymmetric && (
                    <p className="text-[9px] text-rose-600 mt-1 italic font-mono font-bold">Falta recíproco para: {properties.symmetricMissing.slice(0, 2).join(", ")}</p>
                  )}
                </div>
              </div>

              {/* 3. Antisimétrica */}
              <div className="flex gap-2.5 items-start">
                <div className="mt-0.5 shrink-0">
                  {properties.isAntisymmetric ? (
                    <div className="bg-emerald-50 text-emerald-700 p-0.5 rounded-none border border-emerald-600"><Check className="w-3.5 h-3.5" /></div>
                  ) : (
                    <div className="bg-[#4DABF7]/10 text-[#1A1A1B] p-0.5 rounded-none border border-[#1A1A1B]"><Info className="w-3.5 h-3.5" /></div>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wide">Antisimétrica</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">((x, y) ∈ R ∧ (y, x) ∈ R) → x = y</p>
                  {!properties.isAntisymmetric && (
                    <p className="text-[9px] text-slate-500 mt-1 italic font-mono font-bold">{properties.antisymmetricViolations[0]}</p>
                  )}
                </div>
              </div>

              {/* 4. Transitiva */}
              <div className="flex gap-2.5 items-start">
                <div className="mt-0.5 shrink-0">
                  {properties.isTransitive ? (
                    <div className="bg-emerald-50 text-emerald-700 p-0.5 rounded-none border border-emerald-600"><Check className="w-3.5 h-3.5" /></div>
                  ) : (
                    <div className="bg-rose-50 text-rose-700 p-0.5 rounded-none border border-rose-600"><X className="w-3.5 h-3.5" /></div>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wide">Transitiva</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">((x, y) ∈ R ∧ (y, z) ∈ R) → (x, z) ∈ R</p>
                  {!properties.isTransitive && (
                    <p className="text-[9px] text-rose-600 mt-1 italic font-mono font-bold">Falta: {properties.transitiveMissing.slice(0, 1).join("")} ...</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
