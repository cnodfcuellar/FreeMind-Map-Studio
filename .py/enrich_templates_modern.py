"""
enrich_templates_modern.py
Enriquece todas las plantillas (sampleMaps.ts y additionalTemplates.ts) para aprovechar
las nuevas capacidades de FreeMind Map Studio:
- Nubes canónicas (6 formas en lugar de 'round-rectangle'/'arc' heredados).
- Envolventes 'hull' (ceñida a los nodos) y 'box', estilos 'classic'/'organic'/'soft',
  'cloudArcSize', 'cloudPuffiness' y 'cloudSeed' determinista.
- Fondos modernos en nubes: 'pattern' (isometric, honeycomb, dots, grid, diamonds, crosses,
  lines, stripes) y 'gradient' (radial, to-br, to-r, to-b) con opacidad sutil.
- Bordes avanzados en nubes: 'double' bicolor con 'borderGap', 'dotted' con 'diamond'/'square'/'circle',
  'wavy' con altura/ancho y 'zigzag' con altura/frecuencia.
- shapeOptions en nubes 'rectangle', 'bubble' y 'oval'.
"""

import re
from pathlib import Path

ROOT = Path(r"d:\admin\OneDrive\Documents\IA-code\FreeplaneWeb\Freemind")
FILES = [
    ROOT / "src" / "utils" / "sampleMaps.ts",
    ROOT / "src" / "utils" / "additionalTemplates.ts",
]

PATTERNS = ["isometric", "honeycomb", "dots", "grid", "diamonds", "crosses", "lines", "stripes"]
GRAD_DIRS = ["radial", "to-br", "to-r", "to-b"]
CLOUD_STYLES = ["organic", "soft", "classic"]
TAIL_STYLES = ["curved", "thought", "straight"]
DOT_SHAPES = ["diamond", "circle", "square"]
CORNER_STYLES = ["rounded", "bevel", "concave"]


def extract_hex(block: str, key: str, fallback: str = "#3b82f6") -> str:
    m = re.search(rf"{key}\s*:\s*'(#(?:[0-9a-fA-F]{{6}}|[0-9a-fA-F]{{3}}))'", block)
    return m.group(1) if m else fallback


def find_matching_brace(text: str, open_idx: int) -> int:
    depth = 0
    for i in range(open_idx, len(text)):
        c = text[i]
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
    return -1


def enrich_cloud_block(body: str, idx: int) -> str:
    # Skip if already enriched with modern cloud qualities
    if "cloudFit:" in body or "cloudStyle:" in body:
        return body

    # Normalize legacy shapes
    shape_match = re.search(r"shape\s*:\s*'([^']+)'", body)
    shape = shape_match.group(1) if shape_match else "cloud-scallop"
    if shape == "round-rectangle":
        body = re.sub(r"shape\s*:\s*'round-rectangle'", "shape: 'rectangle'", body)
        shape = "rectangle"
        if "rectCornerStyle:" not in body:
            sep = "," if not body.rstrip().endswith(",") else ""
            body = body.rstrip() + f"{sep}\n        rectCornerStyle: 'rounded',\n        rectRadius: 18,"
    elif shape == "arc":
        body = re.sub(r"shape\s*:\s*'arc'", "shape: 'rectangle'", body)
        shape = "rectangle"
        if "rectCornerStyle:" not in body:
            sep = "," if not body.rstrip().endswith(",") else ""
            body = body.rstrip() + f"{sep}\n        rectCornerStyle: 'rounded',\n        rectRadius: 28,"

    accent = extract_hex(body, "borderColor", extract_hex(body, "color", "#3b82f6"))
    additions: list[str] = []

    # Scalloped cloud qualities (Hull + organic/soft/classic + sliders + seed)
    if shape == "cloud-scallop":
        fit = "hull" if idx % 2 == 0 else "box"
        style = CLOUD_STYLES[idx % len(CLOUD_STYLES)]
        arc_size = 38 + (idx % 4) * 8
        puff = round(0.28 + (idx % 3) * 0.06, 2)
        seed = 101 + idx * 17
        additions.append(f"cloudFit: '{fit}',")
        additions.append(f"cloudStyle: '{style}',")
        additions.append(f"cloudArcSize: {arc_size},")
        additions.append(f"cloudPuffiness: {puff},")
        if style == "organic":
            additions.append(f"cloudSeed: {seed},")

    # Shared shapeOptions for rectangle / bubble / oval
    if shape == "rectangle" and "shapeOptions:" not in body and idx % 3 == 1:
        cstyle = CORNER_STYLES[idx % len(CORNER_STYLES)]
        additions.append(
            f"shapeOptions: {{ rectCornerStyle: '{cstyle}', rectRadius: {16 if cstyle == 'rounded' else 12} }},"
        )
    elif shape == "bubble" and "shapeOptions:" not in body:
        tstyle = TAIL_STYLES[idx % len(TAIL_STYLES)]
        additions.append(
            f"shapeOptions: {{ tailStyle: '{tstyle}', tailSide: 'bottom', tailLength: 14, tailWidth: 16 }},"
        )
    elif shape == "oval" and "shapeOptions:" not in body and idx % 2 == 0:
        rot = -2 if idx % 4 == 0 else 2
        additions.append(f"shapeOptions: {{ ovalRotation: {rot} }},")

    # Modern background fill (if no bgType set)
    if "bgType:" not in body:
        if idx % 3 == 0:
            pat = PATTERNS[idx % len(PATTERNS)]
            additions.append("bgType: 'pattern',")
            additions.append(f"cloudPattern: '{pat}',")
            additions.append(f"cloudPatternColor: '{accent}',")
            additions.append(f"cloudPatternSize: {18 + (idx % 3) * 4},")
            additions.append("cloudPatternOpacity: 0.25,")
        elif idx % 3 == 1:
            gdir = GRAD_DIRS[idx % len(GRAD_DIRS)]
            additions.append("bgType: 'gradient',")
            additions.append(f"gradientColor1: '{accent}',")
            additions.append("gradientColor2: '#f8fafc',")
            additions.append(f"gradientDirection: '{gdir}',")

    # Ensure subtle opacity if missing
    if "opacity:" not in body:
        additions.append("opacity: 0.12,")

    # Advanced border variants when not already detailed
    if "borderGap:" not in body and "borderDotShape:" not in body and "borderWaveHeight:" not in body and "borderZigzagHeight:" not in body:
        if "borderDash:" in body:
            dm = re.search(r"borderDash\s*:\s*'([^']+)'", body)
            dash = dm.group(1) if dm else "dashed"
            if dash == "dotted":
                dshape = DOT_SHAPES[idx % len(DOT_SHAPES)]
                additions.append(f"borderDotShape: '{dshape}',")
                additions.append("borderDotSpacing: 9,")
            elif dash == "double":
                additions.append("borderGap: 3.5,")
                additions.append(f"borderColorInner: '{accent}',")
                additions.append("borderColorOuter: '#0f172a',")
            elif dash == "wavy":
                additions.append("borderWaveHeight: 8,")
                additions.append("borderWaveWidth: 32,")
            elif dash == "zigzag":
                additions.append("borderZigzagHeight: 7,")
                additions.append("borderZigzagFreq: 18,")
        else:
            # Tastefully assign a modern border style to bare clouds
            mod = idx % 5
            if mod == 0:
                additions.append("borderDash: 'double',")
                additions.append("borderGap: 3,")
                additions.append(f"borderColorInner: '{accent}',")
                additions.append(f"borderColorOuter: '{accent}',")
                additions.append("borderWidth: 1.5,")
            elif mod == 1:
                additions.append("borderDash: 'dotted',")
                additions.append("borderDotShape: 'diamond',")
                additions.append("borderDotSpacing: 10,")
                additions.append("borderWidth: 2,")
            elif mod == 2:
                additions.append("borderDash: 'wavy',")
                additions.append("borderWaveHeight: 7,")
                additions.append("borderWaveWidth: 34,")
                additions.append("borderWidth: 1.5,")
            elif mod == 3:
                additions.append("borderDash: 'zigzag',")
                additions.append("borderZigzagHeight: 6,")
                additions.append("borderZigzagFreq: 18,")
                additions.append("borderWidth: 1.5,")

    if not additions:
        return body

    # Guarantee trailing comma on last existing property line
    stripped = body.rstrip()
    if stripped and not stripped.endswith(","):
        stripped += ","
    extra = "\n".join(f"        {line}" for line in additions)
    return f"{stripped}\n{extra}\n      "


def process_file(path: Path, start_idx: int) -> int:
    text = path.read_text(encoding="utf-8")
    marker = "cloud: {"
    pos = 0
    out_parts: list[str] = []
    idx = start_idx

    while True:
        found = text.find(marker, pos)
        if found == -1:
            out_parts.append(text[pos:])
            break
        open_brace = found + len(marker) - 1
        close_brace = find_matching_brace(text, open_brace)
        if close_brace == -1:
            out_parts.append(text[pos:])
            break

        out_parts.append(text[pos:open_brace + 1])
        inner = text[open_brace + 1:close_brace]
        new_inner = enrich_cloud_block(inner, idx)
        out_parts.append(new_inner)
        pos = close_brace
        idx += 1

    new_text = "".join(out_parts)
    if new_text != text:
        path.write_text(new_text, encoding="utf-8")
    print(f"Processed {path.name}: {idx - start_idx} cloud blocks enriched")
    return idx


def main():
    idx = 0
    for f in FILES:
        idx = process_file(f, idx)
    print(f"Total cloud blocks enriched: {idx}")


if __name__ == "__main__":
    main()
