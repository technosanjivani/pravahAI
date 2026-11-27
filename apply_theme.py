#!/usr/bin/env python3
"""Swap the <style> block of PravaahAI dashboard.html for pravaah-theme.css.
Usage: python apply_theme.py dashboard.html [pravaah-theme.css] [out.html]
Everything outside <style>...</style> (HTML, Jinja, JS) is left byte-for-byte identical."""
import re, sys, pathlib

src = pathlib.Path(sys.argv[1])
css = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else pathlib.Path(__file__).with_name("pravaah-theme.css"))
out = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else src.with_name(src.stem + ".themed.html"))

html = src.read_text(encoding="utf-8")
theme = css.read_text(encoding="utf-8")
blocks = list(re.finditer(r"<style\b[^>]*>.*?</style>", html, flags=re.S | re.I))
if len(blocks) != 1:
    sys.exit(f"Expected exactly 1 <style> block, found {len(blocks)}. Nothing written.")
if theme.count("{") != theme.count("}"):
    sys.exit("Theme CSS has unbalanced braces. Nothing written.")

m = blocks[0]
new = html[:m.start()] + "<style>\n" + theme + "\n</style>" + html[m.end():]

# safety: everything outside the style block must be unchanged
assert new.replace("<style>\n" + theme + "\n</style>", "", 1) == html.replace(m.group(0), "", 1), "outside-style text changed"

# informational: ids used by JS that no longer exist in the markup (should match the original file)
def missing(text):
    used = set(re.findall(r"getElementById\(['\"]([\w-]+)['\"]\)", text))
    have = set(re.findall(r"\bid=['\"]([\w-]+)['\"]", text))
    return sorted(used - have)
before, after = missing(html), missing(new)
assert before == after, "id check differs"
out.write_text(new, encoding="utf-8")
print(f"OK  -> {out}  (old style {len(m.group(0))//1024} KB -> new {len(theme)//1024} KB)")
print(f"JS ids not present in static HTML (same before/after, created at runtime): {len(after)}")