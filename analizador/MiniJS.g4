grammar MiniJS;

program
    : functionDeclaration EOF
    ;

functionDeclaration
    : FUNCTION Identifier LPAREN parameterList? RPAREN LBRACE functionBody RBRACE
    ;

parameterList
    : Identifier (COMMA Identifier)*
    ;

functionBody
    : statement*
    ;

statement
    : expressionStatement
    | consoleStatement
    ;

expressionStatement
    : expression SEMI
    ;

consoleStatement
    : CONSOLE DOT LOG LPAREN expression RPAREN SEMI
    ;

expression
    : term ((ADD | SUB) term)*
    ;

term
    : Identifier
    | Number
    | LPAREN expression RPAREN
    ;

FUNCTION : 'function';
CONSOLE  : 'console';
LOG      : 'log';

LPAREN : '(';
RPAREN : ')';
LBRACE : '{';
RBRACE : '}';
COMMA  : ',';
DOT    : '.';
SEMI   : ';';
ADD    : '+';
SUB    : '-';

Identifier
    : [a-zA-Z] [a-zA-Z0-9_]*
    ;

Number
    : [0-9]+
    ;

WS
    : [ \t\r\n]+ -> skip
    ;
