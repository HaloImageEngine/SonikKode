# 01SP_MP3Player: ESP32 + DFPlayer Mini MP3 Player

A real MP3 player with buttons and a volume knob.

| Control | What it does |
|---------|--------------|
| **\|<< PREV** (yellow) | Previous track |
| **PLAY / PAUSE** (green) | Start, pause, resume |
| **NEXT >>\|** (yellow) | Next track |
| **Knob** | Volume (0–30) |
| **Green LED** | On while playing |

When a song ends, the next one starts automatically.

**What you learn:** controlling another module over a serial port
(`Serial2`), structs and arrays, handling events from a device, and
writing code that works with *or* without a part connected.

## Simulator vs. real hardware

- **Real hardware:** the DFPlayer Mini plays your MP3s from a microSD card
  through a speaker.
- **Wokwi simulator:** Wokwi has no DFPlayer part, so the program detects
  that it's missing and switches to **demo mode**. It plays three simple
  melodies on a buzzer instead. All the buttons and the knob work the same
  way, so you can test everything. The Serial Monitor shows what's happening.

## Run it in the simulator

1. Open **this folder** (`01SP_MP3Player`) in VS Code.
2. Build: click the ✓ in the bottom status bar.
3. Press `F1` and run **Wokwi: Start Simulator**.
4. Click **PLAY / PAUSE**. It takes about a second to start because the
   program first looks for a DFPlayer.

## Preparing the microSD card (real hardware)

1. Format the card as **FAT32** (32 GB or smaller).
2. Create a folder named **`mp3`** on the card.
3. Name your songs with 4-digit numbers: `0001.mp3`, `0002.mp3`,
   `0003.mp3` … You can add text after the number, e.g.
   `0001 My Song.mp3`.
4. Set `TRACK_COUNT` in [src/main.cpp](src/main.cpp) to the number of songs.

## Files

- [src/main.cpp](src/main.cpp): the program. The **TRY THIS** ideas are at the top.
- [diagram.json](diagram.json): the virtual circuit (without the DFPlayer).
- [PARTS_LIST.md](PARTS_LIST.md): **items needed**, wiring and troubleshooting.
- [index.html](index.html): overview page with estimated prices and Amazon links.
