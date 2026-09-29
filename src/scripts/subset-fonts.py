#!/usr/bin/env python3
"""
subset-fonts.py
Subsets public/fonts/*.{ttf,otf} to woff2 with a Korean+Latin charset.
Re-runnable: overwrites existing .woff2 files.

Charset:
  - ASCII U+0020-007E
  - Latin-1 Supplement U+00A0-00FF
  - General Punctuation U+2000-206F
  - Letterlike / Number Forms / Roman Numerals U+2100-218F
  - Arrows U+2190-21FF
  - Enclosed Alphanumerics U+2460-24FF
  - Box Drawing / Geometric Shapes / Misc Symbols U+2500-26FF
  - CJK Symbols and Punctuation U+3000-303F
  - Hangul Compatibility Jamo U+3131-318E
  - Halfwidth and Fullwidth Forms U+FF01-FFEF
  - KS X 1001 2350 Hangul syllables (EUC-KR bytes B0A1-C8FE decoded)
  - Every Hangul syllable (U+AC00-D7A3) found in src/**/*.{ts,tsx,json}

Targets (keep originals; output goes to same dir as <basename>.woff2):
  KOTRA_BOLD.ttf, GmarketSansTTFBold.ttf, GmarketSansTTFMedium.ttf,
  GmarketSansTTFLight.ttf, HSSaemaul-Regular.ttf, SEBANG Gothic.ttf,
  SCDream5.otf

Usage (from project root):
  python src/scripts/subset-fonts.py

Requirements:
  pip install fonttools brotli
"""
import os
import sys
import glob
import subprocess
import tempfile

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(THIS_DIR, '..', '..'))

# ── 1. Build base charset ────────────────────────────────────────────────────
codepoints: set = set()


def add_range(start: int, end: int) -> None:
    codepoints.update(range(start, end + 1))


add_range(0x0020, 0x007E)   # ASCII printable
add_range(0x00A0, 0x00FF)   # Latin-1 Supplement
add_range(0x2000, 0x206F)   # General Punctuation
add_range(0x2100, 0x218F)   # Letterlike / Number Forms / Roman Numerals
add_range(0x2190, 0x21FF)   # Arrows
add_range(0x2460, 0x24FF)   # Enclosed Alphanumerics
add_range(0x2500, 0x26FF)   # Box Drawing / Geometric Shapes / Misc Symbols
add_range(0x3000, 0x303F)   # CJK Symbols and Punctuation
add_range(0x3131, 0x318E)   # Hangul Compatibility Jamo
add_range(0xFF01, 0xFFEF)   # Halfwidth and Fullwidth Forms

# ── 2. KS X 1001 Hangul syllables via EUC-KR (B0A1–C8FE) ───────────────────
for b1 in range(0xB0, 0xC9):
    for b2 in range(0xA1, 0xFF):
        try:
            ch = bytes([b1, b2]).decode('euc-kr')
            cp = ord(ch)
            if 0xAC00 <= cp <= 0xD7A3:
                codepoints.add(cp)
        except (UnicodeDecodeError, ValueError):
            pass

# ── 3. Hangul syllables from source files ───────────────────────────────────
src_dir = os.path.join(PROJECT_ROOT, 'src')
for pattern in ['**/*.ts', '**/*.tsx', '**/*.json']:
    for path in glob.glob(os.path.join(src_dir, pattern), recursive=True):
        try:
            with open(path, encoding='utf-8', errors='ignore') as f:
                for ch in f.read():
                    cp = ord(ch)
                    if 0xAC00 <= cp <= 0xD7A3:
                        codepoints.add(cp)
        except Exception:
            pass

# ── 4. Compact unicode ranges for output summary ─────────────────────────────
sorted_cps = sorted(codepoints)
ranges = []
if sorted_cps:
    start = prev = sorted_cps[0]
    for cp in sorted_cps[1:]:
        if cp == prev + 1:
            prev = cp
        else:
            ranges.append(
                f'U+{start:04X}' if start == prev else f'U+{start:04X}-{prev:04X}'
            )
            start = prev = cp
    ranges.append(
        f'U+{start:04X}' if start == prev else f'U+{start:04X}-{prev:04X}'
    )

print(f'Charset: {len(codepoints)} codepoints in {len(ranges)} range(s)')

# ── 5. Subset each font ──────────────────────────────────────────────────────
FONTS_DIR = os.path.join(PROJECT_ROOT, 'public', 'fonts')

TARGETS = [
    'KOTRA_BOLD.ttf',
    'GmarketSansTTFBold.ttf',
    'GmarketSansTTFMedium.ttf',
    'GmarketSansTTFLight.ttf',
    'HSSaemaul-Regular.ttf',
    'SEBANG Gothic.ttf',
    'SCDream5.otf',
]

# Write all codepoints as actual UTF-8 characters to a shared temp file
# (pyftsubset --text-file avoids Windows CLI length limits)
all_chars = ''.join(chr(cp) for cp in sorted_cps)
with tempfile.NamedTemporaryFile(
    mode='w', suffix='.txt', delete=False, encoding='utf-8'
) as tf:
    tf.write(all_chars)
    tmp_path = tf.name

try:
    print()
    for fname in TARGETS:
        src_path = os.path.join(FONTS_DIR, fname)
        if not os.path.exists(src_path):
            print(f'  SKIP (not found): {fname}')
            continue

        basename = os.path.splitext(fname)[0]
        out_path = os.path.join(FONTS_DIR, basename + '.woff2')
        src_kb = os.path.getsize(src_path) // 1024

        cmd = [
            sys.executable, '-m', 'fontTools.subset',
            src_path,
            f'--text-file={tmp_path}',
            '--flavor=woff2',
            '--layout-features=*',
            f'--output-file={out_path}',
        ]

        print(f'  {fname} ({src_kb} KB) → ', end='', flush=True)
        result = subprocess.run(cmd, capture_output=True, text=True)

        if result.returncode != 0:
            print('FAILED')
            if result.stderr:
                print(result.stderr[:800])
        else:
            out_kb = os.path.getsize(out_path) // 1024 if os.path.exists(out_path) else 0
            pct = round(100 * (1 - out_kb / src_kb)) if src_kb > 0 else 0
            print(f'{basename}.woff2 ({out_kb} KB, -{pct}%)')
finally:
    os.unlink(tmp_path)

print()
print('Done. Originals preserved. Regenerate after adding new glyphs:')
print('  python src/scripts/subset-fonts.py')
