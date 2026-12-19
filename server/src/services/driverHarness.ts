/**
 * Function-Signature Driver Harness for Python & JavaScript
 *
 * Automatically wraps LeetCode-style function / class Solution submissions
 * so users don't have to manually parse stdin or serialize stdout.
 * If the user's code already uses stdin/stdout (input/print or readFileSync/console.log),
 * it is executed as-is for 100% backward compatibility.
 */

export function needsDriverHarness(code: string, language: string): boolean {
  const lang = language.trim().toLowerCase();

  if (lang === 'python' || lang === 'python3' || lang === 'py') {
    const usesStdinStdout =
      /\bsys\.stdin\b/.test(code) ||
      /\binput\s*\(/.test(code) ||
      /\bprint\s*\(/.test(code);
    if (usesStdinStdout) return false;
    return /\bdef\s+[a-zA-Z_]\w*\s*\(/.test(code) || /\bclass\s+Solution\b/.test(code);
  }

  if (lang === 'javascript' || lang === 'js' || lang === 'node') {
    const usesStdinStdout =
      /\bprocess\.stdin\b/.test(code) ||
      /\breadFileSync\b/.test(code) ||
      /\bconsole\.log\s*\(/.test(code);
    if (usesStdinStdout) return false;
    return (
      /\bfunction\s+[a-zA-Z_$][\w$]*\s*\(/.test(code) ||
      /\b(?:const|let|var)\s+[a-zA-Z_$][\w$]*\s*=\s*(?:async\s*)?\(?[^=]*=>/.test(code) ||
      /\b(?:const|let|var)\s+[a-zA-Z_$][\w$]*\s*=\s*(?:async\s*)?function\b/.test(code) ||
      /\bclass\s+Solution\b/.test(code)
    );
  }

  return false;
}

export function wrapWithDriver(code: string, language: string): string {
  if (!needsDriverHarness(code, language)) {
    return code;
  }

  const lang = language.trim().toLowerCase();

  if (lang === 'python' || lang === 'python3' || lang === 'py') {
    return `${code}

# --- Auto-generated LeetCode Driver Harness ---
if __name__ == "__main__":
    import sys as _sys, json as _json, inspect as _inspect
    _raw_lines = [ln for ln in _sys.stdin.read().splitlines() if ln.strip() != ""]
    _args = []
    for _ln in _raw_lines:
        try:
            _args.append(_json.loads(_ln))
        except Exception:
            _args.append(_ln)

    _target_fn = None
    if "Solution" in globals() and _inspect.isclass(globals()["Solution"]):
        _sol = globals()["Solution"]()
        for _name, _member in _inspect.getmembers(_sol, predicate=_inspect.ismethod):
            if not _name.startswith("_"):
                _target_fn = _member
                break
    else:
        _user_funcs = [
            _v for _k, _v in list(globals().items())
            if not _k.startswith("_") and callable(_v) and getattr(_v, "__module__", None) == "__main__"
        ]
        if _user_funcs:
            _target_fn = _user_funcs[-1]

    if _target_fn is not None:
        _sig = _inspect.signature(_target_fn)
        _params = [
            p for p in _sig.parameters.values()
            if p.kind in (_inspect.Parameter.POSITIONAL_ONLY, _inspect.Parameter.POSITIONAL_OR_KEYWORD)
        ]
        _call_args = _args[:len(_params)] if len(_params) > 0 else []
        _res = _target_fn(*_call_args)
        if _res is not None:
            print(_json.dumps(_res, separators=(",", ":")))
`;
  }

  if (lang === 'javascript' || lang === 'js' || lang === 'node') {
    // Detect candidate function name from user code
    const fnMatches = Array.from(
      code.matchAll(/\bfunction\s+([a-zA-Z_$][\w$]*)\s*\(/g)
    ).map((m) => m[1]);
    const arrowMatches = Array.from(
      code.matchAll(/\b(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z_$][\w$]*)\s*=>/g)
    ).map((m) => m[1]);
    // LeetCode's standard JS template: `var twoSum = function(nums, target) { ... }`
    const fnExprMatches = Array.from(
      code.matchAll(/\b(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:async\s*)?function\b/g)
    ).map((m) => m[1]);
    const hasSolutionClass = /\bclass\s+Solution\b/.test(code);
    const candidateName =
      fnExprMatches[fnExprMatches.length - 1] ||
      fnMatches[fnMatches.length - 1] ||
      arrowMatches[arrowMatches.length - 1] ||
      '';

    return `${code}

// --- Auto-generated LeetCode Driver Harness ---
(async () => {
  const _fs = require('fs');
  const _raw = _fs.readFileSync(0, 'utf8').trim();
  const _lines = _raw ? _raw.split(/\\r?\\n/).filter((l) => l.trim() !== '') : [];
  const _args = _lines.map((l) => {
    try {
      return JSON.parse(l);
    } catch {
      return l;
    }
  });

  let _res;
  if (${hasSolutionClass ? 'true' : 'false'}) {
    const _sol = new Solution();
    const _methods = Object.getOwnPropertyNames(Object.getPrototypeOf(_sol)).filter(
      (m) => m !== 'constructor' && typeof _sol[m] === 'function'
    );
    if (_methods.length > 0) {
      _res = await _sol[_methods[0]](..._args);
    }
  } else if (${candidateName ? 'true' : 'false'}) {
    const _fn = ${candidateName || 'null'};
    if (typeof _fn === 'function') {
      _res = await _fn(..._args);
    }
  }

  if (_res !== undefined) {
    console.log(typeof _res === 'string' ? JSON.stringify(_res) : JSON.stringify(_res));
  }
})();
`;
  }

  return code;
}

export function outputsMatch(actual: string | undefined, expected: string): boolean {
  if (actual === undefined) return false;
  const aTrim = actual.trim();
  const eTrim = expected.trim();
  if (aTrim === eTrim) return true;

  // Normalize Python bools/None for comparison if needed
  const normalizeJson = (val: string): unknown => {
    try {
      return JSON.parse(val);
    } catch {
      if (val === 'True') return true;
      if (val === 'False') return false;
      if (val === 'None') return null;
      return undefined;
    }
  };

  const aJson = normalizeJson(aTrim);
  const eJson = normalizeJson(eTrim);
  if (aJson !== undefined && eJson !== undefined) {
    return JSON.stringify(aJson) === JSON.stringify(eJson);
  }

  return false;
}
