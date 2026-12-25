#!/usr/bin/env python3
"""Pull what the website shows out of the Companions app repo.

    python3 tools/sync-from-app.py [path to the app repo]      (default: ../companions)

Copies every fish and prop picture into src/assets/, and reads the app's own source for
the facts the pages are built from, so the site can never drift from the app:

  src/data/species.json   every species: its pack, picture, tank scale, swim style and
                          its name in every app language (from Localizable.xcstrings);
                          a bug also says how it gets about its garden
  src/data/packs.json     the packs in the app's order, with names, taglines and which
                          come free
  src/data/styles.json    the tank styles with water, with their names and GlassPalette
                          numbers (the two glass tanks have no water to draw)
  src/data/props.json     the props with names and the opaque footprint of each picture
                          (measured by tools/footprints.swift, as the app does), and which
                          are seasonal
  src/data/premade.json   the Explore page's ready-made tanks, per widget size: the
                          Christmas tank, then the six for any time of year
  src/data/gardens.json   the same for the gardens, the ones for any time of year
  src/data/sync.json      when this ran and from which app commit

The Swift sources are read with small, deliberate regular expressions that match the
app's house style; if the app changes shape the asserts below fail loudly rather than
writing a wrong site.
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import date

ROOT = pathlib.Path(__file__).resolve().parents[1]
APP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT.parent / "companions").resolve()
SRC = APP / "companions"
LANGS = ["en", "ar", "de", "es", "fr", "it", "ja", "ko", "pt", "ru", "th", "vi", "zh-Hans", "zh-Hant"]
DATA = ROOT / "src" / "data"
ASSETS = ROOT / "src" / "assets"

if not (SRC / "Models" / "FishSpecies.swift").exists():
    sys.exit(f"No Companions app at {APP}: pass the path to the app repo")


def read(relative: str) -> str:
    return (SRC / relative).read_text(encoding="utf-8")


def block(text: str, start: str, open_: str = "{", close: str = "}") -> str:
    """The body of the first `{ … }` (or `[ … ]`) that follows the regex `start`, balanced."""
    match = re.search(start, text)
    assert match, f"no match for {start!r}"
    i = text.index(open_, match.end())
    depth = 0
    for j in range(i, len(text)):
        if text[j] == open_:
            depth += 1
        elif text[j] == close:
            depth -= 1
            if depth == 0:
                return text[i + 1 : j]
    raise AssertionError(f"unbalanced brackets after {start!r}")


def cases(enum_body: str) -> list[tuple[str, str]]:
    """(case name, raw value) for every `case` line of an enum body."""
    found = []
    for line in enum_body.splitlines():
        m = re.match(r"\s*case (\w+)(?: = \"([^\"]+)\")?\s*(//.*)?$", line)
        if m:
            found.append((m.group(1), m.group(2) or m.group(1)))
    return found


def localized_switch(body: str) -> dict[str, str]:
    """{case: English key} from a switch of `case .x: String(localized: "…")` lines."""
    return dict(re.findall(r'case \.(\w+): String\(localized: "([^"]+)"\)', body))


def grouped_switch(body: str) -> dict[str, str]:
    """{case: value} from a switch whose lines read `case .a, .b: value` (one value per line)."""
    out = {}
    for line in body.splitlines():
        m = re.match(r"\s*case ((?:\.\w+(?:, )?)+): (.+?)\s*$", line)
        if m:
            for name in re.findall(r"\.(\w+)", m.group(1)):
                out[name] = m.group(2).strip()
    return out


# ---- names in every language ---------------------------------------------------------
catalog = json.loads((SRC / "Localizable.xcstrings").read_text(encoding="utf-8"))["strings"]


def names(key: str) -> dict[str, str]:
    entry = catalog.get(key, {}).get("localizations", {})
    out = {"en": key}
    for lang in LANGS[1:]:
        value = entry.get(lang, {}).get("stringUnit", {}).get("value")
        out[lang] = value if value else key
    return out


# ---- packs and species ----------------------------------------------------------------
species_src = read("Models/FishSpecies.swift")
pack_body = block(species_src, r"enum FishPack\b")
pack_cases = cases(pack_body)
pack_names = localized_switch(block(pack_body, r"var displayName: String"))
pack_taglines = localized_switch(block(pack_body, r"var tagline: String"))
free_packs = {
    name for name, comes in grouped_switch(block(pack_body, r"var comesWithApp: Bool")).items() if comes == "true"
}
# Fish live in the tanks and bugs in the gardens, a whole pack at a time.
pack_habitat = {
    name: value.lstrip(".")
    for line in re.sub(r",\n\s+", ", ", block(pack_body, r"var habitat: Habitat")).splitlines()
    for name, value in grouped_switch(line).items()
}
assert len(pack_cases) == 18, pack_cases
assert free_packs == {"stock", "stockBugs", "freshwater"}, free_packs
assert sorted(n for n, h in pack_habitat.items() if h == "garden") == ["butterfly", "butterfly2", "moth", "stockBugs"], pack_habitat

species_body = block(species_src, r"enum FishSpecies\b")
species_cases = cases(species_body)
species_pack = grouped_switch(block(species_body, r"var pack: FishPack"))
species_scale = grouped_switch(block(species_body, r"var tankScale: CGFloat"))
species_swim = grouped_switch(block(species_body, r"var swimStyle: SwimStyle"))
species_footing = grouped_switch(block(species_body, r"var footing: CGFloat"))
species_names = localized_switch(block(species_body, r"var displayName: String"))
assert len(species_cases) == 86, len(species_cases)  # 16 packs of five, three stock fish and three stock bugs
# The few pictures not named after their species.
image_body = block(species_body, r"var imageName: String")
species_image = dict(re.findall(r'case \.(\w+): "([^"]+)"', image_body))
for moth in re.findall(r"\.(\w+Moth)\b", image_body):
    species_image[moth] = dict(species_cases)[moth].removesuffix("_moth")
# How each bug gets about its garden, and how its picture stands.
species_bug = {
    name: {"style": style, "fromAbove": bool(above), "lie": float(lie or 0), "stand": float(stand)}
    for name, style, above, lie, stand in re.findall(
        r"case \.(\w+): Bug\(style: \.(\w+)(, isSeenFromAbove: true)?(?:, lie: (-?[\d.]+) \* \.pi / 180)?, stand: (-?[\d.]+)",
        block(species_body, r"var bug: Bug\?"),
    )
}
assert len(species_bug) == 18, species_bug
# The tray's captions are cut to fit under a chip ("Cabbage", "Atlas"). In English the App
# Store listing gives these bugs their full names, and so does the site.
FULL_ENGLISH = {
    "blueMorpho": "Blue morpho",
    "cabbageWhite": "Cabbage white",
    "tigerSwallowtail": "Tiger swallowtail",
    "pinkGlasswing": "Pink glasswing",
    "blueSwallowtail": "Blue swallowtail",
    "zebraLongwing": "Zebra longwing",
    "rosyMapleMoth": "Rosy maple moth",
    "atlasMoth": "Atlas moth",
    "lunaMoth": "Luna moth",
}

image_dirs = [d for d in (SRC / "Images").iterdir() if d.is_dir()]


def find_picture(raw: str) -> pathlib.Path:
    hits = [d / f"{raw}.png" for d in image_dirs if (d / f"{raw}.png").exists()]
    assert len(hits) == 1, f"{raw}: {hits}"
    return hits[0]


shutil.rmtree(ASSETS / "fish", ignore_errors=True)
(ASSETS / "fish").mkdir(parents=True)
species = []
for name, raw in species_cases:
    picture = find_picture(species_image.get(name, raw))
    shutil.copy2(picture, ASSETS / "fish" / f"{raw}.png")
    species.append(
        {
            "id": raw,
            "case": name,
            "pack": species_pack[name].lstrip("."),
            "image": f"fish/{raw}.png",
            "tankScale": float(species_scale.get(name, "1")),
            "swimStyle": species_swim.get(name, ".swimmer").lstrip("."),
            "footing": float(species_footing.get(name, "0")),
            "names": names(species_names[name]) | ({"en": FULL_ENGLISH[name]} if name in FULL_ENGLISH else {}),
            "habitat": pack_habitat[species_pack[name].lstrip(".")],
            **({"bug": species_bug[name]} if name in species_bug else {}),
        }
    )

packs = []
for name, raw in pack_cases:
    packs.append(
        {
            "id": name,
            "names": names(pack_names[name]),
            "taglines": names(pack_taglines[name]),
            "habitat": pack_habitat[name],
            "comesWithApp": name in free_packs,
            "species": [s["id"] for s in species if s["pack"] == name],
        }
    )
assert all(len(p["species"]) in (3, 5) for p in packs), [(p["id"], len(p["species"])) for p in packs]

# ---- styles and palettes ---------------------------------------------------------------
style_body = block(read("Models/TankStyle.swift"), r"enum TankStyle\b")
style_cases = cases(style_body)
style_names = localized_switch(block(style_body, r"var displayName: String"))
assert len(style_cases) == 11, style_cases

glass_src = read("Views/Tank/GlassBackground.swift")
# The styles with no water of their own (Clear Glass and Frosted Glass), which show
# whatever is behind the tank through the system's glass. The site has no way to draw
# them yet, so they're left out of styles.json, and every page that lists the styles
# lists the waters.
see_through = set(
    re.findall(r"\.(\w+)", re.search(r"case ((?:\.\w+(?:, )?)+): nil", block(glass_src, r"var palette: GlassPalette\?")).group(1))
)
assert see_through == {"clearGlass", "frostedGlass"}, see_through
rgb = r"GlassRGB\(r: ([\d.]+), g: ([\d.]+), b: ([\d.]+)\)"


def parse_rgb(text: str) -> list[float]:
    if text.strip() == ".white":
        return [1.0, 1.0, 1.0]
    m = re.fullmatch(rgb, text.strip())
    assert m, text
    return [float(m.group(i)) for i in (1, 2, 3)]


palettes = {}
for m in re.finditer(r"static let (\w+) = GlassPalette\(\n(.*?)\n    \)", glass_src, re.S):
    body = m.group(2)
    water = [
        {"at": float(a), "rgb": [float(r), float(g), float(b)]}
        for a, r, g, b in re.findall(r"GlassStop\(([\d.]+), r: ([\d.]+), g: ([\d.]+), b: ([\d.]+)\)", body)
    ]
    bed = re.search(r"bed: (\.white|GlassRGB\([^)]*\))", body).group(1)
    shadow = re.search(r"shadow: (GlassRGB\([^)]*\))", body).group(1)
    highlight = re.search(r"highlight: ([\d.]+)", body)
    shadow_opacity = re.search(r"shadowOpacity: ([\d.]+)", body)
    haze_reach = re.search(r"hazeReach: ([\d.]+)", body)
    button = re.search(r"buttonTint: (GlassRGB\([^)]*\))", body).group(1)
    palettes[m.group(1)] = {
        "water": water,
        "bed": parse_rgb(bed),
        "shadow": parse_rgb(shadow),
        "shadowOpacity": float(shadow_opacity.group(1)) if shadow_opacity else 0.35,
        "highlight": float(highlight.group(1)) if highlight else 1.0,
        # How far up the glass the haze from the bed climbs, as a share of the usual
        # (`GlassPalette.haze`): Holly's climbs nine tenths as far.
        "hazeReach": float(haze_reach.group(1)) if haze_reach else 1.0,
        "buttonTint": parse_rgb(button),
    }
haze_src = re.search(r"static let hazeRamp[^\[]*\[(.*?)\n    \]", glass_src, re.S).group(1)
haze = [(float(a), float(o)) for a, o in re.findall(r"\(([\d.]+), ([\d.]+)\),", haze_src)]
assert len(haze) == 5, haze

styles = []
for name, raw in style_cases:
    if name in see_through:
        continue
    assert name in palettes, f"no palette for {name}"
    styles.append({"id": name, "names": names(style_names[name]), "palette": palettes[name]})
assert len(styles) == 9, [s["id"] for s in styles]

# ---- props ----------------------------------------------------------------------------
prop_src = read("Support/Image+Prop.swift")
prop_body = block(prop_src, r"enum Prop\b")
prop_cases = cases(prop_body)
prop_names = localized_switch(block(prop_body, r"var displayName: String"))
# The Add prop sheet offers the seasonal props first, under a heading of their own, then
# the ones made for a tank (the presets first), then the ones made for a garden. Any prop
# can go in either.
def prop_list(start: str) -> list[str]:
    return re.findall(r"\.(\w+)", block(prop_body, start, "[", "]"))


presets = prop_list(r"static let presets: \[Prop\] =")
seasonal = prop_list(r"static let seasonal: \[Prop\] =")
for_tanks = presets + prop_list(r"static let forTanks: \[Prop\] = presets \+")
for_gardens = prop_list(r"static let forGardens: \[Prop\] =")
assert re.search(r"static let decorations: \[Prop\] = seasonal \+ forTanks \+ forGardens", prop_body), "decorations changed shape"
decorations = seasonal + for_tanks + for_gardens
assert len(prop_cases) == 40, prop_cases
assert seasonal == ["christmasTree", "snowman", "present", "wreath"], seasonal
assert len(for_gardens) == 12, for_gardens
assert len(decorations) == 39, decorations  # every prop but the bubble, which the tank draws itself
fit_allowance = grouped_switch(block(prop_src, r"private var fitAllowance: CGFloat"))

shutil.rmtree(ASSETS / "props", ignore_errors=True)
(ASSETS / "props").mkdir(parents=True)
prop_pictures = []
for name, raw in prop_cases:
    picture = SRC / "Images" / "props" / f"{raw}.png"
    assert picture.exists(), picture
    shutil.copy2(picture, ASSETS / "props" / f"{raw}.png")
    prop_pictures.append(ASSETS / "props" / f"{raw}.png")

footprints = {}
swiftc = shutil.which("xcrun")
if swiftc:
    with tempfile.TemporaryDirectory() as tmp:
        exe = pathlib.Path(tmp) / "footprints"
        subprocess.run(["xcrun", "swiftc", "-O", str(ROOT / "tools" / "footprints.swift"), "-o", str(exe)], check=True)
        out = subprocess.run([str(exe), *map(str, prop_pictures)], check=True, capture_output=True, text=True).stdout
        footprints = json.loads(out)
else:
    print("warning: no Swift toolchain, props will be placed by their whole picture", file=sys.stderr)

props = []
for name, raw in prop_cases:
    measured = footprints.get(raw)
    if measured is None:
        measured = {"size": [300, 300], "footprint": [0, 0, 300, 300]}
    props.append(
        {
            "id": name,
            "raw": raw,
            "image": f"props/{raw}.png",
            "names": names(prop_names[name]),
            "size": measured["size"],
            "footprint": measured["footprint"],
            "fitAllowance": float(fit_allowance.get(name, "1")),
            "isDecoration": name in decorations,
            "isSeasonal": name in seasonal,
            "isForGardens": name in for_gardens,
        }
    )

# ---- the ready-made tanks -------------------------------------------------------------
premade_src = read("Models/PremadeTanks.swift")


def tanks_in(body: str, kind: str = "tank") -> list[dict]:
    """Every `tank(.style, [standing(…), …])` in `body` (or `garden(…)`), in order."""
    tanks = []
    for m in re.finditer(kind + r"\(\.(\w+), \[(.*?)\]\)", body, re.S):
        placed = [
            {"prop": p, "x": float(x), "y": float(y), "side": float(s), "flipped": bool(f)}
            for p, x, y, s, f in re.findall(
                r"standing\(\.(\w+), x: ([\d.]+), y: ([\d.]+), side: ([\d.]+)(, flipped: true)?\)", m.group(2)
            )
        ]
        tanks.append({"style": m.group(1), "props": placed})
    return tanks


# Each size lists its Christmas tank first, then the six for any time of year, as the
# Explore page does (`PremadeTanks.designs(for:)`). The site draws the three sizes there
# were before the extra large one, which is the large tank's six under more water.
assert re.search(r"\[christmas\(for: size\)\] \+ yearRound\(for: size\)", premade_src), "Explore's order changed"
premade = {}
for size in ("small", "medium", "large"):
    christmas = tanks_in(re.search(rf"private static let christmas{size.capitalize()} = (tank\(.*?\]\))\n", premade_src, re.S).group(1))
    year_round_tanks = tanks_in(block(premade_src, rf"private static let {size}: \[TankDesign\] =", "[", "]"))
    assert len(christmas) == 1 and christmas[0]["style"] == "holly", (size, christmas)
    assert len(year_round_tanks) == 6, (size, len(year_round_tanks))
    premade[size] = christmas + year_round_tanks

# ---- the ready-made gardens -----------------------------------------------------------
garden_src = read("Models/PremadeGardens.swift")
gardens = {
    size: tanks_in(block(garden_src, rf"private static let {size}: \[TankDesign\] =", "[", "]"), "garden")
    for size in ("small", "medium")
}
# The large garden is the small one with every prop `largeScale` times as big, as far
# across the glass and as far from its foot (`PremadeGardens.grown`). The small glass is
# 170 points tall and the large 382, each drawn 190 units per 170 points.
large_scale = float(re.search(r"private static let largeScale = ([\d.]+)", garden_src).group(1))
assert re.search(r"private static let large: \[TankDesign\] = small\.map", garden_src), "the large gardens changed shape"
share = large_scale * 170 / 382
gardens["large"] = [
    {
        "style": g["style"],
        "props": [
            {**p, "y": round(1 - (1 - p["y"]) * share, 4), "side": round(p["side"] * share, 4)} for p in g["props"]
        ],
    }
    for g in gardens["small"]
]
assert all(len(v) == 7 for v in gardens.values()), {k: len(v) for k, v in gardens.items()}

# ---- write ------------------------------------------------------------------------------
DATA.mkdir(parents=True, exist_ok=True)


def write(name: str, value) -> None:
    (DATA / name).write_text(json.dumps(value, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


write("species.json", species)
write("packs.json", packs)
write("styles.json", styles)
write("props.json", props)
write("premade.json", premade)
write("gardens.json", gardens)
write("glass.json", {"hazeRamp": [{"at": a, "opacity": o} for a, o in haze]})
commit = subprocess.run(["git", "-C", str(APP), "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
write("sync.json", {"date": date.today().isoformat(), "appCommit": commit or None, "languages": LANGS})
print(
    f"{len(species)} species in {len(packs)} packs, {len(styles)} styles, {len(props)} props, "
    f"{sum(len(v) for v in premade.values())} ready-made tanks, {sum(len(v) for v in gardens.values())} gardens, from app commit {commit or '?'}"
)
