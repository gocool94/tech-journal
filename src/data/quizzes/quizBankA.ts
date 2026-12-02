import type { TopicQuiz } from '../quizTypes';

export const quizBankA: TopicQuiz[] = [
  {
    slug: 'python',
    examTitle: 'Python Core & Production Certification Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'python-q1',
        difficulty: 'Basic',
        question: 'What is the output of the following Python snippet?',
        code: `items = [10, 20, 30, 40, 50]
print(items[1:4:2])`,
        options: [
          '[20, 40]',
          '[10, 30]',
          '[20, 30, 40]',
          '[20, 40, 50]',
        ],
        correctIndex: 0,
        explanation:
          'Slice `items[1:4:2]` starts at index 1 (`20`), stops before index 4 (`50`), and steps by 2, returning `[20, 40]`.',
      },
      {
        id: 'python-q2',
        difficulty: 'Basic',
        question: 'Which built-in data structure preserves insertion order (guaranteed since Python 3.7) and provides average O(1) key lookup?',
        options: [
          'list',
          'tuple',
          'dict',
          'set',
        ],
        correctIndex: 2,
        explanation:
          'Python `dict` guarantees insertion-order preservation as part of the language specification since Python 3.7 and offers average O(1) hash-table lookup by key.',
      },
      {
        id: 'python-q3',
        difficulty: 'Basic',
        question: 'What happens if you use a mutable list as a default function parameter in Python?',
        code: `def append_tag(tag, tags=[]):
    tags.append(tag)
    return tags`,
        options: [
          'Python raises a TypeError at function definition time',
          'A new empty list is created on every call to append_tag',
          'The default list is created once at function definition and shared across calls',
          'The list is automatically copied before each invocation',
        ],
        correctIndex: 2,
        explanation:
          'Default argument values are evaluated once when `def` executes, so mutating the default list persists across calls unless you default to `None` and initialize inside the function.',
      },
      {
        id: 'python-q4',
        difficulty: 'Intermediate',
        question: 'Why does a generator expression consume significantly less memory than a list comprehension when summing millions of values?',
        code: `total = sum(x * x for x in range(10_000_000))`,
        options: [
          'Generator expressions compile directly to C loops without bytecode',
          'Generator expressions yield one item lazily at a time instead of materializing the full collection in memory',
          'Python automatically offloads generator state to disk swap',
          'Generator expressions bypass reference counting for integer objects',
        ],
        correctIndex: 1,
        explanation:
          'A generator produces items on demand via the iterator protocol, keeping memory usage O(1) rather than allocating a 10-million-element list.',
      },
      {
        id: 'python-q5',
        difficulty: 'Intermediate',
        question: 'What is the difference between `is` and `==` in Python?',
        options: [
          '`is` compares value equality while `==` compares object types',
          '`is` checks whether two references point to the exact same object in memory, whereas `==` invokes `__eq__` for value equality',
          '`is` only works on numeric types while `==` works on all objects',
          'They are identical except `is` is faster for comparing strings',
        ],
        correctIndex: 1,
        explanation:
          '`is` evaluates object identity (`id(a) == id(b)`), which is why `x is None` is idiomatic, while `==` checks logical value equality.',
      },
      {
        id: 'python-q6',
        difficulty: 'Intermediate',
        question: 'When building a decorator in production Python code, why should you apply `@functools.wraps(func)` to the inner wrapper function?',
        options: [
          'To automatically memoize the decorated function return values',
          'To release the Global Interpreter Lock during wrapper execution',
          'To preserve the wrapped function metadata such as `__name__`, `__doc__`, and `__wrapped__`',
          'To convert synchronous functions into async coroutines',
        ],
        correctIndex: 2,
        explanation:
          '`@functools.wraps(func)` copies metadata like `__name__`, `__doc__`, annotations, and sets `__wrapped__`, preserving introspection for debugging, logging, and frameworks.',
      },
      {
        id: 'python-q7',
        difficulty: 'Intermediate',
        question: 'What does `contextlib.contextmanager` require in the decorated generator function?',
        options: [
          'Exactly two `return` statements for enter and exit',
          'A single `yield` statement separating setup logic from cleanup logic (typically inside `try/finally`)',
          'Inheriting from `abc.ABC` and implementing `__del__`',
          'Using `async def` so the event loop manages cleanup',
        ],
        correctIndex: 1,
        explanation:
          'Code before `yield` runs in `__enter__`, the yielded value is bound by `as`, and code after `yield` (placed in `finally` to handle exceptions) runs in `__exit__`.',
      },
      {
        id: 'python-q8',
        difficulty: 'Advanced',
        question: 'In CPython, how does the Global Interpreter Lock (GIL) affect CPU-bound vs I/O-bound multithreading?',
        options: [
          'The GIL prevents threads from ever running concurrently, even during network I/O',
          'The GIL allows only one thread to execute Python bytecode at a time, limiting CPU-bound threads, while I/O-bound threads release the GIL during blocking syscalls',
          'The GIL is removed automatically whenever `concurrent.futures.ThreadPoolExecutor` is used',
          'The GIL applies only to `asyncio` tasks and never to OS threads',
        ],
        correctIndex: 1,
        explanation:
          'CPython serializes bytecode execution per process via the GIL, so CPU-bound Python work benefits from `multiprocessing` or C extensions, whereas I/O-bound threads release the GIL while waiting on sockets or files.',
      },
      {
        id: 'python-q9',
        difficulty: 'Advanced',
        question: 'Why does adding `__slots__` to a class with millions of instances reduce memory footprint?',
        code: `class Point:
    __slots__ = ('x', 'y')
    def __init__(self, x: float, y: float) -> None:
        self.x = x
        self.y = y`,
        options: [
          'It stores instances in a compressed SQLite table in memory',
          'It replaces the per-instance `__dict__` hash map with fixed-offset descriptors on the class',
          'It freezes attributes so integers are stored unboxed without PyObject headers',
          'It disables garbage collection tracking for the class',
        ],
        correctIndex: 1,
        explanation:
          'Defining `__slots__` suppresses creation of a per-instance `__dict__` and `__weakref__`, allocating compact fixed slots for declared attributes instead.',
      },
      {
        id: 'python-q10',
        difficulty: 'Advanced',
        question: 'What is the purpose of `typing.Protocol` compared to `abc.ABC` for production APIs?',
        options: [
          'Protocol enforces runtime type checking on every method call automatically',
          'Protocol enables structural subtyping (static duck typing) without requiring classes to explicitly inherit from a base class',
          'Protocol compiles Python interfaces into Cython `.so` modules',
          'Protocol restricts classes to single inheritance only',
        ],
        correctIndex: 1,
        explanation:
          '`Protocol` defines structural interfaces checked statically by type checkers like mypy or pyright: any class implementing the required methods conforms without explicit subclassing.',
      },
    ],
  },
  {
    slug: 'rust',
    examTitle: 'Rust Systems & Ownership Certification Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'rust-q1',
        difficulty: 'Basic',
        question: 'What happens when the following Rust code is compiled?',
        code: `let s1 = String::from("bloom");
let s2 = s1;
println!("{}", s1);`,
        options: [
          'It prints `bloom` because `String` implements `Copy`',
          'It fails to compile because ownership of `s1` moved into `s2`',
          'It compiles and clones the heap buffer implicitly',
          'It compiles with a warning and prints an empty string',
        ],
        correctIndex: 1,
        explanation:
          '`String` owns heap memory and does not implement `Copy`, so `let s2 = s1` moves ownership and invalidates `s1` at compile time.',
      },
      {
        id: 'rust-q2',
        difficulty: 'Basic',
        question: 'Which borrowing rule is enforced by the Rust borrow checker within a given scope?',
        options: [
          'You may have unlimited mutable references as long as they point to different fields',
          'You may have either any number of immutable references (`&T`) OR exactly one mutable reference (`&mut T`) active at the same time',
          'Mutable references must always outlive immutable references',
          'Immutable references can mutate data if marked with `mut` on the binding',
        ],
        correctIndex: 1,
        explanation:
          'Rust prevents data races at compile time by enforcing aliasing XOR mutability: either multiple shared readers (`&T`) or one exclusive writer (`&mut T`).',
      },
      {
        id: 'rust-q3',
        difficulty: 'Basic',
        question: 'What does the `?` operator do when applied to a `Result<T, E>` inside a function returning `Result<U, E>`?',
        options: [
          'Panics immediately if the result is `Err`',
          'Unwraps `Ok(v)` or returns early with `Err(e.into())` to the caller',
          'Retries the fallible expression up to three times',
          'Converts `Result<T, E>` into `Option<T>` by discarding the error',
        ],
        correctIndex: 1,
        explanation:
          'The `?` operator propagates errors ergonomically by returning `Err` early (converting via `From`) and unwrapping `Ok` values inline.',
      },
      {
        id: 'rust-q4',
        difficulty: 'Intermediate',
        question: 'What is the purpose of explicit lifetime parameters such as `fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str`?',
        options: [
          'They instruct the garbage collector when to free `x` and `y`',
          'They tell the compiler that the returned reference will not outlive the shorter of the input lifetimes `x` and `y`',
          'They extend the lifetime of temporary local variables to `\'static`',
          'They force arguments to be allocated on the heap instead of the stack',
        ],
        correctIndex: 1,
        explanation:
          'Lifetime annotations do not change how long values live; they express relationships between reference lifetimes so the borrow checker can prove the returned reference cannot dangle.',
      },
      {
        id: 'rust-q5',
        difficulty: 'Intermediate',
        question: 'What is the key difference between static dispatch (`impl Trait` / generics) and dynamic dispatch (`dyn Trait`)?',
        options: [
          '`dyn Trait` monomorphizes at compile time while generics use a vtable at runtime',
          'Generics monomorphize concrete functions at compile time (zero-cost inlining), while `dyn Trait` uses a runtime vtable pointer for heterogeneous types',
          '`dyn Trait` requires no heap allocation or pointers of any kind',
          'Static dispatch cannot be used with structs that implement multiple traits',
        ],
        correctIndex: 1,
        explanation:
          'Generic functions generate specialized machine code per concrete type (monomorphization), whereas trait objects (`&dyn Trait` or `Box<dyn Trait>`) dispatch methods indirectly through a vtable.',
      },
      {
        id: 'rust-q6',
        difficulty: 'Intermediate',
        question: 'When should you choose `Arc<Mutex<T>>` over `Rc<RefCell<T>>`?',
        options: [
          'When you need zero-overhead single-threaded interior mutability',
          'When shared ownership and interior mutability must cross thread boundaries safely',
          'When `T` is a primitive integer that implements `Copy`',
          'When you want to avoid atomic reference counting overhead',
        ],
        correctIndex: 1,
        explanation:
          '`Rc` and `RefCell` are `!Send`/`!Sync` for single-threaded use, whereas `Arc` uses atomic reference counts and `Mutex` provides thread-safe locking across threads.',
      },
      {
        id: 'rust-q7',
        difficulty: 'Intermediate',
        question: 'Why does Rust prefer `enum` + `match` over null pointers for representing optional values?',
        options: [
          'Enums compile to smaller binaries than integer pointers in all cases',
          'The compiler enforces exhaustive pattern matching on `Option<T>`, making missing `None` handling a compile-time error',
          'Enums store their discriminant on the heap for safety',
          'Rust lacks pointer types altogether, even in `unsafe` blocks',
        ],
        correctIndex: 1,
        explanation:
          '`Option<T>` forces callers to explicitly handle `Some(v)` and `None` via `match` or combinators, eliminating null-pointer dereferences in safe Rust.',
      },
      {
        id: 'rust-q8',
        difficulty: 'Advanced',
        question: 'What do the `Send` and `Sync` marker traits guarantee in Rust concurrency?',
        options: [
          '`Send` means a type can be cloned across threads; `Sync` means it implements `Drop`',
          '`Send` means ownership of `T` can be transferred to another thread; `Sync` means `&T` can be safely shared across threads concurrently',
          '`Send` applies only to async futures and `Sync` applies only to OS threads',
          'Both traits require wrapping `T` inside an `unsafe` block to implement automatically',
        ],
        correctIndex: 1,
        explanation:
          'A type `T` is `Send` if moving it to another thread is safe, and `Sync` if `&T` is `Send` (immutable access from multiple threads concurrently cannot cause data races).',
      },
      {
        id: 'rust-q9',
        difficulty: 'Advanced',
        question: 'Why does `Pin<P>` exist for self-referential `async` state machines generated by `async fn`?',
        options: [
          'It locks memory pages in physical RAM so the OS cannot swap them',
          'It prevents a value from being moved in memory once polled, keeping internal self-references valid',
          'It converts a multi-threaded Tokio task into a single-threaded blocking call',
          'It automatically implements `Unpin` for all raw pointers',
        ],
        correctIndex: 1,
        explanation:
          'Compiled `async` blocks become state machines that may hold pointers into their own fields across `.await` points; `Pin` guarantees the value will not be relocated in memory before drop.',
      },
      {
        id: 'rust-q10',
        difficulty: 'Advanced',
        question: 'What is the strict responsibility of an `unsafe` block in Rust?',
        options: [
          'It disables the borrow checker for all safe variables in the entire crate',
          'It unlocks five specific capabilities (such as dereferencing raw pointers or calling `unsafe fn`) while requiring the programmer to uphold memory-safety invariants',
          'It bypasses Rust type inference and enables dynamic typing',
          'It prevents LLVM optimizations around pointer aliasing',
        ],
        correctIndex: 1,
        explanation:
          '`unsafe` does not disable the borrow checker on regular references; it allows specific low-level operations whose safety invariants the compiler cannot prove statically and the author must uphold.',
      },
    ],
  },
  {
    slug: 'sql',
    examTitle: 'Analytical SQL & Warehouse Querying Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'sql-q1',
        difficulty: 'Basic',
        question: 'What is the logical execution order of the main clauses in a standard SQL `SELECT` query?',
        options: [
          'SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY',
          'FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY',
          'FROM -> GROUP BY -> WHERE -> HAVING -> ORDER BY -> SELECT',
          'WHERE -> FROM -> SELECT -> GROUP BY -> HAVING -> ORDER BY',
        ],
        correctIndex: 1,
        explanation:
          'SQL logically resolves `FROM` (and joins) first, filters rows in `WHERE`, aggregates in `GROUP BY`, filters groups in `HAVING`, projects `SELECT` expressions, and finally sorts with `ORDER BY`.',
      },
      {
        id: 'sql-q2',
        difficulty: 'Basic',
        question: 'Which clause filters aggregated groups rather than individual input rows?',
        options: [
          'WHERE',
          'QUALIFY',
          'HAVING',
          'DISTINCT',
        ],
        correctIndex: 2,
        explanation:
          '`HAVING` filters grouped rows after `GROUP BY` and aggregate functions are computed, whereas `WHERE` filters raw rows prior to grouping.',
      },
      {
        id: 'sql-q3',
        difficulty: 'Basic',
        question: 'What happens when a `LEFT JOIN` predicate on the right-hand table is placed in the `WHERE` clause instead of the `ON` clause?',
        code: `SELECT o.order_id, c.tier
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.customer_id
WHERE c.tier = 'enterprise';`,
        options: [
          'Unmatched orders are still returned with `c.tier` set to NULL',
          'The `WHERE` filter discards rows where `c.tier` is NULL, effectively turning the `LEFT JOIN` into an `INNER JOIN`',
          'The database raises a syntax error for referencing `c` in `WHERE`',
          'It duplicates unmatched orders across all customer tiers',
        ],
        correctIndex: 1,
        explanation:
          'Because `NULL = \'enterprise\'` evaluates to UNKNOWN (falsy in `WHERE`), filtering on right-table non-null columns in `WHERE` eliminates unmatched left rows.',
      },
      {
        id: 'sql-q4',
        difficulty: 'Intermediate',
        question: 'Given tied scores `[100, 100, 90]`, what ranks do `RANK()` and `DENSE_RANK()` assign respectively?',
        options: [
          'RANK: 1, 2, 3 and DENSE_RANK: 1, 1, 2',
          'RANK: 1, 1, 3 and DENSE_RANK: 1, 1, 2',
          'RANK: 1, 1, 2 and DENSE_RANK: 1, 1, 3',
          'RANK: 1, 1, 3 and DENSE_RANK: 1, 2, 3',
        ],
        correctIndex: 1,
        explanation:
          '`RANK()` leaves a gap after ties (`1, 1, 3`), whereas `DENSE_RANK()` increments without gaps (`1, 1, 2`); `ROW_NUMBER()` assigns unique sequential integers (`1, 2, 3`).',
      },
      {
        id: 'sql-q5',
        difficulty: 'Intermediate',
        question: 'What does `QUALIFY` allow in modern analytical warehouses such as Snowflake, BigQuery, and DuckDB?',
        code: `SELECT user_id, event_ts
FROM events
QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY event_ts DESC) = 1;`,
        options: [
          'It replaces `GROUP BY` for standard aggregate functions like `SUM()`',
          'It filters rows based on the output of window functions without needing a CTE or subquery',
          'It forces the query optimizer to use an index scan',
          'It converts an outer join into a semi-join automatically',
        ],
        correctIndex: 1,
        explanation:
          '`QUALIFY` evaluates after window functions in the logical query pipeline, making deduplication (`ROW_NUMBER() = 1`) concise without wrapping in a subquery.',
      },
      {
        id: 'sql-q6',
        difficulty: 'Intermediate',
        question: 'In a window specification `OVER (ORDER BY day)`, what is the default frame in standard SQL if no `ROWS` or `RANGE` clause is specified?',
        options: [
          '`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`',
          '`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`',
          '`ROWS BETWEEN 1 PRECEDING AND CURRENT ROW`',
          '`RANGE BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING`',
        ],
        correctIndex: 1,
        explanation:
          'When `ORDER BY` is present without an explicit frame, SQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, meaning peer ties in `ORDER BY` are all included together in running totals.',
      },
      {
        id: 'sql-q7',
        difficulty: 'Intermediate',
        question: 'Why can `NOT IN (SELECT id FROM nullable_table)` unexpectedly return zero rows?',
        options: [
          '`NOT IN` only works on indexed primary keys',
          'If the subquery returns any `NULL`, `x NOT IN (1, NULL)` evaluates to UNKNOWN for every row',
          '`NOT IN` performs a cross join that overflows memory',
          'SQL automatically rewrites `NOT IN` into `EXISTS`',
        ],
        correctIndex: 1,
        explanation:
          'Under three-valued SQL logic, `x != NULL` is UNKNOWN, making the entire `NOT IN` predicate fail when any `NULL` exists in the subquery; `NOT EXISTS` avoids this pitfall.',
      },
      {
        id: 'sql-q8',
        difficulty: 'Advanced',
        question: 'Which window expression computes a true 7-row rolling average (current row plus 6 preceding rows) ordered by date without collapsing duplicate dates together?',
        options: [
          '`AVG(rev) OVER (ORDER BY dt RANGE BETWEEN 6 PRECEDING AND CURRENT ROW)`',
          '`AVG(rev) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`',
          '`AVG(rev) OVER (PARTITION BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`',
          '`AVG(rev) OVER (ORDER BY dt ROWS BETWEEN 7 PRECEDING AND 1 FOLLOWING)`',
        ],
        correctIndex: 1,
        explanation:
          '`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` counts physical rows in the partition order, whereas `RANGE` operates on logical key value offsets and treats duplicate dates as peers.',
      },
      {
        id: 'sql-q9',
        difficulty: 'Advanced',
        question: 'Why does `GROUPING SETS ((region, category), (region), ())` outperform three separate `GROUP BY` queries combined with `UNION ALL`?',
        options: [
          'It bypasses transaction isolation locks on the fact table',
          'The engine can compute multiple aggregation granularities in fewer table scans using shared hash/sort passes',
          'It stores the intermediate rollups permanently as materialized views',
          'It automatically excludes NULL values from all grouping columns',
        ],
        correctIndex: 1,
        explanation:
          '`GROUPING SETS` (and `ROLLUP` / `CUBE`) lets the query engine scan the base data once and aggregate multiple levels in a single execution plan instead of scanning the table multiple times.',
      },
      {
        id: 'sql-q10',
        difficulty: 'Advanced',
        question: 'In a warehouse query, why is wrapping an indexed or partitioned timestamp column in a function inside `WHERE` (e.g., `WHERE DATE(created_at) = \'2026-01-15\'`) considered an anti-pattern?',
        options: [
          'DATE() converts UTC timestamps to local browser timezones',
          'Applying a function to the column makes the predicate non-sargable, preventing partition pruning or index/zone-map skipping',
          'It causes `COUNT(*)` to ignore rows with midnight timestamps',
          'SQL forbids functions inside `WHERE` clauses on partitioned tables',
        ],
        correctIndex: 1,
        explanation:
          'Non-sargable predicates (`DATE(col) = ...`) prevent the optimizer from pruning micro-partitions or using B-tree indexes; rewriting as a half-open range `created_at >= \'2026-01-15\' AND created_at < \'2026-01-16\'` preserves pruning.',
      },
    ],
  },
  {
    slug: 'data-engineering',
    examTitle: 'Data Engineering Architecture Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'data-engineering-q1',
        difficulty: 'Basic',
        question: 'What distinguishes ELT from traditional ETL in modern cloud data platforms?',
        options: [
          'ELT transforms data on an external Spark cluster before loading raw files anywhere',
          'ELT loads raw data directly into the cloud warehouse or lakehouse first, then leverages its scalable compute for transformations',
          'ELT prohibits schema enforcement at any stage of the pipeline',
          'ELT only supports batch CSV files and cannot ingest JSON',
        ],
        correctIndex: 1,
        explanation:
          'ELT lands raw data into scalable cloud storage/warehouses first and executes SQL/Spark transformations inside the target engine, preserving raw history for reprocessing.',
      },
      {
        id: 'data-engineering-q2',
        difficulty: 'Basic',
        question: 'In the Medallion architecture, what are the typical responsibilities of Bronze, Silver, and Gold layers?',
        options: [
          'Bronze = BI dashboards, Silver = raw logs, Gold = backups',
          'Bronze = raw ingested history, Silver = cleaned/deduplicated conformed entities, Gold = business-level aggregates and data marts',
          'Bronze = OLTP databases, Silver = Kafka topics, Gold = raw Parquet files',
          'Bronze = encrypted PII, Silver = ML training weights, Gold = staging tables',
        ],
        correctIndex: 1,
        explanation:
          'Medallion architecture progressively refines data quality from raw immutable Bronze ingestion, through validated/conformed Silver tables, to consumption-ready Gold marts.',
      },
      {
        id: 'data-engineering-q3',
        difficulty: 'Basic',
        question: 'What does it mean for a data pipeline to be idempotent?',
        options: [
          'The pipeline executes in under one second regardless of volume',
          'Re-running the pipeline for the same logical partition or input produces the exact same final state without duplicate records',
          'The pipeline drops the entire database before every run',
          'The pipeline automatically infers upstream schema changes',
        ],
        correctIndex: 1,
        explanation:
          'Idempotent pipelines (e.g., partition overwrite or deterministic `MERGE`) safely tolerate retries and backfills without duplicating or corrupting target rows.',
      },
      {
        id: 'data-engineering-q4',
        difficulty: 'Intermediate',
        question: 'How does Slowly Changing Dimension (SCD) Type 2 preserve historical attribute changes?',
        options: [
          'It overwrites the existing dimension row in place',
          'It inserts a new row version with effective start/end timestamps (or `is_current` flag) and a distinct surrogate key',
          'It stores only the previous value in a `prev_value` column',
          'It deletes old fact records whenever a dimension attribute changes',
        ],
        correctIndex: 1,
        explanation:
          'SCD Type 2 tracks full history by closing the prior version (`valid_to`) and inserting a new row with a new surrogate key so point-in-time fact joins remain accurate.',
      },
      {
        id: 'data-engineering-q5',
        difficulty: 'Intermediate',
        question: 'Why is Change Data Capture (CDC) via database write-ahead log (WAL / binlog) preferred over periodic `SELECT * WHERE updated_at > last_run` polling?',
        options: [
          'WAL-based CDC requires zero storage in the target lakehouse',
          'Log-based CDC captures hard deletes and rapid updates with minimal load on the source OLTP database',
          'Query polling cannot read numeric columns accurately',
          'WAL-based CDC automatically builds Kimball star schemas',
        ],
        correctIndex: 1,
        explanation:
          'Reading the transaction log captures inserts, updates, and hard deletes in exact commit order without running expensive table scans or missing deletes that lack soft-delete flags.',
      },
      {
        id: 'data-engineering-q6',
        difficulty: 'Intermediate',
        question: 'What is the primary cause of the "small files problem" in cloud data lakes, and how does it hurt query performance?',
        options: [
          'Compressing Parquet files with ZSTD shrinks files too much for S3 to store',
          'High-frequency streaming writes or over-partitioning create thousands of tiny files, causing excessive metadata listing and file-open overhead',
          'Columnar files cannot store fewer than 1 million rows without corruption',
          'Small files force Spark to disable broadcast joins',
        ],
        correctIndex: 1,
        explanation:
          'Each tiny object incurs object-store API latency, footer parsing, and task scheduling overhead; compaction (bin-packing) into 128 MB–512 MB files restores scan throughput.',
      },
      {
        id: 'data-engineering-q7',
        difficulty: 'Intermediate',
        question: 'In streaming systems, what is the difference between event time and processing time?',
        options: [
          'Event time is when the pipeline DAG starts; processing time is when the BI chart refreshes',
          'Event time is when the event actually occurred at the source; processing time is when the stream engine observes and processes the record',
          'Processing time is always earlier than event time',
          'They are identical whenever Kafka partitions exceed 10',
        ],
        correctIndex: 1,
        explanation:
          'Network delays or offline mobile devices mean events arrive out of order relative to when they occurred; windowing by event time with watermarks produces accurate historical aggregations.',
      },
      {
        id: 'data-engineering-q8',
        difficulty: 'Advanced',
        question: 'Why do data engineers use the Write-Audit-Publish (WAP) pattern on critical production tables?',
        options: [
          'To encrypt PII columns only after analysts have queried them',
          'To stage transformations on an isolated branch/table, run data-quality assertions, and atomically publish/promote only if all checks pass',
          'To write directly to production BI caches before running SQL tests',
          'To replicate Kafka topics across three availability zones simultaneously',
        ],
        correctIndex: 1,
        explanation:
          'WAP prevents bad upstream data from polluting downstream consumers by validating staged writes (e.g., via Iceberg branches or staging tables) before atomic publication.',
      },
      {
        id: 'data-engineering-q9',
        difficulty: 'Advanced',
        question: 'What problem do data contracts solve between upstream application teams and downstream data teams?',
        options: [
          'They eliminate the need for unit tests in microservices',
          'They formalize schema, semantics, ownership, and SLAs in CI/CD so breaking upstream changes are caught before breaking pipelines',
          'They automatically translate PostgreSQL schemas into Snowflake RBAC roles',
          'They guarantee zero latency between OLTP commits and Gold dashboards',
        ],
        correctIndex: 1,
        explanation:
          'Data contracts treat datasets like APIs with versioned schemas, semantic invariants, and automated CI checks so producers cannot silently rename or break downstream fields.',
      },
      {
        id: 'data-engineering-q10',
        difficulty: 'Advanced',
        question: 'In dimensional modeling, how should a fact table handle a late-arriving fact whose dimension natural key has not yet appeared in the dimension load?',
        options: [
          'Drop the fact record permanently during ETL',
          'Insert an inferred/placeholder dimension member with the natural key so the fact joins cleanly, then backfill attributes when the dimension arrives',
          'Convert the fact table into a Bronze JSON blob',
          'Disable foreign-key surrogate keys across the entire warehouse',
        ],
        correctIndex: 1,
        explanation:
          'Creating an inferred dimension stub preserves referential integrity and avoids losing valid revenue/event facts while allowing later dimension updates to populate attributes.',
      },
    ],
  },
  {
    slug: 'pyspark',
    examTitle: 'Apache Spark & PySpark Distributed Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'pyspark-q1',
        difficulty: 'Basic',
        question: 'Why do PySpark transformations like `.filter()` and `.select()` return immediately without reading input files?',
        options: [
          'Spark caches every dataset in driver RAM on startup',
          'Transformations are lazily evaluated and build a logical DAG until an action (like `.count()` or `.write`) triggers execution',
          'PySpark skips transformations when running in cluster mode',
          'Python executes transformations asynchronously in background threads',
        ],
        correctIndex: 1,
        explanation:
          'Lazy evaluation lets the Catalyst optimizer inspect the full logical plan—pushing down filters and pruning columns—before an action schedules physical stages.',
      },
      {
        id: 'pyspark-q2',
        difficulty: 'Basic',
        question: 'Which PySpark method is classified as a wide transformation requiring a network shuffle?',
        options: [
          '`.withColumn("tax", col("price") * 0.1)`',
          '`.filter(col("status") == "paid")`',
          '`.groupBy("country").agg(sum("amount"))`',
          '`.select("order_id", "amount")`',
        ],
        correctIndex: 2,
        explanation:
          'Narrow transformations (`filter`, `select`, `withColumn`) operate within single partitions, whereas `groupBy` requires shuffling matching keys across executors.',
      },
      {
        id: 'pyspark-q3',
        difficulty: 'Basic',
        question: 'What is the role of the Spark Driver compared to Executors?',
        options: [
          'The Driver executes all Parquet I/O while Executors only parse SQL strings',
          'The Driver runs `SparkSession`, plans the DAG, and schedules tasks across Executor JVMs that process partitions in parallel',
          'Executors coordinate cluster authentication while the Driver stores shuffle files',
          'There is one Driver per partition and one Executor per cluster',
        ],
        correctIndex: 1,
        explanation:
          'The Driver hosts the user program, Catalyst/Tungsten planning, and task scheduler, dispatching tasks to distributed Executors that hold partitions and perform computation.',
      },
      {
        id: 'pyspark-q4',
        difficulty: 'Intermediate',
        question: 'Why is calling `.collect()` on a large Spark DataFrame dangerous in production?',
        options: [
          'It triggers an infinite loop inside the Catalyst optimizer',
          'It pulls every partition across the network into the single Driver process, risking an OutOfMemoryError',
          'It deletes the source Parquet files after reading',
          'It forces all executors to convert DataFrames into RDDs',
        ],
        correctIndex: 1,
        explanation:
          '`.collect()` gathers the entire distributed dataset onto the Driver JVM heap; use `.write`, `.limit(n).collect()`, or `.take(n)` instead.',
      },
      {
        id: 'pyspark-q5',
        difficulty: 'Intermediate',
        question: 'When should you prefer `df.coalesce(10)` over `df.repartition(10)` when shrinking partition counts before writing output?',
        options: [
          'When you need uniform hash-balanced partitions after severe skew',
          'When reducing partitions without needing a full shuffle, as `coalesce` merges adjacent partitions locally',
          'When increasing the partition count from 10 to 200',
          'When sorting globally across all partitions',
        ],
        correctIndex: 1,
        explanation:
          '`coalesce` avoids a full shuffle by combining partitions on existing executors when decreasing partition count, whereas `repartition` performs a full network shuffle (needed to increase partitions or rebalance skew).',
      },
      {
        id: 'pyspark-q6',
        difficulty: 'Intermediate',
        question: 'Why are built-in `pyspark.sql.functions` strongly preferred over standard Python `@udf` functions?',
        options: [
          'Python UDFs cannot accept string arguments',
          'Built-in functions execute inside the JVM/Tungsten engine with Whole-Stage Codegen, avoiding costly Python-JVM serialization overhead',
          'Built-in functions bypass Spark shuffle limits automatically',
          'Python UDFs are forbidden in Spark 3.x Structured Streaming',
        ],
        correctIndex: 1,
        explanation:
          'Row-at-a-time Python UDFs serialize data between the JVM and Python worker processes and act as opaque black boxes to Catalyst; built-in expressions (or vectorized Pandas UDFs when custom Python is needed) are far faster.',
      },
      {
        id: 'pyspark-q7',
        difficulty: 'Intermediate',
        question: 'How does `broadcast(small_df)` optimize a join between a 500 GB fact table and a 20 MB dimension table?',
        code: `from pyspark.sql.functions import broadcast
joined = large_fact.join(broadcast(small_dim), on="store_id", how="inner")`,
        options: [
          'It writes `small_dim` to S3 once per row of `large_fact`',
          'It sends a complete copy of `small_dim` to every executor so `large_fact` does not need to be shuffled',
          'It forces both tables to shuffle into 200 partitions',
          'It converts the join into a Cartesian cross join',
        ],
        correctIndex: 1,
        explanation:
          'A Broadcast Hash Join avoids shuffling the massive fact table by replicating the small lookup table to all executors for local hash probing.',
      },
      {
        id: 'pyspark-q8',
        difficulty: 'Advanced',
        question: 'Which three optimizations does Adaptive Query Execution (AQE, enabled by default in Spark 3.2+) perform dynamically using runtime shuffle statistics?',
        options: [
          'Coalescing post-shuffle partitions, dynamically switching Sort-Merge Joins to Broadcast Joins, and optimizing skewed joins',
          'Rewriting Python UDFs into Scala, auto-scaling Kubernetes nodes, and encrypting Parquet footers',
          'Replacing Structured Streaming checkpoints with Delta logs, indexing CSVs, and disabling GC',
          'Pinning executors to a single rack, converting RDDs to Hive tables, and dropping null keys',
        ],
        correctIndex: 0,
        explanation:
          'AQE inspects actual shuffle map outputs between stages to merge tiny partitions, downgrade to broadcast joins when filtered sides shrink below threshold, and split skewed partitions.',
      },
      {
        id: 'pyspark-q9',
        difficulty: 'Advanced',
        question: 'Suppose a single hot key (`customer_id = "GUEST"`) causes one task in a `groupBy` or join to hang at 99% completion when AQE skew join does not apply. What is the classic mitigation pattern?',
        options: [
          'Increase `spark.sql.shuffle.partitions` to 1',
          'Salting the hot key with a random bucket prefix (`0..N-1`) for two-stage partial aggregation or replicated join',
          'Call `.persist(StorageLevel.MEMORY_ONLY)` before the join',
          'Set `spark.driver.memory` to match executor memory',
        ],
        correctIndex: 1,
        explanation:
          'Key salting distributes a heavily skewed key across `N` temporary buckets for parallel partial aggregation (or exploded lookup replication in joins) before combining final results.',
      },
      {
        id: 'pyspark-q10',
        difficulty: 'Advanced',
        question: 'In Spark Structured Streaming, what is required for stateful operations (such as event-time windowed aggregations or `dropDuplicates`) to bound state memory and emit final results?',
        options: [
          'Calling `.cache()` on the streaming DataFrame every micro-batch',
          'Defining `.withWatermark(eventTimeCol, delayThreshold)` on the event-time column',
          'Using `foreachBatch` with `coalesce(1)`',
          'Disabling checkpointing in `writeStream`',
        ],
        correctIndex: 1,
        explanation:
          'Watermarks track event-time progress (`max_event_time - delayThreshold`), enabling Spark to drop late records beyond the threshold and evict expired state safely.',
      },
    ],
  },
  {
    slug: 'dbt',
    examTitle: 'dbt Analytics Engineering Certification',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'dbt-q1',
        difficulty: 'Basic',
        question: 'Why must dbt models reference upstream models using `{{ ref(\'model_name\') }}` instead of hardcoding database.schema.table names?',
        options: [
          'Hardcoded table names fail to execute in SQL warehouses',
          '`ref()` enables dbt to construct the dependency DAG, execute models in topological order, and resolve target dev/prod schemas dynamically',
          '`ref()` automatically caches query results on the local machine',
          '`ref()` converts Snowflake SQL into DuckDB SQL automatically',
        ],
        correctIndex: 1,
        explanation:
          '`ref()` captures lineage edges for the DAG, ensures upstream models build first, and adapts schema prefixes per environment target (`dev`, `ci`, `prod`).',
      },
      {
        id: 'dbt-q2',
        difficulty: 'Basic',
        question: 'What is the difference between `{{ source(\'raw\', \'orders\') }}` and `{{ ref(\'stg_orders\') }}` in dbt?',
        options: [
          '`source()` points to raw external tables loaded outside dbt (declared in YAML), while `ref()` points to models managed by dbt',
          '`source()` materializes a table while `ref()` materializes a view',
          '`source()` is deprecated in favor of `ref()` for all raw tables',
          '`ref()` only works in tests while `source()` only works in models',
        ],
        correctIndex: 0,
        explanation:
          '`source()` models raw upstream tables declared in `sources:` YAML (supporting freshness checks), whereas `ref()` links dbt-managed models within the project.',
      },
      {
        id: 'dbt-q3',
        difficulty: 'Basic',
        question: 'Which four generic data tests ship built-in with dbt Core?',
        options: [
          '`not_null`, `unique`, `accepted_values`, `relationships`',
          '`not_null`, `primary_key`, `regex_match`, `row_count`',
          '`unique`, `foreign_key`, `freshness`, `non_negative`',
          '`assert_true`, `not_empty`, `schema_match`, `unique`',
        ],
        correctIndex: 0,
        explanation:
          'dbt Core includes `unique`, `not_null`, `accepted_values`, and `relationships` out of the box, extendable via packages like `dbt-utils` or custom singular/generic tests.',
      },
      {
        id: 'dbt-q4',
        difficulty: 'Intermediate',
        question: 'How do the `view`, `table`, `incremental`, and `ephemeral` materializations differ in dbt?',
        options: [
          '`ephemeral` creates a permanent physical table; `view` runs only in memory on the dbt CLI host',
          '`view` stores a SQL definition, `table` rebuilds a physical table each run, `incremental` appends/merges new rows, and `ephemeral` is inlined as a CTE into downstream models',
          '`incremental` cannot filter rows; `table` cannot be queried by BI tools',
          '`view` and `ephemeral` are identical in Snowflake and BigQuery',
        ],
        correctIndex: 1,
        explanation:
          'Ephemeral models do not exist as warehouse objects (compiled as CTEs), views compute on read, tables materialize fully on run, and incremental models process only new/changed rows.',
      },
      {
        id: 'dbt-q5',
        difficulty: 'Intermediate',
        question: 'What does the `{% if is_incremental() %}` block evaluate to during `dbt run`?',
        code: `SELECT *
FROM {{ ref('stg_events') }}
{% if is_incremental() %}
  WHERE event_ts > (SELECT MAX(event_ts) FROM {{ this }})
{% endif %}`,
        options: [
          'True on every run, including `--full-refresh`',
          'True only when the model is configured as `incremental`, the target relation already exists in the warehouse, and `--full-refresh` is not passed',
          'True only during `dbt test`',
          'True only when `{{ this }}` is an ephemeral model',
        ],
        correctIndex: 1,
        explanation:
          '`is_incremental()` returns `true` only when updating an existing incremental table normally; on initial build or `--full-refresh`, it returns `false` so the full history loads.',
      },
      {
        id: 'dbt-q6',
        difficulty: 'Intermediate',
        question: 'What is the purpose of dbt Snapshots?',
        options: [
          'Exporting warehouse tables to PNG charts for documentation',
          'Implementing SCD Type 2 history tracking on mutable source tables by recording `dbt_valid_from` and `dbt_valid_to` timestamps',
          'Backing up `dbt_project.yml` to GitHub automatically',
          'Taking point-in-time VM disk backups of the dbt runner',
        ],
        correctIndex: 1,
        explanation:
          'dbt Snapshots periodically compare a mutable source table against its prior state (via `timestamp` or `check` strategy) to maintain SCD Type 2 historical validity intervals.',
      },
      {
        id: 'dbt-q7',
        difficulty: 'Intermediate',
        question: 'In a well-structured dbt project, what is the recommended role of `staging/` models versus `marts/` models?',
        options: [
          'Staging models perform heavy multi-table star-schema joins; mart models rename raw columns',
          'Staging models establish a clean 1:1 interface per source table (renaming, casting, light deduplication), while marts join and model business entities/metrics',
          'Staging models are always materialized as `table`; mart models are always `ephemeral`',
          'Staging models cannot call `source()`',
        ],
        correctIndex: 1,
        explanation:
          'Keeping staging 1:1 with source tables isolates raw schema quirks in one place, while intermediate and mart layers handle joins, business logic, and analytics-ready facts/dimensions.',
      },
      {
        id: 'dbt-q8',
        difficulty: 'Advanced',
        question: 'In a CI pull-request pipeline ("Slim CI"), how does `--state path/to/prod_artifacts --select state:modified+` optimize dbt runs?',
        options: [
          'It skips SQL compilation and deploys directly from Git diff',
          'It compares the PR manifest against production `manifest.json` to build and test only modified models and their downstream dependents',
          'It rewrites all `table` models into `ephemeral` models during CI',
          'It runs only `dbt source freshness` across every database',
        ],
        correctIndex: 1,
        explanation:
          'State-aware selection (`state:modified+`) leverages the production `manifest.json` artifact to avoid rebuilding unaffected upstream models, dramatically cutting CI runtime and warehouse cost.',
      },
      {
        id: 'dbt-q9',
        difficulty: 'Advanced',
        question: 'What happens if an `incremental` model sets `unique_key=\'order_id\'` with `incremental_strategy=\'merge\'`, and the incoming batch contains two rows with the same `order_id`?',
        options: [
          'dbt automatically deduplicates by keeping the last row in all warehouses',
          'Many warehouses (including Snowflake and BigQuery) fail the SQL `MERGE` with a nondeterministic/cardinality error unless you deduplicate the batch first',
          'dbt converts the incremental run into a full-refresh drop-and-create',
          'Both rows are silently dropped without updating the target',
        ],
        correctIndex: 1,
        explanation:
          'SQL `MERGE` fails when multiple source rows match one target row; incremental models using `merge` should deduplicate incoming keys (e.g., via `QUALIFY ROW_NUMBER() = 1`).',
      },
      {
        id: 'dbt-q10',
        difficulty: 'Advanced',
        question: 'How do dbt Model Contracts (`config: { contract: { enforced: true } }`) differ from standard dbt schema tests?',
        options: [
          'Model contracts run after the table is built and only log warnings',
          'Model contracts enforce column names, data types, and constraints via DDL at build time, failing the build before downstream consumers see breaking schema drift',
          'Model contracts only work for `ephemeral` models',
          'Model contracts replace the need for `ref()` in SQL files',
        ],
        correctIndex: 1,
        explanation:
          'Enforced model contracts validate the compiled query shape against declared column names and warehouse types before/during table creation, preventing silent type or column regressions.',
      },
    ],
  },
  {
    slug: 'snowflake',
    examTitle: 'Snowflake AI Data Cloud Exam (SnowPro COF-C03 Style)',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'snowflake-q1',
        difficulty: 'Basic',
        question: 'In Snowflake\'s multi-cluster shared-data architecture, what happens when you scale a Virtual Warehouse UP (e.g., `SMALL` to `LARGE`) vs scaling OUT (multi-cluster min/max)?',
        options: [
          'Scaling UP adds more warehouses for concurrency; scaling OUT increases per-query RAM and local SSD cache',
          'Scaling UP increases compute/memory per cluster to speed up complex single queries; scaling OUT adds identical clusters to handle concurrent query queues',
          'Both scaling UP and scaling OUT double permanent cloud storage capacity',
          'Scaling OUT requires downtime while micro-partitions are re-sharded across nodes',
        ],
        correctIndex: 1,
        explanation:
          'Vertical scaling (t-shirt size) accelerates heavy individual queries and reduces spilling, while horizontal multi-cluster scaling eliminates concurrency queuing without duplicating storage.',
      },
      {
        id: 'snowflake-q2',
        difficulty: 'Basic',
        question: 'How does Snowflake store table data internally in its Storage Layer?',
        options: [
          'As uncompressed row-oriented CSV blocks in local warehouse SSDs',
          'As immutable, columnar, compressed micro-partitions (50–500 MB uncompressed) tracked by Cloud Services metadata',
          'As B-tree index pages requiring manual `REINDEX` jobs',
          'As mutable HDFS blocks pinned to a single virtual warehouse',
        ],
        correctIndex: 1,
        explanation:
          'Snowflake automatically organizes data into immutable columnar micro-partitions (50–500 MB uncompressed) with min/max/distinct metadata in Cloud Services for automatic partition pruning.',
      },
      {
        id: 'snowflake-q3',
        difficulty: 'Basic',
        question: 'Which statement accurately describes Snowflake Time Travel retention limits?',
        options: [
          'Permanent tables default to 1 day and support up to 90 days on Enterprise Edition and above',
          'Standard Edition supports 90 days of Time Travel for transient and temporary tables',
          'Time Travel allows undoing `DROP TABLE` for up to 365 days on all editions',
          'Time Travel copies the entire table daily into a separate billing account',
        ],
        correctIndex: 0,
        explanation:
          'Time Travel defaults to 1 day (0–1 day on Standard Edition; up to 90 days on Enterprise+ for permanent tables; max 1 day for transient/temporary tables), leveraging retained micro-partitions before Fail-safe.',
      },
      {
        id: 'snowflake-q4',
        difficulty: 'Intermediate',
        question: 'Why is Zero-Copy Cloning (`CREATE TABLE dev_orders CLONE prod_orders`) nearly instantaneous and initially free of extra storage cost?',
        options: [
          'It creates a read-only view pointing to `prod_orders`',
          'It creates new metadata pointers referencing the exact same existing micro-partitions, charging extra storage only when blocks diverge via writes',
          'It compresses the cloned table into Glacier archival storage',
          'It defers copying data until the first `SELECT` query executes',
        ],
        correctIndex: 1,
        explanation:
          'Snowflake clones copy only metadata pointers to immutable micro-partitions; additional storage is consumed solely for micro-partitions added or modified independently afterward.',
      },
      {
        id: 'snowflake-q5',
        difficulty: 'Intermediate',
        question: 'How do Snowflake Streams and Tasks work together for incremental Change Data Capture pipelines?',
        options: [
          'A Task creates a REST webhook while a Stream exports Parquet files to S3',
          'A Stream tracks DML offset changes (`METADATA$ACTION`, `METADATA$ISUPDATE`) on a source object, and a scheduled/triggered Task consumes those deltas using `SYSTEM$STREAM_HAS_DATA()`',
          'Streams replace Virtual Warehouses so Tasks run without compute credits',
          'A Stream continuously polls Snowpipe every millisecond regardless of warehouse state',
        ],
        correctIndex: 1,
        explanation:
          'A Stream records an offset bookmark without duplicating data, and a Task (commonly gated by `WHEN SYSTEM$STREAM_HAS_DATA(\'s\')`) advances the offset atomically once its DML transaction commits.',
      },
      {
        id: 'snowflake-q6',
        difficulty: 'Intermediate',
        question: 'Which Snowflake feature continuously loads micro-batches of files from external cloud storage (S3/GCS/Azure) using event notifications and serverless compute?',
        options: [
          'Bulk `COPY INTO` on an `XLARGE` warehouse',
          'Snowpipe (`AUTO_INGEST = TRUE`)',
          'External Tables without refresh',
          'Search Optimization Service',
        ],
        correctIndex: 1,
        explanation:
          'Snowpipe listens to cloud storage event queues (SQS/PubSub/Event Grid) and ingests newly staged files within minutes using Snowflake-managed serverless compute billed per-second + file overhead.',
      },
      {
        id: 'snowflake-q7',
        difficulty: 'Intermediate',
        question: 'Under Snowflake RBAC best practices, why should custom object-access roles eventually be granted up to `SYSADMIN`?',
        options: [
          'Only `SYSADMIN` is permitted to run `SELECT` queries',
          'It ensures `SYSADMIN` (and `ACCOUNTADMIN` above it) retains visibility and administrative control over all databases and warehouses created by custom roles',
          '`SECURITYADMIN` automatically deletes any role not granted to `SYSADMIN`',
          'Without that grant, Zero-Copy Cloning is disabled for the role',
        ],
        correctIndex: 1,
        explanation:
          'Rolling custom functional/access roles into `SYSADMIN` follows Snowflake\'s recommended role hierarchy so system administrators can manage objects without needing to switch into every custom role or rely on `ACCOUNTADMIN` for daily work.',
      },
      {
        id: 'snowflake-q8',
        difficulty: 'Advanced',
        question: 'How do Snowflake Dynamic Tables simplify declarative transformation pipelines compared to manual Streams + Tasks?',
        code: `CREATE OR REPLACE DYNAMIC TABLE gold_daily_sales
  TARGET_LAG = '5 minutes'
  WAREHOUSE = transform_wh
AS
SELECT order_date, SUM(amount) AS total_sales
FROM silver_orders
GROUP BY order_date;`,
        options: [
          'Dynamic Tables run exclusively in the Cloud Services layer at zero compute credit cost',
          'You declare the target SQL query and `TARGET_LAG` freshness SLA, and Snowflake automatically tracks dependencies and refreshes incrementally when possible',
          'Dynamic Tables materialize every refresh as a full `CREATE OR REPLACE TABLE` without incremental tracking',
          'Dynamic Tables bypass all RBAC and masking policies on upstream tables',
        ],
        correctIndex: 1,
        explanation:
          'Dynamic Tables replace imperative Streams/Tasks orchestration with a declarative `SELECT` and `TARGET_LAG` (or `DOWNSTREAM`), letting Snowflake schedule incremental refreshes automatically.',
      },
      {
        id: 'snowflake-q9',
        difficulty: 'Advanced',
        question: 'When should you define a Clustering Key on a large Snowflake table instead of relying solely on natural ingestion order?',
        options: [
          'On every table smaller than 1 GB to speed up `COUNT(*)`',
          'On multi-terabyte tables whose micro-partitions are poorly co-located for frequent selective filter/join predicates, resulting in high clustering depth',
          'Whenever you want to enforce primary key uniqueness at insert time',
          'To keep Virtual Warehouse Result Cache warm across 30 days',
        ],
        correctIndex: 1,
        explanation:
          'Automatic Clustering incurs background serverless credits, so Clustering Keys are justified on large (multi-TB) tables with degraded pruning where filter/join columns differ from natural load order.',
      },
      {
        id: 'snowflake-q10',
        difficulty: 'Advanced',
        question: 'What are the three caching layers in Snowflake, and which condition invalidates the Query Result Cache?',
        options: [
          'Metadata Cache, Warehouse Local Disk Cache, and Result Cache; Result Cache is missed if underlying table data changed, query text/context differs, or 24 hours elapsed',
          'Browser Cache, S3 Cache, and Cloud Services RAM Cache; Result Cache never expires',
          'Result Cache lives inside the Warehouse SSD and is lost immediately when the warehouse suspends',
          'Warehouse Local Disk Cache persists for 90 days across warehouse resize operations',
        ],
        correctIndex: 0,
        explanation:
          'Result Cache lives in Cloud Services (24-hour TTL, reused even across suspended warehouses if underlying micro-partitions haven\'t changed and query/session context match), whereas Local Disk Cache lives on warehouse SSDs and clears on suspend/resize.',
      },
    ],
  },
  {
    slug: 'databricks',
    examTitle: 'Databricks Lakehouse Platform Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'databricks-q1',
        difficulty: 'Basic',
        question: 'How does Delta Lake provide ACID transactions over Parquet files in cloud object storage?',
        options: [
          'It replaces Parquet with a proprietary row-oriented binary engine',
          'It maintains an ordered JSON/checkpoint transaction log (`_delta_log`) recording atomic file additions and removals',
          'It locks the entire S3 bucket with a distributed ZooKeeper cluster',
          'It stages all writes inside Databricks Driver memory before nightly flush',
        ],
        correctIndex: 1,
        explanation:
          'Delta Lake stores immutable Parquet data files alongside `_delta_log` commit JSONs and Parquet checkpoints, giving readers consistent snapshot isolation via atomic log commits.',
      },
      {
        id: 'databricks-q2',
        difficulty: 'Basic',
        question: 'What is the difference between a Managed Table and an External Table in Unity Catalog?',
        options: [
          'External tables cannot be queried with Databricks SQL',
          'Dropping a Managed Table deletes both Unity Catalog metadata and underlying data files (after retention), while dropping an External Table deletes only metadata',
          'Managed tables do not support Delta format',
          'External tables bypass Unity Catalog RBAC permissions',
        ],
        correctIndex: 1,
        explanation:
          'Unity Catalog manages the full storage lifecycle for Managed Tables, whereas External Tables reference customer-managed cloud paths whose files remain intact when the table is dropped.',
      },
      {
        id: 'databricks-q3',
        difficulty: 'Basic',
        question: 'In Databricks, why are Job Clusters preferred over All-Purpose Clusters for scheduled production workflows?',
        options: [
          'All-Purpose Clusters cannot access Delta tables',
          'Job Clusters spin up for the run, terminate automatically on completion, and carry a lower DBU rate than interactive All-Purpose Clusters',
          'Job Clusters run Photon for free',
          'All-Purpose Clusters are limited to single-node Python execution',
        ],
        correctIndex: 1,
        explanation:
          'Job Compute is dedicated to automated workflows, avoids idle interactive cluster uptime, and is priced significantly lower per DBU than All-Purpose Compute.',
      },
      {
        id: 'databricks-q4',
        difficulty: 'Intermediate',
        question: 'What are the roles of `OPTIMIZE` and `VACUUM` on a Delta Lake table?',
        options: [
          '`OPTIMIZE` deletes old snapshots; `VACUUM` sorts columns',
          '`OPTIMIZE` compacts small Parquet files into larger files (and optionally applies Z-Order/Liquid Clustering), while `VACUUM` removes unreferenced historical data files older than the retention threshold',
          'Both commands drop and recreate the `_delta_log` from scratch',
          '`VACUUM` disables Time Travel permanently on future commits',
        ],
        correctIndex: 1,
        explanation:
          '`OPTIMIZE` solves the small-files problem to speed up reads, while `VACUUM` physically deletes stale files (default 7-day retention) no longer referenced by recent snapshots.',
      },
      {
        id: 'databricks-q5',
        difficulty: 'Intermediate',
        question: 'How does Databricks Auto Loader (`cloudFiles`) improve upon standard Spark Structured Streaming file ingestion?',
        options: [
          'It requires manually listing every S3 directory before every batch',
          'It incrementally discovers new files via scalable file-notification queues or directory listing with RocksDB state, plus schema inference and evolution',
          'It loads files directly into Unity Catalog without creating a checkpoint',
          'It only supports ingesting Delta tables into CSV',
        ],
        correctIndex: 1,
        explanation:
          'Auto Loader tracks processed files efficiently at billion-file scale using cloud notifications or optimized listing, handling schema inference and rescued-data columns cleanly.',
      },
      {
        id: 'databricks-q6',
        difficulty: 'Intermediate',
        question: 'What capability does Unity Catalog\'s three-level namespace (`catalog.schema.table`) provide across workspaces?',
        options: [
          'It replaces Spark SQL with PostgreSQL wire protocol',
          'Centralized governance—fine-grained RBAC, column/row masking, automated column-level lineage, and audit logs—shared consistently across attached workspaces',
          'Automatic replication of every table to AWS, Azure, and GCP simultaneously',
          'Zero-latency streaming without checkpoints',
        ],
        correctIndex: 1,
        explanation:
          'Unity Catalog unifies data and AI asset governance across workspaces with standard ANSI `GRANT` permissions, row filters/column masks, and end-to-end lineage.',
      },
      {
        id: 'databricks-q7',
        difficulty: 'Intermediate',
        question: 'What is Photon in Databricks?',
        options: [
          'A visual BI dashboard builder inside Databricks Notebooks',
          'A C++ vectorized query engine compatible with Spark APIs that accelerates SQL and DataFrame workloads on modern CPUs',
          'A Python package manager replacing pip',
          'An external Kafka connector for Delta Sharing',
        ],
        correctIndex: 1,
        explanation:
          'Photon executes Spark SQL and DataFrame operations using native C++ vectorized SIMD processing, accelerating scans, joins, and aggregations without rewriting user code.',
      },
      {
        id: 'databricks-q8',
        difficulty: 'Advanced',
        question: 'How does Delta Lake Liquid Clustering (`CLUSTER BY`) improve upon traditional Hive-style `PARTITIONED BY` and `ZORDER BY`?',
        options: [
          'It converts Delta tables into in-memory Redis hashes',
          'It eliminates rigid directory partitioning skew and full-table Z-Order rewrites, clustering data incrementally and allowing clustering keys to evolve without rewriting existing data',
          'It restricts tables to a maximum of 4 columns',
          'It forces every `MERGE` operation to rewrite 100% of historical files',
        ],
        correctIndex: 1,
        explanation:
          'Liquid Clustering uses Hilbert-curve incremental clustering during writes/`OPTIMIZE`, avoiding over-partitioning small files and allowing `ALTER TABLE ... CLUSTER BY` without full table rewrites.',
      },
      {
        id: 'databricks-q9',
        difficulty: 'Advanced',
        question: 'Why does enabling Delta Deletion Vectors dramatically speed up `DELETE`, `UPDATE`, and `MERGE` workloads?',
        options: [
          'It stores deleted row IDs in a compressed bitmap sidecar instead of immediately rewriting entire Parquet files, deferring physical rewrite until compaction',
          'It disables ACID isolation during `MERGE` statements',
          'It moves all mutable rows into an external PostgreSQL database',
          'It drops the Parquet footer so rows can be overwritten in place',
        ],
        correctIndex: 0,
        explanation:
          'Without Deletion Vectors (copy-on-write), modifying one row rewrites the whole Parquet file; Deletion Vectors (merge-on-read) mark deleted row positions in lightweight sidecar bitmaps.',
      },
      {
        id: 'databricks-q10',
        difficulty: 'Advanced',
        question: 'In Delta Live Tables (Lakeflow Declarative Pipelines), what is the difference between a Streaming Table and a Materialized View?',
        options: [
          'Materialized Views cannot reference Streaming Tables',
          'A Streaming Table processes append-only/incremental inputs exactly once, whereas a Materialized View represents a declarative query (supporting aggregations/joins) refreshed incrementally or fully by the engine',
          'Streaming Tables can only be queried while the pipeline is actively running',
          'Materialized Views bypass Unity Catalog permissions',
        ],
        correctIndex: 1,
        explanation:
          'Streaming Tables are stateful append-oriented targets for incremental sources (Kafka/Auto Loader), while Materialized Views maintain declarative SQL query results with incremental Enzyme/engine refresh where eligible.',
      },
    ],
  },
  {
    slug: 'kafka',
    examTitle: 'Apache Kafka Event Streaming Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'kafka-q1',
        difficulty: 'Basic',
        question: 'What ordering guarantee does Apache Kafka provide natively for events produced to a topic?',
        options: [
          'Strict global total ordering across all partitions in a topic',
          'Strict ordering within a single partition; events with the same message key map to the same partition (assuming stable partition count)',
          'Ordering by consumer arrival time regardless of partition',
          'No ordering guarantee even within a single partition',
        ],
        correctIndex: 1,
        explanation:
          'Kafka guarantees append-only total order only within an individual partition; partitioning by entity key (e.g., `order_id`) preserves per-entity order while scaling horizontally.',
      },
      {
        id: 'kafka-q2',
        difficulty: 'Basic',
        question: 'In a Kafka Consumer Group with 4 partitions on a topic and 6 active consumer instances in the same group, what happens?',
        options: [
          'All 6 consumers read all 4 partitions concurrently',
          '4 consumers each receive 1 partition, and 2 consumers remain idle as hot standbys',
          'Kafka automatically splits the 4 partitions into 6 partitions',
          'The group throws a `PartitionAssignmentException` and halts',
        ],
        correctIndex: 1,
        explanation:
          'Within a single consumer group, each partition can be assigned to at most one consumer at a time, so max parallelism equals the topic\'s partition count.',
      },
      {
        id: 'kafka-q3',
        difficulty: 'Basic',
        question: 'Does consuming a message in Kafka delete it from the broker immediately?',
        options: [
          'Yes, once the consumer commits its offset, the broker purges the record immediately',
          'No, Kafka retains records in the immutable log according to time/size retention policies or log compaction, allowing multiple consumer groups and replays',
          'Only if `acks=all` is configured on the producer',
          'Yes, unless the consumer sets `auto.offset.reset=earliest`',
        ],
        correctIndex: 1,
        explanation:
          'Kafka decouples retention from consumption: brokers retain log segments until `retention.ms`/`retention.bytes` expire (or compact keys), letting independent groups read at their own offsets.',
      },
      {
        id: 'kafka-q4',
        difficulty: 'Intermediate',
        question: 'How do `acks=0`, `acks=1`, and `acks=all` (`-1`) trade off producer latency against durability?',
        options: [
          '`acks=all` is fastest because it skips waiting for the partition leader',
          '`acks=0` fires without waiting, `acks=1` waits only for the leader\'s local log write, and `acks=all` waits for all In-Sync Replicas (ISRs) to persist the batch',
          '`acks=1` guarantees zero data loss even if the leader crashes before replication',
          '`acks=all` forces synchronous consumer commits before returning',
        ],
        correctIndex: 1,
        explanation:
          'For durable production streams, `acks=all` paired with `min.insync.replicas >= 2` (and `replication.factor >= 3`) ensures committed records survive broker failures.',
      },
      {
        id: 'kafka-q5',
        difficulty: 'Intermediate',
        question: 'What does Log Compaction (`cleanup.policy=compact`) guarantee for a Kafka topic?',
        options: [
          'It compresses message payloads with GZIP automatically',
          'It retains at least the latest value for every distinct non-null message key, cleaning older values for the same key asynchronously',
          'It deletes all messages older than 7 days regardless of key',
          'It enforces strict global ordering across partitions',
        ],
        correctIndex: 1,
        explanation:
          'Compacted topics act as durable changelogs/state stores (like consumer offsets or CDC entity snapshots) by preserving the latest record per key (and tombstones `key: null` for deletes).',
      },
      {
        id: 'kafka-q6',
        difficulty: 'Intermediate',
        question: 'What is the purpose of Schema Registry (with Avro, Protobuf, or JSON Schema) in Kafka architectures?',
        options: [
          'It encrypts Kafka network traffic between brokers',
          'It stores versioned schemas outside message payloads, embeds compact schema IDs, and enforces compatibility rules (BACKWARD, FORWARD, FULL) at produce time',
          'It converts Kafka topics into SQL tables inside ZooKeeper',
          'It automatically rebalances consumer partitions during deploys',
        ],
        correctIndex: 1,
        explanation:
          'Schema Registry avoids repeating full schemas in every message and prevents producers from publishing breaking field changes that would crash downstream consumers.',
      },
      {
        id: 'kafka-q7',
        difficulty: 'Intermediate',
        question: 'Why is `enable.auto.commit=true` risky when a consumer processes records asynchronously or writes to an external database?',
        options: [
          'Auto-commit disables consumer group heartbeats',
          'It can commit offsets periodically before side effects finish, risking silent message loss on crash (or duplicates if committed too late)',
          'Auto-commit forces the consumer to re-read from offset 0 on every restart',
          'It limits throughput to one message per second',
        ],
        correctIndex: 1,
        explanation:
          'Committing offsets manually after downstream writes succeed (combined with idempotent consumers or transactional sinks) prevents committing ahead of actual processing.',
      },
      {
        id: 'kafka-q8',
        difficulty: 'Advanced',
        question: 'How does an idempotent Kafka producer (`enable.idempotence=true`, default in Kafka 3.x) prevent duplicate writes when retrying after a transient network error?',
        options: [
          'It queries the destination database before sending each record',
          'Each producer gets a Producer ID (PID) and attaches per-partition sequence numbers so brokers deduplicate retried batches atomically',
          'It disables producer retries completely',
          'It buffers all messages in ZooKeeper before forwarding to the leader',
        ],
        correctIndex: 1,
        explanation:
          'The broker tracks `(PID, Partition, SequenceNumber)` and discards out-of-order or already-persisted sequence retries, eliminating duplicates within a single producer session.',
      },
      {
        id: 'kafka-q9',
        difficulty: 'Advanced',
        question: 'For a consumer reading from a Kafka transactional topic (used in Kafka Streams / EOS), what must `isolation.level` be set to so uncommitted or aborted records are skipped?',
        options: [
          '`isolation.level=read_uncommitted`',
          '`isolation.level=read_committed`',
          '`isolation.level=serializable`',
          '`isolation.level=acks_all`',
        ],
        correctIndex: 1,
        explanation:
          'By default consumers use `read_uncommitted`; setting `read_committed` ensures the consumer exposes only records belonging to committed transactions (or non-transactional writes).',
      },
      {
        id: 'kafka-q10',
        difficulty: 'Advanced',
        question: 'What architectural change did KRaft (Kafka Raft Metadata mode) introduce in Kafka 3.x/4.x?',
        options: [
          'It replaced JVM brokers with a Rust binary',
          'It eliminated the external Apache ZooKeeper dependency by managing cluster metadata inside Kafka itself via an internal Raft quorum controller',
          'It removed topic partitions in favor of a single global queue',
          'It moved consumer offsets back into ZooKeeper',
        ],
        correctIndex: 1,
        explanation:
          'KRaft embeds metadata management into a Raft-based `__cluster_metadata` log inside Kafka, simplifying operations, scaling partition counts, and accelerating controller failover.',
      },
    ],
  },
  {
    slug: 'airflow',
    examTitle: 'Apache Airflow Orchestration Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'airflow-q1',
        difficulty: 'Basic',
        question: 'What does an Airflow DAG (Directed Acyclic Graph) represent?',
        options: [
          'A distributed SQL query engine for petabyte joins',
          'A collection of tasks with explicit directional dependencies and no circular loops, describing workflow execution order',
          'A cyclic state machine that loops indefinitely inside a single Python worker',
          'A schema definition language for Parquet files',
        ],
        correctIndex: 1,
        explanation:
          'An Airflow DAG defines tasks and their upstream/downstream dependencies without cycles, allowing the scheduler to orchestrate retries, backfills, and parallel branches.',
      },
      {
        id: 'airflow-q2',
        difficulty: 'Basic',
        question: 'If a DAG has `schedule="@daily"` and `catchup=True` with `start_date=2026-01-01`, what happens when a `2026-01-01` DagRun executes?',
        options: [
          'It runs at `2026-01-01 00:00:00` covering `2026-01-02` data',
          'It runs after the data interval ends (`2026-01-02 00:00:00`), with `data_interval_start = 2026-01-01` and `data_interval_end = 2026-01-02`',
          'It executes only when manually triggered from the UI',
          'It skips `2026-01-01` and waits until `2026-01-08`',
        ],
        correctIndex: 1,
        explanation:
          'Airflow schedules interval-based DAGs at the end of their data interval (`data_interval_end`), so a daily run for Jan 1 executes right after midnight on Jan 2 once all Jan 1 events have arrived.',
      },
      {
        id: 'airflow-q3',
        difficulty: 'Basic',
        question: 'Why should Airflow tasks avoid passing multi-gigabyte DataFrames through XComs?',
        options: [
          'XComs only support boolean values',
          'XComs serialize values into Airflow\'s metadata database (Postgres/MySQL), which is designed for small metadata like file paths or row counts, not bulk data',
          'XComs are deleted before downstream tasks can read them',
          'XComs force all tasks to run sequentially on the Scheduler process',
        ],
        correctIndex: 1,
        explanation:
          'Airflow is an orchestrator, not a data-processing engine; pass object-storage URIs (S3/GCS paths) or small control parameters via XComs while keeping bulk data in external storage/compute.',
      },
      {
        id: 'airflow-q4',
        difficulty: 'Intermediate',
        question: 'Why is executing heavy database queries or API calls at the top level of a DAG Python file (outside any operator) a critical anti-pattern?',
        options: [
          'Airflow refuses to import files that import `requests` or `sqlalchemy`',
          'The Airflow Scheduler parses every DAG file continuously (every few seconds), causing top-level code to hammer external systems and stall DAG parsing',
          'Top-level code runs only on Celery workers and never reaches the Scheduler',
          'Top-level variables are automatically encrypted into XComs',
        ],
        correctIndex: 1,
        explanation:
          'The DAG File Processor re-parses DAG definitions on a tight loop (`min_file_process_interval`); heavy work must live inside task callables/operators so it runs only at task execution time.',
      },
      {
        id: 'airflow-q5',
        difficulty: 'Intermediate',
        question: 'How do Deferrable Operators (`deferrable=True`) paired with the Triggerer process improve Airflow scalability?',
        options: [
          'They convert Python tasks into Spark executors',
          'Instead of tying up a full worker slot while polling an external job, the task suspends itself to the lightweight `asyncio` Triggerer and frees the worker slot until an event fires',
          'They bypass the Airflow metadata database completely',
          'They guarantee sub-millisecond task startup latency',
        ],
        correctIndex: 1,
        explanation:
          'Traditional sensors in `poke` mode hold a worker slot idle while waiting; deferrable operators release the worker slot and let a single async Triggerer monitor thousands of pending jobs.',
      },
      {
        id: 'airflow-q6',
        difficulty: 'Intermediate',
        question: 'What is the purpose of Dynamic Task Mapping (`.expand(...)`) introduced in Airflow 2.3+?',
        code: `files = list_s3_files()
process_file.expand(file_path=files)`,
        options: [
          'To permanently rewrite the DAG Python source file on disk',
          'To dynamically fan out parallel task instances at runtime based on the output of an upstream task (e.g., one task per discovered file)',
          'To skip failed tasks automatically without retries',
          'To merge multiple DAGs into a single SQL query',
        ],
        correctIndex: 1,
        explanation:
          'Dynamic Task Mapping resolves the number of mapped task instances at runtime from an upstream XCom list, enabling clean parallel fan-out without knowing item counts at parse time.',
      },
      {
        id: 'airflow-q7',
        difficulty: 'Intermediate',
        question: 'What is the difference between `LocalExecutor`, `CeleryExecutor`, and `KubernetesExecutor`?',
        options: [
          '`LocalExecutor` spawns processes on the scheduler host; `CeleryExecutor` distributes tasks to a pool of long-lived worker nodes via a broker; `KubernetesExecutor` launches an isolated Pod per task instance',
          '`KubernetesExecutor` requires all tasks to run inside one shared container',
          '`CeleryExecutor` cannot run tasks in parallel',
          '`LocalExecutor` is required for production multi-node HA deployments',
        ],
        correctIndex: 0,
        explanation:
          'Choosing an executor balances simplicity vs isolation and elasticity: `LocalExecutor` is single-node, `CeleryExecutor` gives low-latency persistent workers, and `KubernetesExecutor` offers per-task Pod isolation and image/resource flexibility.',
      },
      {
        id: 'airflow-q8',
        difficulty: 'Advanced',
        question: 'How do Airflow Datasets (Data-Aware Scheduling, `schedule=[Dataset(...)]`) change how cross-DAG dependencies are triggered?',
        options: [
          'They require polling the target table every 5 seconds with a `SqlSensor`',
          'A producer task emits an `outlets=[Dataset(...)]` event upon completion, automatically triggering consumer DAGs scheduled on those datasets without fragile `ExternalTaskSensor` alignment',
          'They replicate Parquet data inside Airflow\'s metadata Postgres DB',
          'They replace `catchup=False` across all cron schedules',
        ],
        correctIndex: 1,
        explanation:
          'Data-aware scheduling decouples upstream producers from downstream consumers via logical Dataset URIs, triggering downstream DAGs as soon as all required datasets update.',
      },
      {
        id: 'airflow-q9',
        difficulty: 'Advanced',
        question: 'Suppose a final `notify_success` task should run only if at least one upstream branch succeeded and none failed (while some skipped via `BranchPythonOperator`). Which `trigger_rule` is correct?',
        options: [
          '`all_success` (default)',
          '`none_failed_min_one_success`',
          '`all_done`',
          '`one_failed`',
        ],
        correctIndex: 1,
        explanation:
          '`all_success` fails/skips when any branch is skipped, and `all_done` runs even on failures; `none_failed_min_one_success` is specifically designed for convergence after conditional branching.',
      },
      {
        id: 'airflow-q10',
        difficulty: 'Advanced',
        question: 'How does the TaskFlow API (`@dag` / `@task`) handle data dependencies and XComs compared to classic `PythonOperator`?',
        options: [
          'TaskFlow writes all return values to Snowflake automatically',
          'Calling a `@task`-decorated function inside `@dag` automatically registers upstream-downstream task dependencies and wraps return values in `XComArg` references',
          'TaskFlow disables Jinja templating and retries',
          'TaskFlow executes all tasks synchronously in one process without the Scheduler',
        ],
        correctIndex: 1,
        explanation:
          'TaskFlow infers dependency edges (`>>`) from Python function call arguments and binds `XComArg` lazily so data passing looks like normal Python while still scheduling tasks cleanly.',
      },
    ],
  },
  {
    slug: 'iceberg-lakehouse',
    examTitle: 'Apache Iceberg Open Table Format Exam',
    durationMinutes: 15,
    passingScore: 70,
    questions: [
      {
        id: 'iceberg-lakehouse-q1',
        difficulty: 'Basic',
        question: 'What problem does an open table format like Apache Iceberg solve over raw Hive-style Parquet directories in S3/GCS?',
        options: [
          'It replaces Parquet with a proprietary single-vendor storage binary',
          'It adds ACID snapshots, reliable schema/partition evolution, time travel, and fast metadata-driven planning across multiple compute engines',
          'It eliminates the need for any compute engine to read data',
          'It forces all queries to scan every file in the bucket via `LIST` calls',
        ],
        correctIndex: 1,
        explanation:
          'Hive tables rely on directory listings and lack atomic multi-file commits; Iceberg tracks exact file manifests per snapshot so Spark, Trino, Flink, DuckDB, and Snowflake can safely read/write the same open tables.',
      },
      {
        id: 'iceberg-lakehouse-q2',
        difficulty: 'Basic',
        question: 'In Apache Iceberg\'s metadata hierarchy, what is the top-to-bottom order of metadata layers?',
        options: [
          'Manifest File -> Manifest List -> Metadata File -> Catalog Pointer',
          'Catalog (current metadata pointer) -> Table Metadata File (`metadata.json`) -> Manifest List (snapshot) -> Manifest Files (data/delete file entries & column stats)',
          'Data Files -> Catalog Pointer -> Manifest List -> Table Metadata File',
          'Snapshot -> Catalog -> Parquet Footer -> Manifest List',
        ],
        correctIndex: 1,
        explanation:
          'The Catalog atomically swaps the pointer to the latest `metadata.json`, which references snapshots (Manifest Lists), which point to Manifest Files containing data/delete file paths and min/max column bounds.',
      },
      {
        id: 'iceberg-lakehouse-q3',
        difficulty: 'Basic',
        question: 'What makes Iceberg\'s Hidden Partitioning fundamentally safer and easier for SQL analysts than Hive partitioning?',
        options: [
          'Iceberg hides partitions by encrypting partition names from analysts',
          'Iceberg tracks partition transforms (e.g., `days(event_ts)`, `bucket(16, user_id)`) in metadata so analysts filter directly on `event_ts` without knowing physical partition columns',
          'Iceberg forbids partitioning by timestamps',
          'Hidden Partitioning puts all rows into a single giant file',
        ],
        correctIndex: 1,
        explanation:
          'Analysts query `WHERE event_ts >= \'2026-01-01\'` naturally and Iceberg automatically derives partition pruning from the transform, eliminating broken queries when partition granularity changes.',
      },
      {
        id: 'iceberg-lakehouse-q4',
        difficulty: 'Intermediate',
        question: 'Why is Iceberg Schema Evolution (renaming, reordering, adding, or widening columns) instantaneous without rewriting existing Parquet data files?',
        options: [
          'Iceberg stores all columns as untyped JSON strings',
          'Iceberg tracks every column by an immutable unique integer Field ID rather than column name or ordinal position',
          'Iceberg rewrites only the catalog name and deletes older snapshots',
          'Iceberg disables column projection during reads',
        ],
        correctIndex: 1,
        explanation:
          'Binding columns by unique integer IDs inside Iceberg metadata and Parquet files prevents "zombie data" bugs when dropping/re-adding or renaming columns.',
      },
      {
        id: 'iceberg-lakehouse-q5',
        difficulty: 'Intermediate',
        question: 'How does Iceberg Partition Evolution allow changing from `months(ts)` to `days(ts)` on a live petabyte-scale table?',
        options: [
          'It blocks all writes for hours while rewriting every historical file',
          'It appends a new partition spec ID to table metadata; historical files keep their old layout while new files write under the new spec, and queries prune across both seamlessly',
          'It creates a completely separate table and deletes the old catalog entry',
          'It requires converting the table to CSV first',
        ],
        correctIndex: 1,
        explanation:
          'Because Iceberg separates logical partitioning from physical layout via versioned partition specs in `metadata.json`, evolving partition granularity requires zero historical data rewrites.',
      },
      {
        id: 'iceberg-lakehouse-q6',
        difficulty: 'Intermediate',
        question: 'What is the difference between Copy-on-Write (CoW) and Merge-on-Read (MoR) for row-level `UPDATE`/`DELETE` in Iceberg v2?',
        options: [
          'CoW writes delete files alongside data files; MoR rewrites entire data files immediately',
          'CoW rewrites affected data files immediately for fast reads, whereas MoR writes lightweight positional or equality delete files for fast writes and reconciles them at read/compaction time',
          'MoR is only supported in Iceberg v1 and removed in v2',
          'CoW disables snapshot isolation during concurrent writers',
        ],
        correctIndex: 1,
        explanation:
          'CoW optimizes read latency (no delete-file merging on read) at the cost of write amplification; MoR optimizes high-frequency streaming/CDC updates using positional or equality delete files until compaction.',
      },
      {
        id: 'iceberg-lakehouse-q7',
        difficulty: 'Intermediate',
        question: 'Why does the Iceberg Catalog (e.g., REST Catalog, AWS Glue, Nessie, Hive Metastore) play a critical role in concurrency control?',
        options: [
          'The Catalog executes Spark SQL aggregations inside its own memory',
          'The Catalog performs an atomic Compare-And-Swap (CAS) on the current `metadata.json` pointer to guarantee serializable/snapshot-isolated commits via optimistic concurrency',
          'The Catalog stores every row of table data in a relational database',
          'The Catalog compresses Parquet files on S3 PUT events',
        ],
        correctIndex: 1,
        explanation:
          'Object stores lack cross-file atomic transactions; Iceberg delegates single-point atomic metadata pointer swaps (CAS) to the Catalog, retrying conflicting non-overlapping commits automatically.',
      },
      {
        id: 'iceberg-lakehouse-q8',
        difficulty: 'Advanced',
        question: 'In Iceberg v2 Merge-on-Read, how do Positional Delete files differ from Equality Delete files?',
        options: [
          'Positional deletes identify exact `(file_path, row_position)` pairs for fast read merging; Equality deletes match rows by column values (useful for streaming Flink CDC without reading target files first)',
          'Equality deletes only work on numeric primary keys; Positional deletes require full table scans on write',
          'Positional deletes cannot be compacted; Equality deletes bypass snapshots',
          'They are two names for the exact same file format',
        ],
        correctIndex: 0,
        explanation:
          'Positional deletes pinpoint exact rows inside specific files (cheapest to apply on read), while equality deletes avoid expensive read-before-write lookups in streaming writers at higher read-merge cost.',
      },
      {
        id: 'iceberg-lakehouse-q9',
        difficulty: 'Advanced',
        question: 'Which three routine maintenance procedures are essential to keep an active Iceberg table healthy and performant in production?',
        options: [
          '`VACUUM FULL`, `ANALYZE TABLE`, and `REINDEX`',
          '`rewrite_data_files` (compaction), `expire_snapshots` (metadata & unreferenced file cleanup), and `remove_orphan_files` (cleaning aborted-write debris)',
          '`DROP SNAPSHOTS`, `TRUNCATE MANIFESTS`, and `DISABLE TIME TRAVEL`',
          '`ALTER TABLE REPARTITION`, `FLUSH LOGS`, and `CLEAR CATALOG`',
        ],
        correctIndex: 1,
        explanation:
          'Compacting small data/delete files keeps scans fast, expiring old snapshots bounds metadata bloat and enables deleting obsolete files, and orphan cleanup removes files left by failed/crashed jobs.',
      },
      {
        id: 'iceberg-lakehouse-q10',
        difficulty: 'Advanced',
        question: 'How do Iceberg Branches and Tags (Nessie-style / built-in Iceberg WAP refs) enable zero-copy Write-Audit-Publish (WAP) workflows?',
        options: [
          'They clone every Parquet file into a separate S3 bucket per branch',
          'Writers commit staged changes to a branch ref (e.g., `audit_branch`), run quality checks against that isolated snapshot, and fast-forward `main` atomically via metadata pointer update',
          'They pause all production `SELECT` queries until the branch is merged',
          'They store branch diffs in local Spark executor memory',
        ],
        correctIndex: 1,
        explanation:
          'Iceberg branches and tags are named snapshot references inside `metadata.json`, enabling isolated staging, validation, and atomic zero-copy promotion to `main`.',
      },
    ],
  },
];
