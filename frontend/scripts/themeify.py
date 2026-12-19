"""One-off: convert hard-coded dark-theme colours in component CSS to theme variables.

Usage: python -X utf8 scripts/themeify.py <css files...>
Only declarations are rewritten; selectors and layout are untouched.
"""
import re
import sys

LIGHT_ONLY = {'Dashboard.css'}  # files whose cards were hard-coded light-on-dark

ACCENT_FILL = re.compile(
    r'background(?:-color)?\s*:[^;]*(#ffa116|#f59e0b|#ea580c|#fbbf24|#f97316|#ffc01e|--lc-accent-grad)', re.I)

TEXT_PRIMARY = {'#eff1f6', '#fff', '#ffffff', 'white', '#f3f4f6', '#e5e7eb', '#f9fafb', '#f1f5f9'}
TEXT_SECONDARY = {'#b3b3b3', '#9ca3af', '#d1d5db', '#a0a0a0', '#cbd5e1'}
TEXT_MUTED = {'#8a8a8a', '#6a6a6a', '#94a3b8'}
LIGHT_PRIMARY = {'#1a1a1a', '#333', '#222'}
LIGHT_SECONDARY = {'#666', '#555'}
LIGHT_MUTED = {'#999', '#888'}

STATUS_TEXT = {
    '#2cbb5d': 'var(--lc-success-text)', '#ef4444': 'var(--lc-danger-text)', '#fca5a5': 'var(--lc-danger-text)',
    '#ffc01e': 'var(--lc-warning-text)', '#fbbf24': 'var(--lc-warning-text)', '#c39bd3': 'var(--lc-purple-text)',
    '#6b9eff': 'var(--lc-info-text)', '#a5b4fc': 'var(--lc-info-text)', '#ffa116': 'var(--lc-accent-orange)',
    '#4ade80': 'var(--lc-success-text)', '#f87171': 'var(--lc-danger-text)',
}
STATUS_SOFT = [
    (re.compile(r'rgba\(\s*44,\s*187,\s*93'), 'var(--lc-success-soft)'),
    (re.compile(r'rgba\(\s*34,\s*197,\s*94'), 'var(--lc-success-soft)'),
    (re.compile(r'rgba\(\s*255,\s*192,\s*30'), 'var(--lc-warning-soft)'),
    (re.compile(r'rgba\(\s*245,\s*158,\s*11'), 'var(--lc-warning-soft)'),
    (re.compile(r'rgba\(\s*251,\s*191,\s*36'), 'var(--lc-warning-soft)'),
    (re.compile(r'rgba\(\s*239,\s*68,\s*68'), 'var(--lc-danger-soft)'),
    (re.compile(r'rgba\(\s*155,\s*89,\s*182'), 'var(--lc-purple-soft)'),
    (re.compile(r'rgba\(\s*60,\s*94,\s*222'), 'var(--lc-info-soft)'),
    (re.compile(r'rgba\(\s*99,\s*102,\s*241'), 'var(--lc-info-soft)'),
    (re.compile(r'rgba\(\s*255,\s*161,\s*22'), 'var(--lc-accent-soft)'),
]
WHITE_A = re.compile(r'rgba\(\s*255,\s*255,\s*255,\s*([0-9.]+)\s*\)')
DARK_SOLID = {'#1a1a2e': 'var(--lc-dark-bg)', '#0f0f1a': 'var(--lc-dark-bg)', '#0f111c': 'var(--lc-dark-bg)',
              '#282a36': 'var(--lc-card-bg)', '#2d2d2d': 'var(--lc-card-bg)', '#1e1e1e': 'var(--lc-card-bg)',
              '#1a1a1a': 'var(--lc-card-bg)', '#323544': 'var(--lc-card-hover)'}


def alpha_fill(v):
    return 'var(--lc-fill-soft)' if float(v) <= 0.065 else 'var(--lc-fill-hover)'


def alpha_border(v):
    return 'var(--lc-border)' if float(v) <= 0.14 else 'var(--lc-border-strong)'


def convert_decl(prop, value, ctx):
    p = prop.lower()
    v = value.strip()
    imp = ''
    if v.endswith('!important'):
        v, imp = v[:-10].strip(), ' !important'
    lv = v.lower()

    def out(x):
        return f'{x}{imp}'

    if p in ('background', 'background-color'):
        if 'gradient' in lv and re.search(r'#1a1a2e|#0f0f1a|#1e2238|#0f111c|#0a0a12', lv):
            return out(ctx['page_bg'])
        if lv in DARK_SOLID and not ctx['light_only']:
            return out(DARK_SOLID[lv])
        if lv in DARK_SOLID:
            return out(DARK_SOLID[lv])
        m = WHITE_A.fullmatch(lv)
        if m:
            return out(alpha_fill(m.group(1)))
        if re.fullmatch(r'rgba\(\s*40,\s*42,\s*54,[^)]*\)', lv):
            return out('var(--lc-card-bg)')
        if 'gradient' not in lv:
            for rx, rep in STATUS_SOFT:
                if rx.match(lv):
                    return out(rep)
        if ctx['light_only']:
            if lv in ('white', '#fff', '#ffffff'):
                return out('var(--lc-card-bg)')
            if lv in ('#f9f9f9', '#f0f0f0', '#f5f5f5'):
                return out('var(--lc-fill-soft)')
        return None
    if p.startswith('border') or p == 'outline':
        new = WHITE_A.sub(lambda m: alpha_border(m.group(1)), v)
        new = re.sub(r'rgba\(\s*255,\s*161,\s*22,\s*0\.[2-5]\d*\s*\)', 'var(--lc-accent-border)', new)
        return out(new) if new != v else None
    if p == 'box-shadow':
        if re.search(r'rgba\(\s*0,\s*0,\s*0,\s*0\.(2|3|4|5)', lv) and 'rgba(255, 161' not in lv:
            return out('var(--lc-shadow)')
        return None
    if p == 'color':
        if lv == '#1a1a2e':
            return out('var(--lc-on-accent)')
        if ctx['accent_fill']:
            return None
        if lv in TEXT_PRIMARY:
            return out('var(--lc-text-primary)')
        if lv in TEXT_SECONDARY:
            return out('var(--lc-text-secondary)')
        if lv in TEXT_MUTED:
            return out('var(--lc-text-muted)')
        if ctx['light_only']:
            if lv in LIGHT_PRIMARY:
                return out('var(--lc-text-primary)')
            if lv in LIGHT_SECONDARY:
                return out('var(--lc-text-secondary)')
            if lv in LIGHT_MUTED:
                return out('var(--lc-text-muted)')
        if lv in STATUS_TEXT:
            return out(STATUS_TEXT[lv])
        return None
    return None


BLOCK = re.compile(r'([^{}]+)\{([^{}]*)\}')
DECL = re.compile(r'(?m)^(\s*)([a-zA-Z-]+)\s*:\s*([^;{}]+?)\s*;')


def convert(css, fname):
    page_bg = 'var(--lc-page-bg)'
    if 'Header' in fname:
        page_bg = 'var(--lc-header-bg)'
    elif 'Footer' in fname:
        page_bg = 'var(--lc-footer-bg)'
    light_only = fname in LIGHT_ONLY

    # drop local re-definitions of the global tokens (they pinned the dark palette)
    css = re.sub(r':root\s*\{[^{}]*--lc-[^{}]*\}\s*', '', css)

    def fix_block(m):
        sel, body = m.group(1), m.group(2)
        ctx = {'page_bg': page_bg, 'light_only': light_only, 'accent_fill': bool(ACCENT_FILL.search(body))}

        def fix_decl(d):
            new = convert_decl(d.group(2), d.group(3), ctx)
            if new is None:
                return d.group(0)
            return f'{d.group(1)}{d.group(2)}: {new};'

        return sel + '{' + DECL.sub(fix_decl, body) + '}'

    return BLOCK.sub(fix_block, css)


if __name__ == '__main__':
    for path in sys.argv[1:]:
        s = open(path, encoding='utf-8', newline='').read()
        out = convert(s, path.replace('\\', '/').split('/')[-1])
        if out != s:
            open(path, 'w', encoding='utf-8', newline='').write(out)
            print('converted', path)
