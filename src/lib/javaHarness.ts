import type { TestCase } from '../data/problems';

export type JavaType =
  | 'int'
  | 'long'
  | 'double'
  | 'boolean'
  | 'String'
  | 'int[]'
  | 'long[]'
  | 'double[]'
  | 'boolean[]'
  | 'Integer[]'
  | 'String[]'
  | 'int[][]'
  | 'long[][]'
  | 'String[][]'
  | 'Object[]'
  | 'Object[][]'
  | 'Object';

function fitsInt32(n: number): boolean {
  return Number.isInteger(n) && n >= -2147483648 && n <= 2147483647;
}

function inferSingleValueType(val: unknown): JavaType {
  if (val === null || val === undefined) return 'Object';
  if (typeof val === 'boolean') return 'boolean';
  if (typeof val === 'number') {
    if (!Number.isInteger(val)) return 'double';
    return fitsInt32(val) ? 'int' : 'long';
  }
  if (typeof val === 'string') return 'String';
  if (Array.isArray(val)) return inferArrayType(val);
  return 'Object';
}

function inferArrayType(items: unknown[]): JavaType {
  if (items.length === 0) return 'int[]';
  const hasNull = items.some((x) => x === null || x === undefined);
  const nonNull = items.filter((x) => x !== null && x !== undefined);
  if (hasNull && nonNull.length > 0 && nonNull.every((x) => typeof x === 'number' && fitsInt32(x))) {
    return 'Integer[]';
  }
  const kinds = new Set(items.map(inferSingleValueType));
  if (kinds.size === 1) {
    const sole = [...kinds][0];
    if (sole === 'int') return 'int[]';
    if (sole === 'long') return 'long[]';
    if (sole === 'double') return 'double[]';
    if (sole === 'boolean') return 'boolean[]';
    if (sole === 'String') return 'String[]';
    if (sole === 'int[]') return 'int[][]';
    if (sole === 'long[]') return 'long[][]';
    if (sole === 'String[]') return 'String[][]';
    if (sole === 'Object[]') return 'Object[][]';
  }
  if (kinds.size === 2 && kinds.has('int') && kinds.has('long')) return 'long[]';
  if (kinds.size === 2 && (kinds.has('int') || kinds.has('long')) && kinds.has('double')) return 'double[]';
  if (items.every((it) => Array.isArray(it))) return 'Object[][]';
  return 'Object[]';
}

function mergeTypes(types: JavaType[]): JavaType {
  const unique = new Set(types);
  if (unique.size === 0) return 'int';
  if (unique.size === 1) return [...unique][0];
  if (unique.size === 2 && unique.has('int') && unique.has('long')) return 'long';
  if (unique.size === 2 && unique.has('int[]') && unique.has('long[]')) return 'long[]';
  if (unique.size === 2 && unique.has('int[]') && unique.has('Integer[]')) return 'Integer[]';
  if (unique.size === 2 && unique.has('int[][]') && unique.has('long[][]')) return 'long[][]';
  if (unique.has('double') && [...unique].every((t) => t === 'int' || t === 'long' || t === 'double')) {
    return 'double';
  }
  if (types.every((t) => t.endsWith('[][]'))) return 'Object[][]';
  if (types.every((t) => t.endsWith('[]'))) return 'Object[]';
  return 'Object';
}

export function toCamelCaseIdentifier(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9_]/g, '_');
  const parts = clean.split('_').filter(Boolean);
  if (parts.length === 0) return 'solve';
  return parts[0] + parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
}

export interface InferredJavaSignature {
  methodName: string;
  paramNames: string[];
  paramTypes: JavaType[];
  returnType: JavaType;
}

export function inferJavaSignature(
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): InferredJavaSignature {
  const arity = Math.max(paramNames.length, tests[0]?.input.length ?? 0);
  const resolvedNames = Array.from({ length: arity }, (_, i) => paramNames[i] || `arg${i + 1}`);
  const paramTypes: JavaType[] = [];

  for (let i = 0; i < arity; i++) {
    const colValues = tests.map((t) => t.input[i]);
    const nonEmptyTypes = colValues
      .filter((v) => !(Array.isArray(v) && v.length === 0))
      .map(inferSingleValueType);
    const allTypes = colValues.map(inferSingleValueType);
    paramTypes.push(mergeTypes(nonEmptyTypes.length > 0 ? nonEmptyTypes : allTypes));
  }

  const nonEmptyExpected = tests
    .map((t) => t.expected)
    .filter((v) => !(Array.isArray(v) && v.length === 0))
    .map(inferSingleValueType);
  const allExpected = tests.map((t) => t.expected).map(inferSingleValueType);
  const returnType = mergeTypes(nonEmptyExpected.length > 0 ? nonEmptyExpected : allExpected);

  return {
    methodName: toCamelCaseIdentifier(fnName),
    paramNames: resolvedNames.map(toCamelCaseIdentifier),
    paramTypes,
    returnType,
  };
}

export function formatJavaSignature(sig: InferredJavaSignature): string {
  const params = sig.paramNames.map((n, i) => `${sig.paramTypes[i]} ${n}`).join(', ');
  return `public static ${sig.returnType} ${sig.methodName}(${params})`;
}

export function buildJavaStarter(
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): string {
  const sig = inferJavaSignature(fnName, paramNames, tests);
  const defaultRet =
    sig.returnType === 'boolean'
      ? 'return false;'
      : sig.returnType === 'int' || sig.returnType === 'long'
        ? 'return 0;'
        : sig.returnType === 'double'
          ? 'return 0.0;'
          : sig.returnType === 'String'
            ? 'return "";'
            : sig.returnType === 'Object'
              ? 'return null;'
              : `return new ${sig.returnType.replace(/\[\]/g, '[0]')};`;

  return (
    `import java.util.*;\n\n` +
    `public class Solution {\n` +
    `    ${formatJavaSignature(sig)} {\n` +
    `        // Write your solution here\n` +
    `        ${defaultRet}\n` +
    `    }\n` +
    `}\n`
  );
}

function escapeJavaString(s: string): string {
  return JSON.stringify(s);
}

export function toJavaLiteral(val: unknown, targetType: JavaType): string {
  if (targetType === 'boolean') return val ? 'true' : 'false';
  if (targetType === 'int') return `${Math.trunc(Number(val) || 0)}`;
  if (targetType === 'long') return `${Math.trunc(Number(val) || 0)}L`;
  if (targetType === 'double') {
    const num = Number(val) || 0;
    const s = String(num);
    return s.includes('.') || s.includes('e') || s.includes('E') ? s : `${s}.0`;
  }
  if (targetType === 'String') return escapeJavaString(String(val ?? ''));
  if (targetType === 'int[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new int[]{${arr.map((x) => toJavaLiteral(x, 'int')).join(', ')}}`;
  }
  if (targetType === 'long[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new long[]{${arr.map((x) => toJavaLiteral(x, 'long')).join(', ')}}`;
  }
  if (targetType === 'double[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new double[]{${arr.map((x) => toJavaLiteral(x, 'double')).join(', ')}}`;
  }
  if (targetType === 'boolean[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new boolean[]{${arr.map((x) => toJavaLiteral(x, 'boolean')).join(', ')}}`;
  }
  if (targetType === 'Integer[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new Integer[]{${arr.map((x) => (x === null || x === undefined ? 'null' : toJavaLiteral(x, 'int'))).join(', ')}}`;
  }
  if (targetType === 'String[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new String[]{${arr.map((x) => toJavaLiteral(x, 'String')).join(', ')}}`;
  }
  if (targetType === 'int[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new int[][]{${arr.map((x) => toJavaLiteral(x, 'int[]')).join(', ')}}`;
  }
  if (targetType === 'long[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new long[][]{${arr.map((x) => toJavaLiteral(x, 'long[]')).join(', ')}}`;
  }
  if (targetType === 'String[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new String[][]{${arr.map((x) => toJavaLiteral(x, 'String[]')).join(', ')}}`;
  }
  if (targetType === 'Object[]') {
    const arr = Array.isArray(val) ? val : [];
    return `new Object[]{${arr.map((x) => toJavaLiteral(x, 'Object')).join(', ')}}`;
  }
  if (targetType === 'Object[][]') {
    const arr = Array.isArray(val) ? val : [];
    return `new Object[][]{${arr.map((x) => toJavaLiteral(x, 'Object[]')).join(', ')}}`;
  }
  // Object fallback
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'boolean') return `Boolean.valueOf(${val})`;
  if (typeof val === 'number') {
    return Number.isInteger(val)
      ? fitsInt32(val)
        ? `Integer.valueOf(${val})`
        : `Long.valueOf(${val}L)`
      : `Double.valueOf(${val})`;
  }
  if (typeof val === 'string') return escapeJavaString(val);
  if (Array.isArray(val)) return `new Object[]{${val.map((x) => toJavaLiteral(x, 'Object')).join(', ')}}`;
  return escapeJavaString(JSON.stringify(val));
}

const JAVA_JSON_SERIALIZER = [
  '    static String __tjEsc(String s) {',
  '        StringBuilder sb = new StringBuilder();',
  '        sb.append(\'"\');',
  '        for (int i = 0; i < s.length(); i++) {',
  '            char c = s.charAt(i);',
  '            if (c == \'\\\\\') sb.append("\\\\\\\\");',
  '            else if (c == \'"\') sb.append("\\\\\\"");',
  '            else if (c == \'\\n\') sb.append("\\\\n");',
  '            else if (c == \'\\r\') sb.append("\\\\r");',
  '            else if (c == \'\\t\') sb.append("\\\\t");',
  '            else sb.append(c);',
  '        }',
  '        return sb.append(\'"\').toString();',
  '    }',
  '    static String __tjJson(Object v) {',
  '        if (v == null) return "null";',
  '        if (v instanceof Boolean || v instanceof Integer || v instanceof Long) return String.valueOf(v);',
  '        if (v instanceof Double || v instanceof Float) {',
  '            double d = ((Number) v).doubleValue();',
  '            if (!Double.isFinite(d)) return "null";',
  '            if (d == Math.rint(d) && Math.abs(d) < 1e15) return String.valueOf((long) d);',
  '            return String.valueOf(d);',
  '        }',
  '        if (v instanceof String) return __tjEsc((String) v);',
  '        if (v instanceof int[]) {',
  '            int[] a = (int[]) v;',
  '            StringBuilder sb = new StringBuilder("[");',
  '            for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(\',\'); sb.append(a[i]); }',
  '            return sb.append(\']\').toString();',
  '        }',
  '        if (v instanceof long[]) {',
  '            long[] a = (long[]) v;',
  '            StringBuilder sb = new StringBuilder("[");',
  '            for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(\',\'); sb.append(a[i]); }',
  '            return sb.append(\']\').toString();',
  '        }',
  '        if (v instanceof double[]) {',
  '            double[] a = (double[]) v;',
  '            StringBuilder sb = new StringBuilder("[");',
  '            for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(\',\'); sb.append(__tjJson(a[i])); }',
  '            return sb.append(\']\').toString();',
  '        }',
  '        if (v instanceof boolean[]) {',
  '            boolean[] a = (boolean[]) v;',
  '            StringBuilder sb = new StringBuilder("[");',
  '            for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(\',\'); sb.append(a[i]); }',
  '            return sb.append(\']\').toString();',
  '        }',
  '        if (v instanceof Object[]) {',
  '            Object[] a = (Object[]) v;',
  '            StringBuilder sb = new StringBuilder("[");',
  '            for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(\',\'); sb.append(__tjJson(a[i])); }',
  '            return sb.append(\']\').toString();',
  '        }',
  '        if (v instanceof java.util.Collection<?>) {',
  '            StringBuilder sb = new StringBuilder("[");',
  '            boolean first = true;',
  '            for (Object item : (java.util.Collection<?>) v) {',
  '                if (!first) sb.append(\',\');',
  '                first = false;',
  '                sb.append(__tjJson(item));',
  '            }',
  '            return sb.append(\']\').toString();',
  '        }',
  '        return __tjEsc(String.valueOf(v));',
  '    }',
].join('\n');

export function buildJavaHarnessProgram(
  userCode: string,
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): string {
  const sig = inferJavaSignature(fnName, paramNames, tests);
  // Strip `public` before `class Solution` so both `Main` and `Solution` can reside in Main.java
  const imports = new Set<string>(['import java.util.*;']);
  const bodyLines: string[] = [];
  for (const line of userCode.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('import ')) {
      imports.add(trimmed);
    } else if (trimmed.startsWith('package ')) {
      continue;
    } else {
      bodyLines.push(line);
    }
  }
  const cleanUser = bodyLines.join('\n').replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');

  const testCalls = tests
    .map((tc, idx) => {
      const args = sig.paramTypes.map((t, i) => toJavaLiteral(tc.input[i], t)).join(', ');
      return `        {\n            Object got = Solution.${sig.methodName}(${args});\n            System.out.println("__TJ_RES__:${idx}:" + __tjJson(got));\n        }`;
    })
    .join('\n');

  return `${[...imports].join('\n')}\n\nclass Main {\n${JAVA_JSON_SERIALIZER}\n    public static void main(String[] args) {\n${testCalls}\n    }\n}\n\n${cleanUser}\n`;
}
