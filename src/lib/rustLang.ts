import { StreamLanguage, type StringStream } from '@codemirror/language';

const KEYWORDS = new Set([
  'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn',
  'else', 'enum', 'extern', 'false', 'fn', 'for', 'if', 'impl', 'in',
  'let', 'loop', 'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return',
  'self', 'Self', 'static', 'struct', 'super', 'trait', 'true', 'type',
  'unsafe', 'use', 'where', 'while', 'macro_rules',
]);

const TYPES = new Set([
  'bool', 'char', 'str', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize',
  'i8', 'i16', 'i32', 'i64', 'i128', 'isize', 'f32', 'f64',
  'String', 'Vec', 'Option', 'Some', 'None', 'Result', 'Ok', 'Err',
  'Box', 'Rc', 'Arc', 'RefCell', 'Mutex', 'RwLock', 'Weak', 'HashMap', 'BTreeMap',
  'HashSet', 'Value', 'Error',
]);

interface RustState {
  blockCommentDepth: number;
  inString: boolean;
}

function tokenizeRust(stream: StringStream, state: RustState): string | null {
  if (state.blockCommentDepth > 0) {
    while (!stream.eol()) {
      if (stream.match('/*')) {
        state.blockCommentDepth += 1;
      } else if (stream.match('*/')) {
        state.blockCommentDepth -= 1;
        if (state.blockCommentDepth === 0) break;
      } else {
        stream.next();
      }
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
    state.blockCommentDepth = 1;
    return tokenizeRust(stream, state);
  }

  if (stream.match('#[') || stream.match('#![')) {
    while (!stream.eol() && stream.next() !== ']') {
      // consume attribute header
    }
    return 'meta';
  }

  if (stream.peek() === '"') {
    stream.next();
    state.inString = true;
    return tokenizeRust(stream, state);
  }

  // Lifetimes like 'a or 'static vs char literal 'x'
  if (stream.match(/^'(?:\\.|[^'\\])'/)) {
    return 'string';
  }
  if (stream.match(/^'[a-zA-Z_][a-zA-Z0-9_]*/)) {
    return 'variableName.special';
  }

  if (stream.match(/^(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?\d+)?)(?:_[iu]\d+|_usize|_isize|_f\d+)?/)) {
    return 'number';
  }

  if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_]*!/)) {
    return 'macroName';
  }

  if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_]*/)) {
    const word = stream.current();
    if (KEYWORDS.has(word)) return 'keyword';
    if (TYPES.has(word)) return 'typeName';
    if (stream.peek() === '(') return 'function';
    return 'variableName';
  }

  stream.next();
  return null;
}

const rustLanguage = StreamLanguage.define<RustState>({
  startState: () => ({ blockCommentDepth: 0, inString: false }),
  token: tokenizeRust,
});

export function rust() {
  return rustLanguage;
}
