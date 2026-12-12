#!/usr/bin/env python3
"""Generate css/tokens.css and css/typography.css from design-system/tokens.json.
tokens.json is the source of truth (Tokens Studio format). Run:  python3 design-system/build-tokens.py
"""
import json, re, os
here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, 'tokens.json')))
REM = {15.2, 15.52, 18.4, 24, 26, 32}          # sizes the live site writes in rem
WEIGHT = {'Regular': 400, 'Medium': 500, 'SemiBold': 600, 'Bold': 700, 'Black': 900}

def flat(node, path=()):
    if isinstance(node, dict) and 'value' in node and 'type' in node:
        yield path, node
    elif isinstance(node, dict):
        for k, v in node.items():
            yield from flat(v, path + (k,))

def lookup(ref):
    """Resolve '{a.b.c}' against all sets; returns the token dict."""
    key = ref.strip('{}').split('.')
    for s in ('primitives', 'typography'):
        n = data[s]
        try:
            for k in key: n = n[k]
            return n
        except (KeyError, TypeError):
            continue
    raise KeyError(ref)

def resolve(v):
    while isinstance(v, str) and v.startswith('{'):
        v = lookup(v)['value']
    return v

def name(path, prefix=''): return '--' + prefix + '-'.join(p.replace('.', '-').replace('_', '-') for p in path)
def px(v): return v + 'px' if float(v) == int(float(v)) else v + 'px'
def size_css(v):
    f = float(v)
    return ('%grem' % (f / 16)) if f in REM else ('%gpx' % f)

prim = []
def prim_value(t):
    v, ty = t['value'], t['type']
    if ty == 'borderRadius': return v if v.endswith('%') else v + 'px'
    if ty == 'boxShadow': return '%spx %spx %spx %s' % (v['x'], v['y'], v['blur'], v['color']) if v['spread'] == '0' else '%spx %spx %spx %spx %s' % (v['x'], v['y'], v['blur'], v['spread'], v['color'])
    if ty == 'sizing': return v if not v.isdigit() else v + 'px'
    if ty == 'spacing':
        if v.startswith('{'): return 'var(' + name(tuple(v.strip('{}').split('.'))) + ')'
        return v + 'px' if int(v) in (2, 6, 10) else ('%grem' % (int(v) / 16))
    return v
for p, t in flat(data['primitives']): prim.append((name(p), prim_value(t)))

def ref_css(v, ty):
    """CSS for a semantic/responsive token value: a reference becomes var(), a raw number gets its unit."""
    if not v.startswith('{'): return v + 'px' if ty in ('sizing', 'spacing') else size_css(v)
    path = tuple(v.strip('{}').split('.'))
    if path[0] == 'fontSizes': return 'var(' + name(path[1:], 'font-size-') + ')'
    return 'var(' + name(path) + ')'

def fluid(t):
    """Fluid type tokens carry their clamp() in the description; Figma stores the value at each mode's width."""
    m = re.search(r'font-size (clamp\([^)]*\))', t.get('description', ''))
    return m.group(1) if m else None

def semantic(setname):
    return [(name(p), fluid(t) or ref_css(t['value'], t['type'])) for p, t in flat(data[setname])]

typo_vars = []
for p, t in flat(data['typography']['fontFamilies']): typo_vars.append((name(p, 'font-family-'), "'%s', %s" % (t['value'], 'Georgia, serif' if p[0] == 'display' else 'sans-serif')))
for p, t in flat(data['typography']['fontWeights']): typo_vars.append((name(p, 'font-weight-'), str(WEIGHT[t['value']])))
for p, t in flat(data['typography']['fontSizes']): typo_vars.append((name(p, 'font-size-'), size_css(t['value'])))
for p, t in flat(data['typography']['lineHeights']): typo_vars.append((name(p, 'line-height-'), t['value']))

def block(rows, indent='  '): return '\n'.join('%s%s: %s;' % (indent, k, v) for k, v in rows)
light, dark = semantic('semantic/light'), semantic('semantic/dark')
dark_changed = [r for r in dark if r not in light]

css = '/* GENERATED from design-system/tokens.json. Do not edit by hand; run design-system/build-tokens.py */\n'
css += ':root {\n  /* Primitives */\n' + block(prim) + '\n\n  /* Semantic: light (default) */\n' + block(light) + '\n\n  /* Typography */\n' + block(typo_vars) + '\n}\n\n'
css += '/* Semantic: dark. Only tokens whose value differs from light are listed. */\n@media (prefers-color-scheme: dark) {\n  :root {\n' + block(dark_changed, '    ') + '\n  }\n}\n'

# Responsive: one token set per breakpoint (Figma: Responsive collection, one mode each). Desktop goes in :root;
# each smaller breakpoint lists only what changes from the one above it (the max-width queries cascade in order).
# Fluid type tokens (responsive.type.*) are one clamp() in :root, so they never appear in a breakpoint block.
BREAKPOINTS = [('responsive/max-900', 900), ('responsive/max-768', 768), ('responsive/max-640', 640), ('responsive/max-600', 600)]
prev = semantic('responsive/desktop')
css += '\n/* Responsive (Figma: Responsive collection). Desktop values; the breakpoints below override them. */\n:root {\n' + block(prev) + '\n}\n'
for setname, bp in BREAKPOINTS:
    rows = semantic(setname)
    changed = [r for r in rows if r not in prev]
    css += '@media (max-width: %dpx) {\n  :root {\n%s\n  }\n}\n' % (bp, block(changed, '    '))
    prev = rows
open(os.path.join(here, '..', 'css', 'tokens.css'), 'w').write(css)

ty = '/* GENERATED from design-system/tokens.json. Do not edit by hand. */\n'
for p, t in flat(data['typography']['text']):
    v = t['value']; fam = v['fontFamily'].strip('{}').split('.')[1]
    wt = v['fontWeight'].strip('{}').split('.')[1]; sz = v['fontSize'].strip('{}').split('.')[1]; lh = v['lineHeight'].strip('{}').split('.')[1]
    fs = v['fontSize'].strip('{}').split('.')
    size = 'var(%s)' % name(tuple(fs)) if fs[0] == 'responsive' else 'var(--font-size-%s)' % sz.replace('_', '-')
    ty += '.text-%s {\n  font-family: var(--font-family-%s);\n  font-weight: var(--font-weight-%s);\n  font-size: %s;\n  line-height: var(--line-height-%s);\n}\n' % (p[0], fam, wt, size, lh)
    # Figma paragraph spacing = gap between paragraphs (sibling elements); list spacing = gap between list items
    if 'paragraphSpacing' in v: ty += '.text-%s + .text-%s {\n  margin-top: %s;\n}\n' % (p[0], p[0], ref_css(v['paragraphSpacing'], 'spacing'))
    if 'listSpacing' in v: ty += '.text-%s li + li {\n  margin-top: %s;\n}\n' % (p[0], ref_css(v['listSpacing'], 'spacing'))
open(os.path.join(here, '..', 'css', 'typography.css'), 'w').write(ty)
print('tokens.css: %d primitives, %d semantic (%d differ in dark), %d responsive, %d type vars; typography.css: %d classes' % (len(prim), len(light), len(dark_changed), len(semantic('responsive/desktop')), len(typo_vars), ty.count('{')))
