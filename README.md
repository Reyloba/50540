# Analizador Sintáctico con ANTLR4 y JavaScript

Alumno: Renzo Ezequiel Reyloba  
Legajo: 50540  
Tema: 39568_13  

## Descripción

Este proyecto implementa un analizador léxico y sintáctico para un sub-lenguaje reducido de JavaScript usando ANTLR4 y JavaScript.

El lenguaje reconocido permite declarar una función con la palabra reservada `function`, recibir una lista opcional de parámetros, ejecutar sentencias de expresión y sentencias `console.log`.

## Gramática asignada

La gramática original asignada se encuentra en el archivo:

```txt
gramatica_asignada.txt
```

La gramática implementada para ANTLR4 se encuentra en:

```txt
analizador/MiniJS.g4
```

## Estructura del repositorio

```txt
50540/
│
├── analizador/
│   ├── MiniJS.g4
│   ├── index.js
│   ├── input.txt
│   ├── package.json
│   └── generated/
│
├── ejemplos/
│   ├── correcto1.txt
│   ├── correcto2.txt
│   ├── incorrecto1.txt
│   └── incorrecto2.txt
│
├── gramatica_asignada.txt
└── README.md
```

## Requisitos

- Java JRE 1.8 o superior.
- Node.js 16 o superior.
- ANTLR4 instalado y disponible desde la terminal con el comando `antlr4`.
- Visual Studio Code.
- Git.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/USUARIO/50540.git
cd 50540/analizador
```

Instalar dependencias de Node.js:

```bash
npm install
```

Generar los archivos del lexer y parser con ANTLR4:

```bash
npm run generate
```

## Ejecución

Para ejecutar el analizador con el archivo `input.txt`:

```bash
npm start
```

También puede ejecutarse indicando otro archivo de entrada:

```bash
node index.js ../ejemplos/correcto1.txt --args=5,3
node index.js ../ejemplos/correcto2.txt --args=10
node index.js ../ejemplos/incorrecto1.txt
node index.js ../ejemplos/incorrecto2.txt
```

## Scripts incluidos

```bash
npm run generate
npm start
npm run test:correcto1
npm run test:correcto2
npm run test:incorrecto1
npm run test:incorrecto2
```

## Salida del programa

El analizador muestra:

1. El código fuente leído desde el archivo de entrada.
2. Una tabla de lexemas y tokens reconocidos.
3. El resultado del análisis léxico y sintáctico.
4. En caso de error, línea, columna y causa del problema.
5. El árbol de análisis sintáctico en formato de texto.
6. Una interpretación básica del código fuente.

## Ejemplo de entrada válida

```js
function calcular(a, b) {
    console.log(a + b);
    a - b;
    console.log((a + 10) - b);
}
```

## Observaciones

Para la interpretación básica, los valores de los parámetros pueden pasarse por consola usando `--args`.

Ejemplo:

```bash
node index.js input.txt --args=5,3
```

Si no se pasan valores, el intérprete asigna valores numéricos automáticos a los parámetros.
