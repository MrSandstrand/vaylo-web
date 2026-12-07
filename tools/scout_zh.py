#!/usr/bin/env python3
"""Build scout-zh.html from scout.html using the translations in scout_zh.json.

Usage:  python3 tools/scout_zh.py          -> writes scout-zh.html, lists untranslated strings
        python3 tools/scout_zh.py --list   -> prints every translatable string as JSON
Re-run after every change to scout.html.
"""
import json, re, sys, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "scout.html")
OUT = os.path.join(ROOT, "scout-zh.html")
DICT = os.path.join(ROOT, "tools", "scout_zh.json")
ATTRS = ("alt", "aria-label", "placeholder", "title")
META = ('name="description"', 'property="og:title"', 'property="og:description"')

def norm(t): return re.sub(r"\s+", " ", t).strip()

def walk(s, fn):
    """Call fn(text)->text for each text node and translatable attribute; skip script/style/ld+json."""
    out, i = [], 0
    tag_re = re.compile(r"<(/?)([a-zA-Z][\w-]*)([^>]*)>|<!--.*?-->", re.S)
    skip = None
    for m in tag_re.finditer(s):
        txt = s[i:m.start()]
        if skip is None and txt.strip():
            lead, core, trail = re.match(r"^(\s*)(.*?)(\s*)$", txt, re.S).groups()
            out.append(lead + fn(core) + trail)
        else:
            out.append(txt)
        tag = m.group(0)
        if m.group(2):
            name = m.group(2).lower()
            if m.group(1) == "" and name in ("script", "style"):
                skip = name
            elif m.group(1) == "/" and name == skip:
                skip = None
            if skip is None or (m.group(1) == "" and name in ("script", "style")):
                def ra(am):
                    return '%s="%s"' % (am.group(1), html.escape(fn(html.unescape(am.group(2))), quote=True))
                if name == "meta" and any(k in tag for k in META):
                    tag = re.sub(r'(content)="([^"]*)"', ra, tag)
                else:
                    tag = re.sub(r'\b(%s)="([^"]*)"' % "|".join(ATTRS), ra, tag)
        out.append(tag)
        i = m.end()
    out.append(s[i:])
    return "".join(out)

def main():
    src = open(SRC, encoding="utf-8").read()
    if "--list" in sys.argv:
        seen = []
        def col(t):
            k = norm(html.unescape(t))
            if k and re.search(r"[A-Za-z]", k) and k not in seen: seen.append(k)
            return t
        walk(src, col)
        print(json.dumps(seen, ensure_ascii=False, indent=1)); return
    d = json.load(open(DICT, encoding="utf-8"))
    miss = []
    def tr(t):
        k = norm(html.unescape(t))
        if k in d and k != "__replace__": return html.escape(d[k], quote=False)
        if k and re.search(r"[A-Za-z]{3}", k) and k not in KEEP: miss.append(k)
        return t
    s = walk(src, tr)
    for a, b in d.get("__replace__", []):
        if a not in s: print("replace target missing:", a[:70])
        s = s.replace(a, b)
    open(OUT, "w", encoding="utf-8").write(s)
    if miss:
        print("Untranslated (%d):" % len(miss)); [print(" -", m) for m in dict.fromkeys(miss)]
    else:
        print("scout-zh.html written, all strings translated")

KEEP = {"<!doctype html>", "Vaylo", "Scout", "Vaylo Scout", "hello@getvaylo.io", "Leak", "Pulse", "Vaylo Leak", "Vaylo Pulse", "Scout Robot", "Scout Rig", "Control Unit"}
if __name__ == "__main__": main()
