import React, { useState, useMemo } from "react";
import { Play, HelpCircle, AlertCircle, Info, Check, Sparkles } from "lucide-react";

// Types for the Propositional Logic Parser
type NodeType = "VAR" | "NOT" | "AND" | "OR" | "IMP" | "BICOND";

interface ASTNode {
  type: NodeType;
  val?: string; // For variable
  left?: ASTNode;
  right?: ASTNode;
}

// Simple Parser implementation
function tokenize(input: string): string[] {
  // Normalize symbols
  let s = input
    .replace(/¬|!|not/gi, "~")
    .replace(/∧|&|and/gi, "^")
    .replace(/∨|\||or/gi, "v")
    .replace(/→|=>|->/gi, "->")
    .replace(/↔|<=>|<->/gi, "<->");

  const tokens: string[] = [];
  let i = 0;
  while (i < s.length) {
    const char = s[i];
    if (/\s/.test(char)) {
      i++;
      continue;
    }
    if (char === "(" || char === ")") {
      tokens.push(char);
      i++;
      continue;
    }
    if (char === "~") {
      tokens.push("~");
      i++;
      continue;
    }
    if (s.substring(i, i + 3) === "<->") {
      tokens.push("<->");
      i += 3;
      continue;
    }
    if (s.substring(i, i + 2) === "->") {
      tokens.push("->");
      i += 2;
      continue;
    }
    if (char === "^" || char === "v") {
      tokens.push(char);
      i++;
      continue;
    }
    if (/[a-zA-Z]/.test(char)) {
      // variable (can be multiple letters, but standard propositional is single letters like p, q, r, s)
      let varName = "";
      while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) {
        varName += s[i];
        i++;
      }
      tokens.push(varName);
      continue;
    }
    // Unknown characters get ignored or tokenized as-is
    tokens.push(char);
    i++;
  }
  return tokens;
}

class Parser {
  private tokens: string[];
  private pos = 0;

  constructor(tokens: string[]) {
    this.tokens = tokens;
  }

  private peek(): string | undefined {
    return this.tokens[this.pos];
  }

  private consume(expected?: string): string {
    const token = this.peek();
    if (!token) throw new Error("Fin inesperado de la expresión");
    if (expected && token !== expected) {
      throw new Error(`Se esperaba '${expected}' pero se encontró '${token}'`);
    }
    this.pos++;
    return token;
  }

  parse(): ASTNode {
    const node = this.parseEquivalence();
    if (this.pos < this.tokens.length) {
      throw new Error(`Símbolo inesperado al final de la expresión: '${this.tokens[this.pos]}'`);
    }
    return node;
  }

  // <-> (Biconditional)
  private parseEquivalence(): ASTNode {
    let node = this.parseImplication();
    while (this.peek() === "<->") {
      this.consume();
      const right = this.parseImplication();
      node = { type: "BICOND", left: node, right };
    }
    return node;
  }

  // -> (Implication)
  private parseImplication(): ASTNode {
    let node = this.parseOr();
    while (this.peek() === "->") {
      this.consume();
      const right = this.parseOr();
      node = { type: "IMP", left: node, right };
    }
    return node;
  }

  // v (Or)
  private parseOr(): ASTNode {
    let node = this.parseAnd();
    while (this.peek() === "v") {
      this.consume();
      const right = this.parseAnd();
      node = { type: "OR", left: node, right };
    }
    return node;
  }

  // ^ (And)
  private parseAnd(): ASTNode {
    let node = this.parseUnary();
    while (this.peek() === "^") {
      this.consume();
      const right = this.parseUnary();
      node = { type: "AND", left: node, right };
    }
    return node;
  }

  // ~ (Not)
  private parseUnary(): ASTNode {
    if (this.peek() === "~") {
      this.consume();
      const expr = this.parseUnary();
      return { type: "NOT", left: expr };
    }
    return this.parsePrimary();
  }

  // Variable or Parentheses
  private parsePrimary(): ASTNode {
    const token = this.peek();
    if (!token) throw new Error("Se esperaba una variable o paréntesis");

    if (token === "(") {
      this.consume();
      const node = this.parseEquivalence();
      this.consume(")");
      return node;
    }

    if (/[a-zA-Z]/.test(token[0])) {
      this.consume();
      return { type: "VAR", val: token };
    }

    throw new Error(`Token inesperado: '${token}'`);
  }
}

// Evaluate AST Node with variable assignments
function evaluate(node: ASTNode, vars: Record<string, boolean>): boolean {
  switch (node.type) {
    case "VAR":
      if (node.val === undefined || !(node.val in vars)) {
        throw new Error(`Variable '${node.val}' no asignada`);
      }
      return vars[node.val];
    case "NOT":
      if (!node.left) throw new Error("Operando faltante para negación");
      return !evaluate(node.left, vars);
    case "AND":
      if (!node.left || !node.right) throw new Error("Operandos faltantes para conjunción");
      return evaluate(node.left, vars) && evaluate(node.right, vars);
    case "OR":
      if (!node.left || !node.right) throw new Error("Operandos faltantes para disyunción");
      return evaluate(node.left, vars) || evaluate(node.right, vars);
    case "IMP":
      if (!node.left || !node.right) throw new Error("Operandos faltantes para implicación");
      const leftVal = evaluate(node.left, vars);
      const rightVal = evaluate(node.right, vars);
      return !leftVal || rightVal;
    case "BICOND":
      if (!node.left || !node.right) throw new Error("Operandos faltantes para bicondicional");
      return evaluate(node.left, vars) === evaluate(node.right, vars);
    default:
      throw new Error("Tipo de nodo desconocido");
  }
}

// Convert AST Node back to clean math logic string format
function nodeToString(node: ASTNode): string {
  switch (node.type) {
    case "VAR":
      return node.val || "";
    case "NOT":
      return `¬(${nodeToString(node.left!)})`;
    case "AND":
      return `(${nodeToString(node.left!)} ∧ ${nodeToString(node.right!)})`;
    case "OR":
      return `(${nodeToString(node.left!)} ∨ ${nodeToString(node.right!)})`;
    case "IMP":
      return `(${nodeToString(node.left!)} → ${nodeToString(node.right!)})`;
    case "BICOND":
      return `(${nodeToString(node.left!)} ↔ ${nodeToString(node.right!)})`;
    default:
      return "";
  }
}

// Extract all unique sub-expressions from the AST for table columns
function getSubexpressions(node: ASTNode, seen = new Set<string>()): { expr: string, node: ASTNode }[] {
  const result: { expr: string, node: ASTNode }[] = [];
  const serialized = nodeToString(node);

  if (node.type === "VAR") {
    return result; // Don't add base variables, they are already standard columns
  }

  // Visit children first
  if (node.left) {
    result.push(...getSubexpressions(node.left, seen));
  }
  if (node.right) {
    result.push(...getSubexpressions(node.right, seen));
  }

  if (!seen.has(serialized)) {
    seen.add(serialized);
    result.push({ expr: serialized, node });
  }

  return result;
}

export default function TruthTableGenerator() {
  const [formulaInput, setFormulaInput] = useState("p -> q");
  const [parsedFormula, setParsedFormula] = useState<ASTNode | null>(null);
  const [variables, setVariables] = useState<string[]>([]);
  const [subexpressions, setSubexpressions] = useState<{ expr: string; node: ASTNode }[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handleGenerate = () => {
    try {
      setErrorMsg(null);
      if (!formulaInput.trim()) {
        throw new Error("Por favor, ingresa una fórmula lógica.");
      }

      const tokens = tokenize(formulaInput);
      if (tokens.length === 0) {
        throw new Error("No se encontraron elementos válidos en la fórmula.");
      }

      const parser = new Parser(tokens);
      const ast = parser.parse();

      // Collect variables
      const varsSet = new Set<string>();
      const collectVars = (node: ASTNode) => {
        if (node.type === "VAR" && node.val) {
          varsSet.add(node.val.toLowerCase()); // Normalize to lowercase for simplicity
        }
        if (node.left) collectVars(node.left);
        if (node.right) collectVars(node.right);
      };
      collectVars(ast);

      const sortedVars = Array.from(varsSet).sort();
      if (sortedVars.length === 0) {
        throw new Error("La fórmula debe contener al menos una variable (ej. p, q, r)");
      }
      if (sortedVars.length > 4) {
        throw new Error("Para evitar tablas excesivamente grandes, el límite es de 4 variables.");
      }

      // Collect unique subexpressions (sorted by length/complexity)
      const subs = getSubexpressions(ast);
      subs.sort((a, b) => a.expr.length - b.expr.length);

      setParsedFormula(ast);
      setVariables(sortedVars);
      setSubexpressions(subs);
      setHasGenerated(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Error al analizar la fórmula.");
      setParsedFormula(null);
      setVariables([]);
      setSubexpressions([]);
      setHasGenerated(false);
    }
  };

  // Generate truth value rows
  const tableRows = useMemo(() => {
    if (!parsedFormula || variables.length === 0) return [];

    const rowsCount = Math.pow(2, variables.length);
    const rows = [];

    for (let i = 0; i < rowsCount; i++) {
      // Build variable assignments
      const assignment: Record<string, boolean> = {};
      variables.forEach((variable, index) => {
        // Compute bit value (MSB to LSB layout)
        const bitOffset = variables.length - 1 - index;
        const bitValue = (i >> bitOffset) & 1;
        assignment[variable] = bitValue === 1; // standard true = 1, false = 0
      });

      // Evaluate subexpressions
      const subVals = subexpressions.map((sub) => {
        return evaluate(sub.node, assignment);
      });

      // Evaluate main formula
      const finalVal = evaluate(parsedFormula, assignment);

      rows.push({
        assignment,
        subVals,
        finalVal,
      });
    }

    return rows;
  }, [parsedFormula, variables, subexpressions]);

  // Check table classification (Tautology, Contradiction, Contingency)
  const classification = useMemo(() => {
    if (tableRows.length === 0) return null;
    const allTrue = tableRows.every((r) => r.finalVal);
    const allFalse = tableRows.every((r) => !r.finalVal);

    if (allTrue) {
      return {
        label: "Tautología",
        color: "bg-emerald-50 text-emerald-700 border-emerald-200",
        desc: "La fórmula es verdadera bajo cualquier asignación de verdad.",
      };
    }
    if (allFalse) {
      return {
        label: "Contradicción",
        color: "bg-rose-50 text-rose-700 border-rose-200",
        desc: "La fórmula es falsa bajo cualquier asignación de verdad.",
      };
    }
    return {
      label: "Contingencia",
      color: "bg-amber-50 text-amber-700 border-amber-200",
      desc: "La fórmula puede ser verdadera o falsa dependiendo de los valores de sus variables.",
    };
  }, [tableRows]);

  const loadExample = (ex: string) => {
    setFormulaInput(ex);
    setTimeout(handleGenerate, 50);
  };

  return (
    <div className="bg-white border border-[#1A1A1B] rounded-none shadow-[6px_6px_0px_0px_#1A1A1B] p-6" id="truth-table-generator">
      <div className="flex flex-col gap-2 mb-6 border-b border-[#1A1A1B]/15 pb-4">
        <h3 className="text-base font-bold text-[#1A1A1B] flex items-center gap-2 uppercase tracking-wider">
          <Sparkles className="w-5 h-5 text-[#4DABF7]" />
          Generador Dinámico de Tablas de Verdad
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Escribe una proposición compuesta para calcular su tabla de verdad paso a paso y clasificarla automáticamente.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Area */}
        <div className="lg:col-span-1 space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Operadores Permitidos</label>
            <div className="grid grid-cols-1 gap-1.5 text-[10px] text-slate-600 bg-[#F8F9FA] p-3 rounded-none border border-[#1A1A1B]/15 font-mono">
              <div>¬ Negación: <code className="bg-slate-200 px-1 font-bold">~</code> o <code className="bg-slate-200 px-1 font-bold">¬</code></div>
              <div>∧ Conjunción: <code className="bg-slate-200 px-1 font-bold">^</code> o <code className="bg-slate-200 px-1 font-bold">∧</code></div>
              <div>∨ Disyunción: <code className="bg-slate-200 px-1 font-bold">v</code> o <code className="bg-slate-200 px-1 font-bold">∨</code></div>
              <div>→ Condicional: <code className="bg-slate-200 px-1 font-bold">-&gt;</code> o <code className="bg-slate-200 px-1 font-bold">→</code></div>
              <div className="pt-1.5 mt-1 border-t border-[#1A1A1B]/10">
                ↔ Bicondicional: <code className="bg-slate-200 px-1 font-bold">&lt;-&gt;</code> o <code className="bg-slate-200 px-1 font-bold">↔</code>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="formula-input" className="block text-[10px] font-bold text-[#1A1A1B] uppercase tracking-widest mb-1.5">
              Fórmula Proposicional
            </label>
            <div className="flex gap-2">
              <input
                id="formula-input"
                type="text"
                value={formulaInput}
                onChange={(e) => setFormulaInput(e.target.value)}
                placeholder="p -> (q ^ ~r)"
                className="flex-1 px-3 py-2 border border-[#1A1A1B] rounded-none text-slate-800 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[#4DABF7]"
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
              />
              <button
                onClick={handleGenerate}
                className="px-4 py-2 bg-[#1A1A1B] hover:bg-black text-white font-bold rounded-none text-xs flex items-center gap-1.5 transition border border-[#1A1A1B] shadow-[2px_2px_0px_0px_#4DABF7] uppercase tracking-wider"
              >
                <Play className="w-4 h-4 text-[#4DABF7]" />
                Generar
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-none text-rose-700 text-xs flex gap-2 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ejemplos para Cargar</span>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => loadExample("p ^ ~p")}
                className="w-full text-left px-2.5 py-1.5 border border-[#1A1A1B] hover:bg-slate-50 rounded-none bg-white text-slate-700 font-mono text-[10px] transition font-semibold"
              >
                p ∧ ¬p (Contradicción)
              </button>
              <button
                onClick={() => loadExample("p v ~p")}
                className="w-full text-left px-2.5 py-1.5 border border-[#1A1A1B] hover:bg-slate-50 rounded-none bg-white text-slate-700 font-mono text-[10px] transition font-semibold"
              >
                p ∨ ¬p (Tautología)
              </button>
              <button
                onClick={() => loadExample("p -> q <=> ~p v q")}
                className="w-full text-left px-2.5 py-1.5 border border-[#1A1A1B] hover:bg-slate-50 rounded-none bg-white text-slate-700 font-mono text-[10px] transition font-semibold"
              >
                p → q ↔ ¬p ∨ q
              </button>
              <button
                onClick={() => loadExample("(p -> q) ^ (q -> r) -> (p -> r)")}
                className="w-full text-left px-2.5 py-1.5 border border-[#1A1A1B] hover:bg-slate-50 rounded-none bg-white text-slate-700 font-mono text-[10px] transition font-semibold"
              >
                Silogismo Hipotético
              </button>
            </div>
          </div>
        </div>

        {/* Output Table Area */}
        <div className="lg:col-span-2 flex flex-col justify-between">
          {!hasGenerated ? (
            <div className="h-full min-h-[250px] flex flex-col items-center justify-center text-slate-400 border border-dashed border-[#1A1A1B] rounded-none p-8 bg-[#F8F9FA]">
              <HelpCircle className="w-10 h-10 text-[#1A1A1B] mb-2 opacity-60" />
              <p className="text-xs font-bold text-[#1A1A1B] uppercase tracking-wider">No se ha generado ninguna tabla aún</p>
              <p className="text-xs text-slate-400 max-w-xs text-center mt-1">
                Ingresa una fórmula y presiona el botón Generar para ver la tabla y su desglose formal de operaciones.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {classification && (
                <div className={`p-4 rounded-none border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${classification.color} border-[#1A1A1B] shadow-[3px_3px_0px_0px_#1A1A1B]`}>
                  <div>
                    <h4 className="text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider">
                      <Info className="w-4 h-4" />
                      Clasificación: {classification.label}
                    </h4>
                    <p className="text-[11px] font-semibold mt-0.5">{classification.desc}</p>
                  </div>
                  <span className="text-[9px] bg-[#1A1A1B] text-[#4DABF7] px-2 py-0.5 rounded-none border border-[#1A1A1B] font-bold select-none self-start sm:self-center">
                    Matemática Lógica
                  </span>
                </div>
              )}

              <div className="overflow-x-auto border border-[#1A1A1B] rounded-none shadow-[4px_4px_0px_0px_#1A1A1B] max-h-80 bg-white">
                <table className="w-full text-left border-collapse text-xs min-w-[500px]">
                  <thead>
                    <tr className="bg-slate-100 border-b border-[#1A1A1B] text-[10px] font-bold text-slate-700 font-mono sticky top-0 uppercase tracking-wider">
                      {variables.map((v) => (
                        <th key={v} className="px-4 py-3 bg-[#4DABF7]/10 text-[#1A1A1B] text-center font-bold border-r border-[#1A1A1B]/20 w-12">
                          {v}
                        </th>
                      ))}
                      {subexpressions.map((sub, idx) => (
                        <th key={idx} className="px-3 py-3 text-slate-700 border-r border-[#1A1A1B]/20 text-center">
                          {sub.expr}
                        </th>
                      ))}
                      <th className="px-4 py-3 bg-[#1A1A1B] text-white text-center font-bold border-l border-[#1A1A1B]">
                        {nodeToString(parsedFormula!)}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-[#1A1A1B]/15 hover:bg-slate-50 transition">
                        {variables.map((v) => (
                          <td key={v} className="px-4 py-2.5 text-center border-r border-[#1A1A1B]/20 font-mono font-bold text-xs">
                            <span className={row.assignment[v] ? "text-emerald-600" : "text-rose-500"}>
                              {row.assignment[v] ? "1" : "0"}
                            </span>
                          </td>
                        ))}
                        {row.subVals.map((val, sIdx) => (
                          <td key={sIdx} className="px-3 py-2.5 text-center border-r border-[#1A1A1B]/20 font-mono text-xs">
                            <span className={val ? "text-emerald-500 font-bold" : "text-rose-400 font-bold"}>
                              {val ? "1" : "0"}
                            </span>
                          </td>
                        ))}
                        <td className="px-4 py-2.5 text-center bg-[#4DABF7]/10 border-l border-[#1A1A1B] font-mono font-bold text-xs text-[#1A1A1B]">
                          <span className={row.finalVal ? "text-emerald-600" : "text-rose-600"}>
                            {row.finalVal ? "1" : "0"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="text-[10px] text-slate-500 flex items-start gap-1.5 bg-[#F8F9FA] p-3 rounded-none border border-[#1A1A1B]/15 leading-relaxed">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>La tabla se evalúa de izquierda a derecha. Usamos la nomenclatura binaria clásica <code className="font-bold text-[#1A1A1B]">1</code> (Verdadero) y <code className="font-bold text-[#1A1A1B]">0</code> (Falso) para una claridad lógica impecable.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
