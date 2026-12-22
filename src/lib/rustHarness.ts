import type { TestCase } from '../data/problems';

export type RustType =
  | 'i64'
  | 'f64'
  | 'bool'
  | 'String'
  | 'Vec<i64>'
  | 'Vec<f64>'
  | 'Vec<bool>'
  | 'Vec<String>'
  | 'Vec<Vec<i64>>'
  | 'Vec<Vec<String>>'
  | 'Vec<(String, i64)>'
  | 'serde_json::Value'
  | 'Vec<serde_json::Value>';

function inferArrayType(items: unknown[]): RustType {
  if (items.length === 0) return 'Vec<i64>';
  const kinds = new Set(items.map((item) => inferSingleValueType(item)));
  if (kinds.size === 1) {
    const sole = [...kinds][0];
    if (sole === 'i64') return 'Vec<i64>';
    if (sole === 'f64') return 'Vec<f64>';
    if (sole === 'bool') return 'Vec<bool>';
    if (sole === 'String') return 'Vec<String>';
    if (sole === 'Vec<i64>') return 'Vec<Vec<i64>>';
    if (sole === 'Vec<String>') return 'Vec<Vec<String>>';
  }
  if (kinds.size === 2 && kinds.has('i64') && kinds.has('f64')) return 'Vec<f64>';
  if (
    items.every(
      (it) => Array.isArray(it) && it.length === 2 && typeof it[0] === 'string' && typeof it[1] === 'number',
    )
  ) {
    return 'Vec<(String, i64)>';
  }
  return 'Vec<serde_json::Value>';
}

function inferSingleValueType(val: unknown): RustType {
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'i64' : 'f64';
  if (typeof val === 'string') return 'String';
  if (Array.isArray(val)) return inferArrayType(val);
  return 'serde_json::Value';
}

function mergeTypes(types: RustType[]): RustType {
  const unique = new Set(types);
  if (unique.size === 0) return 'i64';
  if (unique.size === 1) return [...unique][0];
  if (unique.size === 2 && unique.has('i64') && unique.has('f64')) return 'f64';
  if (unique.size === 2 && unique.has('Vec<i64>') && unique.has('Vec<f64>')) return 'Vec<f64>';
  if (types.every((t) => t.startsWith('Vec<'))) return 'Vec<serde_json::Value>';
  return 'serde_json::Value';
}

export interface InferredRustSignature {
  fnName: string;
  paramNames: string[];
  paramTypes: RustType[];
  returnType: RustType;
}

export function inferRustSignature(
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): InferredRustSignature {
  const arity = Math.max(paramNames.length, tests[0]?.input.length ?? 0);
  const resolvedNames = Array.from({ length: arity }, (_, i) => paramNames[i] || `arg${i + 1}`);
  const paramTypes: RustType[] = [];

  for (let i = 0; i < arity; i++) {
    const colValues = tests.map((t) => t.input[i]);
    // Ignore empty arrays when non-empty examples also appear in other tests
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

  return { fnName, paramNames: resolvedNames, paramTypes, returnType };
}

export function formatRustSignature(sig: InferredRustSignature): string {
  const params = sig.paramNames.map((n, i) => `${n}: ${sig.paramTypes[i]}`).join(', ');
  return `pub fn ${sig.fnName}(${params}) -> ${sig.returnType}`;
}

export function buildRustStarter(
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): string {
  const sig = inferRustSignature(fnName, paramNames, tests);
  const needsSerde =
    sig.paramTypes.some((t) => t.includes('serde_json')) || sig.returnType.includes('serde_json');
  const header = needsSerde ? 'use serde_json::{json, Value};\n\n' : '';
  return `${header}${formatRustSignature(sig)} {\n    todo!()\n}\n`;
}

export function toRustLiteral(val: unknown, targetType: RustType): string {
  if (targetType === 'bool') return val ? 'true' : 'false';
  if (targetType === 'i64') return `${Math.trunc(Number(val) || 0)}i64`;
  if (targetType === 'f64') {
    const num = Number(val) || 0;
    const s = String(num);
    return s.includes('.') ? `${s}f64` : `${s}.0f64`;
  }
  if (targetType === 'String') return `${JSON.stringify(String(val ?? ''))}.to_string()`;
  if (targetType === 'Vec<i64>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => toRustLiteral(x, 'i64')).join(', ')}]`;
  }
  if (targetType === 'Vec<f64>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => toRustLiteral(x, 'f64')).join(', ')}]`;
  }
  if (targetType === 'Vec<bool>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => toRustLiteral(x, 'bool')).join(', ')}]`;
  }
  if (targetType === 'Vec<String>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => toRustLiteral(x, 'String')).join(', ')}]`;
  }
  if (targetType === 'Vec<Vec<i64>>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => toRustLiteral(x, 'Vec<i64>')).join(', ')}]`;
  }
  if (targetType === 'Vec<Vec<String>>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => toRustLiteral(x, 'Vec<String>')).join(', ')}]`;
  }
  if (targetType === 'Vec<(String, i64)>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr
      .map((pair) => {
        const p = Array.isArray(pair) ? pair : ['', 0];
        return `(${toRustLiteral(p[0], 'String')}, ${toRustLiteral(p[1], 'i64')})`;
      })
      .join(', ')}]`;
  }
  if (targetType === 'Vec<serde_json::Value>') {
    const arr = Array.isArray(val) ? val : [];
    return `vec![${arr.map((x) => `serde_json::json!(${JSON.stringify(x)})`).join(', ')}]`;
  }
  return `serde_json::json!(${JSON.stringify(val ?? null)})`;
}

export function buildRustHarnessProgram(
  userCode: string,
  fnName: string,
  paramNames: string[],
  tests: TestCase[],
): string {
  const sig = inferRustSignature(fnName, paramNames, tests);
  const needsSerdeImport = !userCode.includes('serde_json');
  const prelude = needsSerdeImport ? '#[allow(unused_imports)]\nuse serde_json::{json, Value};\n\n' : '';

  const testCalls = tests
    .map((tc, idx) => {
      const args = sig.paramTypes.map((t, i) => toRustLiteral(tc.input[i], t)).join(', ');
      return `    {\n        let got = ${sig.fnName}(${args});\n        println!("__TJ_RES__:${idx}:{}", serde_json::json!(got));\n    }`;
    })
    .join('\n');

  return `${prelude}${userCode}\n\nfn main() {\n${testCalls}\n}\n`;
}
