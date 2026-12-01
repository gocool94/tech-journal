"""Problems C: Math & Number Theory (25) + Sorting & Searching (25)."""

MATH = 'Math & Number Theory'
SRT = 'Sorting & Searching'


def _p(id, title, diff, cat, topic, desc, fn, params, solution, tests):
    return {
        'id': id, 'title': title, 'difficulty': diff, 'category': cat, 'topic': topic,
        'description': desc, 'fn': fn, 'params': params,
        'solution': solution.strip('\n') + '\n', 'tests': tests,
    }


PROBLEMS = [
    # ------------------------------------------------------------------ MATH
    _p('math-is-prime', 'Is It Prime?', 'Easy', MATH, 'Primes / Trial division',
       'Given a non-negative integer `n` (at most 10**7), return `True` if `n` is a prime number, otherwise `False`. '
       'Remember that `0` and `1` are not prime.',
       'is_prime', ['n'],
       '''
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
''',
       [[0], [1], [2], [17], [25], [97], [7919], [1000003]]),

    _p('math-gcd', 'Greatest Common Divisor', 'Easy', MATH, 'GCD / Euclid',
       'Given two non-negative integers `a` and `b`, return their greatest common divisor. '
       'By convention `gcd(0, b)` is `b`, `gcd(a, 0)` is `a`, and `gcd(0, 0)` is `0`.',
       'gcd_of', ['a', 'b'],
       '''
def gcd_of(a, b):
    while b:
        a, b = b, a % b
    return a
''',
       [[12, 18], [17, 5], [0, 9], [100, 100], [270, 192], [0, 0], [1000000007, 998244353]]),

    _p('math-lcm', 'Least Common Multiple', 'Easy', MATH, 'LCM / GCD',
       'Given two positive integers `a` and `b` (each at most 10**7), return their least common multiple, '
       'i.e. the smallest positive integer divisible by both.',
       'lcm_of', ['a', 'b'],
       '''
def lcm_of(a, b):
    x, y = a, b
    while y:
        x, y = y, x % y
    return a // x * b
''',
       [[4, 6], [1, 1], [7, 13], [12, 18], [21, 6], [10000000, 9999999], [9, 27]]),

    _p('math-perfect-number', 'Perfect Number', 'Easy', MATH, 'Divisors',
       'A positive integer is perfect if it equals the sum of its proper divisors (all positive divisors except the '
       'number itself). Given a positive integer `n`, return `True` if `n` is perfect, otherwise `False`. '
       'Note that `1` is not perfect.',
       'is_perfect', ['n'],
       '''
def is_perfect(n):
    if n < 2:
        return False
    total = 1
    i = 2
    while i * i <= n:
        if n % i == 0:
            total += i
            if i != n // i:
                total += n // i
        i += 1
    return total == n
''',
       [[1], [6], [28], [12], [496], [8128], [33550336], [33550335]]),

    _p('math-to-base', 'Convert to Base', 'Easy', MATH, 'Base conversion',
       'Given a non-negative integer `n` and a `base` between 2 and 16 inclusive, return the representation of `n` '
       'in that base as a string. Use lowercase digits `0-9` then `a-f`, with no prefix and no leading zeros '
       '(`0` is represented as `"0"`).',
       'to_base', ['n', 'base'],
       '''
def to_base(n, base):
    digits = '0123456789abcdef'
    if n == 0:
        return '0'
    out = []
    while n:
        out.append(digits[n % base])
        n //= base
    return ''.join(reversed(out))
''',
       [[0, 2], [5, 2], [255, 16], [255, 2], [100, 8], [123456789, 16], [35, 7]]),

    _p('math-from-base', 'Parse from Base', 'Easy', MATH, 'Base conversion',
       'Given a string `s` holding a non-negative number written in the given `base` (2 to 16) and the `base` itself, '
       'return its value as an integer. `s` is non-empty and only uses lowercase digits `0-9a-f` valid for that base. '
       'Do the conversion yourself instead of calling `int(s, base)`.',
       'from_base', ['s', 'base'],
       '''
def from_base(s, base):
    digits = '0123456789abcdef'
    value = 0
    for ch in s:
        value = value * base + digits.index(ch)
    return value
''',
       [['0', 2], ['101', 2], ['ff', 16], ['777', 8], ['zz'.replace('z', '1'), 3], ['7fffffff', 16], ['00101', 2]]),

    _p('math-factorial-trailing-zeros', 'Trailing Zeros of Factorial', 'Easy', MATH, 'Factorial / Counting factors',
       'Given a non-negative integer `n` (up to 10**12), return the number of trailing zeros in the decimal '
       'representation of `n!` (n factorial). Your solution should not compute the factorial itself.',
       'trailing_zeros', ['n'],
       '''
def trailing_zeros(n):
    count = 0
    while n:
        n //= 5
        count += n
    return count
''',
       [[0], [4], [5], [25], [100], [1000], [10 ** 9], [10 ** 12]]),

    _p('math-digital-root', 'Digital Root', 'Easy', MATH, 'Digits',
       'Given a non-negative integer `n`, repeatedly replace it by the sum of its decimal digits until a single '
       'digit remains, and return that digit.',
       'digital_root', ['n'],
       '''
def digital_root(n):
    while n >= 10:
        n = sum(int(c) for c in str(n))
    return n
''',
       [[0], [9], [38], [199], [123456789], [10], [99999999999]]),

    _p('math-fibonacci', 'Nth Fibonacci Number', 'Easy', MATH, 'Fibonacci / Iteration',
       'The Fibonacci sequence starts `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n-1) + F(n-2)`. '
       'Given an integer `n` with `0 <= n <= 78`, return `F(n)`.',
       'fib', ['n'],
       '''
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
''',
       [[0], [1], [2], [10], [30], [50], [78]]),

    _p('math-collatz-steps', 'Collatz Steps', 'Easy', MATH, 'Simulation',
       'Starting from a positive integer `n`, repeatedly apply: if the value is even divide it by 2, otherwise '
       'multiply by 3 and add 1. Return the number of steps needed to reach `1` (`0` if `n` is already `1`).',
       'collatz_steps', ['n'],
       '''
def collatz_steps(n):
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps
''',
       [[1], [2], [3], [6], [27], [97], [837799]]),

    _p('math-integer-sqrt', 'Integer Square Root', 'Easy', MATH, 'Binary search on answer',
       'Given a non-negative integer `n` (below 10**15), return the largest integer `r` such that `r * r <= n`. '
       'Avoid floating point arithmetic.',
       'int_sqrt', ['n'],
       '''
def int_sqrt(n):
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= n:
            lo = mid
        else:
            hi = mid - 1
    return lo
''',
       [[0], [1], [15], [16], [17], [999999999999], [123456789012345]]),

    _p('math-happy-number', 'Happy Number', 'Medium', MATH, 'Cycle detection / Digits',
       'Replace a positive integer `n` by the sum of the squares of its decimal digits, and repeat. '
       'If the process eventually reaches `1`, the number is happy; if it loops forever without reaching `1`, '
       'it is not. Return `True` if `n` is happy, otherwise `False`.',
       'is_happy', ['n'],
       '''
def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(c) ** 2 for c in str(n))
    return n == 1
''',
       [[1], [2], [7], [19], [4], [100], [999999]]),

    _p('math-count-primes-below', 'Count Primes Below N', 'Medium', MATH, 'Sieve of Eratosthenes',
       'Given a non-negative integer `n` (at most 10**6), return how many prime numbers are strictly less than `n`.',
       'count_primes', ['n'],
       '''
def count_primes(n):
    if n < 3:
        return 0
    sieve = [True] * n
    sieve[0] = sieve[1] = False
    i = 2
    while i * i < n:
        if sieve[i]:
            for j in range(i * i, n, i):
                sieve[j] = False
        i += 1
    return sum(sieve)
''',
       [[0], [2], [3], [10], [100], [1000], [100000]]),

    _p('math-power-mod', 'Modular Exponentiation', 'Medium', MATH, 'Fast exponentiation',
       'Given integers `base`, `exp` (`exp >= 0`, up to 10**12) and `mod` (`mod >= 1`, below 2**31), return '
       '`(base ** exp) % mod` as a value in the range `0..mod-1`. `base` may be negative. '
       'Your solution must run in about O(log exp) multiplications.',
       'power_mod', ['base', 'exp', 'mod'],
       '''
def power_mod(base, exp, mod):
    result = 1 % mod
    base %= mod
    while exp:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1
    return result
''',
       [[2, 10, 1000], [3, 0, 7], [5, 3, 1], [-3, 3, 5], [7, 222, 1000000007], [2, 10 ** 12, 1000000007], [0, 0, 5]]),

    _p('math-prime-factorization', 'Prime Factorization', 'Medium', MATH, 'Primes / Factorization',
       'Given an integer `n >= 2` (up to 10**12), return its prime factorization as a list of `[prime, exponent]` '
       'pairs sorted by prime ascending. For example `12 = 2**2 * 3` gives `[[2, 2], [3, 1]]`.',
       'prime_factors', ['n'],
       '''
def prime_factors(n):
    out = []
    p = 2
    while p * p <= n:
        if n % p == 0:
            e = 0
            while n % p == 0:
                n //= p
                e += 1
            out.append([p, e])
        p += 1
    if n > 1:
        out.append([n, 1])
    return out
''',
       [[2], [12], [97], [360], [1001], [2 ** 20], [600851475143]]),

    _p('math-primes-in-range', 'Primes in a Range', 'Medium', MATH, 'Segmented sieve / Primes',
       'Given integers `lo` and `hi` with `0 <= lo <= hi <= 10**6`, return a list of all primes `p` with '
       '`lo <= p <= hi`, in ascending order (an empty list if there are none).',
       'primes_in_range', ['lo', 'hi'],
       '''
def primes_in_range(lo, hi):
    if hi < 2:
        return []
    sieve = [True] * (hi + 1)
    sieve[0] = sieve[1] = False
    i = 2
    while i * i <= hi:
        if sieve[i]:
            for j in range(i * i, hi + 1, i):
                sieve[j] = False
        i += 1
    return [p for p in range(max(lo, 2), hi + 1) if sieve[p]]
''',
       [[1, 1], [2, 2], [10, 30], [90, 100], [0, 20], [1000, 1050], [24, 28]]),

    _p('math-nth-prime', 'Nth Prime', 'Medium', MATH, 'Primes / Sieve',
       'Given an integer `n >= 1` (at most 10000), return the n-th prime number, where the 1st prime is `2`, '
       'the 2nd is `3`, and so on.',
       'nth_prime', ['n'],
       '''
def nth_prime(n):
    primes = []
    c = 2
    while len(primes) < n:
        if all(c % p for p in primes if p * p <= c):
            primes.append(c)
        c += 1
    return primes[-1]
''',
       [[1], [2], [6], [25], [100], [1000], [10000]]),

    _p('math-euler-totient', "Euler's Totient", 'Medium', MATH, 'Number theory / Coprimes',
       "Given a positive integer `n` (up to 10**9), return the number of integers `k` in `1..n` such that "
       "`gcd(k, n) == 1`. By convention the answer for `n = 1` is `1`.",
       'totient', ['n'],
       '''
def totient(n):
    result = n
    p = 2
    while p * p <= n:
        if n % p == 0:
            while n % p == 0:
                n //= p
            result -= result // p
        p += 1
    if n > 1:
        result -= result // n
    return result
''',
       [[1], [2], [9], [10], [36], [97], [1000000]]),

    _p('math-ugly-number', 'Nth Ugly Number', 'Medium', MATH, 'Generation / Multiples',
       'An ugly number is a positive integer whose only prime factors are `2`, `3` and `5`. The sequence begins '
       '`1, 2, 3, 4, 5, 6, 8, 9, 10, 12, ...`. Given `n` with `1 <= n <= 1690`, return the n-th ugly number.',
       'nth_ugly', ['n'],
       '''
def nth_ugly(n):
    ugly = [1]
    i2 = i3 = i5 = 0
    while len(ugly) < n:
        nxt = min(ugly[i2] * 2, ugly[i3] * 3, ugly[i5] * 5)
        ugly.append(nxt)
        if nxt == ugly[i2] * 2:
            i2 += 1
        if nxt == ugly[i3] * 3:
            i3 += 1
        if nxt == ugly[i5] * 5:
            i5 += 1
    return ugly[n - 1]
''',
       [[1], [7], [10], [15], [100], [1000], [1690]]),

    _p('math-add-big-strings', 'Add Large Numbers', 'Medium', MATH, 'Digit arithmetic / Carry',
       'Given two non-negative integers `a` and `b` written as decimal strings (no leading zeros except the single '
       'string `"0"`), return their sum as a decimal string. Simulate the digit-by-digit addition with carries '
       'instead of converting the whole strings to integers.',
       'add_strings', ['a', 'b'],
       '''
def add_strings(a, b):
    i, j, carry = len(a) - 1, len(b) - 1, 0
    out = []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - 48
            i -= 1
        if j >= 0:
            total += ord(b[j]) - 48
            j -= 1
        out.append(chr(total % 10 + 48))
        carry = total // 10
    return ''.join(reversed(out))
''',
       [['0', '0'], ['1', '9'], ['999', '1'], ['123', '9877'], ['12345678901234567890', '98765432109876543210'],
        ['5', '0'], ['99999999999999999999999999999', '1']]),

    _p('math-modular-inverse', 'Modular Inverse', 'Medium', MATH, 'Extended Euclid',
       'Given a non-negative integer `a` and an integer `m >= 2`, return the integer `x` with `1 <= x < m` such '
       'that `(a * x) % m == 1`. If no such `x` exists, return `-1`. Values stay below 2**31.',
       'mod_inverse', ['a', 'm'],
       '''
def mod_inverse(a, m):
    old_r, r = a % m, m
    old_s, s = 1, 0
    while r:
        q = old_r // r
        old_r, r = r, old_r - q * r
        old_s, s = s, old_s - q * s
    if old_r != 1:
        return -1
    return old_s % m
''',
       [[3, 11], [10, 17], [2, 4], [1, 2], [123456, 1000000007], [0, 7], [14, 21]]),

    _p('math-count-digit-one', 'Count Digit One', 'Hard', MATH, 'Digit counting',
       'Given a non-negative integer `n` (at most 10**6), return the total number of times the digit `1` appears '
       'in the decimal representations of all integers from `1` to `n` inclusive. For example `n = 13` gives `6` '
       '(1, 10, 11 (twice), 12, 13).',
       'count_digit_one', ['n'],
       '''
def count_digit_one(n):
    count = 0
    factor = 1
    while factor <= n:
        high, cur, low = n // (factor * 10), (n // factor) % 10, n % factor
        if cur == 0:
            count += high * factor
        elif cur == 1:
            count += high * factor + low + 1
        else:
            count += (high + 1) * factor
        factor *= 10
    return count
''',
       [[0], [1], [13], [99], [100], [20000], [999999]]),

    _p('math-champernowne-digit', 'Nth Digit of the Sequence', 'Hard', MATH, 'Digit patterns',
       'Consider the infinite string made by writing the positive integers one after another: '
       '`"123456789101112131415..."`. Given `n >= 1` (up to 10**9), return the n-th digit of this string '
       '(1-indexed) as an integer. Building the whole string is too slow for large `n`.',
       'nth_digit', ['n'],
       '''
def nth_digit(n):
    length, count, start = 1, 9, 1
    while n > length * count:
        n -= length * count
        length += 1
        count *= 10
        start *= 10
    num = start + (n - 1) // length
    return int(str(num)[(n - 1) % length])
''',
       [[1], [9], [10], [11], [15], [190], [191], [1000000000]]),

    _p('math-chinese-remainder', 'Chinese Remainder', 'Hard', MATH, 'CRT / Modular arithmetic',
       'Given a non-empty list `remainders` and a list `moduli` of the same length whose elements are pairwise '
       'coprime integers `>= 2`, find the smallest non-negative integer `x` such that `x % moduli[i] == '
       'remainders[i]` for every `i`. Each remainder satisfies `0 <= remainders[i] < moduli[i]` and the product of '
       'all moduli is below 10**15.',
       'solve_crt', ['remainders', 'moduli'],
       '''
def solve_crt(remainders, moduli):
    x, step = 0, 1
    for r, m in zip(remainders, moduli):
        while x % m != r:
            x += step
        step *= m
    return x
''',
       [[[2, 3, 2], [3, 5, 7]], [[0], [5]], [[4], [7]], [[1, 4], [2, 9]], [[0, 0, 0], [3, 4, 5]],
        [[10, 4, 12], [11, 13, 17]]]),

    _p('math-pisano-period', 'Pisano Period', 'Hard', MATH, 'Fibonacci / Cycles',
       'Fibonacci numbers taken modulo `m` form a repeating sequence. Given `m` with `1 <= m <= 1000`, return the '
       'length of its shortest repeating period, i.e. the smallest `k >= 1` such that `F(k) % m == 0` and '
       '`F(k+1) % m == 1` (with `F(0) = 0`, `F(1) = 1`). For `m = 1` the answer is `1`.',
       'pisano_period', ['m'],
       '''
def pisano_period(m):
    a, b = 0, 1 % m
    k = 0
    while True:
        a, b = b, (a + b) % m
        k += 1
        if a == 0 and b == 1 % m:
            return k
''',
       [[1], [2], [3], [7], [10], [100], [1000]]),

    # ---------------------------------------------------------------- SORTING
    _p('srt-binary-search', 'Binary Search', 'Easy', SRT, 'Binary search',
       'Given a list `nums` of distinct integers sorted in ascending order (possibly empty) and an integer '
       '`target`, return the index of `target` in `nums`, or `-1` if it is absent. Aim for O(log n).',
       'binary_search', ['nums', 'target'],
       '''
def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
''',
       [[[], 5], [[5], 5], [[5], 3], [[1, 3, 5, 7, 9], 7], [[1, 3, 5, 7, 9], 4], [[-10, -3, 0, 2], -10],
        [[-10, -3, 0, 2], 2]]),

    _p('srt-search-insert-position', 'Search Insert Position', 'Easy', SRT, 'Binary search / Lower bound',
       'Given a sorted (ascending) list `nums` of distinct integers and an integer `target`, return the index '
       'where `target` is found, or the index where it would have to be inserted to keep the list sorted. '
       'The list may be empty (answer `0`).',
       'search_insert', ['nums', 'target'],
       '''
def search_insert(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo
''',
       [[[], 3], [[1, 3, 5, 6], 5], [[1, 3, 5, 6], 2], [[1, 3, 5, 6], 7], [[1, 3, 5, 6], 0], [[-5, -1], -3],
        [[4], 4]]),

    _p('srt-bubble-sort-passes', 'Bubble Sort Passes', 'Easy', SRT, 'Bubble sort / Simulation',
       'Simulate bubble sort on the list `nums`. One pass scans adjacent pairs from left to right and swaps a pair '
       'when the left value is greater than the right value. Passes repeat until a pass performs no swap. '
       'Return the total number of passes performed, including the final pass that makes no swap. '
       'A list with fewer than 2 elements needs `0` passes.',
       'bubble_passes', ['nums'],
       '''
def bubble_passes(nums):
    a = list(nums)
    if len(a) < 2:
        return 0
    passes = 0
    while True:
        passes += 1
        swapped = False
        for i in range(len(a) - 1):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            return passes
''',
       [[[]], [[7]], [[1, 2, 3]], [[3, 2, 1]], [[2, 3, 4, 1]], [[1, 1, 1, 1]], [[5, 1, 4, 2, 8, 0]]]),

    _p('srt-bubble-sort-k-passes', 'Bubble Sort After K Passes', 'Easy', SRT, 'Bubble sort / Simulation',
       'Given a list of integers `nums` and an integer `k >= 0`, perform exactly `k` full passes of bubble sort '
       'and return the resulting list. One pass scans adjacent pairs `(i, i+1)` for `i = 0 .. len(nums)-2` and '
       'swaps them if `nums[i] > nums[i+1]`. Do not stop early; extra passes on a sorted list change nothing.',
       'bubble_k_passes', ['nums', 'k'],
       '''
def bubble_k_passes(nums, k):
    a = list(nums)
    for _ in range(k):
        for i in range(len(a) - 1):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
    return a
''',
       [[[], 3], [[4], 2], [[5, 1, 4, 2, 8], 0], [[5, 1, 4, 2, 8], 1], [[5, 1, 4, 2, 8], 2], [[3, 3, 1, 2], 1],
        [[9, 8, 7, 6, 5], 10]]),

    _p('srt-selection-sort-steps', 'Selection Sort After K Steps', 'Easy', SRT, 'Selection sort / Simulation',
       'Given a list `nums` of integers and `k >= 0`, run `k` iterations of selection sort and return the list. '
       'In iteration `i` (0-based) find the index of the minimum value in `nums[i:]`, choosing the leftmost '
       'index if the minimum occurs several times, then swap that element with `nums[i]`. '
       'Iterations with `i >= len(nums)` do nothing.',
       'selection_sort_steps', ['nums', 'k'],
       '''
def selection_sort_steps(nums, k):
    a = list(nums)
    for i in range(min(k, len(a))):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]
    return a
''',
       [[[], 2], [[1], 1], [[64, 25, 12, 22, 11], 1], [[64, 25, 12, 22, 11], 3], [[3, 1, 3, 1, 2], 2],
        [[5, 4, 3, 2, 1], 0], [[5, 4, 3, 2, 1], 99]]),

    _p('srt-sorted-squares', 'Squares of a Sorted Array', 'Easy', SRT, 'Two pointers / Sorting',
       'Given a list `nums` of integers sorted in non-decreasing order (it may contain negatives), return a new '
       'list with the square of each element, sorted in non-decreasing order.',
       'sorted_squares', ['nums'],
       '''
def sorted_squares(nums):
    n = len(nums)
    out = [0] * n
    lo, hi = 0, n - 1
    for pos in range(n - 1, -1, -1):
        if abs(nums[lo]) > abs(nums[hi]):
            out[pos] = nums[lo] ** 2
            lo += 1
        else:
            out[pos] = nums[hi] ** 2
            hi -= 1
    return out
''',
       [[[]], [[0]], [[-4, -1, 0, 3, 10]], [[-7, -3, 2, 3, 11]], [[-5, -5, 5]], [[1, 2, 3]], [[-3, -2, -1]]]),

    _p('srt-merge-sorted-lists', 'Merge Two Sorted Lists', 'Easy', SRT, 'Merging',
       'Given two lists of integers `a` and `b`, each sorted in non-decreasing order (either may be empty), '
       'return a single list containing all elements of both, sorted in non-decreasing order.',
       'merge_sorted', ['a', 'b'],
       '''
def merge_sorted(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out
''',
       [[[], []], [[1], []], [[], [2, 3]], [[1, 3, 5], [2, 4, 6]], [[1, 1, 2], [1, 2, 2]], [[-5, 0], [-6, -5, 7]],
        [[1, 2, 3], [10, 20]]]),

    _p('srt-first-true', 'First True in a Monotone List', 'Easy', SRT, 'Binary search on predicate',
       'Given a list `flags` of booleans that is monotone: some number of `False` values followed by only `True` '
       'values (either part may be empty), return the index of the first `True`, or `-1` if there is no `True`.',
       'first_true', ['flags'],
       '''
def first_true(flags):
    lo, hi = 0, len(flags)
    while lo < hi:
        mid = (lo + hi) // 2
        if flags[mid]:
            hi = mid
        else:
            lo = mid + 1
    return lo if lo < len(flags) else -1
''',
       [[[]], [[True]], [[False]], [[False, False, True, True]], [[False, False, False]], [[True, True, True]],
        [[False] * 9 + [True]]]),

    _p('srt-second-largest-distinct', 'Second Largest Distinct Value', 'Easy', SRT, 'Selection / Sets',
       'Given a list `nums` of integers, return the second largest distinct value (duplicates of the maximum do '
       'not count as the second). If there are fewer than 2 distinct values, return `-1`. '
       'Note that the values themselves can be negative, so `-1` may be ambiguous only when it is a real answer; '
       'treat it as a real answer when it is the second largest distinct value.',
       'second_largest', ['nums'],
       '''
def second_largest(nums):
    vals = sorted(set(nums), reverse=True)
    return vals[1] if len(vals) >= 2 else -1
''',
       [[[]], [[5]], [[5, 5, 5]], [[1, 2, 3]], [[3, 3, 2, 2, 1]], [[-4, -2, -9]], [[10, 10, 9, 10]]]),

    _p('srt-sort-by-parity', 'Evens Then Odds, Each Sorted', 'Easy', SRT, 'Custom sort key',
       'Given a list `nums` of integers (possibly negative), return a new list where all even numbers come first '
       'in ascending order, followed by all odd numbers in ascending order. Parity of negatives follows Python '
       '(`-3 % 2 == 1`, so `-3` is odd).',
       'sort_by_parity', ['nums'],
       '''
def sort_by_parity(nums):
    return sorted(nums, key=lambda x: (x % 2, x))
''',
       [[[]], [[1]], [[4, 3, 2, 1]], [[-3, -2, -1, 0]], [[5, 5, 2, 2]], [[7, 9, 11]], [[10, -10, 3, -7, 8]]]),

    _p('srt-sort-words-by-length', 'Sort Words by Length', 'Easy', SRT, 'Custom sort key',
       'Given a list `words` of strings, return a new list sorted by length ascending; words of the same length '
       'are ordered alphabetically using normal string comparison (so uppercase letters come before lowercase). '
       'Duplicates are kept.',
       'sort_by_length', ['words'],
       '''
def sort_by_length(words):
    return sorted(words, key=lambda w: (len(w), w))
''',
       [[[]], [['a']], [['pear', 'fig', 'apple', 'kiwi', 'date']], [['b', 'a', 'b', 'c']], [['Bob', 'alice', 'Al', 'al']],
        [['', 'x', '']], [['zz', 'aa', 'zz', 'a']]]),

    _p('srt-sort-colors', 'Sort Colors', 'Medium', SRT, 'Dutch national flag',
       'Given a list `nums` containing only the values `0`, `1` and `2` (possibly empty), return a new list with '
       'the same elements sorted in ascending order. Try to do it in a single pass without calling a general '
       'sort (the Dutch national flag technique).',
       'sort_colors', ['nums'],
       '''
def sort_colors(nums):
    a = list(nums)
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1
    return a
''',
       [[[]], [[1]], [[2, 0, 2, 1, 1, 0]], [[2, 0, 1]], [[0, 0, 0]], [[2, 2, 1, 1, 0, 0]], [[1, 2, 1, 2, 1, 0, 0, 2]]]),

    _p('srt-search-rotated-array', 'Search in Rotated Sorted Array', 'Medium', SRT, 'Binary search / Rotation',
       'A list of distinct integers that was sorted ascending has been rotated at an unknown pivot, e.g. '
       '`[0, 1, 2, 4, 5, 6, 7]` may become `[4, 5, 6, 7, 0, 1, 2]` (a non-rotated list is also possible). '
       'Given such a list `nums` (possibly empty) and an integer `target`, return the index of `target`, or '
       '`-1` if absent. Aim for O(log n).',
       'search_rotated', ['nums', 'target'],
       '''
def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
''',
       [[[4, 5, 6, 7, 0, 1, 2], 0], [[4, 5, 6, 7, 0, 1, 2], 3], [[1], 1], [[1], 0], [[], 4], [[1, 3], 3],
        [[5, 1, 3], 5], [[1, 2, 3, 4, 5], 4]]),

    _p('srt-first-last-position', 'First and Last Position', 'Medium', SRT, 'Binary search / Bounds',
       'Given a list `nums` of integers sorted in non-decreasing order (duplicates allowed, may be empty) and an '
       'integer `target`, return `[first, last]`: the first and last indices at which `target` occurs. '
       'If `target` does not occur return `[-1, -1]`. Aim for O(log n).',
       'search_range', ['nums', 'target'],
       '''
def search_range(nums, target):
    def lower(x):
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo
    first = lower(target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, lower(target + 1) - 1]
''',
       [[[5, 7, 7, 8, 8, 10], 8], [[5, 7, 7, 8, 8, 10], 6], [[], 0], [[2], 2], [[2, 2, 2, 2], 2], [[1, 2, 3], 3],
        [[-3, -3, -1, 0], -3]]),

    _p('srt-kth-largest', 'Kth Largest Element', 'Medium', SRT, 'Selection / Heap',
       'Given a non-empty list `nums` of integers and an integer `k` with `1 <= k <= len(nums)`, return the k-th '
       'largest element when the list is ordered descending. Duplicates count separately: in `[3, 3, 2]` the '
       '2nd largest is `3`.',
       'kth_largest', ['nums', 'k'],
       '''
def kth_largest(nums, k):
    return sorted(nums, reverse=True)[k - 1]
''',
       [[[3, 2, 1, 5, 6, 4], 2], [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], [[1], 1], [[3, 3, 2], 2], [[-1, -5, -3], 3],
        [[7, 7, 7], 3], [[9, 1, 8, 2, 7, 3], 6]]),

    _p('srt-merge-intervals', 'Merge Intervals', 'Medium', SRT, 'Sorting / Intervals',
       'Given a list `intervals` of `[start, end]` pairs with `start <= end` (unsorted, possibly empty), merge all '
       'overlapping intervals and return the resulting list sorted by start. Intervals that merely touch, '
       'like `[1, 4]` and `[4, 5]`, count as overlapping and merge into `[1, 5]`.',
       'merge_intervals', ['intervals'],
       '''
def merge_intervals(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
''',
       [[[]], [[[1, 3]]], [[[1, 3], [2, 6], [8, 10], [15, 18]]], [[[1, 4], [4, 5]]], [[[5, 6], [1, 2], [3, 4]]],
        [[[1, 10], [2, 3], [4, 5]]], [[[-5, -1], [-3, 2], [2, 2]]]]),

    _p('srt-sort-by-frequency', 'Sort by Frequency', 'Medium', SRT, 'Custom sort key / Counting',
       'Given a list `nums` of integers, return a new list in which the elements are ordered by how often they '
       'occur, most frequent first; values with the same frequency are ordered by value ascending. All copies of '
       'a value stay together. Example: `[1, 1, 2, 2, 2, 3]` gives `[2, 2, 2, 1, 1, 3]`.',
       'sort_by_frequency', ['nums'],
       '''
def sort_by_frequency(nums):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    return sorted(nums, key=lambda x: (-freq[x], x))
''',
       [[[]], [[5]], [[1, 1, 2, 2, 2, 3]], [[4, 3, 4, 3, 1]], [[-1, -1, 0, 0, 7]], [[9, 8, 7, 6]],
        [[2, 3, 2, 3, 3, 1, 1, 1]]]),

    _p('srt-find-peak', 'Find the First Peak', 'Medium', SRT, 'Scanning / Binary search',
       'An index `i` is a peak if `nums[i]` is strictly greater than both of its neighbours; the outside of the '
       'list counts as negative infinity, so the first and last elements only compare with one neighbour (and a '
       'single-element list is a peak). Given a list `nums` of integers, return the smallest peak index, or `-1` '
       'if there is no peak (for example for an empty list or `[2, 2]`).',
       'first_peak', ['nums'],
       '''
def first_peak(nums):
    n = len(nums)
    for i in range(n):
        left = nums[i - 1] if i > 0 else None
        right = nums[i + 1] if i < n - 1 else None
        if (left is None or nums[i] > left) and (right is None or nums[i] > right):
            return i
    return -1
''',
       [[[]], [[5]], [[1, 2, 3, 1]], [[1, 2, 1, 3, 5, 6, 4]], [[3, 2, 1]], [[1, 2, 3]], [[2, 2]], [[1, 3, 3, 2, 5, 1]]]),

    _p('srt-find-min-rotated', 'Minimum in Rotated Sorted Array', 'Medium', SRT, 'Binary search / Rotation',
       'Given a non-empty list `nums` of distinct integers that was sorted ascending and then rotated at an unknown '
       'pivot (it may also be unrotated), return its minimum element in O(log n) time.',
       'find_min', ['nums'],
       '''
def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]
''',
       [[[3, 4, 5, 1, 2]], [[4, 5, 6, 7, 0, 1, 2]], [[11, 13, 15, 17]], [[1]], [[2, 1]], [[-3, -2, -1, -9, -8]],
        [[5, 6, 7, 8, 9, 10, 1, 2, 3, 4]]]),

    _p('srt-largest-number', 'Largest Number from Concatenation', 'Medium', SRT, 'Custom comparator',
       'Given a non-empty list `nums` of non-negative integers, arrange them so that their concatenation forms '
       'the largest possible number and return it as a string. If the result would consist only of zeros '
       'return `"0"`. Example: `[3, 30, 34, 5, 9]` gives `"9534330"`.',
       'largest_number', ['nums'],
       '''
def largest_number(nums):
    from functools import cmp_to_key
    strs = [str(x) for x in nums]
    strs.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else (1 if a + b < b + a else 0)))
    result = ''.join(strs)
    return '0' if result[0] == '0' else result
''',
       [[[10, 2]], [[3, 30, 34, 5, 9]], [[0, 0]], [[1]], [[0]], [[824, 8247]], [[12, 121]], [[20, 1]]]),

    _p('srt-min-meeting-rooms', 'Minimum Meeting Rooms', 'Medium', SRT, 'Sorting / Sweep line',
       'Given a list `intervals` of `[start, end]` meeting times with `start < end` (possibly empty), return the '
       'minimum number of rooms needed so that no two meetings in the same room overlap. Meetings are half-open: '
       'a meeting ending at time `t` does not conflict with one starting at `t`.',
       'min_rooms', ['intervals'],
       '''
def min_rooms(intervals):
    starts = sorted(s for s, _ in intervals)
    ends = sorted(e for _, e in intervals)
    rooms = best = 0
    j = 0
    for s in starts:
        while ends[j] <= s:
            j += 1
            rooms -= 1
        rooms += 1
        best = max(best, rooms)
    return best
''',
       [[[]], [[[1, 2]]], [[[0, 30], [5, 10], [15, 20]]], [[[7, 10], [2, 4]]], [[[1, 5], [5, 9], [9, 12]]],
        [[[1, 10], [2, 10], [3, 10], [10, 11]]], [[[0, 5], [1, 6], [2, 7], [3, 4]]]]),

    _p('srt-count-inversions', 'Count Inversions', 'Hard', SRT, 'Merge sort',
       'An inversion is a pair of indices `i < j` with `nums[i] > nums[j]`. Given a list `nums` of integers '
       '(possibly empty, with duplicates), return the total number of inversions. Equal values do not form an '
       'inversion. An O(n log n) merge-sort based solution is expected, though tests are small.',
       'count_inversions', ['nums'],
       '''
def count_inversions(nums):
    def sort(a):
        if len(a) <= 1:
            return a, 0
        mid = len(a) // 2
        left, x = sort(a[:mid])
        right, y = sort(a[mid:])
        merged, cnt = [], x + y
        i = j = 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                merged.append(left[i])
                i += 1
            else:
                merged.append(right[j])
                j += 1
                cnt += len(left) - i
        merged.extend(left[i:])
        merged.extend(right[j:])
        return merged, cnt
    return sort(list(nums))[1]
''',
       [[[]], [[1]], [[1, 2, 3, 4]], [[4, 3, 2, 1]], [[2, 4, 1, 3, 5]], [[3, 3, 3]], [[5, 1, 5, 1, 5, 1]],
        [[-1, -3, 2, -2, 0]]]),

    _p('srt-twice-median-two-sorted', 'Median of Two Sorted Lists (Doubled)', 'Hard', SRT, 'Binary search / Partition',
       'Given two lists of integers `a` and `b`, each sorted ascending (one may be empty but not both), consider '
       'all elements of both together. Return TWICE their median as an integer: if the total count is odd the '
       'median is the middle element so return `2 * middle`; if even return the sum of the two middle elements. '
       'An O(log(min(m, n))) partition solution is the classic approach.',
       'twice_median', ['a', 'b'],
       '''
def twice_median(a, b):
    merged = sorted(a + b)
    n = len(merged)
    if n % 2:
        return 2 * merged[n // 2]
    return merged[n // 2 - 1] + merged[n // 2]
''',
       [[[1, 3], [2]], [[1, 2], [3, 4]], [[], [5]], [[0, 0], [0, 0]], [[], [2, 3]], [[-5, -3, -1], [-4, 10]],
        [[1, 2, 3, 4, 5], [100]]]),

    _p('srt-count-smaller-after', 'Count Smaller Elements to the Right', 'Hard', SRT, 'Merge sort / BIT',
       'Given a list `nums` of integers, return a list `counts` of the same length where `counts[i]` is the '
       'number of indices `j > i` with `nums[j] < nums[i]` (strictly smaller). For an empty list return `[]`.',
       'count_smaller', ['nums'],
       '''
def count_smaller(nums):
    n = len(nums)
    counts = [0] * n
    idx = list(range(n))

    def sort(lo, hi):
        if hi - lo <= 1:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        merged = []
        i, j = lo, mid
        while i < mid or j < hi:
            if j >= hi or (i < mid and nums[idx[i]] <= nums[idx[j]]):
                counts[idx[i]] += j - mid
                merged.append(idx[i])
                i += 1
            else:
                merged.append(idx[j])
                j += 1
        idx[lo:hi] = merged

    sort(0, n)
    return counts
''',
       [[[]], [[7]], [[5, 2, 6, 1]], [[-1, -1]], [[3, 3, 3]], [[1, 2, 3, 4]], [[4, 3, 2, 1]], [[2, 0, 1, 0, 2]]]),

    _p('srt-split-array-largest-sum', 'Split Array Largest Sum', 'Hard', SRT, 'Binary search on answer',
       'Given a non-empty list `nums` of positive integers and an integer `k` with `1 <= k <= len(nums)`, split '
       '`nums` into exactly `k` non-empty contiguous subarrays so that the largest subarray sum is as small as '
       'possible. Return that minimised largest sum.',
       'split_array', ['nums', 'k'],
       '''
def split_array(nums, k):
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        parts, cur = 1, 0
        for x in nums:
            if cur + x > mid:
                parts += 1
                cur = x
            else:
                cur += x
        if parts <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
''',
       [[[7, 2, 5, 10, 8], 2], [[1, 2, 3, 4, 5], 2], [[5], 1], [[1, 4, 4], 3], [[1, 2, 3, 4, 5], 1],
        [[10, 5, 13, 4, 8, 4, 5, 11, 14, 9, 16, 10, 20, 8], 8], [[2, 3, 1, 2, 4, 3], 5]]),
]
