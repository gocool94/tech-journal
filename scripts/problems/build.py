"""
Practice-arena problem builder.

Each problem lives in a module `problems_*.py` in this folder that defines
`PROBLEMS = [ {...}, ... ]`.  The reference `solution` of every problem is
executed here to COMPUTE the expected output of every test, so the published
test-cases can never disagree with the reference solution.

Usage
  python build.py problems_a.py            # validate one module (no output written)
  python build.py                          # validate + build ALL modules -> src/data/pythonProblems.json

Problem dict fields
  id          unique kebab-case slug
  title       short title
  difficulty  'Easy' | 'Medium' | 'Hard'
  category    one of CATEGORIES below (exact string)
  topic       short sub-topic label, e.g. 'Counter / frequency'
  description full statement (use `backticks` around identifiers/values).
              Must state the input types, the return type and tie-break rules.
  fn          snake_case function name the learner must implement
  params      list of parameter names, e.g. ['nums', 'target']
  solution    full reference python source (stdlib only, defines `fn`)
  tests       list of argument lists, 5-7 per problem, edge cases included
"""
import copy
import glob
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'src', 'data', 'pythonProblems.json'))

CATEGORIES = [
    'Python Basics',
    'Strings',
    'Lists & Arrays',
    'Hash Maps & Sets',
    'Math & Number Theory',
    'Sorting & Searching',
    'Two Pointers & Sliding Window',
    'Stacks & Queues',
    'Recursion & Backtracking',
    'Dynamic Programming',
    'Matrix & Grids',
    'Bit Manipulation',
    'Data Engineering',
]
DIFFS = ('Easy', 'Medium', 'Hard')
REQUIRED = ('id', 'title', 'difficulty', 'category', 'topic', 'description', 'fn', 'params', 'solution', 'tests')


def check_json_safe(v, path='value'):
    """Reject anything that would not survive a JSON round-trip unchanged."""
    if isinstance(v, bool) or v is None or isinstance(v, str):
        return
    if isinstance(v, int):
        if abs(v) > 2**53:
            raise ValueError(f'{path}: integer too large for JavaScript ({v})')
        return
    if isinstance(v, float):
        raise ValueError(f'{path}: floats are not allowed (use ints/strings): {v!r}')
    if isinstance(v, list):
        for i, x in enumerate(v):
            check_json_safe(x, f'{path}[{i}]')
        return
    if isinstance(v, dict):
        for k, x in v.items():
            if not isinstance(k, str):
                raise ValueError(f'{path}: dict keys must be strings, got {k!r}')
            check_json_safe(x, f'{path}[{k!r}]')
        return
    raise ValueError(f'{path}: unsupported type {type(v).__name__} (tuples/sets are not allowed)')


def load_module(path):
    spec = importlib.util.spec_from_file_location(os.path.basename(path)[:-3], path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.PROBLEMS


def starter(fn, params):
    return f'def {fn}({", ".join(params)}):\n    # write your code here\n    pass\n'


def build_one(p):
    for k in REQUIRED:
        if k not in p:
            raise ValueError(f'missing field {k!r}')
    if p['difficulty'] not in DIFFS:
        raise ValueError(f'bad difficulty {p["difficulty"]!r}')
    if p['category'] not in CATEGORIES:
        raise ValueError(f'bad category {p["category"]!r}')
    if not (5 <= len(p['tests']) <= 8):
        raise ValueError(f'needs 5-8 tests, has {len(p["tests"])}')
    if len(p['description']) < 40:
        raise ValueError('description too short')

    ns = {}
    exec(compile(p['solution'], f'<{p["id"]}>', 'exec'), ns)
    f = ns.get(p['fn'])
    if not callable(f):
        raise ValueError(f'solution does not define {p["fn"]}')
    code = f.__code__
    real = list(code.co_varnames[: code.co_argcount])
    if real != list(p['params']):
        raise ValueError(f'params {p["params"]} != solution signature {real}')

    tests, seen = [], set()
    for i, args in enumerate(p['tests']):
        if not isinstance(args, list) or len(args) != len(p['params']):
            raise ValueError(f'test {i}: must be a list of {len(p["params"])} args')
        check_json_safe(args, f'test {i} args')
        key = json.dumps(args, sort_keys=True)
        if key in seen:
            raise ValueError(f'test {i}: duplicate test input')
        seen.add(key)
        out1 = f(*copy.deepcopy(args))
        out2 = f(*copy.deepcopy(args))
        check_json_safe(out1, f'test {i} output')
        if json.dumps(out1) != json.dumps(out2):
            raise ValueError(f'test {i}: solution is not deterministic')
        if out1 is None:
            raise ValueError(f'test {i}: solution returned None (a stub would pass!)')
        tests.append({'input': args, 'expected': json.loads(json.dumps(out1))})

    # a do-nothing stub must fail at least most tests
    if sum(1 for t in tests if t['expected'] is None) > 0:
        raise ValueError('expected value None is not allowed')
    if len({json.dumps(t['expected']) for t in tests}) < 2:
        raise ValueError('all tests have the same expected output (too easy to cheat)')

    a, e = tests[0]['input'], tests[0]['expected']
    example = f'{p["fn"]}({", ".join(repr(x) for x in a)})  ->  {e!r}'
    return {
        'id': p['id'],
        'title': p['title'],
        'difficulty': p['difficulty'],
        'category': p['category'],
        'topic': p['topic'],
        'description': p['description'].strip(),
        'examples': example,
        'fn': p['fn'],
        'params': list(p['params']),
        'starter': starter(p['fn'], p['params']),
        'tests': tests,
    }


def main():
    targets = [os.path.join(HERE, a) if not os.path.isabs(a) else a for a in sys.argv[1:]]
    build_all = not targets
    if build_all:
        targets = sorted(glob.glob(os.path.join(HERE, 'problems_*.py')))
    built, errors, ids = [], 0, {}
    for t in targets:
        for p in load_module(t):
            try:
                b = build_one(p)
            except Exception as ex:  # noqa: BLE001
                errors += 1
                print(f'FAIL  {os.path.basename(t)}  {p.get("id", "?")}: {ex}')
                continue
            if b['id'] in ids:
                errors += 1
                print(f'FAIL  {os.path.basename(t)}  {b["id"]}: duplicate id (also in {ids[b["id"]]})')
                continue
            ids[b['id']] = os.path.basename(t)
            built.append(b)
    by_cat = {}
    for b in built:
        by_cat.setdefault(b['category'], []).append(b['difficulty'])
    for c, d in by_cat.items():
        print(f'  {c:32s} {len(d):3d}  (E{d.count("Easy")} M{d.count("Medium")} H{d.count("Hard")})')
    print(f'OK: {len(built)} problems valid, {errors} errors')
    if build_all and errors == 0:
        with open(OUT, 'w', encoding='utf-8') as fh:
            json.dump(built, fh, ensure_ascii=False, separators=(',', ':'))
        print('wrote', OUT)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
