import { StreamLanguage, type StringStream } from '@codemirror/language';

const KEYWORDS = new Set([
  'abstract', 'assert', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'default', 'do', 'else', 'enum', 'extends', 'final', 'finally', 'for',
  'goto', 'if', 'implements', 'import', 'instanceof', 'interface', 'native',
  'new', 'package', 'private', 'protected', 'public', 'return', 'static',
  'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
  'transient', 'try', 'void', 'volatile', 'while', 'var', 'record', 'sealed',
  'permits', 'yield', 'true', 'false', 'null',
]);

const TYPES = new Set([
  'boolean', 'byte', 'char', 'double', 'float', 'int', 'long', 'short',
  'String', 'Object', 'Integer', 'Long', 'Double', 'Float', 'Boolean', 'Character',
  'List', 'ArrayList', 'LinkedList', 'Map', 'HashMap', 'TreeMap', 'LinkedHashMap',
  'Set', 'HashSet', 'TreeSet', 'Queue', 'Deque', 'ArrayDeque', 'PriorityQueue',
  'Stack', 'Arrays', 'Collections', 'Math', 'StringBuilder', 'Optional',
]);

interface JavaState {
  inBlockComment: boolean;
  inString: boolean;
}

function tokenizeJava(stream: StringStream, state: JavaState): string | null {
  if (state.inBlockComment) {
    while (!stream.eol()) {
      if (stream.match('*/')) {
        state.inBlockComment = false;
        break;
      }
      stream.next();
    }
    return 'comment';
  }

  if (state.inString) {
    while (!stream.eol()) {
      const ch = stream.next();
      if (ch === '\\') {
        stream.next();
      } else if (ch === '"') {
        state.inString = false;
        break;
      }
    }
    return 'string';
  }

  if (stream.eatSpace()) return null;

  if (stream.match('//')) {
    stream.skipToEnd();
    return 'comment';
  }

  if (stream.match('/*')) {
    state.inBlockComment = true;
    return tokenizeJava(stream, state);
  }

  if (stream.match(/^@[A-Za-z_][A-Za-z0-9_]*/)) {
    return 'meta';
  }

  if (stream.peek() === '"') {
    stream.next();
    state.inString = true;
    return tokenizeJava(stream, state);
  }

  if (stream.match(/^'(?:\\.|[^'\\])'/)) {
    return 'string';
  }

  if (stream.match(/^(?:0x[0-9a-fA-F_]+|0b[01_]+|\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?\d+)?)[lLfFdD]?/)) {
    return 'number';
  }

  if (stream.match(/^[A-Za-z_$][A-Za-z0-9_$]*/)) {
    const word = stream.current();
    if (KEYWORDS.has(word)) return 'keyword';
    if (TYPES.has(word)) return 'typeName';
    if (stream.peek() === '(') return 'function';
    return 'variableName';
  }

  stream.next();
  return null;
}

const javaLanguage = StreamLanguage.define<JavaState>({
  startState: () => ({ inBlockComment: false, inString: false }),
  token: tokenizeJava,
});

export function java() {
  return javaLanguage;
}
