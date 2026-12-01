"""Python Basics (25) + Strings (30) practice problems."""


def P(id, title, difficulty, category, topic, description, fn, params, solution, tests):
    return {
        'id': id, 'title': title, 'difficulty': difficulty, 'category': category,
        'topic': topic, 'description': description, 'fn': fn, 'params': params,
        'solution': solution.lstrip('\n'), 'tests': tests,
    }


B = 'Python Basics'
S = 'Strings'

PROBLEMS = [
    # ------------------------------------------------------------------ Python Basics (Easy 11)
    P('bas-sum-of-digits', 'Sum of Digits', 'Easy', B, 'Loops / Numbers',
      "Given a non-negative integer `n`, return the sum of its decimal digits as an `int`.",
      'sum_of_digits', ['n'], r'''
def sum_of_digits(n):
    return sum(int(c) for c in str(n))
''', [[0], [7], [123], [9999], [100200], [987654321]]),

    P('bas-leap-year', 'Leap Year', 'Easy', B, 'Conditions',
      "Given a positive integer `year`, return `True` if it is a leap year in the Gregorian calendar, else `False`. A year is a leap year if it is divisible by 4, except years divisible by 100 are not leap years unless they are also divisible by 400.",
      'is_leap_year', ['year'], r'''
def is_leap_year(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
''', [[4], [1900], [2000], [2023], [2024], [2100], [1600]]),

    P('bas-grade-calculator', 'Grade Calculator', 'Easy', B, 'Conditions',
      "Given an integer `score` between 0 and 100 inclusive, return the letter grade as a `str`: `'A'` for 90-100, `'B'` for 80-89, `'C'` for 70-79, `'D'` for 60-69, and `'F'` for anything below 60.",
      'letter_grade', ['score'], r'''
def letter_grade(score):
    if score >= 90:
        return 'A'
    if score >= 80:
        return 'B'
    if score >= 70:
        return 'C'
    if score >= 60:
        return 'D'
    return 'F'
''', [[100], [90], [89], [75], [60], [59], [0]]),

    P('bas-count-evens', 'Count Even Numbers', 'Easy', B, 'Loops / Lists',
      "Given a list of integers `nums` (possibly empty, possibly containing negatives), return how many of them are even. Zero counts as even.",
      'count_evens', ['nums'], r'''
def count_evens(nums):
    c = 0
    for x in nums:
        if x % 2 == 0:
            c += 1
    return c
''', [[[]], [[3]], [[2, 4, 6]], [[-2, -3, 0, 7]], [[1, 1, 2, 2, 1000000]]]),

    P('bas-min-max', 'Find Min and Max', 'Easy', B, 'Loops / Lists',
      "Given a non-empty list of integers `nums`, return a list `[smallest, largest]`. Do not use the built-in `min` or `max`.",
      'find_min_max', ['nums'], r'''
def find_min_max(nums):
    lo = hi = nums[0]
    for x in nums:
        if x < lo:
            lo = x
        if x > hi:
            hi = x
    return [lo, hi]
''', [[[5]], [[3, 1, 2]], [[-5, -1, -9]], [[4, 4, 4]], [[10, -10, 0, 1000000, -1000000]]]),

    P('bas-reverse-number', 'Reverse a Number', 'Easy', B, 'Digit tricks',
      "Given a non-negative integer `n`, return the integer formed by reversing its decimal digits. Trailing zeros of `n` become leading zeros and vanish, e.g. `1200` becomes `21`.",
      'reverse_number', ['n'], r'''
def reverse_number(n):
    r = 0
    while n > 0:
        r = r * 10 + n % 10
        n //= 10
    return r
''', [[0], [5], [123], [1200], [1000000], [9876543210]]),

    P('bas-factorial', 'Factorial', 'Easy', B, 'Loops / Numbers',
      "Given an integer `n` with `0 <= n <= 18`, return `n!` (the product of all integers from 1 to `n`). By definition `0! = 1`.",
      'factorial', ['n'], r'''
def factorial(n):
    r = 1
    for i in range(2, n + 1):
        r *= i
    return r
''', [[0], [1], [5], [10], [15], [18]]),

    P('bas-count-multiples', 'Count Multiples of A or B', 'Easy', B, 'Loops / Conditions',
      "Given integers `n >= 0`, `a >= 1` and `b >= 1`, return how many integers in the range `1..n` (inclusive) are divisible by `a` or by `b` (numbers divisible by both are counted once).",
      'count_multiples', ['n', 'a', 'b'], r'''
def count_multiples(n, a, b):
    return sum(1 for i in range(1, n + 1) if i % a == 0 or i % b == 0)
''', [[10, 3, 5], [0, 2, 3], [1, 1, 1], [100, 7, 7], [1000, 6, 10], [15, 20, 30]]),

    P('bas-is-prime', 'Is Prime', 'Easy', B, 'Numbers / Loops',
      "Given an integer `n >= 0`, return `True` if `n` is a prime number, otherwise `False`. Note that `0` and `1` are not prime.",
      'is_prime', ['n'], r'''
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
''', [[0], [1], [2], [17], [25], [97], [7919], [1000003]]),

    P('bas-triangle-type', 'Triangle Type', 'Easy', B, 'Conditions',
      "Given three integers `a`, `b`, `c` (side lengths), return a `str`: `'invalid'` if any side is `<= 0` or the sides cannot form a triangle (the two shorter sides must sum to strictly more than the longest side), otherwise `'equilateral'` (all equal), `'isosceles'` (exactly two equal) or `'scalene'` (all different).",
      'triangle_type', ['a', 'b', 'c'], r'''
def triangle_type(a, b, c):
    x, y, z = sorted([a, b, c])
    if x <= 0 or x + y <= z:
        return 'invalid'
    if x == z:
        return 'equilateral'
    if x == y or y == z:
        return 'isosceles'
    return 'scalene'
''', [[3, 3, 3], [3, 3, 5], [3, 4, 5], [1, 2, 3], [0, 1, 1], [-1, 2, 2], [7, 10, 5]]),

    P('bas-fibonacci', 'Nth Fibonacci Number', 'Easy', B, 'Loops / Numbers',
      "Given an integer `n` with `0 <= n <= 70`, return the `n`-th Fibonacci number where `F(0) = 0`, `F(1) = 1` and `F(n) = F(n-1) + F(n-2)`.",
      'fibonacci', ['n'], r'''
def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
''', [[0], [1], [2], [10], [30], [70]]),

    # ------------------------------------------------------------------ Python Basics (Medium 10)
    P('bas-second-largest', 'Second Largest Distinct', 'Medium', B, 'Lists / Loops',
      "Given a list of integers `nums`, return the second largest DISTINCT value. If the list has fewer than two distinct values, return `-1`. (For `[9, 9, 8]` the answer is `8`.)",
      'second_largest', ['nums'], r'''
def second_largest(nums):
    first = second = None
    for x in nums:
        if first is None or x > first:
            if first is not None:
                second = first
            first = x
        elif x != first and (second is None or x > second):
            second = x
    return -1 if second is None else second
''', [[[]], [[5]], [[5, 5]], [[1, 2]], [[3, 1, 4, 4, 2]], [[-1, -5, -3]], [[9, 9, 8, 8]]]),

    P('bas-collatz-steps', 'Collatz Steps', 'Medium', B, 'Loops / Numbers',
      "Given a positive integer `n`, repeatedly apply: if `n` is even, `n = n // 2`; otherwise `n = 3 * n + 1`. Return the number of steps needed to reach `1` (so `1` needs `0` steps).",
      'collatz_steps', ['n'], r'''
def collatz_steps(n):
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps
''', [[1], [2], [3], [6], [27], [97]]),

    P('bas-armstrong-numbers', 'Armstrong Numbers in Range', 'Medium', B, 'Digit tricks',
      "An Armstrong number equals the sum of its digits each raised to the power of the number of digits (e.g. `153 = 1^3 + 5^3 + 3^3`; every single-digit number, including `0`, qualifies). Given integers `lo` and `hi` with `0 <= lo <= hi`, return an ascending list of all Armstrong numbers in `[lo, hi]` inclusive.",
      'armstrong_numbers', ['lo', 'hi'], r'''
def armstrong_numbers(lo, hi):
    out = []
    for n in range(lo, hi + 1):
        s = str(n)
        if sum(int(c) ** len(s) for c in s) == n:
            out.append(n)
    return out
''', [[0, 9], [100, 200], [1, 1000], [10, 99], [150, 153], [154, 369], [9474, 9475]]),

    P('bas-gcd-lcm', 'GCD and LCM', 'Medium', B, 'Numbers / Loops',
      "Given two positive integers `a` and `b`, return a list `[gcd, lcm]` with their greatest common divisor and least common multiple.",
      'gcd_lcm', ['a', 'b'], r'''
def gcd_lcm(a, b):
    x, y = a, b
    while y:
        x, y = y, x % y
    return [x, a // x * b]
''', [[12, 18], [7, 13], [1, 1], [100, 10], [17, 17], [123456, 7890]]),

    P('bas-roman-numeral', 'Integer to Roman Numeral', 'Medium', B, 'Numbers / Strings',
      "Given an integer `n` with `1 <= n <= 3999`, return its Roman numeral as an uppercase `str` using standard subtractive notation (`4 -> 'IV'`, `9 -> 'IX'`, `40 -> 'XL'`, `90 -> 'XC'`, `400 -> 'CD'`, `900 -> 'CM'`).",
      'to_roman', ['n'], r'''
def to_roman(n):
    table = [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'),
             (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]
    out = ''
    for v, s in table:
        while n >= v:
            out += s
            n -= v
    return out
''', [[1], [4], [9], [58], [444], [1994], [3999]]),

    P('bas-right-triangle-pattern', 'Right-Aligned Star Triangle', 'Medium', B, 'Loops / Patterns',
      "Given an integer `n >= 0`, return a list of `n` strings. The `i`-th string (1-indexed) consists of `n - i` spaces followed by `i` asterisks `*`, so the stars form a right-aligned triangle. For `n = 0` return an empty list.",
      'right_triangle', ['n'], r'''
def right_triangle(n):
    return [' ' * (n - i) + '*' * i for i in range(1, n + 1)]
''', [[0], [1], [2], [3], [5]]),

    P('bas-prime-factors', 'Prime Factorization', 'Medium', B, 'Numbers / Loops',
      "Given an integer `n >= 2`, return the list of its prime factors in ascending order, repeated according to multiplicity. For example `12 -> [2, 2, 3]`.",
      'prime_factors', ['n'], r'''
def prime_factors(n):
    out = []
    d = 2
    while d * d <= n:
        while n % d == 0:
            out.append(d)
            n //= d
        d += 1
    if n > 1:
        out.append(n)
    return out
''', [[2], [12], [97], [360], [1024], [600851475143]]),

    P('bas-perfect-numbers', 'Perfect Numbers Below N', 'Medium', B, 'Numbers / Loops',
      "A perfect number equals the sum of its proper divisors (divisors excluding itself), e.g. `28 = 1 + 2 + 4 + 7 + 14`. Given an integer `n` with `1 <= n <= 5000`, return an ascending list of all perfect numbers strictly less than `n`.",
      'perfect_numbers_below', ['n'], r'''
def perfect_numbers_below(n):
    out = []
    for k in range(2, n):
        if sum(d for d in range(1, k // 2 + 1) if k % d == 0) == k:
            out.append(k)
    return out
''', [[1], [7], [29], [30], [500], [1000]]),

    P('bas-to-base', 'Convert to Base', 'Medium', B, 'Numbers / Strings',
      "Given a non-negative integer `n` and an integer `base` with `2 <= base <= 16`, return the representation of `n` in that base as a `str` using digits `0-9` and UPPERCASE letters `A-F`, with no leading zeros (`0` is `'0'`).",
      'to_base', ['n', 'base'], r'''
def to_base(n, base):
    if n == 0:
        return '0'
    digits = '0123456789ABCDEF'
    out = ''
    while n > 0:
        out = digits[n % base] + out
        n //= base
    return out
''', [[0, 2], [255, 16], [255, 2], [10, 10], [12345, 7], [100, 16], [1000000, 8]]),

    P('bas-happy-number', 'Happy Number', 'Medium', B, 'Loops / Digit tricks',
      "Start with a positive integer `n` and repeatedly replace it by the sum of the squares of its digits. If this process reaches `1` the number is happy (return `True`); if it falls into a cycle that never reaches `1`, return `False`.",
      'is_happy', ['n'], r'''
def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(c) ** 2 for c in str(n))
    return n == 1
''', [[1], [2], [7], [19], [4], [100], [116]]),

    # ------------------------------------------------------------------ Python Basics (Hard 4)
    P('bas-look-and-say', 'Look-and-Say Sequence', 'Hard', B, 'Loops / Strings',
      "The look-and-say sequence starts with `'1'`; each next term describes the previous one by counting runs of equal digits: `'1' -> '11' -> '21' -> '1211' -> '111221'`. Given `n >= 1` (at most 20), return the `n`-th term as a `str` (term 1 is `'1'`).",
      'look_and_say', ['n'], r'''
def look_and_say(n):
    s = '1'
    for _ in range(n - 1):
        out = []
        i = 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]:
                j += 1
            out.append(str(j - i) + s[i])
            i = j
        s = ''.join(out)
    return s
''', [[1], [2], [3], [5], [8], [12]]),

    P('bas-number-to-words', 'Number to English Words', 'Hard', B, 'Numbers / Strings',
      "Given an integer `n` with `0 <= n <= 999999`, return its English name in lowercase. Tens and ones from 21 to 99 are joined with a hyphen (`'twenty-one'`), words are separated by single spaces, and the word `and` is never used. Examples: `0 -> 'zero'`, `100 -> 'one hundred'`, `1000 -> 'one thousand'`, `123456 -> 'one hundred twenty-three thousand four hundred fifty-six'`.",
      'number_to_words', ['n'], r'''
def number_to_words(n):
    ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
            'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
            'eighteen', 'nineteen']
    tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

    def below_thousand(k):
        parts = []
        if k >= 100:
            parts.append(ones[k // 100] + ' hundred')
            k %= 100
        if k >= 20:
            w = tens[k // 10]
            if k % 10:
                w += '-' + ones[k % 10]
            parts.append(w)
        elif k > 0:
            parts.append(ones[k])
        return ' '.join(parts)

    if n == 0:
        return 'zero'
    parts = []
    if n >= 1000:
        parts.append(below_thousand(n // 1000) + ' thousand')
    if n % 1000:
        parts.append(below_thousand(n % 1000))
    return ' '.join(parts)
''', [[0], [13], [40], [101], [1000], [100000], [999999]]),

    P('bas-consecutive-sum-ways', 'Sums of Consecutive Integers', 'Hard', B, 'Math / Loops',
      "Given a positive integer `n` (at most 1,000,000), return in how many ways `n` can be written as a sum of two or more consecutive positive integers. For example `15 = 7 + 8 = 4 + 5 + 6 = 1 + 2 + 3 + 4 + 5` gives `3`.",
      'consecutive_sum_ways', ['n'], r'''
def consecutive_sum_ways(n):
    count = 0
    k = 2
    while k * (k + 1) // 2 <= n:
        rest = n - k * (k - 1) // 2
        if rest % k == 0:
            count += 1
        k += 1
    return count
''', [[1], [3], [9], [15], [45], [100], [1000000]]),

    P('bas-next-palindrome', 'Next Palindrome Number', 'Hard', B, 'Digit tricks',
      "Given a non-negative integer `n` (at most 10^12), return the smallest palindromic number that is STRICTLY greater than `n`. A palindromic number reads the same forwards and backwards in decimal (e.g. `121`). Examples: `9 -> 11`, `123 -> 131`, `99 -> 101`.",
      'next_palindrome', ['n'], r'''
def next_palindrome(n):
    s = str(n)
    L = len(s)
    if set(s) == {'9'}:
        return n + 2

    def build(h):
        return int(h + (h[:-1] if L % 2 else h)[::-1])

    half = s[:(L + 1) // 2]
    c = build(half)
    if c > n:
        return c
    return build(str(int(half) + 1))
''', [[0], [9], [99], [123], [1991], [12921], [999999], [123456789012]]),

    # ------------------------------------------------------------------ Strings (Easy 13)
    P('str-count-vowels', 'Count Vowels', 'Easy', S, 'Iteration',
      "Given a string `s`, return the number of vowels in it. Vowels are `a, e, i, o, u` in either upper or lower case; `y` is not a vowel.",
      'count_vowels', ['s'], r'''
def count_vowels(s):
    return sum(1 for c in s.lower() if c in 'aeiou')
''', [[''], ['xyz'], ['hello'], ['AEIOU'], ['Programming Language'], ['aAeEiIoOuU!!']]),

    P('str-is-anagram', 'Valid Anagram', 'Easy', S, 'Counter / frequency',
      "Given two strings `a` and `b`, return `True` if they are anagrams of each other, ignoring case and ignoring space characters (all other characters, including punctuation and digits, count). Return `False` otherwise.",
      'is_anagram', ['a', 'b'], r'''
def is_anagram(a, b):
    def norm(s):
        return sorted(s.lower().replace(' ', ''))
    return norm(a) == norm(b)
''', [['listen', 'silent'], ['Dormitory', 'dirty room'], ['abc', 'abd'], ['', ''], ['a', 'aa'], ['Astronomer', 'Moon starer'], ['aab', 'abb']]),

    P('str-caesar-cipher', 'Caesar Cipher', 'Easy', S, 'Encoding',
      "Given a string `s` and an integer `shift` (may be negative or larger than 26), shift every ASCII letter forward by `shift` positions in the alphabet, wrapping around. Case is preserved and all non-letter characters stay unchanged. Return the resulting string.",
      'caesar_cipher', ['s', 'shift'], r'''
def caesar_cipher(s, shift):
    out = []
    for c in s:
        if 'a' <= c <= 'z':
            out.append(chr((ord(c) - 97 + shift) % 26 + 97))
        elif 'A' <= c <= 'Z':
            out.append(chr((ord(c) - 65 + shift) % 26 + 65))
        else:
            out.append(c)
    return ''.join(out)
''', [['abc', 1], ['xyz', 3], ['Hello, World!', 5], ['abc', -1], ['', 4], ['Zebra', 52], ['Attack at Dawn', -29]]),

    P('str-longest-common-prefix', 'Longest Common Prefix', 'Easy', S, 'Iteration',
      "Given a list of strings `strs`, return the longest string that is a prefix of every string in the list. If the list is empty or there is no common prefix, return the empty string `''`.",
      'longest_common_prefix', ['strs'], r'''
def longest_common_prefix(strs):
    if not strs:
        return ''
    prefix = strs[0]
    for s in strs[1:]:
        while not s.startswith(prefix):
            prefix = prefix[:-1]
    return prefix
''', [[[]], [['flower', 'flow', 'flight']], [['dog', 'car']], [['solo']], [['same', 'same']], [['', 'abc']], [['interview', 'internet', 'interval', 'internal']]]),

    P('str-title-case', 'Title Case', 'Easy', S, 'String methods',
      "Given a string `s`, split it on single space characters (so consecutive spaces are preserved), make the first character of every word uppercase and the rest lowercase, and join the words back with single spaces. Characters that are not letters are unaffected by case changes. Return the resulting string.",
      'title_case', ['s'], r'''
def title_case(s):
    return ' '.join(w[:1].upper() + w[1:].lower() for w in s.split(' '))
''', [['hello world'], ['PYTHON is FUN'], [''], ['a'], ['  spaced   out '], ['3rd place winner']]),

    P('str-first-unique-char', 'First Unique Character', 'Easy', S, 'Counter / frequency',
      "Given a string `s`, return the index of the first character that appears exactly once in `s`. If there is no such character, return `-1`.",
      'first_unique_char', ['s'], r'''
def first_unique_char(s):
    for i, c in enumerate(s):
        if s.count(c) == 1:
            return i
    return -1
''', [[''], ['a'], ['leetcode'], ['loveleetcode'], ['aabb'], ['abcabcd']]),

    P('str-is-pangram', 'Pangram Check', 'Easy', S, 'Sets / alphabet',
      "Given a string `s`, return `True` if it contains every letter of the English alphabet `a-z` at least once (case-insensitive, other characters ignored), otherwise `False`.",
      'is_pangram', ['s'], r'''
def is_pangram(s):
    return set('abcdefghijklmnopqrstuvwxyz') <= set(s.lower())
''', [[''], ['The quick brown fox jumps over the lazy dog'], ['abcdefghijklmnopqrstuvwxy'], ['Pack my box with five dozen liquor jugs!'], ['Hello World'], ['abcdefghijklmnopqrstuvwxyz']]),

    P('str-most-common-char', 'Most Common Character', 'Easy', S, 'Counter / frequency',
      "Given a string `s`, return the character that occurs most often (case-sensitive; spaces and punctuation count as characters). If several characters tie, return the one with the smallest character code (the one that sorts first). For an empty string return `''`.",
      'most_common_char', ['s'], r'''
def most_common_char(s):
    if not s:
        return ''
    counts = {}
    for c in s:
        counts[c] = counts.get(c, 0) + 1
    best = max(counts.values())
    return min(c for c in counts if counts[c] == best)
''', [[''], ['a'], ['hello'], ['aabbcc'], ['Mississippi'], ['  a b  ']]),

    P('str-is-rotation', 'String Rotation', 'Easy', S, 'Strings / logic',
      "Given two strings `s` and `t`, return `True` if `t` can be obtained by rotating `s` (moving some number of characters, possibly zero, from the front to the back), otherwise `False`. For example `'abcd'` rotated by 3 is `'dabc'`... wait, by moving the first 3 characters to the back you get `'dabc'`.",
      'is_rotation', ['s', 't'], r'''
def is_rotation(s, t):
    return len(s) == len(t) and t in s + s
''', [['waterbottle', 'erbottlewat'], ['abc', 'acb'], ['', ''], ['a', 'a'], ['abc', 'abcd'], ['aab', 'aba'], ['abcd', 'cdab']]),

    P('str-reverse-words', 'Reverse Words in a Sentence', 'Easy', S, 'Split / join',
      "Given a string `s`, split it on whitespace (ignoring leading, trailing and repeated whitespace), reverse the order of the words, and return them joined by single spaces. An empty or all-whitespace string returns `''`.",
      'reverse_words', ['s'], r'''
def reverse_words(s):
    return ' '.join(reversed(s.split()))
''', [['the sky is blue'], ['  hello   world  '], [''], ['single'], ['a b c d'], ['one  two   three']]),

    P('str-count-substring', 'Count Overlapping Substring', 'Easy', S, 'Iteration',
      "Given a string `s` and a non-empty string `sub`, return how many times `sub` occurs in `s`, counting overlapping occurrences (`'aaaa'` contains `'aa'` 3 times).",
      'count_substring', ['s', 'sub'], r'''
def count_substring(s, sub):
    count = 0
    for i in range(len(s) - len(sub) + 1):
        if s[i:i + len(sub)] == sub:
            count += 1
    return count
''', [['aaaa', 'aa'], ['hello', 'l'], ['abababa', 'aba'], ['abc', 'd'], ['', 'a'], ['mississippi', 'issi'], ['aaa', 'aaaa']]),

    P('str-longest-word', 'Longest Word', 'Easy', S, 'Split / max',
      "Given a string `s`, split it on whitespace and return the longest word (punctuation counts as part of a word). If several words share the maximum length, return the first one. If there are no words, return `''`.",
      'longest_word', ['s'], r'''
def longest_word(s):
    best = ''
    for w in s.split():
        if len(w) > len(best):
            best = w
    return best
''', [[''], ['a bb ccc'], ['one two six'], ['  leading and trailing  '], ['I love programming in Python'], ['hi! hey']]),

    P('str-compress-rle', 'Run-Length Encoding', 'Easy', S, 'Compression',
      "Given a string `s` of letters, compress it by replacing every maximal run of the same character with that character followed by the run length, e.g. `'aaabbc' -> 'a3b2c1'`. The count is always written, even when it is 1. An empty string returns `''`.",
      'compress_rle', ['s'], r'''
def compress_rle(s):
    out = []
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + str(j - i))
        i = j
    return ''.join(out)
''', [[''], ['a'], ['aaabbc'], ['abc'], ['zzzzzzzzzzzz'], ['aabbaa'], ['AAaa']]),

    # ------------------------------------------------------------------ Strings (Medium 12)
    P('str-decompress-rle', 'Decode Run-Length Encoding', 'Medium', S, 'Compression',
      "Given an encoded string `s` made of a letter immediately followed by a positive decimal count (the count may have several digits), e.g. `'a3b2c1'`, return the decoded string (`'aaabbc'`). Letters are never digits. An empty string decodes to `''`.",
      'decompress_rle', ['s'], r'''
def decompress_rle(s):
    out = []
    i = 0
    while i < len(s):
        ch = s[i]
        i += 1
        j = i
        while j < len(s) and s[j].isdigit():
            j += 1
        out.append(ch * int(s[i:j]))
        i = j
    return ''.join(out)
''', [[''], ['a3b2c1'], ['z12'], ['a1b1'], ['x10y2'], ['A2a2']]),

    P('str-group-anagrams', 'Group Anagrams', 'Medium', S, 'Hashing / sorting',
      "Given a list of strings `words`, group the words that are anagrams of each other (exact, case-sensitive letters; duplicate words are kept). Return a list of groups (each a list of strings). Inside each group the words must be sorted ascending, and the groups themselves must be sorted ascending as lists (compare group by group, element by element). An empty input returns `[]`.",
      'group_anagrams', ['words'], r'''
def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault(''.join(sorted(w)), []).append(w)
    return sorted(sorted(g) for g in groups.values())
''', [[[]], [['a']], [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], [['abc', 'bca', 'cab', 'abc']], [['', '', '']], [['listen', 'silent', 'enlist', 'google', 'gogole', 'cat']]]),

    P('str-longest-palindromic-substring', 'Longest Palindromic Substring', 'Medium', S, 'Expand around center',
      "Given a string `s`, return its longest palindromic substring. If several have the same maximum length, return the one that starts earliest. For an empty string return `''`.",
      'longest_palindrome', ['s'], r'''
def longest_palindrome(s):
    best = ''
    n = len(s)
    for c in range(2 * n - 1):
        l, r = c // 2, c // 2 + c % 2
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1
            r += 1
        cand = s[l + 1:r]
        if len(cand) > len(best):
            best = cand
        elif len(cand) == len(best) and cand and s.find(cand) < s.find(best):
            best = cand
    return best
''', [[''], ['a'], ['babad'], ['cbbd'], ['abcde'], ['forgeeksskeegfor'], ['aacabdkacaa']]),

    P('str-sum-embedded-numbers', 'Sum of Embedded Numbers', 'Medium', S, 'Parsing',
      "Given a string `s` containing letters, spaces, symbols and digits, find every maximal run of consecutive digits, interpret each run as a non-negative integer (leading zeros allowed, `'007'` is `7`) and return the sum of all those integers. If there are no digits return `0`.",
      'sum_embedded_numbers', ['s'], r'''
def sum_embedded_numbers(s):
    total = 0
    cur = ''
    for c in s + ' ':
        if c in '0123456789':
            cur += c
        else:
            if cur:
                total += int(cur)
            cur = ''
    return total
''', [[''], ['abc'], ['a1b2c3'], ['12apples and 30 oranges'], ['007bond'], ['x99y100z'], ['1000000']]),

    P('str-word-frequency', 'Word Frequency Ranking', 'Medium', S, 'Counter / sorting',
      "Given a string `text`, convert it to lowercase and split it on whitespace (punctuation is NOT stripped). Return a list of `[word, count]` pairs for the distinct words, ordered by count descending and, for equal counts, by word ascending (alphabetically). An empty text returns `[]`.",
      'word_frequency', ['text'], r'''
def word_frequency(text):
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return [[w, c] for w, c in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
''', [[''], ['a'], ['the cat and the hat and the bat'], ['Apple apple APPLE banana'], ['  x  y  x '], ['b a b a c']]),

    P('str-longest-unique-substring', 'Longest Substring Without Repeats', 'Medium', S, 'Sliding window',
      "Given a string `s`, return the length of the longest substring that contains no repeated character. An empty string gives `0`.",
      'longest_unique_substring', ['s'], r'''
def longest_unique_substring(s):
    last = {}
    start = best = 0
    for i, c in enumerate(s):
        if c in last and last[c] >= start:
            start = last[c] + 1
        last[c] = i
        best = max(best, i - start + 1)
    return best
''', [[''], ['a'], ['abcabcbb'], ['bbbbb'], ['pwwkew'], ['abba'], [' '], ['dvdf']]),

    P('str-add-binary', 'Add Binary Strings', 'Medium', S, 'Simulation',
      "Given two non-empty binary strings `a` and `b` (only characters `'0'` and `'1'`, no leading zeros except the string `'0'` itself), return their sum as a binary string without leading zeros. Strings can be longer than 64 bits.",
      'add_binary', ['a', 'b'], r'''
def add_binary(a, b):
    i, j, carry = len(a) - 1, len(b) - 1, 0
    out = []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += int(a[i])
            i -= 1
        if j >= 0:
            total += int(b[j])
            j -= 1
        out.append(str(total % 2))
        carry = total // 2
    return ''.join(reversed(out))
''', [['0', '0'], ['1', '1'], ['11', '1'], ['1010', '1011'], ['1111', '1111'], ['100000000000000000000', '1']]),

    P('str-valid-ipv4', 'Valid IPv4 Address', 'Medium', S, 'Parsing / validation',
      "Given a string `s`, return `True` if it is a valid IPv4 address: exactly four parts separated by single dots, each part consisting only of the ASCII digits `0-9`, with a value between 0 and 255, and no leading zeros unless the part is exactly `'0'`. Otherwise return `False`.",
      'is_valid_ipv4', ['s'], r'''
def is_valid_ipv4(s):
    parts = s.split('.')
    if len(parts) != 4:
        return False
    for p in parts:
        if p == '' or any(c not in '0123456789' for c in p):
            return False
        if len(p) > 1 and p[0] == '0':
            return False
        if int(p) > 255:
            return False
    return True
''', [['192.168.1.1'], ['256.1.1.1'], ['1.2.3'], ['01.2.3.4'], ['0.0.0.0'], ['a.b.c.d'], ['1..2.3'], ['255.255.255.255']]),

    P('str-isomorphic-strings', 'Isomorphic Strings', 'Medium', S, 'Hashing / mapping',
      "Two strings `s` and `t` are isomorphic if the characters of `s` can be replaced to get `t` using a consistent one-to-one mapping (every occurrence of a character maps to the same character, and no two different characters map to the same one). Return `True` if they are isomorphic, `False` otherwise (including when their lengths differ).",
      'is_isomorphic', ['s', 't'], r'''
def is_isomorphic(s, t):
    if len(s) != len(t):
        return False
    a, b = {}, {}
    for x, y in zip(s, t):
        if a.setdefault(x, y) != y or b.setdefault(y, x) != x:
            return False
    return True
''', [['egg', 'add'], ['foo', 'bar'], ['paper', 'title'], ['', ''], ['ab', 'aa'], ['a', 'b'], ['badc', 'baba']]),

    P('str-camel-to-snake', 'camelCase to snake_case', 'Medium', S, 'Transformation',
      "Given a string `s` of ASCII letters and digits in camelCase, return it in snake_case: insert an underscore `_` before EVERY uppercase letter that is not the first character, then convert the whole string to lowercase (so `'parseHTTP' -> 'parse_h_t_t_p'`).",
      'camel_to_snake', ['s'], r'''
def camel_to_snake(s):
    out = []
    for i, c in enumerate(s):
        if c.isupper() and i > 0:
            out.append('_')
        out.append(c.lower())
    return ''.join(out)
''', [['camelCase'], ['already'], [''], ['A'], ['someVariableName'], ['parseHTTP'], ['x1Y2']]),

    P('str-count-palindromic-substrings', 'Count Palindromic Substrings', 'Medium', S, 'Expand around center',
      "Given a string `s`, return how many substrings of `s` are palindromes. Substrings are counted by position, so equal substrings at different positions count separately (`'aaa'` has 6: three `'a'`, two `'aa'`, one `'aaa'`). An empty string gives `0`.",
      'count_palindromic_substrings', ['s'], r'''
def count_palindromic_substrings(s):
    n = len(s)
    count = 0
    for c in range(2 * n - 1):
        l, r = c // 2, c // 2 + c % 2
        while l >= 0 and r < n and s[l] == s[r]:
            count += 1
            l -= 1
            r += 1
    return count
''', [[''], ['a'], ['abc'], ['aaa'], ['abba'], ['racecar'], ['aaaaaaaaaa']]),

    P('str-wrap-text', 'Word Wrap', 'Medium', S, 'Greedy / formatting',
      "Given a string `text` and a positive integer `width`, split `text` on whitespace into words (every word has length at most `width`) and greedily pack them into lines: put as many consecutive words as possible on a line, separated by single spaces, such that the line length is at most `width`. Return the list of lines (no trailing spaces). If there are no words return `[]`.",
      'wrap_text', ['text', 'width'], r'''
def wrap_text(text, width):
    lines = []
    cur = ''
    for w in text.split():
        if not cur:
            cur = w
        elif len(cur) + 1 + len(w) <= width:
            cur += ' ' + w
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines
''', [['', 5], ['hello world', 5], ['the quick brown fox jumps', 10], ['a b c d e', 3], ['aaa bb c', 6], ['supercali fragilistic', 20]]),

    # ------------------------------------------------------------------ Strings (Hard 5)
    P('str-minimum-window-substring', 'Minimum Window Substring', 'Hard', S, 'Sliding window',
      "Given strings `s` and `t`, return the shortest substring of `s` that contains every character of `t` (respecting multiplicity: if `t` has two `'a'` the window needs two `'a'`). If several windows share the minimum length, return the one that starts earliest. If no window exists or `t` is empty, return `''`.",
      'min_window', ['s', 't'], r'''
def min_window(s, t):
    if not t:
        return ''
    need = {}
    for c in t:
        need[c] = need.get(c, 0) + 1
    missing = len(t)
    best = ''
    l = 0
    for r, c in enumerate(s):
        if need.get(c, 0) > 0:
            missing -= 1
        need[c] = need.get(c, 0) - 1
        while missing == 0:
            if best == '' or r - l + 1 < len(best):
                best = s[l:r + 1]
            need[s[l]] += 1
            if need[s[l]] > 0:
                missing += 1
            l += 1
    return best
''', [['ADOBECODEBANC', 'ABC'], ['a', 'a'], ['a', 'aa'], ['abc', ''], ['aa', 'aa'], ['ab', 'b'], ['bba', 'ab']]),

    P('str-edit-distance', 'Edit Distance', 'Hard', S, 'Dynamic programming',
      "Given two strings `a` and `b`, return the minimum number of single-character operations (insert, delete, or replace) needed to turn `a` into `b` (Levenshtein distance).",
      'edit_distance', ['a', 'b'], r'''
def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
        prev = cur
    return prev[len(b)]
''', [['', ''], ['a', ''], ['kitten', 'sitting'], ['horse', 'ros'], ['intention', 'execution'], ['abc', 'abc'], ['sunday', 'saturday']]),

    P('str-shortest-palindrome', 'Shortest Palindrome by Prepending', 'Hard', S, 'Palindromes',
      "Given a string `s`, return the shortest palindrome you can create by adding characters ONLY in front of `s`. If `s` is already a palindrome (or empty) return it unchanged. Example: `'abcd' -> 'dcbabcd'`.",
      'shortest_palindrome', ['s'], r'''
def shortest_palindrome(s):
    for i in range(len(s), -1, -1):
        p = s[:i]
        if p == p[::-1]:
            return s[i:][::-1] + s
    return s
''', [[''], ['a'], ['aacecaaa'], ['abcd'], ['abab'], ['aaaa'], ['abb']]),

    P('str-decode-string', 'Decode Nested Repeats', 'Hard', S, 'Stack / parsing',
      "Given an encoded string `s` made of lowercase letters and groups of the form `k[encoded]`, where `k` is a positive integer (possibly several digits) and the group's content is repeated `k` times, groups may be nested. Return the fully decoded string. The input is always well-formed; digits only appear as repeat counts. Example: `'3[a2[c]]' -> 'accaccacc'`.",
      'decode_string', ['s'], r'''
def decode_string(s):
    stack = []
    cur = ''
    num = 0
    for c in s:
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '[':
            stack.append((cur, num))
            cur, num = '', 0
        elif c == ']':
            prev, k = stack.pop()
            cur = prev + cur * k
        else:
            cur += c
    return cur
''', [[''], ['abc'], ['3[a]2[bc]'], ['3[a2[c]]'], ['2[abc]3[cd]ef'], ['10[a]'], ['2[2[2[x]]]y']]),

    P('str-justify-text', 'Full Text Justification', 'Hard', S, 'Greedy / formatting',
      "Given a list of words `words` (each non-empty, no longer than `width`) and an integer `width`, format them into lines of exactly `width` characters. Pack words greedily (as many words per line as fit with at least one space between them). On every line except the last, and with more than one word, distribute the extra spaces as evenly as possible between words; if they do not divide evenly, the LEFT gaps get one more space. The last line, and any line with a single word, is left-justified (words separated by single spaces) and padded with spaces on the right to `width`. Return the list of lines; empty `words` gives `[]`.",
      'justify_text', ['words', 'width'], r'''
def justify_text(words, width):
    res = []
    i = 0
    n = len(words)
    while i < n:
        j = i
        length = len(words[i])
        while j + 1 < n and length + 1 + len(words[j + 1]) <= width:
            j += 1
            length += 1 + len(words[j])
        line = words[i:j + 1]
        if j == n - 1 or len(line) == 1:
            s = ' '.join(line)
            s += ' ' * (width - len(s))
        else:
            letters = sum(len(w) for w in line)
            gaps = len(line) - 1
            q, r = divmod(width - letters, gaps)
            s = ''
            for k, w in enumerate(line):
                s += w
                if k < gaps:
                    s += ' ' * (q + (1 if k < r else 0))
        res.append(s)
        i = j + 1
    return res
''', [[['This', 'is', 'an', 'example', 'of', 'text', 'justification.'], 16],
      [['What', 'must', 'be', 'acknowledgment', 'shall', 'be'], 16],
      [['Science', 'is', 'what', 'we', 'understand', 'well', 'enough', 'to', 'explain', 'to', 'a', 'computer.', 'Art', 'is', 'everything', 'else', 'we', 'do'], 20],
      [['a'], 1], [[], 5], [['a', 'b', 'c'], 5]]),
]
