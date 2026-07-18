import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY_MISSING");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Endpoint to verify mathematical proofs and logic steps
app.post("/api/gemini/verify-proof", async (req, res) => {
  try {
    const { theorem, proof } = req.body;
    if (!theorem || !proof) {
      return res.status(400).json({ error: "Faltan parámetros 'theorem' o 'proof'" });
    }

    const ai = getGeminiClient();
    const systemPrompt = `Eres un tutor experto en Lógica Matemática y Matemáticas de nivel universitario.
Tu tarea es analizar detalladamente y de forma rigurosa la demostración o los pasos de lógica proporcionados por el estudiante para un teorema o problema dado.

Debes responder utilizando formato Markdown estructurado con las siguientes secciones obligatorias en español:
### 📊 Diagnóstico General
Indica de forma clara si la demostración es:
- **Completamente Correcta**: Todos los pasos son rigurosos y justificados.
- **Parcialmente Correcta**: La idea es correcta, pero hay vacíos lógicos, falta de rigor o saltos injustificados.
- **Incorrecta / Contiene Falacias**: Hay errores conceptuales graves, falacias lógicas (como afirmar el consecuente, negar el antecedente) o suposiciones inválidas.

### 🔍 Análisis Paso a Paso
Analiza cada paso o línea de la demostración del estudiante. Explica qué regla de inferencia o propiedad matemática se usó y si es válida. Si hay un error, detállalo con precisión matemática.

### ⚠️ Errores o Vacíos Detectados
Enumera de manera clara los errores lógicos, falacias, errores algebraicos o asunciones no demostradas. Si no hay ninguno, felicita al estudiante.

### 💡 Sugerencias para Mejorar
Brinda pistas constructivas o preguntas orientadoras para que el estudiante corrija su demostración por sí mismo. No le des la solución completa directamente, anímalo a deducirla.

Utiliza notación matemática clara (usando símbolos lógicos estándar como ∧, ∨, ¬, →, ↔, ∀, ∃, ∈, ⊂, ≡).`;

    const userPrompt = `Teorema o problema a demostrar:
${theorem}

Demostración del estudiante:
${proof}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      },
    });

    res.json({ feedback: response.text });
  } catch (error: any) {
    console.error("Error en verify-proof:", error);
    if (error.message === "GEMINI_API_KEY_MISSING") {
      return res.status(500).json({ 
        error: "Falta configurar la API Key de Gemini en los Secretos de AI Studio." 
      });
    }
    res.status(500).json({ error: "Ocurrió un error al procesar tu demostración." });
  }
});

// Endpoint to generate logic/math problems
app.post("/api/gemini/generate-problem", async (req, res) => {
  try {
    const { topic, difficulty } = req.body;
    if (!topic || !difficulty) {
      return res.status(400).json({ error: "Faltan parámetros 'topic' o 'difficulty'" });
    }

    const ai = getGeminiClient();
    const systemPrompt = `Eres un creador de problemas de Lógica Matemática y Teoría de Conjuntos.
Genera un problema de matemáticas o lógica riguroso e interesante sobre el tema y nivel de dificultad solicitados.

Debes responder estrictamente en formato JSON válido con la siguiente estructura:
{
  "statement": "El enunciado del problema (en español, bien explicado, utilizando símbolos lógicos/matemáticos apropiados)",
  "hints": [
    "Pista 1: Una sugerencia inicial sutil",
    "Pista 2: Una sugerencia más explícita o recordatorio de definición"
  ],
  "solution": "La solución detallada paso a paso o demostración formal para que el alumno la consulte como autoevaluación"
}

No agregues texto antes ni después del JSON, solo el JSON puro.`;

    const userPrompt = `Genera un ejercicio sobre:
Tema: ${topic}
Dificultad: ${difficulty} (Básico, Intermedio o Avanzado)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["statement", "hints", "solution"],
          properties: {
            statement: { type: Type.STRING },
            hints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            solution: { type: Type.STRING }
          }
        }
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text.trim());
      res.json(data);
    } else {
      throw new Error("No se obtuvo respuesta del modelo");
    }
  } catch (error: any) {
    console.error("Error en generate-problem:", error);
    if (error.message === "GEMINI_API_KEY_MISSING") {
      return res.status(500).json({ 
        error: "Falta configurar la API Key de Gemini en los Secretos de AI Studio." 
      });
    }
    res.status(500).json({ error: "Error al generar el problema interactivo." });
  }
});

// Endpoint for general AI math tutor consultation
app.post("/api/gemini/ask-tutor", async (req, res) => {
  try {
    const { question, context } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Falta el parámetro 'question'" });
    }

    const ai = getGeminiClient();
    const systemPrompt = `Eres 'Sofia', la tutora de IA especialista en Lógica y Matemática del curso.
Tu meta es guiar al estudiante de manera clara, rigurosa y amigable.
Responde de forma concisa pero con rigor formal, utilizando notación lógica cuando corresponda.
Da explicaciones intuitivas seguidas por la formalización rigurosa para entrenar el pensamiento abstracto.
Usa listas, ejemplos claros y bloques de código monospaciado para fórmulas complejas si es necesario.
Responde siempre en español de forma motivadora.`;

    const userPrompt = `${context ? `Contexto del tema actual: ${context}\n` : ""}Pregunta del estudiante: ${question}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.5,
      },
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Error en ask-tutor:", error);
    if (error.message === "GEMINI_API_KEY_MISSING") {
      return res.status(500).json({ 
        error: "Sofia está desconectada porque falta configurar la API Key de Gemini en los Secretos." 
      });
    }
    res.status(500).json({ error: "Sofía tuvo un pequeño contratiempo al procesar tu pregunta." });
  }
});

// Serve Vite in development, static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
