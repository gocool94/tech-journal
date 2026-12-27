import { buildTrack, type LearnTopic } from '../sharedPractices';

export const languageTracks: LearnTopic[] = [
  buildTrack({
    slug: 'java',
    domain: 'Backend & Career',
    title: 'Java (Basic to Advanced · OOP, Collections & JVM)',
    level: 'Beginner',
    blurb:
      'Complete Java 17–21 mastery path: JVM fundamentals, clean OOP design, Generics, Collections Framework, Streams API, concurrency, and coding interview patterns.',
    outcomes: [
      'Write idiomatic Java 17+ with primitives, Strings, Records, Enums, and clean exception handling',
      'Master List, Map, Set, Deque, PriorityQueue, and Generics for DSA & backend interviews',
      'Build scalable services with Streams, CompletableFuture, Virtual Threads, and JVM tuning',
    ],
    episodes: [
      {
        title: 'JVM Architecture, Primitives, StringBuilder & Control Flow',
        stage: '1. Foundations',
        duration: '16 min',
        summary: 'Understand javac bytecode, JVM stack vs heap allocation, primitive vs boxed wrappers, and O(N) string concatenation with StringBuilder.',
        keyPoints: [
          'Primitives (`int`, `long`, `double`, `boolean`) live on the stack or inline in arrays; `Integer` boxing caches `-128..127` and allocates heap objects',
          'Strings in Java are immutable UTF-16 objects — always use `StringBuilder` inside loops to avoid O(N^2) allocations',
          'Use `String.equals()` instead of `==` for content equality so interning differences never break comparisons',
        ],
        snippetLabel: 'StringBuilder Normalization in Java',
        code: `public class Main {
    public static String slugify(String input) {
        StringBuilder sb = new StringBuilder();
        for (char c : input.trim().toLowerCase().toCharArray()) {
            if (Character.isLetterOrDigit(c)) sb.append(c);
            else if (c == ' ' && sb.length() > 0 && sb.charAt(sb.length() - 1) != '-') sb.append('-');
        }
        return sb.toString();
    }
}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Arrays, Enhanced Loops & Fixed-Size Buffers',
        stage: '1. Foundations',
        duration: '15 min',
        summary: 'Work fluently with `int[]`, multi-dimensional grids, `Arrays.fill`, `Arrays.copyOf`, and two-pointer traversal patterns.',
        keyPoints: [
          '`int[]` stores contiguous 32-bit integers with zero per-element object header overhead',
          'Use `Arrays.sort(arr)` (Dual-Pivot Quicksort for primitives, TimSort for Objects) carefully noticing primitive stability guarantees',
          'Prefer `int` arithmetic guards `(long) a + b` when intermediate sums can exceed `Integer.MAX_VALUE` (`2,147,483,647`)',
        ],
        snippetLabel: 'Prefix Sum & In-Place Array Scan',
        code: `import java.util.*;

public class PrefixHelper {
    public static int maxSubarray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Classes, Constructors, Encapsulation & Java Records',
        stage: '1. Foundations',
        duration: '18 min',
        summary: 'Model domain entities cleanly with immutable Java `record` types, factory methods, and private invariant guards.',
        keyPoints: [
          'Java 16+ `record` automatically generates final fields, canonical constructor, `equals()`, `hashCode()`, and `toString()`',
          'Keep mutable collections encapsulated via `List.copyOf()` or defensive copies at class boundaries',
          'Overriding `equals()` requires overriding `hashCode()` identically for HashMap and HashSet correctness',
        ],
        snippetLabel: 'Immutable Order Record',
        code: `public record OrderEvent(String orderId, long amountCents, String currency) {
    public OrderEvent {
        if (amountCents < 0) throw new IllegalArgumentException("Negative amount");
    }
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Interfaces, Abstract Classes, Inheritance & Polymorphism',
        stage: '1. Foundations',
        duration: '19 min',
        summary: 'Design extensible Strategy and Factory abstractions using interfaces, sealed hierarchies, and dependency injection.',
        keyPoints: [
          'Prefer interface composition over deep class inheritance so test doubles and mocks swap cleanly',
          '`sealed interface` + `permits` (Java 17) enables exhaustive compiler-checked `switch` pattern matching',
          'Interface `default` methods support backward-compatible API evolution across implementations',
        ],
        snippetLabel: 'Sealed Payment Result Hierarchy',
        code: `public sealed interface PaymentResult permits PaymentResult.Paid, PaymentResult.Declined {
    record Paid(String txId, long cents) implements PaymentResult {}
    record Declined(String reason) implements PaymentResult {}
}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Collections Framework: ArrayList, LinkedList & ArrayDeque',
        stage: '2. Intermediate',
        duration: '20 min',
        summary: 'Choose optimal linear containers in Java: `ArrayList` for indexed access and `ArrayDeque` for O(1) stacks and queues.',
        keyPoints: [
          'Never use legacy `java.util.Stack` (synchronized overhead); use `Deque<T> stack = new ArrayDeque<>()` (`push`/`pop`/`peek`)',
          '`ArrayDeque` also beats `LinkedList` for BFS queues due to contiguous array cache locality and zero node GC',
          'Pass initial capacity (`new ArrayList<>(n)`) when size is known to prevent repeated array resizing',
        ],
        snippetLabel: 'Monotonic Stack with ArrayDeque',
        code: `import java.util.*;

public class DailyTemps {
    public static int[] waitDays(int[] t) {
        int[] ans = new int[t.length];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < t.length; i++) {
            while (!st.isEmpty() && t[st.peek()] < t[i]) {
                int j = st.pop();
                ans[j] = i - j;
            }
            st.push(i);
        }
        return ans;
    }
}`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'HashMap, TreeMap, HashSet & Custom Comparators',
        stage: '2. Intermediate',
        duration: '21 min',
        summary: 'Master `computeIfAbsent`, `merge`, `getOrDefault`, balanced BSTs (`TreeMap`), and overflow-safe comparator idioms.',
        keyPoints: [
          '`map.merge(key, 1, Integer::sum)` is the cleanest one-liner for frequency counting in Java',
          '`map.computeIfAbsent(k, _ -> new ArrayList<>()).add(v)` builds adjacency lists cleanly in graphs',
          'Always use `Integer.compare(a, b)` rather than `a - b` in comparators to avoid signed integer overflow bugs',
        ],
        snippetLabel: 'Graph Adjacency & Frequency Helpers',
        code: `import java.util.*;

Map<Integer, List<Integer>> graph = new HashMap<>();
for (int[] e : edges) {
    graph.computeIfAbsent(e[0], k -> new ArrayList<>()).add(e[1]);
}
Map<String, Integer> freq = new HashMap<>();
for (String w : words) freq.merge(w, 1, Integer::sum);`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'PriorityQueue (Min/Max Heaps) & Top-K Patterns',
        stage: '2. Intermediate',
        duration: '18 min',
        summary: 'Solve streaming Top-K, K-way merge, and Dijkstra shortest path efficiently using Java `PriorityQueue`.',
        keyPoints: [
          '`new PriorityQueue<>()` is a min-heap; pass `Comparator.reverseOrder()` or `(a, b) -> Integer.compare(b[0], a[0])` for a max-heap',
          'Keep heap size bounded to `K` in Top-K Largest (`poll()` when `pq.size() > k`) for O(N log K) time',
          'Never mutate keys stored inside a `PriorityQueue` or `HashMap` without re-inserting',
        ],
        snippetLabel: 'Top-K Closest Heap Comparator',
        code: `import java.util.*;

PriorityQueue<int[]> pq = new PriorityQueue<>(
    (a, b) -> Integer.compare(a[0], b[0]) // [dist, node]
);
pq.offer(new int[]{0, start});`,
        practiceKey: 'topRank',
      },
      {
        title: 'Generics, Wildcards (PECS), Optionals & Exceptions',
        stage: '2. Intermediate',
        duration: '20 min',
        summary: 'Write type-safe reusable libraries with generic bounds, `? extends T` vs `? super T`, and `Optional<T>`.',
        keyPoints: [
          'Remember **PECS**: Producer `extends`, Consumer `super` when accepting flexible generic collections',
          'Use `Optional<T>` strictly as a return type for potentially absent values, never for fields or method parameters',
          'Wrap resources in `try (var reader = ...)` (`AutoCloseable`) so files and DB connections close deterministically',
        ],
        snippetLabel: 'Generic Safe Repository Lookup',
        code: `import java.util.*;

public <T> List<T> filterList(List<? extends T> src, java.util.function.Predicate<? super T> pred) {
    List<T> out = new ArrayList<>();
    for (T item : src) if (pred.test(item)) out.add(item);
    return out;
}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Lambdas, Streams API, Collectors & Grouping',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary: 'Build declarative transformation pipelines with `stream()`, `filter()`, `map()`, `Collectors.groupingBy`, and primitive streams.',
        keyPoints: [
          'Use `IntStream` / `.mapToInt()` / `.sum()` in numeric pipelines to avoid boxing every `int` into `Integer`',
          '`Collectors.groupingBy(Order::customerId, Collectors.summingDouble(Order::amount))` mirrors SQL `GROUP BY`',
          'Streams are single-use lazy pipelines; never run side-effects that mutate external state inside `.map()`',
        ],
        snippetLabel: 'Analytics Pipeline With Streams',
        code: `import java.util.*;
import java.util.stream.*;

Map<String, Double> revenueByTier = orders.stream()
    .filter(o -> "COMPLETED".equals(o.status()))
    .collect(Collectors.groupingBy(o -> o.tier(), Collectors.summingDouble(o -> o.amount())));`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Concurrency, ExecutorService, CompletableFuture & Virtual Threads',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary: 'Scale high-throughput Java backends cleanly with `ConcurrentHashMap`, thread pools, `CompletableFuture`, and Project Loom Virtual Threads.',
        keyPoints: [
          'Java 21 `Executors.newVirtualThreadPerTaskExecutor()` handles tens of thousands of blocking I/O tasks with minimal OS thread overhead',
          'Use `CompletableFuture.allOf(...)` to scatter-gather microservice calls in parallel with bounded timeouts',
          'Avoid `synchronized` blocks around blocking I/O calls on Virtual Threads in pre-24 JVMs (`ReentrantLock` prevents carrier pinning)',
        ],
        snippetLabel: 'Parallel Scatter-Gather With Virtual Threads',
        code: `import java.util.concurrent.*;

try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<String> userF = executor.submit(() -> fetchUser(id));
    Future<Integer> scoreF = executor.submit(() -> fetchScore(id));
    return userF.get() + ":" + scoreF.get();
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'JVM Memory Model, GC Tuning (G1/ZGC) & Profiling',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary: 'Diagnose latency spikes, heap leaks, and GC pauses using Young/Old generation sizing, G1GC, Generational ZGC, and JFR.',
        keyPoints: [
          'Short-lived objects die cheaply in Young Generation (Eden); memory leaks promote unreachable listeners/caches to Old Gen',
          'Generational ZGC delivers sub-millisecond GC pause times on multi-gigabyte heaps for latency-critical services',
          'Always profile allocation hot spots with Java Flight Recorder (`jfr`) before micro-optimizing code',
        ],
        snippetLabel: 'Production JVM Flags Checklist',
        code: `java -XX:+UseZGC -XX:+ZGenerational \\
  -Xms2g -Xmx2g \\
  -XX:StartFlightRecording=duration=60s,filename=app.jfr \\
  -jar service.jar`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Java LLD & DSA Interview Mastery Blueprint',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Combine OOP Design Patterns (`ConcurrentHashMap`, `ReentrantReadWriteLock`, LRU Cache) and LeetCode Java idioms cleanly in interviews.',
        keyPoints: [
          'Extend `LinkedHashMap(cap, 0.75f, true)` overriding `removeEldestEntry` or use `HashMap + doubly-linked node` for LRU Cache',
          'Keep helper methods `private static` or small nested classes (`record Node(int val, int cost) {}`) for rapid coding rounds',
          'Verify off-by-one array bounds, empty collections, and integer overflow on `mid = lo + (hi - lo) / 2`',
        ],
        snippetLabel: 'Java LRU Skeleton With LinkedHashMap',
        code: `import java.util.*;

class LruMap extends LinkedHashMap<Integer, Integer> {
    private final int cap;
    LruMap(int cap) { super(cap, 0.75f, true); this.cap = cap; }
    @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) {
        return size() > cap;
    }
}`,
        practiceKey: 'movingWindow',
      },
    ],
  }),

  buildTrack({
    slug: 'javascript-ts',
    domain: 'Backend & Career',
    title: 'JavaScript & TypeScript (ES2024, Async & Type Systems)',
    level: 'Beginner',
    blurb:
      'Master modern JavaScript internals and TypeScript type engineering: closures, Event Loop, async concurrency, Generics, Utility Types, and DSA patterns.',
    outcomes: [
      'Understand closures, lexical scope, `this` binding, prototypes, and JS Event Loop microtasks',
      'Write expressive TypeScript with strict narrowing, generics, discriminated unions, and inferred types',
      'Solve DSA and frontend/Node backend challenges confidently in JavaScript',
    ],
    episodes: [
      {
        title: 'Execution Context, Closures, Let/Const & Hoisting',
        stage: '1. Foundations',
        duration: '15 min',
        summary: 'See how V8 executes lexical environments, why `const`/`let` create the Temporal Dead Zone, and how closures capture state.',
        keyPoints: [
          'Functions retain references to their creation lexical scope even after the outer function returns (closures)',
          'Prefer `const` by default and `let` only when reassigned; avoid `var` due to function scoping and loop bugs',
          'Use closures to implement debounce, throttle, memoization, and private counters',
        ],
        snippetLabel: 'Closure Memoizer Helper',
        code: `function memoize(fn) {
  const cache = new Map();
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg);
    const res = fn(arg);
    cache.set(arg, res);
    return res;
  };
}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Arrays, Map/Set Collections & Immutable Updates',
        stage: '1. Foundations',
        duration: '16 min',
        summary: 'Use `Map` and `Set` cleanly for O(1) lookups without prototype-key bugs and avoid accidental O(N) `.shift()` bottlenecks.',
        keyPoints: [
          'Prefer `new Map()` over `{}` for dynamic keys so `"toString"` or numeric keys never collide or coerce to strings',
          '`Array.prototype.sort()` defaults to lexicographical string sorting — ALWAYS pass `(a, b) => a - b` for numbers!',
          'Avoid repeated `arr.shift()` in BFS queues; track a moving `head` index for true O(1) dequeue',
        ],
        snippetLabel: 'Numeric Sort & Index Queue in JS',
        code: `const nums = [10, 2, 30, 1];
nums.sort((a, b) => a - b); // [1, 2, 10, 30]

// O(1) queue dequeue pattern
const q = [start];
let head = 0;
while (head < q.length) {
  const node = q[head++];
  // process node
}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Event Loop, Microtasks, Promises & Async/Await',
        stage: '2. Intermediate',
        duration: '20 min',
        summary: 'Master call stack execution, Promise microtask queue priority over `setTimeout`, `Promise.all`, and cancellation via `AbortController`.',
        keyPoints: [
          'All queued microtasks (`Promise.then`, `queueMicrotask`) drain completely before the next macrotask (`setTimeout`) renders',
          'Use `Promise.all` for concurrent independent requests and `Promise.allSettled` when partial failures are acceptable',
          'Never wrap already-async functions in redundant `new Promise(...)` anti-patterns',
        ],
        snippetLabel: 'Concurrent Batch With Timeout',
        code: `async function fetchWithTimeout(url, ms = 3000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'TypeScript Type Narrowing, Discriminated Unions & Never',
        stage: '2. Intermediate',
        duration: '19 min',
        summary: 'Model impossible states out of existence using tagged unions, `typeof`/`in` guards, and exhaustive `never` checks.',
        keyPoints: [
          'Discriminated unions (`kind: "ok" | "err"`) give 100% compile-time safety across API states',
          'An `assertNever(x: never)` helper turns missed switch branches into immediate TypeScript build errors',
          'Prefer `unknown` over `any` for external JSON payloads, then narrow before reading properties',
        ],
        snippetLabel: 'Exhaustive Result Union in TypeScript',
        code: `type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function formatResult(r: ApiResult<number>): string {
  if (r.ok) return String(r.data);
  return \`Error: \${r.error}\`;
}`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Generics, Keyof, Mapped & Conditional Types',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary: 'Build strongly typed SDKs using TypeScript Generics (`<T, K extends keyof T>`), `Pick`/`Omit`/`Partial`, and inference.',
        keyPoints: [
          'Use `const` type parameters (`as const`) to infer narrow literal tuple and config object types',
          '`Partial<T>`, `Pick<T, K>`, `Omit<T, K>`, and `Record<K, V>` keep DTO derivatives DRY across layers',
          'Keep generic APIs simple at call sites so inference eliminates explicit angle-bracket clutter',
        ],
        snippetLabel: 'Type-Safe Property Lookup',
        code: `function groupByKey<T, K extends keyof T>(rows: readonly T[], key: K): Map<T[K], T[]> {
  const map = new Map<T[K], T[]>();
  for (const row of rows) {
    const k = row[key];
    const bucket = map.get(k);
    if (bucket) bucket.push(row);
    else map.set(k, [row]);
  }
  return map;
}`,
        practiceKey: 'topRank',
      },
      {
        title: 'Performance, Memory Leaks & Node/Browser Architecture',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary: 'Prevent detached DOM closures, uncleaned timers, and Worker thread blocking in production JS/TS apps.',
        keyPoints: [
          'Offload heavy parsing or user code evaluation cleanly to Web Workers (zero UI main-thread freeze)',
          'Use `WeakMap` / `WeakSet` for object-keyed caches so garbage collection reclaims evicted entries automatically',
          'Watch out for JSON round-trips on huge payloads — stream or paginate cleanly',
        ],
        snippetLabel: 'LRU Cache in Modern JS',
        code: `class LruCache {
  #map = new Map();
  constructor(cap) { this.cap = cap; }
  get(k) {
    if (!this.#map.has(k)) return -1;
    const v = this.#map.get(k);
    this.#map.delete(k);
    this.#map.set(k, v);
    return v;
  }
}`,
        practiceKey: 'batchSum',
      },
    ],
  }),

  buildTrack({
    slug: 'golang',
    domain: 'Backend & Career',
    title: 'Go (Golang): Syntax, Interfaces & Cloud Concurrency',
    level: 'Beginner',
    blurb:
      'Learn production Go used in Kubernetes, Terraform, Docker & cloud backends: slices, maps, structs, explicit errors, goroutines, channels, and HTTP services.',
    outcomes: [
      'Write clean idiomatic Go with slices, maps, structs, value vs pointer receivers, and explicit error returns',
      'Master implicit interfaces and dependency injection without framework magic',
      'Build race-free concurrent pipelines using goroutines, channels, select, sync, and context cancellation',
    ],
    episodes: [
      {
        title: 'Go Basics, Slices vs Arrays, Maps & Value Semantics',
        stage: '1. Foundations',
        duration: '16 min',
        summary: 'Understand Go slice headers `(ptr, len, cap)`, `append` reallocation pitfalls, maps, and zero values.',
        keyPoints: [
          'Zero values work out of the box (`var s []int`, `var mu sync.Mutex` need no constructor)',
          'Always initialize maps with `make(map[K]V)` before writing — writing to a `nil` map panics',
          'Sub-slicing shares the backing array; use `slices.Clone` or full-slice expressions `s[:n:n]` to avoid aliasing bugs',
        ],
        snippetLabel: 'Slice Dedup & Word Frequency in Go',
        code: `func uniqueStrings(items []string) []string {
    seen := make(map[string]struct{}, len(items))
    out := make([]string, 0, len(items))
    for _, s := range items {
        if _, ok := seen[s]; !ok {
            seen[s] = struct{}{}
            out = append(out, s)
        }
    }
    return out
}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Structs, Pointers, Methods & Implicit Interfaces',
        stage: '1. Foundations',
        duration: '18 min',
        summary: 'Accept interfaces and return concrete structs in Go to build decoupled, effortlessly testable services.',
        keyPoints: [
          'A type implements an interface implicitly whenever its method set matches — zero `implements` boilerplate',
          'Use pointer receivers (`*Service`) consistently whenever methods mutate fields or structs are large',
          'Keep interfaces small (`1–2` methods like `io.Reader`, `http.Handler`) at consumer boundaries',
        ],
        snippetLabel: 'Small Consumer Interface in Go',
        code: `type Store interface {
    Get(key string) (string, bool)
}

func LoadConfig(s Store, key string) string {
    if v, ok := s.Get(key); ok {
        return v
    }
    return "default"
}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Explicit Error Handling, Wrapping (%w) & Panic/Recover',
        stage: '2. Intermediate',
        duration: '17 min',
        summary: 'Treat errors as values cleanly with `fmt.Errorf("...: %w", err)`, `errors.Is`, and `errors.As`.',
        keyPoints: [
          'Wrap context without losing the original error via `%w`, then inspect with `errors.Is(err, target)` or `errors.As`',
          'Reserve `panic` strictly for unrecoverable startup misconfiguration — return `(T, error)` for normal failures',
          'Use `defer` for deterministic file/lock cleanup even on early error returns',
        ],
        snippetLabel: 'Structured Error Wrapping',
        code: `if val <= 0 {
    return fmt.Errorf("invalid port %d: %w", val, ErrOutOfRange)
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Goroutines, Buffered/Unbuffered Channels & Select',
        stage: '2. Intermediate',
        duration: '21 min',
        summary: 'Share memory by communicating using goroutines, channel closing ownership, `select`, and timeout cases.',
        keyPoints: [
          'Never close a channel from the receiver side; only the single producer closes when work finishes',
          'Use `select` with `ctx.Done()` or `time.After(...)` so goroutines never block forever on leak paths',
          'Run `go test -race ./...` in CI to catch shared-map and counter data races automatically',
        ],
        snippetLabel: 'Worker Pool With Channels & Select',
        code: `jobs := make(chan int, 16)
results := make(chan int, 16)
for w := 0; w < 4; w++ {
    go func() {
        for j := range jobs {
            results <- j * 2
        }
    }()
}`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Context Cancellation, Graceful Shutdown & Sync Primitives',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Propagate `context.Context` timeouts down every DB/RPC call and drain HTTP servers cleanly on SIGTERM.',
        keyPoints: [
          'Always pass `ctx context.Context` as the first parameter of I/O functions (`ctx, cancel := context.WithTimeout(...)`)',
          'Call `defer cancel()` immediately to release timer resources inside `WithTimeout` / `WithCancel`',
          'Use `errgroup.WithContext` to fan out concurrent subtasks and cancel siblings on first failure',
        ],
        snippetLabel: 'Context Timeout & ErrGroup Pattern',
        code: `ctx, cancel := context.WithTimeout(parent, 2*time.Second)
defer cancel()
// Pass ctx cleanly to HTTP & SQL drivers`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Production net/http, JSON Struct Tags & Cloud Microservices',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary: 'Build fast Go 1.22+ `http.ServeMux` REST services with explicit server timeouts and structured `slog` logging.',
        keyPoints: [
          'Go 1.22 `http.ServeMux` supports HTTP methods & path params natively (`mux.HandleFunc("GET /orders/{id}", ...)` )',
          'Always configure `ReadHeaderTimeout` and `WriteTimeout` on `http.Server` to prevent slowloris resource exhaustion',
          'Compile standalone scratch/distroless static binaries (`CGO_ENABLED=0`) under ~20MB for Kubernetes',
        ],
        snippetLabel: 'Go 1.22 Routing Handler',
        code: `mux := http.NewServeMux()
mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusOK)
    _, _ = w.Write([]byte("ok"))
})`,
        practiceKey: 'topRank',
      },
    ],
  }),
];
