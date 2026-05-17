import antlr4 from "antlr4";
import fs from "fs";

import MiniJSLexer from "./generated/MiniJSLexer.js";
import MiniJSParser from "./generated/MiniJSParser.js";
import MiniJSVisitor from "./generated/MiniJSVisitor.js";

class SyntaxErrorListener extends antlr4.error.ErrorListener {
  constructor() {
    super();
    this.errors = [];
  }

  syntaxError(recognizer, offendingSymbol, line, column, msg) {
    this.errors.push({
      line,
      column,
      message: msg,
      symbol: offendingSymbol?.text ?? ""
    });
  }
}

class InterpreterVisitor extends MiniJSVisitor {
  constructor(args = []) {
    super();
    this.environment = {};
    this.args = args;
  }

  visitProgram(ctx) {
    return this.visit(ctx.functionDeclaration());
  }

  visitFunctionDeclaration(ctx) {
    const functionName = ctx.Identifier().getText();
    const paramsCtx = ctx.parameterList();
    const params = paramsCtx ? paramsCtx.Identifier().map(token => token.getText()) : [];

    params.forEach((param, index) => {
      const rawValue = this.args[index];
      this.environment[param] = Number.isFinite(rawValue) ? rawValue : index + 1;
    });

    console.log("\n=== Interpretación básica ===");
    console.log(`Función detectada: ${functionName}`);

    if (params.length > 0) {
      console.log("Parámetros usados:");
      for (const param of params) {
        console.log(`  ${param} = ${this.environment[param]}`);
      }
    } else {
      console.log("La función no tiene parámetros.");
    }

    console.log("\nSalida del intérprete:");
    return this.visit(ctx.functionBody());
  }

  visitFunctionBody(ctx) {
    for (const statement of ctx.statement()) {
      this.visit(statement);
    }
    return null;
  }

  visitStatement(ctx) {
    if (ctx.expressionStatement()) {
      return this.visit(ctx.expressionStatement());
    }

    if (ctx.consoleStatement()) {
      return this.visit(ctx.consoleStatement());
    }

    return null;
  }

  visitExpressionStatement(ctx) {
    const value = this.visit(ctx.expression());
    console.log(`  [expresión] ${ctx.expression().getText()} = ${value}`);
    return value;
  }

  visitConsoleStatement(ctx) {
    const value = this.visit(ctx.expression());
    console.log(`  console.log -> ${value}`);
    return value;
  }

  visitExpression(ctx) {
    let result = this.visit(ctx.term(0));

    for (let i = 1; i < ctx.children.length; i += 2) {
      const operator = ctx.children[i].getText();
      const value = this.visit(ctx.children[i + 1]);

      if (operator === "+") {
        result += value;
      } else if (operator === "-") {
        result -= value;
      }
    }

    return result;
  }

  visitTerm(ctx) {
    if (ctx.Number()) {
      return Number(ctx.Number().getText());
    }

    if (ctx.Identifier()) {
      const name = ctx.Identifier().getText();

      if (!(name in this.environment)) {
        throw new Error(`Identificador no definido en la interpretación: ${name}`);
      }

      return this.environment[name];
    }

    if (ctx.expression()) {
      return this.visit(ctx.expression());
    }

    throw new Error(`Término no reconocido: ${ctx.getText()}`);
  }
}

function getTokenName(tokenType) {
  if (tokenType === antlr4.Token.EOF) {
    return "EOF";
  }

  const symbolicName = MiniJSLexer.symbolicNames?.[tokenType];
  const literalName = MiniJSLexer.literalNames?.[tokenType];

  return symbolicName || literalName || `TOKEN_${tokenType}`;
}

function printTokenTable(source) {
  const inputStream = antlr4.CharStreams.fromString(source);
  const lexer = new MiniJSLexer(inputStream);
  const tokens = lexer.getAllTokens();

  console.log("\n=== Tabla de lexemas y tokens ===");
  console.log("LEXEMA".padEnd(20) + "TOKEN".padEnd(20) + "LÍNEA".padEnd(8) + "COLUMNA");

  for (const token of tokens) {
    console.log(
      token.text.padEnd(20) +
      getTokenName(token.type).padEnd(20) +
      String(token.line).padEnd(8) +
      token.column
    );
  }
}

function parseSource(source) {
  const chars = antlr4.CharStreams.fromString(source);
  const lexer = new MiniJSLexer(chars);
  const tokenStream = new antlr4.CommonTokenStream(lexer);
  const parser = new MiniJSParser(tokenStream);

  const errorListener = new SyntaxErrorListener();

  lexer.removeErrorListeners();
  parser.removeErrorListeners();

  lexer.addErrorListener(errorListener);
  parser.addErrorListener(errorListener);

  parser.buildParseTrees = true;

  const tree = parser.program();

  return {
    parser,
    tree,
    errors: errorListener.errors
  };
}

function readArgs() {
  const argText = process.argv.find(arg => arg.startsWith("--args="));
  if (!argText) {
    return [];
  }

  return argText
    .replace("--args=", "")
    .split(",")
    .filter(value => value.trim() !== "")
    .map(value => Number(value.trim()));
}

function main() {
  const filePath = process.argv[2] || "input.txt";

  if (!fs.existsSync(filePath)) {
    console.error(`No se encontró el archivo de entrada: ${filePath}`);
    process.exit(1);
  }

  const source = fs.readFileSync(filePath, "utf8");

  console.log("=== Código fuente recibido ===");
  console.log(source);

  printTokenTable(source);

  const { parser, tree, errors } = parseSource(source);

  console.log("\n=== Análisis léxico y sintáctico ===");

  if (errors.length > 0) {
    console.log("La entrada contiene errores.");

    for (const error of errors) {
      console.log(
        `Línea ${error.line}, columna ${error.column}: ${error.message}`
      );
    }

    process.exit(1);
  }

  console.log("La entrada es correcta.");

  console.log("\n=== Árbol de análisis sintáctico ===");
  console.log(tree.toStringTree(parser.ruleNames));

  try {
    const args = readArgs();
    const interpreter = new InterpreterVisitor(args);
    interpreter.visit(tree);
  } catch (error) {
    console.log("\n=== Error durante la interpretación ===");
    console.log(error.message);
    process.exit(1);
  }
}

main();
