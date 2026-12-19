"""One-off: make hard-coded *light* colours theme-aware (so dark mode is readable).

Neutral surfaces/borders/text greys become theme variables. Text colours are only
remapped in rules that do not paint a coloured fill (e.g. white text on a blue button
must stay white). Status pastel pairs (red/green/amber/blue/purple) map to status tokens.
"""
import re
import sys

BG = {
    '#fff': 'var(--lc-card-bg)', '#ffffff': 'var(--lc-card-bg)', 'white': 'var(--lc-card-bg)',
    '#f9fafb': 'var(--lc-card-hover)', '#f8fafc': 'var(--lc-card-hover)', '#fafafa': 'var(--lc-card-hover)',
    '#f9f9f9': 'var(--lc-card-hover)',
    '#f3f4f6': 'var(--lc-darker-bg)', '#f1f5f9': 'var(--lc-darker-bg)', '#f5f5f5': 'var(--lc-darker-bg)',
    '#f0f0f0': 'var(--lc-darker-bg)', '#f7f7f7': 'var(--lc-darker-bg)',
    '#fee2e2': 'var(--lc-danger-soft)', '#fef2f2': 'var(--lc-danger-soft)',
    '#d1fae5': 'var(--lc-success-soft)', '#dcfce7': 'var(--lc-success-soft)', '#ecfdf5': 'var(--lc-success-soft)',
    '#fef3c7': 'var(--lc-warning-soft)', '#fffbeb': 'var(--lc-warning-soft)', '#fff3e0': 'var(--lc-warning-soft)',
    '#dbeafe': 'var(--lc-info-soft)', '#eff6ff': 'var(--lc-info-soft)', '#e0f2fe': 'var(--lc-info-soft)',
    '#e3f2fd': 'var(--lc-info-soft)',
    '#e9d5ff': 'var(--lc-purple-soft)', '#f3e8ff': 'var(--lc-purple-soft)', '#f3e5f5': 'var(--lc-purple-soft)',
}
BORDER_SOFT = {'#e5e7eb', '#e2e8f0', '#e0e0e0', '#eee', '#eeeeee', '#f3f4f6', '#f0f0f0'}
BORDER_STRONG = {'#d1d5db', '#ccc', '#cccccc', '#ddd', '#dddddd', '#cbd5e1'}
TEXT_PRIMARY = {'#111827', '#1f2937', '#1a1a1a', '#333', '#333333', '#374151', '#222', '#0f172a', '#1e293b'}
TEXT_SECONDARY = {'#4b5563', '#555', '#666', '#475569', '#64748b'}
TEXT_MUTED = {'#6b7280', '#9ca3af', '#999', '#888', '#94a3b8'}
STATUS_TEXT = {
    '#991b1b': 'var(--lc-danger-text)', '#b91c1c': 'var(--lc-danger-text)', '#dc2626': 'var(--lc-danger-text)',
    '#065f46': 'var(--lc-success-text)', '#047857': 'var(--lc-success-text)', '#166534': 'var(--lc-success-text)',
    '#92400e': 'var(--lc-warning-text)', '#b45309': 'var(--lc-warning-text)',
    '#1e40af': 'var(--lc-info-text)', '#1d4ed8': 'var(--lc-info-text)',
    '#6b21a8': 'var(--lc-purple-text)', '#7e22ce': 'var(--lc-purple-text)',
}
BLOCK = re.compile(r'([^{}]+)\{([^{}]*)\}')
DECL = re.compile(r'(?<![\w-])([a-zA-Z-]+)\s*:\s*([^;{}]+?)\s*(?=;|$)')


def neutral_bg(body):
    """True if the rule paints no coloured fill (so text colour is safe to remap)."""
    for m in DECL.finditer(body):
        prop, val = m.group(1).lower(), m.group(2).strip().lower()
        if prop in ('background', 'background-color'):
            v = val.replace('!important', '').strip()
            if v in ('transparent', 'none', 'inherit') or v.startswith('var(') or v in BG:
                if v in BG and BG[v].startswith(('var(--lc-success', 'var(--lc-danger', 'var(--lc-warning', 'var(--lc-info', 'var(--lc-purple')):
                    return False
                continue
            return False
    return True


def convert_value(prop, val, neutral):
    imp = ''
    v = val.strip()
    if v.lower().endswith('!important'):
        v, imp = v[:-10].strip(), ' !important'
    lv = v.lower()
    if prop in ('background', 'background-color'):
        if lv in BG:
            return BG[lv] + imp
    elif prop.startswith('border') or prop == 'outline':
        def sub(m):
            h = m.group(0).lower()
            if h in BORDER_SOFT:
                return 'var(--lc-border)'
            if h in BORDER_STRONG:
                return 'var(--lc-border-strong)'
            return m.group(0)
        new = re.sub(r'#[0-9a-fA-F]{3,6}\b', sub, v)
        if new != v:
            return new + imp
    elif prop == 'color':
        if lv in STATUS_TEXT:
            return STATUS_TEXT[lv] + imp
        if neutral:
            if lv in TEXT_PRIMARY:
                return 'var(--lc-text-primary)' + imp
            if lv in TEXT_SECONDARY:
                return 'var(--lc-text-secondary)' + imp
            if lv in TEXT_MUTED:
                return 'var(--lc-text-muted)' + imp
    return None


def convert(css):
    def fix_block(m):
        sel, body = m.group(1), m.group(2)
        neutral = neutral_bg(body)

        def fix(d):
            new = convert_value(d.group(1).lower(), d.group(2), neutral)
            return d.group(0) if new is None else f'{d.group(1)}: {new}'

        return sel + '{' + DECL.sub(fix, body) + '}'

    return BLOCK.sub(fix_block, css)


if __name__ == '__main__':
    for path in sys.argv[1:]:
        s = open(path, encoding='utf-8', newline='').read()
        out = convert(s)
        if out != s:
            open(path, 'w', encoding='utf-8', newline='').write(out)
            print('converted', path)
