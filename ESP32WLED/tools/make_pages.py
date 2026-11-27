"""Generate index.html for each ESP32 beginner project.

Usage:  python tools/make_pages.py
Edit the P (parts) and PROJECTS lists below, then run it again.
"""
import html
import sys
from pathlib import Path
from urllib.parse import quote_plus

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent

def amazon(q):
    return "https://www.amazon.com/s?k=" + quote_plus(q)

# Shared parts: (key) -> (name, est. low, est. high, amazon search, pack note)
P = {
    "esp32":  ("ESP32 DevKit V1 board (30-pin, ESP32-WROOM-32)", 7, 10, "ESP32 DevKit V1 30 pin", "1 board"),
    "usb":    ("USB data cable (micro-USB on most DevKit V1 boards)", 5, 8, "micro USB data cable", "1 cable"),
    "bb":     ("Breadboard, 830-point", 6, 10, "830 point breadboard", "often a 3-pack"),
    "jump":   ("Jumper wire kit (M-M, M-F, F-F)", 6, 9, "dupont jumper wires kit", "~120 wires"),
    "leds":   ("5 mm LED assortment (red, yellow, green, white…)", 6, 9, "5mm LED assortment kit", "~100+ LEDs"),
    "res":    ("Resistor assortment kit (includes 220 Ω)", 7, 10, "resistor assortment kit", "~500+ resistors"),
    "btn":    ("Tactile push buttons, 6×6 mm", 5, 8, "tactile push button switch 6x6", "~50+ buttons"),
    "pot":    ("10 kΩ potentiometer, breadboard-friendly", 6, 9, "10k potentiometer breadboard", "~10 pack"),
    "ring":   ("WS2812B NeoPixel ring, 16 LEDs", 7, 11, "WS2812B 16 LED ring", "1–2 rings"),
    "buzz":   ("Passive buzzer module (not active!)", 5, 8, "passive buzzer module", "~5–10 pack"),
    "dht":    ("DHT22 / AM2302 temp & humidity sensor (3-pin module)", 8, 12, "DHT22 AM2302 module", "1–2 sensors"),
    "lcd":    ("16×2 LCD with I2C backpack (LCD1602 + PCF8574)", 9, 13, "LCD1602 I2C module", "often a 2-pack"),
    "dfp":    ("DFPlayer Mini MP3 module", 6, 10, "DFPlayer Mini MP3 module", "often a 3–5 pack"),
    "spk":    ("Speaker, 3 W, 4–8 Ω (40 mm / 2 in)", 6, 9, "3W 4 ohm small speaker", "2–4 pack"),
    "sd":     ("microSD card, 32 GB or smaller", 5, 8, "32GB micro SD card", "1 card"),
}

PROJECTS = [
    {
        "dir": "01SimpleDiagram",
        "num": "01",
        "title": "ESP32 Beginner Lab",
        "tagline": "Five step-by-step lessons on one circuit, ending in a mini WLED light show.",
        "does": [
            "<b>Lesson 1:</b> blink an LED.",
            "<b>Lesson 2:</b> print messages to the Serial Monitor.",
            "<b>Lesson 3:</b> toggle the LED with a button.",
            "<b>Lesson 4:</b> dim the LED with a knob (potentiometer).",
            "<b>Lesson 5:</b> animate a 16-LED color ring: the button changes the effect and the knob sets the brightness (how WLED works underneath).",
        ],
        "learn": "setup()/loop(), digital and analog input/output, PWM, debouncing, libraries, RGB color, non-blocking animation",
        "parts": [
            ("esp32", 1, "The brain"),
            ("usb", 1, "Power + uploading code"),
            ("leds", 1, "Red LED"),
            ("res", 1, "220 Ω for the LED"),
            ("btn", 1, "Effect / toggle button"),
            ("pot", 1, "Brightness knob"),
            ("ring", 1, "The light show"),
            ("bb", 1, "Building without soldering"),
            ("jump", 10, "Connections"),
        ],
        "shared_from": {},
        "wiring": [
            ("Red LED (+ via 220 Ω)", "GPIO 26"),
            ("Push button", "GPIO 14 &amp; GND"),
            ("Potentiometer middle pin", "GPIO 34 (outer pins to 3V3 &amp; GND)"),
            ("LED ring DIN", "GPIO 13 (VCC to VIN, GND to GND)"),
        ],
        "notes": "Many LED rings come with bare solder pads. You may need to solder on 3 wires or header pins.",
    },
    {
        "dir": "01SimpleProject02",
        "num": "02",
        "title": "Pedestrian Crossing Traffic Light",
        "tagline": "A traffic light for cars plus a crosswalk button, WALK light and beeper for people.",
        "does": [
            "Cars get a <b>green</b> light until someone presses the crossing button.",
            "The light changes <b>green → yellow → red</b> (cars always get at least 5 s of green).",
            "The white <b>WALK</b> light turns on and the buzzer beeps once a second.",
            "Near the end the WALK light flashes and the beeps speed up. Then back to green.",
        ],
        "learn": "state machines, timing with millis() instead of delay(), buttons, sound with tone()",
        "parts": [
            ("esp32", 1, "The brain"),
            ("usb", 1, "Power + uploading code"),
            ("leds", 4, "Red, yellow, green + white WALK"),
            ("res", 4, "220 Ω, one per LED"),
            ("btn", 1, "Press to cross"),
            ("buzz", 1, "Crossing beeps"),
            ("bb", 1, "Building without soldering"),
            ("jump", 15, "Connections"),
        ],
        "shared_from": dict.fromkeys(["esp32", "usb", "leds", "res", "btn", "bb", "jump"], "01"),
        "wiring": [
            ("Red / Yellow / Green LED (+ via 220 Ω)", "GPIO 25 / 26 / 27"),
            ("White WALK LED (+ via 220 Ω)", "GPIO 19"),
            ("Push button", "GPIO 14 &amp; GND"),
            ("Passive buzzer + / −", "GPIO 18 / GND"),
        ],
        "notes": "Get a <b>passive</b> buzzer. An active buzzer only makes one fixed sound.",
    },
    {
        "dir": "01SimpleProject03",
        "num": "03",
        "title": "Mini Weather Station",
        "tagline": "Measure temperature and humidity and show them on an LCD screen.",
        "does": [
            "Reads temperature and humidity from a <b>DHT22</b> sensor every 2 seconds.",
            "Shows them on a <b>16×2 LCD</b> screen.",
            "The <b>blue button</b> switches between °C and °F.",
            "The red <b>HOT</b> LED lights up at 30 °C or above.",
        ],
        "learn": "sensors, libraries, the I2C bus, LCD screens, decimal numbers (float), handling sensor errors",
        "parts": [
            ("esp32", 1, "The brain"),
            ("usb", 1, "Power + uploading code"),
            ("dht", 1, "Temperature + humidity"),
            ("lcd", 1, "The display"),
            ("leds", 1, "Red HOT LED"),
            ("res", 1, "220 Ω for the LED"),
            ("btn", 1, "°C / °F switch"),
            ("bb", 1, "Building without soldering"),
            ("jump", 16, "Incl. 4 female-to-male for the LCD"),
        ],
        "shared_from": dict.fromkeys(["esp32", "usb", "leds", "res", "btn", "bb", "jump"], "01"),
        "wiring": [
            ("DHT22 DATA (VCC to 3V3, GND to GND)", "GPIO 4"),
            ("LCD SDA / SCL (VCC to VIN, GND to GND)", "GPIO 21 / 22"),
            ("Red HOT LED (+ via 220 Ω)", "GPIO 25"),
            ("Push button", "GPIO 14 &amp; GND"),
        ],
        "notes": "If the LCD lights up but shows no text, turn the small contrast screw on its back. If it stays blank, change the address in main.cpp from 0x27 to 0x3F.",
    },
    {
        "dir": "01SP_MP3Player",
        "num": "04",
        "title": "ESP32 MP3 Player",
        "tagline": "Play your own MP3 songs from a microSD card, with buttons and a volume knob.",
        "does": [
            "A <b>DFPlayer Mini</b> plays MP3 files from a microSD card through a speaker.",
            "<b>PREV / PLAY-PAUSE / NEXT</b> buttons control the music.",
            "A <b>knob</b> sets the volume (0–30). A green LED shows when it's playing.",
            "When a song ends, the next one starts automatically.",
            "In the Wokwi simulator (which has no DFPlayer) it switches to <b>demo mode</b> and plays melodies on a buzzer, so every control can still be tested.",
        ],
        "learn": "talking to a module over a serial port (Serial2), structs and arrays, device events, code that works with or without a part connected",
        "parts": [
            ("esp32", 1, "The brain"),
            ("usb", 1, "Power + uploading code"),
            ("dfp", 1, "Plays the MP3 files"),
            ("spk", 1, "Sound output"),
            ("sd", 1, "Holds your songs (FAT32)"),
            ("btn", 3, "Prev / Play-Pause / Next"),
            ("pot", 1, "Volume knob"),
            ("leds", 1, "Green PLAYING LED"),
            ("res", 2, "220 Ω for the LED + 1 kΩ for DFPlayer RX"),
            ("bb", 1, "Building without soldering"),
            ("jump", 18, "Connections"),
        ],
        "shared_from": {**dict.fromkeys(["esp32", "usb", "btn", "pot", "leds", "res", "bb", "jump"], "01")},
        "wiring": [
            ("DFPlayer TX / RX (RX via 1 kΩ)", "GPIO 16 / GPIO 17"),
            ("DFPlayer VCC / GND", "VIN (5 V) / GND"),
            ("DFPlayer SPK_1 / SPK_2", "Speaker (either way round)"),
            ("PREV / PLAY / NEXT buttons", "GPIO 32 / 33 / 25 &amp; GND"),
            ("Volume knob middle pin", "GPIO 34 (outer pins to 3V3 &amp; GND)"),
            ("Green LED (+ via 220 Ω)", "GPIO 26"),
        ],
        "notes": "Format the card as FAT32, make a folder called <code>mp3</code>, and name songs <code>0001.mp3</code>, <code>0002.mp3</code>… Then set <code>TRACK_COUNT</code> in main.cpp.",
    },
]

# Per-project card colours (same palette as the SonikKode project cards)
ACCENTS = {
    "01": ("#9ae2ff", "#1b4f8f"),
    "02": ("#93f8d8", "#0f5556"),
    "03": ("#ffcf92", "#6a3a4e"),
    "04": ("#d2adff", "#4a2a7a"),
}

def money(lo, hi):
    return f"${lo}–${hi}"

def cost(p, only_new=False):
    lo = hi = 0
    for key, _, _ in p["parts"]:
        if only_new and key in p["shared_from"]:
            continue
        lo += P[key][1]; hi += P[key][2]
    return lo, hi

def accent_style(p):
    a, g = ACCENTS.get(p["num"], ("#78c7ff", "#0b2a6b"))
    return f"--accent:{a};--glow:{g}"

# ----------------------------------------------------------------------------
# Shared page chrome. `base` is "" for root pages, "../" for project pages.
# ----------------------------------------------------------------------------

def head(title, description, base):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(description)}">
<meta name="theme-color" content="#000000">
<link rel="icon" href="{base}assets/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="{base}assets/apple-touch-icon.png">
<link rel="stylesheet" href="{base}assets/esp32lab.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>"""

def header(base, current=None):
    links = [(f"{base}master.html", "ESP32 Lab", current == "master")]
    links += [(f"{base}{o['dir']}/index.html", f"Project {o['num']}", current == o["num"]) for o in PROJECTS]
    nav = "".join(
        f'<a href="{h}"{" aria-current=page" if on else ""}>{t}</a>' for h, t, on in links)
    return f"""<header class="site-header">
<div class="shell bar">
<a class="brand" href="/" aria-label="SonikKode home"><img src="{base}assets/logo-wide.webp" width="168" height="56" alt="SonikKode"></a>
<nav aria-label="ESP32 Lab navigation">{nav}</nav>
</div>
</header>"""

def footer(base):
    return f"""<footer class="site-footer">
<div class="shell bar">
<a class="brand" href="/"><img src="{base}assets/logo-wide.webp" width="144" height="48" alt="SonikKode"></a>
<p>SonikKode · ESP32 Beginner Lab</p>
<div class="footer-links"><a href="/">SonikKode home</a><a href="{base}master.html">All ESP32 projects</a><a href="#top">Back to top ↑</a></div>
</div>
</footer>
</body>
</html>
"""

STARTER_KIT_TIP = f"""<div class="tip glass"><b>Money-saving tip:</b> an
<a class="buy" href="{amazon("ESP32 starter kit")}" target="_blank" rel="noopener">ESP32 starter kit ↗</a>
(about $25–$45) usually bundles the board, breadboard, wires, LEDs, resistors, buttons,
a buzzer and often a sensor and LCD. It covers most of these projects in one purchase.</div>"""

PRICE_NOTE = """<p class="fine">Prices are rough estimates in US dollars for typical Amazon listings, and most
parts come in multi-packs. Prices change, so check before you buy. Links open an Amazon search for
each part, so compare reviews and pick a listing that matches the description.</p>"""

# ----------------------------------------------------------------------------
# Project page
# ----------------------------------------------------------------------------

def page(p):
    rows, new_names = [], []
    for key, qty, use in p["parts"]:
        name, plo, phi, q, pack = P[key]
        shared = key in p["shared_from"]
        if not shared:
            new_names.append(name.split(" (")[0])
        badge = (f'<span class="have">Already have from Project {p["shared_from"][key]}</span>'
                 if shared else "")
        rows.append(f"""<tr>
<td>{html.escape(name)}<span class="sub">{use}</span>{badge}</td>
<td class="num">{qty}</td>
<td class="num">{money(plo, phi)}<span class="sub">{pack}</span></td>
<td><a class="buy" href="{amazon(q)}" target="_blank" rel="noopener">Search Amazon ↗</a></td>
</tr>""")

    lo, hi = cost(p)
    totals = f"""<div class="stat glass"><dd>{money(lo, hi)}</dd><dt>Buying everything new</dt></div>"""
    if p["shared_from"]:
        nlo, nhi = cost(p, only_new=True)
        built = ", ".join(sorted(set(p["shared_from"].values())))
        totals += f"""<div class="stat glass"><dd>{money(nlo, nhi)}</dd>
<dt>If you already built Project {built}. Only: {html.escape(", ".join(new_names))}</dt></div>"""

    wiring = "".join(f"<tr><td>{a}</td><td><code>{b}</code></td></tr>" for a, b in p["wiring"])
    does = "".join(f"<li>{d}</li>" for d in p["does"])

    return f"""{head(p["title"] + " · ESP32 Lab · SonikKode", p["tagline"], "../")}
{header("../", p["num"])}
<main id="main" class="shell" style="{accent_style(p)}">

<section class="page-hero">
<p class="eyebrow"><i></i>ESP32 Beginner Project {p["num"]}</p>
<h1 class="page-title">{html.escape(p["title"])}</h1>
<p class="lead">{html.escape(p["tagline"])}</p>
</section>

<section class="block">
<h2>What it does</h2>
<div class="glass pad">
<ul class="does">{does}</ul>
<p class="learn"><b>You learn:</b> {html.escape(p["learn"])}</p>
</div>
</section>

<section class="block">
<h2>Items included</h2>
<div class="table-wrap glass"><table>
<thead><tr><th>Item</th><th class="num">Qty used</th><th class="num">Est. price</th><th>Where to buy</th></tr></thead>
<tbody>{"".join(rows)}</tbody>
<tfoot><tr><td>Estimated total</td><td></td><td class="num">{money(lo, hi)}</td><td></td></tr></tfoot>
</table></div>
<dl class="stats two">{totals}</dl>
{STARTER_KIT_TIP}
{PRICE_NOTE}
</section>

<section class="block">
<h2>Wiring at a glance</h2>
<div class="table-wrap glass"><table>
<thead><tr><th>Part</th><th>ESP32 pin</th></tr></thead>
<tbody>{wiring}</tbody>
</table></div>
<div class="tip glass">{p["notes"]}</div>
</section>

<section class="block">
<h2>Try it free first</h2>
<div class="glass pad">You don't need any parts to start. Open this folder in VS Code, build with
PlatformIO, then press <code>F1</code> and run <b>Wokwi: Start Simulator</b>. Buy the parts when you're
ready to build the real thing. See <a class="buy" href="README.md">README.md</a> for details.</div>
</section>

</main>
{footer("../")}"""

# ----------------------------------------------------------------------------
# Master page
# ----------------------------------------------------------------------------

def master():
    cards = []
    for p in PROJECTS:
        lo, hi = cost(p)
        extra = ""
        if p["shared_from"]:
            nlo, nhi = cost(p, only_new=True)
            extra = f'<li>+{money(nlo, nhi)} after 01</li>'
        cards.append(f"""<a class="card glass" href="{p["dir"]}/index.html" style="{accent_style(p)}">
<div class="card-art"><em class="status" data-status="Live">Runs in Wokwi</em><strong>{p["num"]}</strong></div>
<div class="card-copy">
<p class="eyebrow">Project {p["num"]}</p>
<h3>{html.escape(p["title"])}</h3>
<p>{html.escape(p["tagline"])}</p>
<ul class="tags"><li>All new {money(lo, hi)}</li>{extra}</ul>
<span class="card-link">View project, parts &amp; prices →</span>
</div>
</a>""")

    # One of each unique part covers every project
    keys = list(dict.fromkeys(k for p in PROJECTS for k, _, _ in p["parts"]))
    all_lo = sum(P[k][1] for k in keys); all_hi = sum(P[k][2] for k in keys)
    shop = "".join(f"""<tr><td>{html.escape(P[k][0])}<span class="sub">{P[k][4]}</span></td>
<td class="num">{money(P[k][1], P[k][2])}</td>
<td><a class="buy" href="{amazon(P[k][3])}" target="_blank" rel="noopener">Search Amazon ↗</a></td></tr>"""
                   for k in keys)

    return f"""{head("ESP32 Beginner Lab · SonikKode", "Beginner ESP32 projects you can run free in the Wokwi simulator, then build for real.", "")}
{header("", "master")}
<main id="main" class="shell">

<section class="page-hero">
<p class="eyebrow"><i></i>SonikKode · ESP32 Lab</p>
<h1>ESP32 <em>Beginner Lab</em></h1>
<p class="lead">Beginner ESP32 projects you can run free in the Wokwi simulator, then build for real
with parts from Amazon. From a blinking LED to a mini WLED light show and an MP3 player.</p>
<div class="actions">
<a class="button" href="#projects">Browse projects →</a>
<a class="button ghost" href="#shopping">Shopping list</a>
</div>
<dl class="stats">
<div class="stat glass"><dd>{len(PROJECTS)}</dd><dt>Projects</dt></div>
<div class="stat glass"><dd>$0</dd><dt>To start in the simulator</dt></div>
<div class="stat glass"><dd>${all_lo}+</dd><dt>All parts for every project</dt></div>
<div class="stat glass"><dd>1</dd><dt>ESP32 board runs every project</dt></div>
</dl>
</section>

<section class="section" id="projects">
<div class="section-heading"><h2>Projects</h2><p>Each one builds on the last. Start with Project 01.</p></div>
<div class="grid">{"".join(cards)}</div>
</section>

<section class="section">
<div class="section-heading"><h2>Get started</h2><p>Free, and no parts needed.</p></div>
<ol class="steps">
<li class="glass"><span>1</span>Install VS Code with the <b>PlatformIO IDE</b> and <b>Wokwi Simulator</b> extensions.</li>
<li class="glass"><span>2</span>Get a free Wokwi license: <code>F1</code> → <b>Wokwi: Request a New License</b>.</li>
<li class="glass"><span>3</span>Open a project folder, build with the ✓ in the status bar, then <code>F1</code> → <b>Wokwi: Start Simulator</b>.</li>
</ol>
</section>

<section class="section" id="shopping">
<div class="section-heading"><h2>Shopping list</h2><p>Most parts come in multi-packs, so one of each covers all {len(PROJECTS)} projects.</p></div>
<div class="table-wrap glass"><table>
<thead><tr><th>Item</th><th class="num">Est. price</th><th>Where to buy</th></tr></thead>
<tbody>{shop}</tbody>
<tfoot><tr><td>Estimated total</td><td class="num">{money(all_lo, all_hi)}</td><td></td></tr></tfoot>
</table></div>
{STARTER_KIT_TIP}
{PRICE_NOTE}
</section>

</main>
{footer("")}"""

# ----------------------------------------------------------------------------
# Write everything
# ----------------------------------------------------------------------------

for p in PROJECTS:
    out = ROOT / p["dir"] / "index.html"
    out.write_text(page(p), encoding="utf-8")
    print("wrote", out)

m = master()
for name in ("master.html", "index.html"):   # index.html so /esp32wled/ loads the master page
    (ROOT / name).write_text(m, encoding="utf-8")
    print("wrote", ROOT / name)
