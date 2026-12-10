# The Flyer - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    FLYER_REPORT=src/content FLYER_OUT=. STRICT=1 python3 src/build.py
    FLYER_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
