import { Topic } from "../types";

export const LESSONS_DATA: Topic[] = [
  {
    id: "proposiciones",
    title: "1. Lógica Proposicional y Tablas de Verdad",
    shortDescription: "Domina el cálculo proposicional, conectores lógicos, tautologías y contingencias.",
    iconName: "Binary",
    playgroundType: "truth-table",
    lessonContent: `La **Lógica Proposicional** es la rama de la lógica matemática que estudia las proposiciones (enunciados declarativos que pueden ser verdaderos o falsos) y cómo se combinan a través de conectores lógicos.

### 1. Conectores Lógicos Principales
*   **Negación ($\neg$)**: Invierte el valor de verdad. Si $p$ es verdadero ($V$), $\neg p$ es falso ($F$).
*   **Conjunción ($\land$)**: Verdadero solo si ambos operandos son verdaderos. ($p \land q$).
*   **Disyunción ($\lor$)**: Falso solo si ambos operandos son falsos. ($p \lor q$).
*   **Condicional / Implicación ($\to$)**: Indica que si ocurre el antecedente, ocurre el consecuente. Es falso únicamente cuando el antecedente es verdadero y el consecuente es falso ($p \to q$).
*   **Bicondicional / Equivalencia ($\leftrightarrow$)**: Verdadero si ambos operandos tienen el mismo valor de verdad ($p \leftrightarrow q$).

### 2. Tablas de Verdad y Evaluación
Una tabla de verdad lista todas las combinaciones posibles de valores para las variables proposicionales. Si tienes $n$ variables, tendrás $2^n$ filas.

### 3. Clasificación de Fórmulas
1.  **Tautología**: Siempre verdadera, sin importar los valores de las variables (ej. $p \lor \neg p$).
2.  **Contradicción**: Siempre falsa (ej. $p \land \neg p$).
3.  **Contingencia**: Puede ser verdadera o falsa dependiendo de las variables (ej. $p \to q$).`,
    exercises: [
      {
        id: "prop_1",
        question: "¿Cuál de las siguientes proposiciones compuestas es una Tautología?",
        options: [
          "p ∧ ¬p",
          "p → (q → p)",
          "p → (p ∧ q)",
          "(p ∨ q) → q"
        ],
        correctAnswer: "p → (q → p)",
        explanation: "p → (q → p) es una tautología. Si p es Falso, la implicación es inmediatamente Verdadera por vaciedad. Si p es Verdadero, (q → p) debe ser evaluado; como p es Verdadero, la implicación de retorno (q → p) siempre será Verdadera, por lo que toda la expresión resulta Verdadera en todo escenario.",
        inputType: "multiple-choice"
      },
      {
        id: "prop_2",
        question: "Si 'p → q' es Falso, ¿cuáles son los valores de verdad de p y q respectivamente?",
        options: [
          "p es Verdadero, q es Verdadero",
          "p es Falso, q es Verdadero",
          "p es Verdadero, q es Falso",
          "p es Falso, q es Falso"
        ],
        correctAnswer: "p es Verdadero, q es Falso",
        explanation: "Una implicación p → q únicamente es falsa en el caso de que la premisa o antecedente (p) sea verdadero y la conclusión o consecuente (q) sea falso.",
        inputType: "multiple-choice"
      }
    ]
  },
  {
    id: "cuantificadores",
    title: "2. Cuantificadores y Lógica de Predicados",
    shortDescription: "Expresa afirmaciones generales sobre conjuntos usando cuantificación universal y existencial.",
    iconName: "Compass",
    playgroundType: "quantifiers",
    lessonContent: `La **Lógica de Predicados** (o de Primer Orden) extiende la lógica proposicional permitiéndonos hablar de objetos individuales, sus propiedades y relaciones mediante variables y cuantificadores.

### 1. ¿Qué es un Predicado?
Un predicado es una afirmación sobre un sujeto que contiene variables libres. Se denota como $P(x)$, donde $x$ es el sujeto. El valor de verdad depende del valor que tome $x$ dentro del **Universo de Discurso**.

### 2. Cuantificadores Lógicos
*   **Cuantificador Universal ($\forall$)**: Afirma que la propiedad se cumple para **todos** los elementos del universo.
    *   *Sintaxis*: $\forall x, P(x)$ ("Para todo x, se cumple P(x)").
*   **Cuantificador Existencial ($\exists$)**: Afirma que existe **al menos un** elemento en el universo que cumple la propiedad.
    *   *Sintaxis*: $\exists x, P(x)$ ("Existe un x tal que se cumple P(x)").

### 3. Negación de Cuantificadores (Equivalencias Duales)
Negar una proposición cuantificada consiste en cambiar el tipo de cuantificador y negar el predicado interno:
1.  $\neg (\forall x, P(x)) \equiv \exists x, \neg P(x)$ (Decir 'no todos cumplen P' es igual a 'existe alguno que no cumple P').
2.  $\neg (\exists x, P(x)) \equiv \forall x, \neg P(x)$ (Decir 'no existe nadie que cumpla P' equivale a 'todos no cumplen P').`,
    exercises: [
      {
        id: "quant_1",
        question: "¿Cuál es la negación lógica formal de la afirmación: 'Todos los estudiantes aprueban el examen'?",
        options: [
          "Ningún estudiante aprueba el examen.",
          "Todos los estudiantes reprueban el examen.",
          "Existe al menos un estudiante que no aprueba el examen.",
          "Algunos estudiantes aprueban el examen."
        ],
        correctAnswer: "Existe al menos un estudiante que no aprueba el examen.",
        explanation: "La negación de un cuantificador universal 'Para todo x se cumple P(x)' es un cuantificador existencial 'Existe al menos un x que no cumple P(x)' (¬∀x P(x) ≡ ∃x ¬P(x)).",
        inputType: "multiple-choice"
      }
    ]
  },
  {
    id: "demostraciones",
    title: "3. Métodos y Técnicas de Demostración",
    shortDescription: "Aprende el arte del rigor matemático mediante inducción, contradicción y contraposición.",
    iconName: "FileText",
    playgroundType: "proof-assistant",
    lessonContent: `Una **Demostración Matemática** es un argumento lógico riguroso que establece de forma indiscutible la veracidad de una afirmación matemática a partir de axiomas o teoremas ya probados.

### Métodos Clásicos de Demostración

#### 1. Demostración Directa
Para probar una implicación $p \to q$, asumimos que la hipótesis $p$ es verdadera y, mediante deducciones lógicas válidas, demostramos que la tesis $q$ también lo es.

#### 2. Demostración por Contraposición
Se basa en la equivalencia lógica de que $p \to q \equiv \neg q \to \neg p$.
Asumimos que la conclusión $q$ es falsa ($\neg q$) y demostramos que el antecedente $p$ también debe ser falso ($\neg p$).

#### 3. Reducción al Absurdo / Contradicción
Para probar que una proposición $p$ es verdadera, asumimos de forma temporal su negación ($\neg p$). Si de esto deducimos una contradicción lógica clara (como $0 = 1$ o $q \land \neg q$), concluimos que $\neg p$ es falso, por lo tanto $p$ debe ser verdadero.

#### 4. Inducción Matemática
Esencial para probar proposiciones sobre el conjunto de números naturales $\mathbb{N}$:
1.  **Caso Base**: Probar que se cumple para el primer elemento (generalmente $n=1$).
2.  **Paso Inductivo**: Asumir que se cumple para $n=k$ (**Hipótesis Inductiva**) y probar que entonces obligatoriamente se cumple para $n=k+1$ (**Tesis Inductiva**).`,
    exercises: [
      {
        id: "proof_ex1",
        question: "Si queremos probar que 'Si n² es par, entonces n es par' por contraposición, ¿cuál es nuestra hipótesis de partida?",
        options: [
          "Asumimos que n² es impar.",
          "Asumimos que n es impar.",
          "Asumimos que n² es par.",
          "Asumimos que n es par."
        ],
        correctAnswer: "Asumimos que n es impar.",
        explanation: "Por contraposición (¬q → ¬p), negamos la tesis (q: 'n es par', cuya negación es 'n es impar') para intentar demostrar la negación de la hipótesis (p: 'n² es par', cuya negación es 'n² es impar').",
        inputType: "multiple-choice"
      }
    ]
  },
  {
    id: "conjuntos",
    title: "4. Teoría de Conjuntos y Venn",
    shortDescription: "Comprende operaciones de conjuntos, álgebras de Boole e identidades de conjuntos con soporte visual.",
    iconName: "Layers",
    playgroundType: "venn-diagram",
    lessonContent: `Un **Conjunto** es una colección de objetos bien definidos llamados *elementos*. La **Teoría de Conjuntos** es el fundamento de casi todas las matemáticas modernas.

### 1. Operaciones Fundamentales
Sean $A$ y $B$ conjuntos dentro de un universo $U$:
*   **Unión ($A \cup B$)**: Elementos que están en $A$, en $B$ o en ambos.
*   **Intersección ($A \cap B$)**: Elementos que están en $A$ y simultáneamente en $B$.
*   **Diferencia ($A \setminus B$)**: Elementos que pertenecen a $A$ pero no a $B$.
*   **Complemento ($A^c$)**: Elementos del universo $U$ que no pertenecen al conjunto $A$.
*   **Diferencia Simétrica ($A \Delta B$)**: Elementos que están en $A$ o en $B$, pero no en ambos.

### 2. Propiedades Clave (Álgebra de Conjuntos)
Las operaciones de conjuntos forman un álgebra booleana y cumplen identidades cruciales:
*   **Leyes Distributivas**:
    *   $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$
*   **Leyes de De Morgan para Conjuntos**:
    *   $(A \cup B)^c = A^c \cap B^c$
    *   $(A \cap B)^c = A^c \cup B^c$`,
    exercises: [
      {
        id: "set_ex1",
        question: "De acuerdo con las leyes de De Morgan, ¿a qué equivale la expresión (A ∩ B)ᶜ?",
        options: [
          "Aᶜ ∩ Bᶜ",
          "Aᶜ ∪ Bᶜ",
          "A ∪ B",
          "Aᶜ \\ Bᶜ"
        ],
        correctAnswer: "Aᶜ ∪ Bᶜ",
        explanation: "Las leyes de De Morgan afirman que el complemento de la intersección es igual a la unión de los complementos individuales: (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ.",
        inputType: "multiple-choice"
      }
    ]
  },
  {
    id: "relaciones",
    title: "5. Relaciones y Funciones",
    shortDescription: "Analiza propiedades de reflexividad, simetría, transitividad y bijecciones matemáticas.",
    iconName: "GitMerge",
    playgroundType: "relations",
    lessonContent: `Un concepto fundamental en matemáticas es el de establecer correspondencia entre objetos. Esto se formaliza mediante relaciones y funciones.

### 1. Relaciones Binarias
Una relación binaria $R$ de un conjunto $A$ en sí mismo es un subconjunto del producto cartesiano $A \times A$. Escribimos $x R y$ si $(x, y) \in R$.

#### Propiedades de las Relaciones sobre un Conjunto $A$:
1.  **Reflexiva**: Todo elemento se relaciona consigo mismo.
    *   $\forall x \in A, (x, x) \in R$.
2.  **Simétrica**: Si un elemento se relaciona con otro, el segundo se relaciona con el primero.
    *   $\forall x, y \in A, (x, y) \in R \to (y, x) \in R$.
3.  **Antisimétrica**: Si dos elementos se relacionan mutuamente, deben ser el mismo elemento.
    *   $\forall x, y \in A, ((x, y) \in R \land (y, x) \in R) \to x = y$.
4.  **Transitiva**: Si $x$ se relaciona con $y$, e $y$ con $z$, entonces $x$ se relaciona con $z$.
    *   $\forall x, y, z \in A, ((x, y) \in R \land (y, z) \in R) \to (x, z) \in R$.

### 2. Relaciones de Equivalencia
Una relación se denomina de **Equivalencia** si cumple simultáneamente las propiedades de ser **Reflexiva, Simétrica y Transitiva**.`,
    exercises: [
      {
        id: "rel_ex1",
        question: "Si una relación es Reflexiva, Simétrica y Transitiva, se clasifica como una relación de...",
        options: [
          "Relación de Orden Total",
          "Relación de Orden Parcial",
          "Relación de Equivalencia",
          "Relación Inversa"
        ],
        correctAnswer: "Relación de Equivalencia",
        explanation: "Las relaciones de equivalencia se caracterizan por cumplir simultáneamente las propiedades de reflexividad, simetría y transitividad, permitiendo clasificar los elementos del conjunto en grupos llamados clases de equivalencia.",
        inputType: "multiple-choice"
      }
    ]
  }
];
