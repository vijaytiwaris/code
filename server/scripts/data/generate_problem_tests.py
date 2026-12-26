"""Build problem_tests.json from the reference solutions.

A reference is trusted only if it reproduces every test case the problem already has;
otherwise nothing is generated for that problem.

Usage: python generate_problem_tests.py <existing_tests.json>
  existing_tests.json = [{"slug": ..., "tests": [[input, expected], ...]}, ...]
"""
import copy
import json
import os
import sys

sys.setrecursionlimit(20000)
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from problem_refs_a import REFS  # noqa: E402
import problem_refs_b  # noqa: E402  (registers more references)


def parse(text):
    return [json.loads(line) for line in text.replace('\r', '').split('\n') if line.strip()]


def dump(value):
    return json.dumps(value, separators=(',', ':'))


existing = {p['slug']: p['tests'] or [] for p in json.load(open(sys.argv[1], encoding='utf-8'))}
result, rejected, missing = {}, {}, []

for slug, (solve, cases) in REFS.items():
    if slug not in existing:
        missing.append(slug)
        continue
    tests = existing[slug]
    try:
        for raw_input, expected in tests:
            got = solve(*copy.deepcopy(parse(raw_input)))
            # compare as JSON text so True/1 and 2.0/2 are not silently treated as equal
            if dump(got) != dump(json.loads(expected)):
                raise ValueError(f'input {raw_input!r}: expected {expected}, reference gave {dump(got)}')
        if not tests:
            raise ValueError('problem has no existing test to verify against')
        have = {dump(parse(i)) for i, _ in tests}
        new = []
        for args in cases:
            if dump(list(args)) in have:
                continue
            have.add(dump(list(args)))
            new.append({'input': '\n'.join(dump(a) for a in args),
                        'output': dump(solve(*copy.deepcopy(list(args))))})
        if new:
            result[slug] = new
    except Exception as error:  # report and skip, never guess
        rejected[slug] = f'{type(error).__name__}: {error}'[:220]

for slug, (solve, cases) in problem_refs_b.BOOTSTRAP.items():
    if slug not in existing:
        missing.append(slug)
        continue
    # No existing test to check against, so the reference must match the hand-written answers
    wrong = [args for args, expected in cases if dump(solve(*copy.deepcopy(args))) != dump(expected)]
    if wrong:
        rejected[slug] = f'reference disagrees for {wrong[0]}'
        continue
    have = {dump(parse(i)) for i, _ in existing[slug]}
    new = [{'input': '\n'.join(dump(a) for a in args), 'output': dump(expected), 'type': 'sample' if n == 0 else 'hidden'}
           for n, (args, expected) in enumerate(cases) if dump(args) not in have]
    if new:
        result[slug] = new

with open(os.path.join(HERE, 'problem_tests.json'), 'w', encoding='utf-8', newline='\n') as out:
    json.dump(result, out, separators=(',', ':'), sort_keys=True)

print(f'references={len(REFS)} problems_with_new_tests={len(result)} new_tests={sum(map(len, result.values()))}')
print(f'rejected={len(rejected)} unknown_slugs={missing}')
for slug, why in rejected.items():
    print(' ', slug, '-', why)
