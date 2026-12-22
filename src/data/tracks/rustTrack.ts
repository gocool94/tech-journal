import { sharedPractices, type LearnTopic, type Lesson, type LessonPractice } from '../sharedPractices';

const rustExercises: Record<string, LessonPractice> = {
  celsiusToF: {
    title: 'Section 2 Exercise · Celsius to Fahrenheit',
    prompt:
      'Convert an integer temperature `c` in Celsius into Fahrenheit (`c * 9 / 5 + 32` using integer division or clean formula for exact integer inputs like `0`, `25`, `100`).',
    example: 'celsius_to_fahrenheit(100)  ->  212',
    fn: { py: 'celsius_to_fahrenheit', js: 'celsiusToFahrenheit', rs: 'celsius_to_fahrenheit' },
    starter: {
      py: 'def celsius_to_fahrenheit(c):\n    # return Fahrenheit temperature\n    pass\n',
      js: 'function celsiusToFahrenheit(c) {\n  // return Fahrenheit temperature\n  \n}\n',
      rs: 'pub fn celsius_to_fahrenheit(c: i64) -> i64 {\n    // Hint from Course Book: c * 9 / 5 + 32\n    todo!()\n}\n',
    },
    solution: {
      py: 'def celsius_to_fahrenheit(c):\n    return (c * 9) // 5 + 32\n',
      js: 'function celsiusToFahrenheit(c) {\n  return Math.trunc((c * 9) / 5) + 32;\n}\n',
      rs: 'pub fn celsius_to_fahrenheit(c: i64) -> i64 {\n    c * 9 / 5 + 32\n}\n',
    },
    tests: [
      { input: [0], expected: 32 },
      { input: [25], expected: 77 },
      { input: [100], expected: 212 },
      { input: [-40], expected: -40 },
    ],
  },
  fizzBuzzList: {
    title: 'Section 2 & 7 Exercise · FizzBuzz Sequence',
    prompt:
      'Match on `(n % 3, n % 5)` to return the FizzBuzz list for integers `1..=n` (`"FizzBuzz"`, `"Fizz"`, `"Buzz"`, or the number as a string).',
    example: 'fizzbuzz(5)  ->  ["1", "2", "Fizz", "4", "Buzz"]',
    fn: { py: 'fizzbuzz', js: 'fizzbuzz', rs: 'fizzbuzz' },
    starter: {
      py: 'def fizzbuzz(n):\n    # return list of FizzBuzz strings for 1..n\n    pass\n',
      js: 'function fizzbuzz(n) {\n  // return array of FizzBuzz strings for 1..n\n  \n}\n',
      rs: 'pub fn fizzbuzz(n: i64) -> Vec<String> {\n    // Hint: match on (i % 3, i % 5) for i in 1..=n\n    todo!()\n}\n',
    },
    solution: {
      py: 'def fizzbuzz(n):\n    return ["FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i) for i in range(1, n + 1)]\n',
      js: 'function fizzbuzz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) out.push(i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : String(i));\n  return out;\n}\n',
      rs: 'pub fn fizzbuzz(n: i64) -> Vec<String> {\n    (1..=n)\n        .map(|i| match (i % 3, i % 5) {\n            (0, 0) => "FizzBuzz".to_string(),\n            (0, _) => "Fizz".to_string(),\n            (_, 0) => "Buzz".to_string(),\n            _ => i.to_string(),\n        })\n        .collect()\n}\n',
    },
    tests: [
      { input: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { input: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
    ],
  },
  maxInSlice: {
    title: 'Section 3 Exercise · Largest Value in a Slice',
    prompt:
      'Take a borrowed list/slice of integers `nums`. Return the largest integer as a 1-element list `[max]`, or `[]` if `nums` is empty (mirroring `Option<i64>` via `nums.iter().copied().max()`).',
    example: 'max_or_empty([3, 19, 7])  ->  [19]',
    fn: { py: 'max_or_empty', js: 'maxOrEmpty', rs: 'max_or_empty' },
    starter: {
      py: 'def max_or_empty(nums):\n    # return [max(nums)] or []\n    pass\n',
      js: 'function maxOrEmpty(nums) {\n  // return [Math.max(...nums)] or []\n  \n}\n',
      rs: 'pub fn max_or_empty(nums: Vec<i64>) -> Vec<i64> {\n    // Hint from Course Book: nums.iter().copied().max()\n    todo!()\n}\n',
    },
    solution: {
      py: 'def max_or_empty(nums):\n    return [max(nums)] if nums else []\n',
      js: 'function maxOrEmpty(nums) {\n  return nums.length ? [Math.max(...nums)] : [];\n}\n',
      rs: 'pub fn max_or_empty(nums: Vec<i64>) -> Vec<i64> {\n    nums.iter().copied().max().into_iter().collect()\n}\n',
    },
    tests: [
      { input: [[3, 19, 7]], expected: [19] },
      { input: [[-10, -2, -5]], expected: [-2] },
      { input: [[]], expected: [] },
    ],
  },
  charCountSorted: {
    title: 'Section 5 Exercise · UTF-8 Character Counter',
    prompt:
      'Count how many times each non-space character appears in string `s` and return sorted `["c:count", ...]` pairs using `.chars()` and a `HashMap` / map.',
    example: 'count_chars("a b a")  ->  ["a:2", "b:1"]',
    fn: { py: 'count_chars', js: 'countChars', rs: 'count_chars' },
    starter: {
      py: 'def count_chars(s):\n    # return sorted ["char:count"] excluding spaces\n    pass\n',
      js: 'function countChars(s) {\n  // return sorted ["char:count"] excluding spaces\n  \n}\n',
      rs: 'use std::collections::BTreeMap;\n\npub fn count_chars(s: String) -> Vec<String> {\n    // Hint from Course Book: loop s.chars() & use entry(c).or_insert(0)\n    todo!()\n}\n',
    },
    solution: {
      py: 'def count_chars(s):\n    counts = {}\n    for c in s:\n        if c != " ":\n            counts[c] = counts.get(c, 0) + 1\n    return [f"{k}:{counts[k]}" for k in sorted(counts)]\n',
      js: 'function countChars(s) {\n  const m = new Map();\n  for (const c of s) if (c !== " ") m.set(c, (m.get(c) || 0) + 1);\n  return [...m.keys()].sort().map((k) => `${k}:${m.get(k)}`);\n}\n',
      rs: 'use std::collections::BTreeMap;\n\npub fn count_chars(s: String) -> Vec<String> {\n    let mut counts = BTreeMap::new();\n    for c in s.chars().filter(|&c| c != \' \') {\n        *counts.entry(c).or_insert(0usize) += 1;\n    }\n    counts.into_iter().map(|(k, v)| format!("{k}:{v}")).collect()\n}\n',
    },
    tests: [
      { input: ['a b a'], expected: ['a:2', 'b:1'] },
      { input: ['rust'], expected: ['r:1', 's:1', 't:1', 'u:1'] },
      { input: [''], expected: [] },
    ],
  },
  parseDoubleSafe: {
    title: 'Section 6 Exercise · Parse and Double Safely',
    prompt:
      'Parse string `s` (trimmed) as an integer and return `n * 2`, or return `-1` if parsing fails (`Err`). In Rust, practice `s.trim().parse::<i64>().map(|n| n * 2).unwrap_or(-1)`.',
    example: 'parse_and_double(" 21 ")  ->  42',
    fn: { py: 'parse_and_double', js: 'parseAndDouble', rs: 'parse_and_double' },
    starter: {
      py: 'def parse_and_double(s):\n    # trim, parse int, double it, or return -1\n    pass\n',
      js: 'function parseAndDouble(s) {\n  // trim, parse int, double it, or return -1\n  \n}\n',
      rs: 'pub fn parse_and_double(s: String) -> i64 {\n    // Hint from Course Book: s.trim().parse::<i64>().map(|n| n * 2)\n    todo!()\n}\n',
    },
    solution: {
      py: 'def parse_and_double(s):\n    try:\n        return int(s.strip()) * 2\n    except ValueError:\n        return -1\n',
      js: 'function parseAndDouble(s) {\n  const t = s.trim();\n  if (!/^-?\\d+$/.test(t)) return -1;\n  return parseInt(t, 10) * 2;\n}\n',
      rs: 'pub fn parse_and_double(s: String) -> i64 {\n    s.trim()\n        .parse::<i64>()\n        .ok()\n        .and_then(|n| n.checked_mul(2))\n        .unwrap_or(-1)\n}\n',
    },
    tests: [
      { input: [' 21 '], expected: 42 },
      { input: ['abc'], expected: -1 },
      { input: ['-7'], expected: -14 },
    ],
  },
  longestString: {
    title: 'Section 8 Exercise · Longest String Reference',
    prompt:
      'Compare two strings `a` and `b` and return the longer one (returning `a` on ties), mirroring `fn longest<\'a>(a: &\'a str, b: &\'a str) -> &\'a str`.',
    example: 'longest("ferris", "crab")  ->  "ferris"',
    fn: { py: 'longest', js: 'longest', rs: 'longest' },
    starter: {
      py: 'def longest(a, b):\n    # return longer string (a on tie)\n    pass\n',
      js: 'function longest(a, b) {\n  // return longer string (a on tie)\n  \n}\n',
      rs: 'pub fn longest(a: String, b: String) -> String {\n    // Write lifetime helper fn pick<\'a>(x: &\'a str, y: &\'a str) -> &\'a str\n    todo!()\n}\n',
    },
    solution: {
      py: 'def longest(a, b):\n    return a if len(a) >= len(b) else b\n',
      js: 'function longest(a, b) {\n  return a.length >= b.length ? a : b;\n}\n',
      rs: 'fn pick<\'a>(x: &\'a str, y: &\'a str) -> &\'a str {\n    if x.len() >= y.len() { x } else { y }\n}\n\npub fn longest(a: String, b: String) -> String {\n    pick(&a, &b).to_string()\n}\n',
    },
    tests: [
      { input: ['ferris', 'crab'], expected: 'ferris' },
      { input: ['go', 'rust'], expected: 'rust' },
      { input: ['same', 'size'], expected: 'same' },
    ],
  },
  longUpperNames: {
    title: 'Section 9 Exercise · Iterator Filter & Uppercase',
    prompt:
      'From a list of `names`, keep only names strictly longer than `4` Unicode characters and convert them to uppercase.',
    example: 'filter_upper_names(["Ada", "Ferris", "Grace"])  ->  ["FERRIS", "GRACE"]',
    fn: { py: 'filter_upper_names', js: 'filterUpperNames', rs: 'filter_upper_names' },
    starter: {
      py: 'def filter_upper_names(names):\n    # keep len(name) > 4 and uppercase\n    pass\n',
      js: 'function filterUpperNames(names) {\n  // keep name.length > 4 and uppercase\n  \n}\n',
      rs: 'pub fn filter_upper_names(names: Vec<String>) -> Vec<String> {\n    // Hint from Course Book: .iter().filter(|n| n.chars().count() > 4).map(|n| n.to_uppercase())\n    todo!()\n}\n',
    },
    solution: {
      py: 'def filter_upper_names(names):\n    return [n.upper() for n in names if len(n) > 4]\n',
      js: 'function filterUpperNames(names) {\n  return names.filter((n) => n.length > 4).map((n) => n.toUpperCase());\n}\n',
      rs: 'pub fn filter_upper_names(names: Vec<String>) -> Vec<String> {\n    names\n        .into_iter()\n        .filter(|n| n.chars().count() > 4)\n        .map(|n| n.to_uppercase())\n        .collect()\n}\n',
    },
    tests: [
      { input: [['Ada', 'Ferris', 'Grace']], expected: ['FERRIS', 'GRACE'] },
      { input: [['Bob', 'Sam']], expected: [] },
    ],
  },
};

const lessons: Lesson[] = [
  // PART 1: BEGINNER (Sections 1 to 5, Projects 1 and 2)
  {
    id: 'rust-lesson-1',
    number: 1,
    title: 'Section 1: Setup, rustup & Cargo Hello World',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '15 min',
    chapterIntro:
      'Based on Rust: From Basics to Advanced (How to Use & Section 1). Type every example yourself, run it, and intentionally trigger compiler errors so you learn to read rustc messages fluently.',
    summary:
      'Install Rust via rustup, inspect Cargo project structure, run cargo check / build / fmt / clippy, and write your first Rust CLI binary.',
    keyPoints: [
      'Rust compiles directly to native machine code as fast as C/C++ while preventing memory bugs at compile time with zero garbage collector',
      'Install the toolchain from rustup.rs and verify `rustc --version` & `cargo --version`; pair VS Code with `rust-analyzer`',
      'Course workflow: Part 1 Beginner (Secs 1–5, Proj 1–2) -> Part 2 Intermediate (Secs 6–9, Proj 3–4) -> Part 3 Advanced (Secs 10–13, Proj 5–6 & Capstone)',
      'Core Cargo commands: `cargo new hello`, `cargo run`, `cargo check` (fast typecheck), `cargo build --release`, `cargo fmt`, `cargo clippy`',
    ],
    codeSnippet: {
      label: 'Section 1 · src/main.rs & Essential Cargo Commands',
      code: `// Terminal setup:
//   cargo new hello && cd hello
//   cargo run          # compile and execute
//   cargo check        # fast compiler check without linking
//   cargo build --release
//   cargo fmt && cargo clippy

fn main() {
    println!("Hello, world!");
    // Exercise 1: Print your name and your goal for learning Rust on two lines:
    println!("Name: Ferris");
    println!("Goal: Build fast, memory-safe CLI & web systems in Rust");
}`,
    },
    practice: sharedPractices.batchSum,
    miniQuiz: [
      {
        id: 'r1-q1',
        question: 'Which Cargo command quickly checks code for compile errors without spending time producing an executable?',
        options: ['cargo fmt', 'cargo check', 'cargo release', 'cargo doc'],
        correctIndex: 1,
        explanation: '`cargo check` runs type checking and borrow checking rapidly without final binary codegen.',
      },
      {
        id: 'r1-q2',
        question: 'How does Rust achieve memory safety without a garbage collector?',
        options: [
          'By compiling into a JVM bytecode layer',
          'Through compile-time ownership and borrow checking rules enforced by rustc',
          'By disabling heap allocations inside functions',
          'By running reference tracing every 100ms',
        ],
        correctIndex: 1,
        explanation: 'Ownership and borrowing rules allow `rustc` to verify memory safety at compile time.',
      },
    ],
  },
  {
    id: 'rust-lesson-2',
    number: 2,
    title: 'Section 2: Variables, Shadowing, Data Types & Control Flow',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '18 min',
    chapterIntro:
      'Covers Lectures 2.1, 2.2, and 2.3 from rust_course.pdf plus the Celsius-to-Fahrenheit & FizzBuzz exercises.',
    summary:
      'Master immutable-by-default bindings, `mut` vs shadowing, scalar & compound types (`i32`, `f64`, `bool`, `char`, tuples, arrays), expression-based returns, and loops (`for`, `while`, `loop`).',
    keyPoints: [
      'Variables are immutable by default (`let x = 5`); use `let mut` to mutate in place or redeclare `let x = ...` to shadow with a new value/type',
      'Scalar types include `i8..i128`, `u8..u128`, `usize`, `f32`, `f64`, `bool`, `char`; compound types are fixed tuples `(i32, char)` and fixed-length arrays `[70, 85, 90]`',
      'The final expression in a block without a trailing semicolon becomes its return value; `if` itself is an expression',
      'Loops: `for n in 1..=3` (inclusive range), `while cond`, and infinite `loop`',
    ],
    codeSnippet: {
      label: 'Section 2 · Variables, Types & Expression Returns',
      code: `fn grade(score: u32) -> char {
    if score >= 80 { 'A' } else if score >= 50 { 'B' } else { 'F' }
}

fn main() {
    let x = 5;
    let mut count = 0;
    count += x;
    let x = x * 2; // shadowing
    const MAX: u32 = 100;

    let pair: (i32, char) = (1, 'a');
    let marks = [70, 85, 90];
    println!("{x} {count} {MAX} {} {}", pair.1, marks[0]);

    for n in 1..=3 {
        println!("{n}: {}", grade(n * 30));
    }
}`,
    },
    practice: rustExercises.celsiusToF,
    miniQuiz: [
      {
        id: 'r2-q1',
        question: 'In Rust, what happens if you put a semicolon at the end of the last line inside `fn grade(score: u32) -> char`?',
        options: [
          'It improves runtime speed',
          'It turns the expression into a statement returning `()` (unit), causing a return type mismatch error',
          'Nothing changes; semicolons are optional everywhere',
          'The compiler converts the function into `async`',
        ],
        correctIndex: 1,
        explanation: 'Adding a semicolon suppresses the expression value and evaluates to unit `()`.',
      },
    ],
  },
  {
    id: 'rust-lesson-3',
    number: 3,
    title: 'Project 1: Number Guessing Game (Stdlib Clock & Loops)',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '22 min',
    chapterIntro:
      'First hands-on project in rust_course.pdf combining `std::io`, `SystemTime`, `loop`, string parsing with `match`, and `if / else if`.',
    summary:
      'Build an interactive terminal Number Guessing Game from 1 to 100 using only Rust standard library clock randomness, safe `parse()` matching, and EOF handling.',
    keyPoints: [
      '`SystemTime::now().duration_since(UNIX_EPOCH).unwrap().subsec_nanos()` yields a quick seed without external crates',
      'Matching on `input.trim().parse::<u32>()` handles invalid non-numeric user input cleanly with `continue` instead of crashing',
      'Checking `read_line(&mut input).unwrap() == 0` breaks gracefully when stdin closes (EOF)',
    ],
    codeSnippet: {
      label: 'Project 1 · Number Guessing Game Core Loop',
      code: `use std::io;
use std::time::{SystemTime, UNIX_EPOCH};

fn main() {
    let nanos = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().subsec_nanos();
    let secret = (nanos / 1000) % 100 + 1;
    let mut tries = 0;
    println!("Guess a number from 1 to 100");
    loop {
        let mut input = String::new();
        if io::stdin().read_line(&mut input).unwrap() == 0 { break; }
        let guess: u32 = match input.trim().parse() {
            Ok(n) => n,
            Err(_) => { println!("Enter a number"); continue; }
        };
        tries += 1;
        if guess < secret { println!("Too small"); }
        else if guess > secret { println!("Too big"); }
        else { println!("Correct in {tries} tries!"); break; }
    }
}`,
    },
    project: {
      projectNumber: 1,
      tier: 'Beginner Project',
      title: 'Project 1: Number Guessing Game CLI',
      subtitle: 'Interactive terminal game using standard library time, stdin loops, and Result pattern matching.',
      problemStatement:
        'Implement a zero-dependency guessing game that derives a pseudo-random secret `1..=100` from the nanosecond system clock, reads line input safely, validates numeric guesses, tracks attempt count, and exits on win or EOF.',
      architectureStack: ['std::io::stdin', 'std::time::SystemTime', 'loop / match', 'parse::<u32>()'],
      deliverables: [
        { id: 'p1-d1', title: 'Generate Secret (1..=100)', detail: 'Use UNIX_EPOCH subsec_nanos modulo 100 + 1.' },
        { id: 'p1-d2', title: 'Handle Non-Numeric Input', detail: 'Recover with Err(_) => continue instead of .unwrap().' },
        { id: 'p1-d3', title: 'EOF Guard', detail: 'Break loop cleanly when read_line returns Ok(0).' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "guessing_game"\nversion = "0.1.0"\nedition = "2021"\n`,
        },
        {
          filename: 'src/main.rs',
          language: 'rust',
          code: `use std::io;\nuse std::time::{SystemTime, UNIX_EPOCH};\n\nfn main() {\n    let nanos = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().subsec_nanos();\n    let secret = (nanos / 1000) % 100 + 1;\n    println!("Secret ready (debug): {secret}");\n}`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Limit the player to a maximum of 7 tries before revealing the secret.',
        'Challenge 2: Wrap the game in an outer loop and offer to play again ("Play again? y/n").',
      ],
    },
    practice: rustExercises.fizzBuzzList,
    miniQuiz: [
      {
        id: 'r3-q1',
        question: 'Why does Project 1 check `read_line(&mut input).unwrap() == 0`?',
        options: [
          'To detect an empty newline press',
          'To detect EOF (closed input stream) and avoid an infinite loop',
          'To reset the secret number every turn',
          'Because `read_line` returns the parsed integer',
        ],
        correctIndex: 1,
        explanation: 'A `0`-byte read signals End-Of-File on stdin.',
      },
    ],
  },
  {
    id: 'rust-lesson-4',
    number: 4,
    title: 'Section 3: Ownership, Move Semantics, Borrowing & Slices',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '20 min',
    chapterIntro:
      'Covers Lectures 3.1, 3.2, and 3.3 — the heart of Rust — plus Exercise 3 (`largest value in &[i32]`).',
    summary:
      'Understand single-owner memory management, Move vs Copy types, `.clone()`, shared (`&T`) vs exclusive mutable (`&mut T`) references, and zero-copy slices (`&str`, `&[T]`).',
    keyPoints: [
      'Each value in Rust has one owner; leaving scope calls `drop`, and assigning heap types like `String` moves ownership rather than shallow-copying',
      'Stack-only primitives (`i32`, `bool`, `char`) implement `Copy` and duplicate trivially on assignment',
      'At any instant in a scope you can hold many shared immutable borrows (`&T`) OR exactly one mutable borrow (`&mut T`)',
      'Slices (`&str`, `&[i32]`) borrow contiguous subsequences without cloning heap allocations',
    ],
    codeSnippet: {
      label: 'Section 3 · Ownership, Borrowing & First-Word Slice',
      code: `fn length(s: &str) -> usize { s.len() }
fn shout(s: &mut String) { s.push('!'); }

fn first_word(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

fn main() {
    let a = String::from("rust");
    let b = a;          // a moved into b (a is now invalid)
    let c = b.clone();  // explicit deep clone
    println!("{b} {c}");

    let mut name = String::from("Ferris");
    println!("len={} first={}", length(&name), first_word("hello world"));
    shout(&mut name);
    println!("{name}");
}`,
    },
    practice: rustExercises.maxInSlice,
    miniQuiz: [
      {
        id: 'r4-q1',
        question: 'In `fn largest(nums: &[i32]) -> Option<i32>`, what idiomatic iterator chain from Exercise 3 returns the maximum?',
        options: ['nums.max()', 'nums.iter().copied().max()', 'nums.clone().sort()[0]', 'nums.into_max()'],
        correctIndex: 1,
        explanation: 'Exercise 3 Solution: `nums.iter().copied().max()` turns `&i32` items into copied `i32` values and returns `Option<i32>`.',
      },
    ],
  },
  {
    id: 'rust-lesson-5',
    number: 5,
    title: 'Section 4: Structs, Enums, Pattern Matching & Option<T>',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '19 min',
    chapterIntro:
      'Covers Lectures 4.1, 4.2, and 4.3 (`Rect`, `Payment`, `Option`) plus the `Shape` enum Exercise.',
    summary:
      'Model data cleanly with structs, associated functions (`Rect::square`), methods (`&self`), data-carrying `enum` variants, exhaustive `match`, and null-safe `Option<T>`.',
    keyPoints: [
      '`impl Rect` groups associated constructors (`Self`) and instance methods (`&self`, `&mut self`) together',
      'Rust enums (`enum Payment { Cash, Card(String), Upi { id: String } }`) carry heterogeneous payloads inside each variant',
      '`match` forces exhaustive handling of every enum variant at compile time so missing cases fail early',
      'Rust has no `null` — missing values use `Option<T>` (`Some(v)` / `None`) inspected safely via `match` or `if let`',
    ],
    codeSnippet: {
      label: 'Section 4 · Structs, Rich Enums & Option',
      code: `struct Rect { w: u32, h: u32 }
impl Rect {
    fn square(side: u32) -> Self { Rect { w: side, h: side } }
    fn area(&self) -> u32 { self.w * self.h }
}

enum Payment { Cash, Card(String), Upi { id: String } }
fn describe(p: &Payment) -> String {
    match p {
        Payment::Cash => "cash".to_string(),
        Payment::Card(last4) => format!("card {last4}"),
        Payment::Upi { id } => format!("UPI {id}"),
    }
}

fn main() {
    println!("area={}", Rect::square(4).area());
    let nums = [1, 2, 3];
    if let Some(n) = nums.get(10) { println!("{n}"); } else { println!("nothing there"); }
}`,
    },
    practice: sharedPractices.validatePort,
    miniQuiz: [
      {
        id: 'r5-q1',
        question: 'Exercise 4 Check: What is the cleanest way to model `Shape` (`Circle(radius)` vs `Rectangle(w, h)`) with `.area()`?',
        options: [
          'Two unrelated structs and type casting',
          'An `enum Shape { Circle(f64), Rectangle(f64, f64) }` with a `match` inside `fn area(&self) -> f64`',
          'Storing null floats in a single struct',
          'Using raw void pointers',
        ],
        correctIndex: 1,
        explanation: 'Exercise 4 Solution: Algebraic enum variants matched exhaustively inside `impl Shape`.',
      },
    ],
  },
  {
    id: 'rust-lesson-6',
    number: 6,
    title: 'Section 5: Collections (Vec, HashMap) & UTF-8 Strings',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '17 min',
    chapterIntro:
      'Covers Lectures 5.1 & 5.2 (`Vec`, `HashMap::entry`, `String` vs `&str`, UTF-8 `.chars()`) plus Character Frequency Exercise 5.',
    summary:
      'Work fluently with growable `Vec<T>`, single-lookup frequency updates via `HashMap::entry(k).or_insert(0)`, and UTF-8 string iteration with `.chars()`.',
    keyPoints: [
      '`Vec<T>` grows dynamically on the heap (`vec![3, 1, 2]`, `.push()`, `.sort()`)',
      '`*counts.entry(key).or_insert(0) += 1` inserts or increments map counters in one hash lookup',
      'Rust strings are guaranteed valid UTF-8, so byte indexing like `s[0]` is forbidden — inspect `.len()` (bytes) vs `.chars().count()` (Unicode scalar values)',
    ],
    codeSnippet: {
      label: 'Section 5 · Vec, HashMap & UTF-8 Character Counting',
      code: `use std::collections::HashMap;

fn main() {
    let mut v = vec![3, 1, 2];
    v.push(5);
    v.sort();

    let mut counts = HashMap::new();
    for word in "a b a c a".split(' ') {
        *counts.entry(word).or_insert(0) += 1;
    }

    let s = String::from("héllo Rust");
    println!("{v:?} {counts:?} bytes={} chars={}", s.len(), s.chars().count());
}`,
    },
    practice: rustExercises.charCountSorted,
    miniQuiz: [
      {
        id: 'r6-q1',
        question: 'Why does `"héllo".len()` equal `6` while `"héllo".chars().count()` equals `5`?',
        options: [
          '`.len()` includes a trailing null byte',
          '`.len()` returns byte length in UTF-8 (where `é` takes 2 bytes), while `.chars().count()` counts Unicode characters',
          '`.chars().count()` skips ASCII vowels',
          'Strings in Rust are UTF-32 encoded',
        ],
        correctIndex: 1,
        explanation: 'UTF-8 encodes non-ASCII codepoints using 2–4 bytes, so byte length differs from `.chars()` count.',
      },
    ],
  },
  {
    id: 'rust-lesson-7',
    number: 7,
    title: 'Project 2: To-do List CLI (Files, Vectors & CLI Args)',
    stage: '1. Foundations (Secs 1–5 + Proj 1–2)',
    duration: '24 min',
    chapterIntro:
      'Second hands-on project completing Part 1 (Beginner): combining `Task` structs, `Vec`, `std::fs` persistence, and `std::env::args`.',
    summary:
      'Build a persistent command-line To-do tracker supporting `add <title>`, `list`, and `done <n>` backed by a plain text pipe-delimited `todo.txt` file.',
    keyPoints: [
      'Parse CLI subcommands cleanly by collecting `env::args().skip(1)` and matching `args.first().map(String::as_str)`',
      '`filter_map(|l| l.split_once(\'|\'))` safely ignores malformed lines when deserializing `todo.txt`',
      '`n.checked_sub(1)` converts 1-based user indices safely to 0-based slice indices without integer underflow panics',
    ],
    codeSnippet: {
      label: 'Project 2 · Task Struct & Persistent To-Do Dispatcher',
      code: `use std::{env, fs};
const FILE: &str = "todo.txt";
struct Task { done: bool, title: String }

fn load() -> Vec<Task> {
    fs::read_to_string(FILE)
        .unwrap_or_default()
        .lines()
        .filter_map(|l| l.split_once('|'))
        .map(|(d, t)| Task { done: d == "1", title: t.to_string() })
        .collect()
}

fn save(tasks: &[Task]) -> std::io::Result<()> {
    let text: String = tasks.iter().map(|t| format!("{}|{}\\n", u8::from(t.done), t.title)).collect();
    fs::write(FILE, text)
}`,
    },
    project: {
      projectNumber: 2,
      tier: 'Beginner Project',
      title: 'Project 2: Persistent To-do List CLI',
      subtitle: 'Command-line task manager reading and writing structured Task records to disk.',
      problemStatement:
        'Create a CLI tool invoked as `cargo run -- add "Buy milk"`, `cargo run -- list`, and `cargo run -- done 1` that loads/saves tasks cleanly and handles invalid indices safely.',
      architectureStack: ['std::env::args', 'std::fs', 'Vec<Task>', 'checked_sub(1)'],
      deliverables: [
        { id: 'p2-d1', title: 'Load & Parse todo.txt', detail: 'Use split_once("|") to reconstruct Task structs.' },
        { id: 'p2-d2', title: 'Add, List & Complete', detail: 'Support add, list ([x]/[ ]), and 1-indexed done <n> commands.' },
        { id: 'p2-d3', title: 'Safe Bounds Handling', detail: 'Use checked_sub(1) + get_mut instead of raw vec[n - 1] indexing.' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "todo_cli"\nversion = "0.1.0"\nedition = "2021"\n`,
        },
        {
          filename: 'src/main.rs',
          language: 'rust',
          code: `use std::{env, fs};\n\nfn main() -> std::io::Result<()> {\n    let args: Vec<String> = env::args().skip(1).collect();\n    println!("CLI args: {args:?}");\n    Ok(())\n}`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Add a `remove <n>` command that deletes a task safely.',
        'Challenge 2: Distinguish `ErrorKind::NotFound` (first run) from real disk permission errors on load.',
      ],
    },
    practice: sharedPractices.cleanRows,
    miniQuiz: [
      {
        id: 'r7-q1',
        question: 'Why does Project 2 use `n.checked_sub(1)` before calling `tasks.get_mut(...)`?',
        options: [
          'It sorts the vector first',
          'Because `usize` underflows / panics if a user passes `0` (`0 - 1`) in debug mode',
          'It converts string slices to integers',
          'To persist the task immediately to disk',
        ],
        correctIndex: 1,
        explanation: 'Passing `done 0` on unsigned `usize` would panic on `0 - 1`; `checked_sub(1)` returns `None` cleanly.',
      },
    ],
  },

  // PART 2: INTERMEDIATE (Sections 6 to 9, Projects 3 and 4)
  {
    id: 'rust-lesson-8',
    number: 8,
    title: 'Section 6: Error Handling (`panic!`, `Result`, `?` & Custom Errors)',
    stage: '2. Intermediate (Secs 6–9 + Proj 3–4)',
    duration: '18 min',
    chapterIntro:
      'Starts Part 2 (Intermediate): Lectures 6.1 & 6.2 plus Exercise 6 (`parse_and_double` returning `Result`).',
    summary:
      'Separate unrecoverable bugs (`panic!`) from recoverable failures (`Result<T, E>`), propagate errors cleanly with `?`, design typed custom error enums, and learn when to adopt `thiserror` / `anyhow`.',
    keyPoints: [
      'Use `panic!` strictly for violated invariants/bugs; use `Result<T, E>` for expected external errors like missing files or malformed user strings',
      'The `?` operator returns `Err(e.into())` early or unwraps `Ok(val)` without nested `match` pyramids',
      '`bal.checked_sub(amt).ok_or_else(|| BankError::Insufficient { short: amt - bal })` eliminates arithmetic underflow & constructs lazy custom errors',
      'Real-world crates: `thiserror` for ergonomic library error enums and `anyhow` for application binaries',
    ],
    codeSnippet: {
      label: 'Section 6 · ? Operator & Custom BankError',
      code: `use std::fs;

#[derive(Debug)]
enum BankError { Insufficient { short: u64 } }

fn withdraw(bal: u64, amt: u64) -> Result<u64, BankError> {
    bal.checked_sub(amt)
        .ok_or_else(|| BankError::Insufficient { short: amt - bal })
}

fn read_number(path: &str) -> Result<i32, Box<dyn std::error::Error>> {
    let text = fs::read_to_string(path)?;
    Ok(text.trim().parse()?)
}

fn main() {
    println!("{:?}", withdraw(50, 80));
    println!("{:?}", read_number("n.txt"));
}`,
    },
    practice: rustExercises.parseDoubleSafe,
    miniQuiz: [
      {
        id: 'r8-q1',
        question: 'When building a reusable Rust crate vs an executable CLI binary, which error crate pair is idiomatic?',
        options: [
          '`anyhow` in libraries and `panic!` in binaries',
          '`thiserror` for typed library enums and `anyhow` for application error context',
          'Both must only return `String` errors',
          'Turn off `Result` warnings with `unsafe`',
        ],
        correctIndex: 1,
        explanation: 'Libraries expose structured enums with `thiserror` so callers can match variants; apps aggregate context cleanly with `anyhow`.',
      },
    ],
  },
  {
    id: 'rust-lesson-9',
    number: 9,
    title: 'Section 7: Modules, Crates & Unit Testing (`cargo test`)',
    stage: '2. Intermediate (Secs 6–9 + Proj 3–4)',
    duration: '16 min',
    chapterIntro:
      'Covers Lectures 7.1 & 7.2 from rust_course.pdf plus Exercise 7 (writing automated tests for FizzBuzz).',
    summary:
      'Organize clean module trees with private-by-default rules and `pub`, add crates from crates.io via `cargo add`, and write fast inline `#[cfg(test)]` suites.',
    keyPoints: [
      'Every item inside a module is private by default; expose public APIs intentionally with `pub`',
      'Declaring `mod math;` inside `main.rs` loads `src/math.rs` automatically; `cargo add serde` adds dependencies to `Cargo.toml`',
      'Mark test modules with `#[cfg(test)]` so test helpers compile only during `cargo test`, keeping release binaries lean',
      'To test logic cleanly (Exercise 7), return values from pure functions (like `fizzbuzz(n) -> Vec<String>`) instead of printing inside every branch',
    ],
    codeSnippet: {
      label: 'Section 7 · Inline Module & #[cfg(test)] Test Suite',
      code: `pub mod math {
    pub fn add(a: i32, b: i32) -> i32 { a + b }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn adds() {
        assert_eq!(math::add(2, 2), 4);
    }
}

fn main() {
    println!("{}", math::add(1, 2));
}`,
    },
    practice: rustExercises.fizzBuzzList,
    miniQuiz: [
      {
        id: 'r9-q1',
        question: 'Exercise 7 Tip: Why should `fizzbuzz` return `String` / `Vec<String>` rather than calling `println!` directly?',
        options: [
          '`println!` cannot print strings inside modules',
          'Returning values lets `#[test]` functions use `assert_eq!` cleanly for inputs like 3, 5, and 15',
          '`cargo test` fails if any function returns `()`',
          'Rust prohibits loops inside binary crates',
        ],
        correctIndex: 1,
        explanation: 'Pure functions returning values are directly testable with `assert_eq!`.',
      },
    ],
  },
  {
    id: 'rust-lesson-10',
    number: 10,
    title: 'Section 8: Generics, Traits & Lifetimes',
    stage: '2. Intermediate (Secs 6–9 + Proj 3–4)',
    duration: '21 min',
    chapterIntro:
      'Covers Lectures 8.1 & 8.2 plus Exercise 8 (`trait Speak` with `Vec<Box<dyn Speak>>` polymorphic dispatch).',
    summary:
      'Write zero-cost generic APIs bounded by traits (`<T: Summary>`), mix heterogeneous concrete types via `Box<dyn Trait>`, and prove reference validity using lifetime parameters (`\'a`).',
    keyPoints: [
      'Traits define shared behavior contracts with optional default implementations (like `fn summary(&self)` calling `self.title()`)',
      'Static generics (`<T: Summary>`) monomorphize per type at compile time; `Box<dyn Summary>` dispatches dynamically for heterogeneous collections (`Vec<Box<dyn Speak>>`)',
      'Lifetimes (`\'a`) NEVER extend how long data lives — they describe relationships between input and output references so `rustc` blocks dangling pointers',
    ],
    codeSnippet: {
      label: 'Section 8 · Traits, Generics & Explicit Lifetimes',
      code: `trait Summary {
    fn title(&self) -> String;
    fn summary(&self) -> String { format!("Read: {}", self.title()) }
}

struct Book(String);
impl Summary for Book {
    fn title(&self) -> String { self.0.clone() }
}

fn print_all<T: Summary>(items: &[T]) {
    for i in items { println!("{}", i.summary()); }
}

fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    print_all(&[Book("Dune".into())]);
    println!("{}", longest("ferris", "crab"));
}`,
    },
    practice: rustExercises.longestString,
    miniQuiz: [
      {
        id: 'r10-q1',
        question: 'Exercise 8 Check: How can you store both `Dog` and `Cat` inside a single `Vec` if both implement `Speak`?',
        options: ['Vec<Speak>', 'Vec<Box<dyn Speak>>', 'Vec<&impl Speak>', 'Vec<(Dog, Cat)>'],
        correctIndex: 1,
        explanation: 'Exercise 8 Solution: `Vec<Box<dyn Speak>>` wraps trait objects behind heap pointers so a single vector can hold different concrete types.',
      },
    ],
  },
  {
    id: 'rust-lesson-11',
    number: 11,
    title: 'Project 3: Library Management System (Traits, Errors & Tests)',
    stage: '2. Intermediate (Secs 6–9 + Proj 3–4)',
    duration: '25 min',
    chapterIntro:
      'Third project in rust_course.pdf uniting custom error enums (`LibError`), `HashMap<u32, Book>`, `#[derive(Default, Debug, PartialEq)]`, and `#[cfg(test)]`.',
    summary:
      'Design an in-memory Library catalog supporting `add` and fallible `lend` transitions (`NotFound`, `AlreadyOut`), verified end-to-end with unit tests.',
    keyPoints: [
      '`#[derive(Default)]` gives `Library` zero-boilerplate initialization with an empty `HashMap`',
      '`#[derive(Debug, PartialEq)]` on `LibError` unlocks `assert_eq!(lib.lend(9, "x"), Err(LibError::NotFound))` in tests',
      'Combining `.get_mut(&id).ok_or(LibError::NotFound)?` checks existence and retrieves a mutable borrow in a single readable line',
    ],
    codeSnippet: {
      label: 'Project 3 · Library Struct, LibError & Unit Test',
      code: `use std::collections::HashMap;

#[derive(Debug, PartialEq)]
enum LibError { NotFound, AlreadyOut }
struct Book { title: String, borrower: Option<String> }

#[derive(Default)]
struct Library { books: HashMap<u32, Book> }

impl Library {
    fn add(&mut self, id: u32, title: &str) {
        self.books.insert(id, Book { title: title.into(), borrower: None });
    }
    fn lend(&mut self, id: u32, who: &str) -> Result<(), LibError> {
        let book = self.books.get_mut(&id).ok_or(LibError::NotFound)?;
        if book.borrower.is_some() { return Err(LibError::AlreadyOut); }
        book.borrower = Some(who.into());
        Ok(())
    }
}`,
    },
    project: {
      projectNumber: 3,
      tier: 'Intermediate Project',
      title: 'Project 3: Library Management System',
      subtitle: 'Stateful HashMap catalog with custom error enum transitions and cargo test coverage.',
      problemStatement:
        'Implement a `Library` domain model with `add`, `lend`, and `give_back` methods returning `Result<(), LibError>` (`NotFound`, `AlreadyOut`, `NotBorrowed`) and prove edge-case correctness with unit tests.',
      architectureStack: ['HashMap<u32, Book>', 'LibError enum', 'Result<(), LibError>', '#[cfg(test)]'],
      deliverables: [
        { id: 'p3-d1', title: 'Domain Model & Error Enum', detail: 'Derive Debug & PartialEq on LibError and Default on Library.' },
        { id: 'p3-d2', title: 'State-Checked Lend Logic', detail: 'Reject missing IDs and double-lending cleanly via ? and early Err.' },
        { id: 'p3-d3', title: 'Unit Tests', detail: 'Cover happy-path lend, NotFound, and AlreadyOut assertions.' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "library_mgmt"\nversion = "0.1.0"\nedition = "2021"\n`,
        },
        {
          filename: 'src/main.rs',
          language: 'rust',
          code: `use std::collections::HashMap;\n\n#[derive(Debug, PartialEq)]\nenum LibError { NotFound, AlreadyOut }\n\nfn main() {\n    println!("Ready for Library state machine!");\n}`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Implement `give_back(&mut self, id: u32) -> Result<(), LibError>` resetting `borrower` to `None`.',
        'Challenge 2: Add an interactive stdin command menu (`add`, `lend`, `return`, `list`, `quit`).',
      ],
    },
    practice: sharedPractices.dedupe,
    miniQuiz: [
      {
        id: 'r11-q1',
        question: 'Why do we derive `PartialEq` on `enum LibError` in Project 3?',
        options: [
          'To allow sorting books alphabetically',
          'So tests can directly run `assert_eq!(lib.lend(9, "x"), Err(LibError::NotFound))`',
          'Because `HashMap` requires error enums to implement `PartialEq`',
          'To serialize `LibError` to JSON',
        ],
        correctIndex: 1,
        explanation: '`assert_eq!` compares `Result` values using `PartialEq`, which requires `LibError` to implement `PartialEq`.',
      },
    ],
  },
  {
    id: 'rust-lesson-12',
    number: 12,
    title: 'Section 9: Closures & Zero-Cost Lazy Iterator Chains',
    stage: '2. Intermediate (Secs 6–9 + Proj 3–4)',
    duration: '17 min',
    chapterIntro:
      'Covers Lectures 9.1 & 9.2 (`Fn`, `FnMut`, `FnOnce`, lazy adaptors) plus Exercise 9 (filtering & uppercasing names).',
    summary:
      'Capture environment context ergonomically with closures and replace imperative loops with zero-allocation lazy iterator pipelines (`.filter()`, `.map()`, `.collect()`, `.sum()`).',
    keyPoints: [
      'Closures infer argument/return types and implement `Fn` (borrow immutably), `FnMut` (borrow mutably), or `FnOnce` (move/consume captured bindings)',
      'Iterators are lazy: building `.filter(...).map(...)` performs zero work until a consumer like `.collect()`, `.sum()`, or `.count()` drives it',
      'Compiled Rust iterator chains fuse into tight machine loops with bounds-check elimination matching hand-written C',
    ],
    codeSnippet: {
      label: 'Section 9 · Capturing Closures & Fused Iterator Pipeline',
      code: `fn main() {
    let tax = 0.18;
    let total = |p: f64| p * (1.0 + tax);
    println!("{:.2}", total(100.0));

    let even_sq_sum: u32 = (1..=10)
        .filter(|n| n % 2 == 0)
        .map(|n| n * n)
        .sum();
    println!("even squares sum = {even_sq_sum}");
}`,
    },
    practice: rustExercises.longUpperNames,
    miniQuiz: [
      {
        id: 'r12-q1',
        question: 'Exercise 9 Solution: Why does calling `(1..=10).filter(...).map(...)` without `.sum()` or `.collect()` do nothing?',
        options: [
          'Rust only executes iterators inside `async` blocks',
          'Iterator adaptors in Rust are lazy and only execute when a consuming method pulls items',
          'You must call `.run()` on every range',
          'Closures delay compilation until runtime',
        ],
        correctIndex: 1,
        explanation: 'Adaptors like `.filter()` and `.map()` return lazy structs that evaluate only when consumed.',
      },
    ],
  },
  {
    id: 'rust-lesson-13',
    number: 13,
    title: 'Project 4: `mini-grep` Command-Line Search Tool',
    stage: '2. Intermediate (Secs 6–9 + Proj 3–4)',
    duration: '24 min',
    chapterIntro:
      'Completes Part 2 (Intermediate): applying lifetimes, slices, file reading, CLI arguments, and lazy iterators in a real Unix-style CLI.',
    summary:
      'Build `mini-grep` (`cargo run -- fn src/main.rs [-i]`) with a lifetime-annotated `search<\'a>` engine returning line numbers and borrowed line slices.',
    keyPoints: [
      '`fn search<\'a>(query: &str, text: &\'a str, ignore_case: bool) -> Vec<(usize, &\'a str)>` ties returned slices strictly to the file buffer lifetime `\'a` without allocating extra Strings',
      '`.enumerate()` pairs 0-based line indices with lines so `.map(|(i, line)| (i + 1, line))` emits human-friendly 1-based line numbers',
      '`args.get(3).is_some_and(|a| a == "-i")` checks optional CLI flags safely without panicking when omitted',
    ],
    codeSnippet: {
      label: 'Project 4 · Zero-Copy Search Core With Lifetimes',
      code: `use std::{env, error::Error, fs};

fn search<'a>(query: &str, text: &'a str, ignore_case: bool) -> Vec<(usize, &'a str)> {
    let q = if ignore_case { query.to_lowercase() } else { query.into() };
    text.lines()
        .enumerate()
        .filter(|(_, line)| if ignore_case { line.to_lowercase().contains(&q) } else { line.contains(&q) })
        .map(|(i, line)| (i + 1, line))
        .collect()
}

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = env::args().collect();
    if args.len() < 3 {
        println!("usage: minigrep <query> <file> [-i]");
        return Ok(());
    }
    let text = fs::read_to_string(&args[2])?;
    let ignore = args.get(3).is_some_and(|a| a == "-i");
    for (n, line) in search(&args[1], &text, ignore) { println!("{n}: {line}"); }
    Ok(())
}`,
    },
    project: {
      projectNumber: 4,
      tier: 'Intermediate Project',
      title: 'Project 4: mini-grep CLI Search Engine',
      subtitle: 'Lifetime-preserving file search binary supporting case-insensitive flags and unit tests.',
      problemStatement:
        'Write a fast command-line text search tool that parses positional query/file arguments plus optional `-i` flag, reads the target file via `?`, and outputs `line_number: line_text` matches using zero-copy slices.',
      architectureStack: ['Lifetimes <\'a>', 'Iterator::enumerate', 'std::fs::read_to_string', 'Result<(), Box<dyn Error>>'],
      deliverables: [
        { id: 'p4-d1', title: 'Lifetime-Annotated search()', detail: 'Borrow matched lines from text slice without per-line String clones.' },
        { id: 'p4-d2', title: 'Optional -i Case Folding', detail: 'Use args.get(3).is_some_and(|a| a == "-i") safely.' },
        { id: 'p4-d3', title: 'Unit Test Suite', detail: 'Test sensitive vs insensitive matching against multi-line fixture strings.' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "minigrep"\nversion = "0.1.0"\nedition = "2021"\n`,
        },
        {
          filename: 'src/lib.rs',
          language: 'rust',
          code: `pub fn search<'a>(query: &str, text: &'a str, ignore_case: bool) -> Vec<(usize, &'a str)> {\n    let _ = (query, text, ignore_case);\n    vec![]\n}\n`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Accept multiple file paths cleanly and print `filename:line: text` matches.',
        'Challenge 2: Add thorough unit tests in `src/lib.rs` covering sensitive, `-i`, and empty-match cases.',
      ],
    },
    practice: sharedPractices.movingWindow,
    miniQuiz: [
      {
        id: 'r13-q1',
        question: 'In `fn search<\'a>(query: &str, text: &\'a str) -> Vec<(usize, &\'a str)>`, why is `\'a` only on `text` and not `query`?',
        options: [
          '`query` is automatically leaked forever',
          'Because the returned `&str` slices point directly into `text`, so only `text` needs to outlive the return vector',
          'Rust only allows one lifetime parameter per function',
          '`&str` arguments never need lifetimes when shorter than 8 bytes',
        ],
        correctIndex: 1,
        explanation: 'The returned line slices come from `text`, not `query`, so they depend solely on `text`’s lifetime.',
      },
    ],
  },

  // PART 3: ADVANCED (Sections 10 to 13, Projects 5 and 6, Capstone)
  {
    id: 'rust-lesson-14',
    number: 14,
    title: 'Section 10: Smart Pointers (`Box`, `Rc`, `RefCell`, `Weak`)',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '19 min',
    chapterIntro:
      'Starts Part 3 (Advanced): Lecture 10.1 (`Box`, `Rc`, `RefCell`, `Weak`) plus Exercise 10 (Linked Stack via `Option<Box<Node>>`).',
    summary:
      'Build recursive data types on the heap with `Box<T>`, share read-only ownership inside one thread via `Rc<T>`, check mutability at runtime via `RefCell<T>`, and prevent retain cycles with `Weak<T>`.',
    keyPoints: [
      '`Box<T>` stores values on the heap with fixed pointer size on stack — essential for recursive enums like `enum List { Node(i32, Box<List>), End }`',
      '`Rc<T>` maintains a fast non-atomic reference count allowing multiple owners in a single thread; use `Weak<T>` to break parent-child reference cycles',
      '`RefCell<T>` enforces Rust’s borrow rules at runtime (panicking if violated) so shared `Rc<RefCell<T>>` graphs can mutate safely',
      'Exercise 10 pattern: implement Linked Stack `push` and `pop` concisely using `self.head.take()`',
    ],
    codeSnippet: {
      label: 'Section 10 · Recursive Box List & Rc<RefCell<T>>',
      code: `use std::{cell::RefCell, rc::Rc};

enum List { Node(i32, Box<List>), End }

fn sum(l: &List) -> i32 {
    match l {
        List::Node(v, next) => v + sum(next),
        List::End => 0,
    }
}

fn main() {
    let l = List::Node(1, Box::new(List::Node(2, Box::new(List::End))));
    let shared = Rc::new(RefCell::new(vec![1]));
    let other = Rc::clone(&shared);
    other.borrow_mut().push(2);
    println!("list_sum={} shared={:?}", sum(&l), shared.borrow());
}`,
    },
    practice: sharedPractices.cleanRows,
    miniQuiz: [
      {
        id: 'r14-q1',
        question: 'Exercise 10 Hint: Why does a `Box`-based stack use `self.head.take()` inside `push` and `pop`?',
        options: [
          'It copies the entire stack into a `Vec`',
          '`.take()` temporarily replaces `Option<Box<Node>>` with `None` and moves ownership of the old head without violating move rules',
          'It forces `RefCell` runtime borrowing',
          'It deletes memory leaks using a tracing GC',
        ],
        correctIndex: 1,
        explanation: 'Exercise 10 Solution: `Option::take()` extracts owned `Box<Node>` cleanly out of `&mut self`.',
      },
    ],
  },
  {
    id: 'rust-lesson-15',
    number: 15,
    title: 'Section 11: Fearless Concurrency (`thread`, `mpsc`, `Arc<Mutex<T>>`)',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '20 min',
    chapterIntro:
      'Covers Lectures 11.1 & 11.2 (`Send` & `Sync`, channels, shared mutex state) plus Exercise 11 (`thread::scope` parallel chunk sum).',
    summary:
      'Eliminate data races at compile time via `Send` & `Sync`, pass messages cleanly across OS threads with `mpsc::channel`, share state with `Arc<Mutex<T>>`, and borrow stack data cleanly with `thread::scope`.',
    keyPoints: [
      'Moving `tx` into spawned threads and calling `drop(tx)` on the main sender closes the channel once all workers finish, ending `for msg in rx` cleanly',
      '`Arc<Mutex<T>>` pairs atomic thread-safe reference counting with exclusive mutual-exclusion locking across threads',
      '`Send` (movable across threads) and `Sync` (safe `&T` sharing across threads) turn data races into compile-time type errors',
      'Exercise 11 (`std::thread::scope`): split a slice with `.chunks(...)` so scoped threads borrow stack data directly with no `Arc` overhead',
    ],
    codeSnippet: {
      label: 'Section 11 · Channels & Arc<Mutex<T>> Shared State',
      code: `use std::{sync::{mpsc, Arc, Mutex}, thread};

fn main() {
    let (tx, rx) = mpsc::channel();
    for id in 0..3 {
        let tx = tx.clone();
        thread::spawn(move || tx.send(id * 10).unwrap());
    }
    drop(tx);
    for msg in rx { println!("channel msg: {msg}"); }

    let total = Arc::new(Mutex::new(0));
    let handles: Vec<_> = (0..8).map(|_| {
        let total = Arc::clone(&total);
        thread::spawn(move || *total.lock().unwrap() += 1)
    }).collect();
    for h in handles { h.join().unwrap(); }
    println!("total={}", *total.lock().unwrap());
}`,
    },
    practice: sharedPractices.batchSum,
    miniQuiz: [
      {
        id: 'r15-q1',
        question: 'In Lecture 11.1, why must the original `tx` be dropped (`drop(tx)`) before `for msg in rx`?',
        options: [
          'To flush OS stdout buffers',
          'Because `rx` iterates until every cloned `Sender` is dropped; keeping the main `tx` alive would block forever',
          'Because channels only support one send per program',
          'To convert `mpsc` into `Arc`',
        ],
        correctIndex: 1,
        explanation: 'A channel stays open as long as any `Sender` clone exists.',
      },
    ],
  },
  {
    id: 'rust-lesson-16',
    number: 16,
    title: 'Project 5: Multithreaded HTTP Web Server (TCP & Thread Pool)',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '26 min',
    chapterIntro:
      'Fifth hands-on project in rust_course.pdf building an HTTP/1.1 TCP server & fixed worker thread pool with zero external crates.',
    summary:
      'Listen on `127.0.0.1:7878` with `TcpListener`, dispatch accepted connections through `Arc<Mutex<mpsc::Receiver<TcpStream>>>` to a 4-worker pool, and format raw HTTP/1.1 responses.',
    keyPoints: [
      '`BufReader::new(&stream).read_line(&mut first)` reads the HTTP request line (`GET / HTTP/1.1`) safely',
      'Extracting `let job = rx.lock().unwrap().recv();` on its own `let` statement drops the `MutexGuard` immediately before running `handle(stream)`!',
      'Using explicit `let job = ...` instead of `while let Ok(stream) = rx.lock().unwrap().recv()` avoids holding the mutex lock for the entire connection lifetime',
    ],
    codeSnippet: {
      label: 'Project 5 · Stdlib Thread-Pool HTTP Server',
      code: `use std::io::{BufRead, BufReader, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::{mpsc, Arc, Mutex};
use std::thread;

fn handle(mut stream: TcpStream) {
    let mut first = String::new();
    if BufReader::new(&stream).read_line(&mut first).is_err() { return; }
    let (status, body) = if first.starts_with("GET / ") {
        ("200 OK", "<h1>Hello from Rust</h1>")
    } else {
        ("404 NOT FOUND", "<h1>Not found</h1>")
    };
    let reply = format!("HTTP/1.1 {status}\\r\\nContent-Length: {}\\r\\nConnection: close\\r\\n\\r\\n{body}", body.len());
    let _ = stream.write_all(reply.as_bytes());
}`,
    },
    project: {
      projectNumber: 5,
      tier: 'Advanced Project',
      title: 'Project 5: Stdlib Multithreaded Web Server',
      subtitle: 'TCP listener + 4-thread worker pool serving HTTP/1.1 responses using only std.',
      problemStatement:
        'Implement a concurrent web server binding `127.0.0.1:7878` that routes accepted `TcpStream` connections into a shared `Arc<Mutex<mpsc::Receiver>>` queue processed by 4 background worker threads without blocking new connections.',
      architectureStack: ['std::net::TcpListener', 'mpsc::channel', 'Arc<Mutex<Receiver>>', 'HTTP/1.1'],
      deliverables: [
        { id: 'p5-d1', title: 'Lock Release Discipline', detail: 'Ensure MutexGuard drops before handle(stream) executes so workers run truly in parallel.' },
        { id: 'p5-d2', title: 'HTTP/1.1 Request Routing', detail: 'Parse first line to serve 200 OK on GET / and 404 NOT FOUND otherwise.' },
        { id: 'p5-d3', title: 'Worker Channel Shutdown', detail: 'Break worker loop cleanly when recv() returns Err on closed channel.' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "mt_server"\nversion = "0.1.0"\nedition = "2021"\n`,
        },
        {
          filename: 'src/main.rs',
          language: 'rust',
          code: `use std::net::TcpListener;\n\nfn main() -> std::io::Result<()> {\n    let listener = TcpListener::bind("127.0.0.1:7878")?;\n    println!("Listening on {:?}", listener.local_addr()?);\n    Ok(())\n}`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Serve real static HTML files (`hello.html` / `404.html`) from disk.',
        'Challenge 2: Implement clean ThreadPool `Drop` / graceful shutdown joining all worker handles.',
      ],
    },
    practice: sharedPractices.topRank,
    miniQuiz: [
      {
        id: 'r16-q1',
        question: 'In Project 5, why is `let job = rx.lock().unwrap().recv();` written as a standalone `let` before `match job`?',
        options: [
          'Rust syntax forbids `match` on channels directly',
          'Because temporary guards on the right side of `let` drop at the semicolon, releasing the Mutex so other workers can accept the next job immediately',
          'To spawn a new OS thread for each line',
          'To keep the TCP connection open forever',
        ],
        correctIndex: 1,
        explanation: 'Dropping the `MutexGuard` before `handle(stream)` ensures all 4 worker threads serve connections concurrently rather than serializing on the mutex.',
      },
    ],
  },
  {
    id: 'rust-lesson-17',
    number: 17,
    title: 'Section 12: Async Rust, Futures & Tokio Runtime',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '19 min',
    chapterIntro:
      'Covers Section 12 (`async`/`await`, Tokio `#[tokio::main]`, `tokio::join!`) plus Exercise 12 (spawning 10 Tokio tasks & awaiting JoinHandles).',
    summary:
      'Understand lazy Rust Futures, run thousands of I/O-bound concurrent tasks atop Tokio’s work-stealing runtime, race or join tasks with `tokio::join!`, and distinguish CPU threads from Async I/O.',
    keyPoints: [
      'Calling an `async fn` returns a lazy `Future` state machine that does zero work until `.await`ed or spawned on a runtime',
      'Rule of thumb: use Async (`Tokio`) for high-concurrency I/O (HTTP, DB, sockets) and OS threads (`Rayon` / `thread::spawn`) for CPU-bound math',
      '`tokio::join!(job("slow", 200), job("fast", 50))` drives multiple futures concurrently to finish in ~200ms rather than 250ms',
      'Exercise 12: collect `JoinHandle`s from `tokio::spawn` in a `Vec` and await each handle cleanly',
    ],
    codeSnippet: {
      label: 'Section 12 · Tokio Runtime & Concurrent Join',
      code: `// Cargo.toml: cargo add tokio --features full
use tokio::time::{sleep, Duration};

async fn job(name: &str, ms: u64) {
    sleep(Duration::from_millis(ms)).await;
    println!("{name} done");
}

#[tokio::main]
async fn main() {
    tokio::join!(job("slow", 200), job("fast", 50));
}`,
    },
    practice: sharedPractices.validatePort,
    miniQuiz: [
      {
        id: 'r17-q1',
        question: 'When should you pick Tokio `async/await` vs OS threads (`thread::spawn` / `Rayon`)?',
        options: [
          'Always use `async` for heavy prime-factoring math',
          'Use Tokio `async/await` for I/O-bound concurrency (sockets, HTTP, DB) and OS threads/Rayon for CPU-bound workloads',
          'Never use `tokio::spawn` inside a loop',
          'OS threads cannot share memory safely in Rust',
        ],
        correctIndex: 1,
        explanation: 'PDF Section 12 explicitly notes: async suits I/O-heavy work; use threads for CPU-heavy compute.',
      },
    ],
  },
  {
    id: 'rust-lesson-18',
    number: 18,
    title: 'Project 6: Real-Time Async Chat Server (`Tokio` + `broadcast` + `select!`)',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '26 min',
    chapterIntro:
      'Sixth project in rust_course.pdf uniting Tokio `TcpListener`, `socket.into_split()`, `broadcast::channel`, and `tokio::select!`.',
    summary:
      'Build a multi-client TCP broadcast chat server where every connected terminal sees messages from every other user instantaneously.',
    keyPoints: [
      '`broadcast::channel::<String>(100)` delivers every sent message to all currently subscribed receivers (`tx.subscribe()`)',
      '`socket.into_split()` divides a `TcpStream` cleanly into independent `OwnedReadHalf` and `OwnedWriteHalf` streams',
      '`tokio::select!` races incoming client lines against broadcast notifications in one task without blocking reads on writes (or vice versa)',
    ],
    codeSnippet: {
      label: 'Project 6 · Tokio Select Loop & Broadcast Fan-Out',
      code: `use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::TcpListener;
use tokio::sync::broadcast;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:8080").await?;
    let (tx, _) = broadcast::channel::<String>(100);
    loop {
        let (socket, addr) = listener.accept().await?;
        let tx = tx.clone();
        let mut rx = tx.subscribe();
        tokio::spawn(async move {
            let (read, mut write) = socket.into_split();
            let mut lines = BufReader::new(read).lines();
            loop {
                tokio::select! {
                    line = lines.next_line() => match line {
                        Ok(Some(text)) => { let _ = tx.send(format!("{addr}: {text}\\n")); }
                        _ => break,
                    },
                    msg = rx.recv() => match msg {
                        Ok(m) => if write.write_all(m.as_bytes()).await.is_err() { break; },
                        Err(broadcast::error::RecvError::Lagged(_)) => {}
                        Err(_) => break,
                    },
                }
            }
        });
    }
}`,
    },
    project: {
      projectNumber: 6,
      tier: 'Advanced Project',
      title: 'Project 6: Async Broadcast Chat Server',
      subtitle: 'Multi-client TCP chat hub built with Tokio, broadcast channels, and tokio::select!.',
      problemStatement:
        'Accept concurrent TCP clients on port 8080 (`nc 127.0.0.1 8080`), split each socket into async reader/writer halves, and race socket lines against a global `tokio::sync::broadcast` bus.',
      architectureStack: ['tokio::net::TcpListener', 'broadcast::channel', 'tokio::select!', 'into_split()'],
      deliverables: [
        { id: 'p6-d1', title: 'Per-Client Spawned Task', detail: 'Accept sockets cleanly and clone tx / subscribe rx per client.' },
        { id: 'p6-d2', title: 'Duplex Read/Write Racing', detail: 'Use tokio::select! on lines.next_line() and rx.recv() cleanly.' },
        { id: 'p6-d3', title: 'Lagged Receiver Resilience', detail: 'Handle RecvError::Lagged without disconnecting slow readers.' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "async_chat"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\ntokio = { version = "1", features = ["full"] }\n`,
        },
        {
          filename: 'src/main.rs',
          language: 'rust',
          code: `use tokio::net::TcpListener;\nuse tokio::sync::broadcast;\n\n#[tokio::main]\nasync fn main() -> std::io::Result<()> {\n    let _listener = TcpListener::bind("127.0.0.1:8080").await?;\n    let (_tx, _) = broadcast::channel::<String>(100);\n    Ok(())\n}`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Prompt newly connected clients for a username and tag broadcasts with it.',
        'Challenge 2: Add `/quit` command support plus join/leave broadcast notices.',
      ],
    },
    practice: sharedPractices.normalizeEmails,
    miniQuiz: [
      {
        id: 'r18-q1',
        question: 'Why does Project 6 use `tokio::select!` inside each client loop?',
        options: [
          'To run SQL queries in parallel',
          'To concurrently await BOTH new lines typed by that client AND incoming broadcasts from other clients without blocking either',
          'Because Tokio forbids nested `for` loops',
          'To convert `TcpListener` into UDP',
        ],
        correctIndex: 1,
        explanation: '`select!` wakes whichever branch becomes ready first (`lines.next_line()` or `rx.recv()`).',
      },
    ],
  },
  {
    id: 'rust-lesson-19',
    number: 19,
    title: 'Section 13: Declarative Macros (`macro_rules!`) & `unsafe` Rust',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '18 min',
    chapterIntro:
      'Covers Lectures 13.1 & 13.2 plus Exercise 13 (writing a `hashmap!` declarative macro).',
    summary:
      'Eliminate repetitive variadic boilerplate at compile time using `macro_rules!`, understand the exact boundaries of `unsafe` blocks, and encapsulate raw pointers behind safe abstractions.',
    keyPoints: [
      'Declarative macros (`macro_rules!`) match AST syntax tokens (`$x:expr`, `$($k:expr => $v:expr),*`) and expand at compile time',
      '`unsafe` does NOT disable the borrow checker on ordinary references — it strictly unlocks 5 capabilities such as dereferencing raw pointers (`*const T`, `*mut T`) and calling FFI/C functions',
      'Keep `unsafe` blocks minimal, document `// SAFETY:` invariants on every block, and wrap them inside safe public APIs',
    ],
    codeSnippet: {
      label: 'Section 13 · Variadic macro_rules! & Documented unsafe',
      code: `macro_rules! maximum {
    ($x:expr) => { $x };
    ($x:expr, $($rest:expr),+) => {
        std::cmp::max($x, maximum!($($rest),+))
    };
}

// Exercise 13 Solution Hint: macro_rules! hashmap { ($($k:expr => $v:expr),*) => { ... } }
fn main() {
    println!("max = {}", maximum!(3, 9, 4));
    let n = 7;
    let p = &n as *const i32;
    // SAFETY: p originates from a live local reference n on the stack
    println!("deref = {}", unsafe { *p });
}`,
    },
    practice: sharedPractices.topRank,
    miniQuiz: [
      {
        id: 'r19-q1',
        question: 'Exercise 13 Solution: Which repetition syntax matches `key => value` pairs inside a `hashmap!` macro?',
        options: [
          '$(k = v)*',
          '$($k:expr => $v:expr),*',
          'for k, v in args',
          '<K, V>(k: v)',
        ],
        correctIndex: 1,
        explanation: 'Exercise 13 Hint: `($($k:expr => $v:expr),*)` captures arbitrary comma-separated `key => value` pairs.',
      },
    ],
  },
  {
    id: 'rust-lesson-20',
    number: 20,
    title: 'Capstone: Key-Value Store Service (5 Milestones & Next Steps)',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '30 min',
    chapterIntro:
      'Page 24 of rust_course.pdf — synthesize all 13 sections by architecting a 5-milestone Key-Value Store CLI + JSON Disk Store + Axum HTTP Service.',
    summary:
      'Deliver the unguided Capstone across 5 incremental milestones (`std` + tests -> `clap` CLI -> `serde_json` persistence -> `axum`/`Tokio`/`Arc<RwLock>` HTTP API -> `tracing` + GitHub README) and plan your specialization next steps.',
    keyPoints: [
      'Milestone 1: In-memory `Store` with `set`, `get`, `delete` and thorough `#[cfg(test)]` unit tests',
      'Milestone 2 & 3: Add `clap` subcommands and save/reload state atomically via `serde` & `serde_json`',
      'Milestone 4 & 5: Expose HTTP endpoints via `axum` + `tokio` with `Arc<RwLock<Store>>`, structured `tracing` logs, clean error types, and README',
      'What to learn next (Course Book): Read The Rust Programming Language (TRPL), finish Rustlings & Rust by Example, then pick Web (`axum`, `sqlx`), CLI (`clap`), Embedded, or WebAssembly',
    ],
    codeSnippet: {
      label: 'Capstone Blueprint · Shared Arc<RwLock> Axum State',
      code: `use axum::{extract::{Path, State}, routing::get, Json, Router};
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, sync::{Arc, RwLock}};

#[derive(Default)]
struct KvStore { map: HashMap<String, String> }
type SharedState = Arc<RwLock<KvStore>>;

#[derive(Deserialize, Serialize)]
struct Entry { value: String }

async fn get_key(Path(k): Path<String>, State(st): State<SharedState>) -> Json<Option<String>> {
    let guard = st.read().unwrap();
    Json(guard.map.get(&k).cloned())
}

// Wire Milestone 1-5: cargo add clap serde serde_json tokio axum tracing`,
    },
    project: {
      projectNumber: 7,
      tier: 'Final Capstone',
      title: 'Capstone: Persistent & HTTP Key-Value Store Service',
      subtitle: '5-Milestone production-grade Rust project tying together modules, tests, CLI, JSON persistence, Axum, and tracing.',
      problemStatement:
        'Follow all 5 Capstone milestones without copy-pasting solutions: begin with a tested in-memory library core, layer on a `clap` CLI and `serde_json` durability, expose a concurrent `axum` HTTP service backed by `Arc<RwLock>`, and instrument with `tracing`.',
      architectureStack: ['clap', 'serde / serde_json', 'axum + tokio', 'Arc<RwLock>', 'tracing'],
      deliverables: [
        { id: 'cap-1', title: 'M1: In-Memory Core + Tests', detail: 'Implement set, get, delete methods with #[cfg(test)] coverage.' },
        { id: 'cap-2', title: 'M2–M3: clap CLI & JSON Disk Persistence', detail: 'Accept subcommands and persist KV state via serde_json.' },
        { id: 'cap-3', title: 'M4–M5: Axum HTTP API + tracing Observability', detail: 'Serve GET/PUT/DELETE routes sharing Arc<RwLock> state with structured tracing.' },
      ],
      starterFiles: [
        {
          filename: 'Cargo.toml',
          language: 'toml',
          code: `[package]\nname = "kv_service"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\nclap = { version = "4", features = ["derive"] }\nserde = { version = "1", features = ["derive"] }\nserde_json = "1"\ntokio = { version = "1", features = ["full"] }\naxum = "0.7"\ntracing = "0.1"\ntracing-subscriber = "0.3"\n`,
        },
        {
          filename: 'src/store.rs',
          language: 'rust',
          code: `use std::collections::HashMap;\n\n#[derive(Default)]\npub struct KvStore {\n    data: HashMap<String, String>,\n}\n\nimpl KvStore {\n    pub fn set(&mut self, k: String, v: String) { self.data.insert(k, v); }\n    pub fn get(&self, k: &str) -> Option<&str> { self.data.get(k).map(String::as_str) }\n    pub fn delete(&mut self, k: &str) -> Option<String> { self.data.remove(k) }\n}`,
        },
      ],
      extensionChallenges: [
        'Challenge 1: Compact append-only WAL logs or atomic rename writes so crashes never corrupt the JSON store.',
        'Challenge 2: Add graceful SIGINT shutdown (`tokio::signal::ctrl_c`) flushing dirty keys before exit.',
      ],
    },
    practice: sharedPractices.dedupe,
    miniQuiz: [
      {
        id: 'r20-q1',
        question: 'In Milestone 4 of the Capstone, why is `Arc<RwLock<KvStore>>` often better than `Arc<Mutex<KvStore>>` for a read-heavy HTTP KV store?',
        options: [
          '`RwLock` skips thread synchronization completely',
          '`RwLock` allows many concurrent `GET` readers simultaneously while still serializing `SET`/`DELETE` writers',
          '`Mutex` does not work inside Tokio',
          '`RwLock` automatically saves keys to JSON',
        ],
        correctIndex: 1,
        explanation: 'A read-write lock maximizes read concurrency across simultaneous HTTP `GET` requests.',
      },
    ],
  },
  {
    id: 'rust-lesson-21',
    number: 21,
    title: 'Production Specializations: Data Engines (`Polars`/`DataFusion`) & `PyO3`',
    stage: '3. Advanced & Capstone (Secs 10–13 + Capstone)',
    duration: '18 min',
    chapterIntro:
      'Bridge the 13-section Rust foundation into Tech Journal’s data & AI specializations: columnar Arrow/Polars pipelines, DataFusion SQL engines, and native Python acceleration with PyO3.',
    summary:
      'Understand how modern Python & Data tools (`Polars`, `uv`, `ruff`, `DataFusion`, `delta-rs`) combine Rust speed with clean APIs, and compile native Rust Python wheels via PyO3 + Maturin.',
    keyPoints: [
      'Apache Arrow columnar memory layout enables zero-copy data exchange across Rust, DuckDB, Polars, and Parquet',
      'Polars `LazyFrame` applies predicate/projection pushdown automatically across Rayon thread pools',
      'PyO3 + Maturin exports `#[pyfunction]` Rust logic cleanly as native CPython `.whl` packages releasing the GIL via `py.allow_threads`',
    ],
    codeSnippet: {
      label: 'Specialization Bridge · PyO3 Native Python Accelerator',
      code: `use pyo3::prelude::*;

#[pyfunction]
fn sum_positive(records: Vec<i64>) -> i64 {
    records.into_iter().filter(|&x| x > 0).sum()
}

#[pymodule]
fn fast_pipeline(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(sum_positive, m)?)?;
    Ok(())
}`,
    },
    practice: sharedPractices.cleanRows,
    miniQuiz: [
      {
        id: 'r21-q1',
        question: 'How does a Rust `PyO3` extension run multi-threaded CPU loops when invoked from Python?',
        options: [
          'It spawns a separate Python interpreter per thread',
          'It releases the CPython GIL inside `py.allow_threads(|| ...)` while operating on pure Rust data',
          'It compiles Rust into JavaScript first',
          'CPython forbids native extensions from using OS threads',
        ],
        correctIndex: 1,
        explanation: 'Releasing the GIL safely inside `py.allow_threads` allows Rayon/Rust threads to saturate every CPU core.',
      },
    ],
  },
];

export const rustTopic: LearnTopic = {
  slug: 'rust',
  domain: 'Backend & Career',
  title: 'Rust: From Basics to Advanced (13 Sections + 6 Projects + Capstone)',
  level: 'Beginner',
  blurb:
    'Complete hands-on Rust mastery path following rust_course.pdf — from Cargo Hello World, Ownership, Enums, and Borrowing to 6 real projects (Guessing Game, Todo CLI, Library System, mini-grep, Multithreaded Server, Async Chat), Macros, Unsafe, and the 5-milestone Key-Value Capstone.',
  outcomes: [
    'Master Rust syntax, Ownership, Borrowing, Slices, Structs, Enums, Result/?, Generics, Traits, and Lifetimes',
    'Build all 6 course projects (Guessing Game, Todo CLI, Library System, mini-grep, Thread-Pool Server, Async Tokio Chat)',
    'Deliver the 5-milestone Persistent + HTTP Key-Value Capstone and bridge into Axum, Polars, and PyO3',
  ],
  lessons,
};
