# Parts List: ESP32 + DFPlayer Mini MP3 Player

You don't need any of this to use the Wokwi simulator (demo mode).
Buy these parts when you want to build the real MP3 player.

## Items needed

| Qty | Item | Notes |
|----:|------|-------|
| 1 | **ESP32 DevKit V1** (30-pin) | Same board as the other projects. |
| 1 | **USB data cable** | Not a charge-only cable. |
| 1 | **DFPlayer Mini MP3 module** | Usually sold in 3–5 packs. Cheap clones mostly work (see Troubleshooting). |
| 1 | **Speaker, 3 W, 4 Ω or 8 Ω** | Small "40 mm" or "2 inch" speakers are perfect. The DFPlayer powers it directly. |
| 1 | **microSD card, 32 GB or smaller** | The DFPlayer can't read larger cards. |
| 3 | Push buttons, 4-pin tactile | Prev / Play-Pause / Next |
| 1 | 10 kΩ potentiometer | Volume knob |
| 1 | Green LED, 5 mm | "Playing" light |
| 1 | 220 Ω resistor (red-red-brown) | For the LED |
| 1 | **1 kΩ resistor (brown-black-red)** | Between ESP32 GPIO 17 and DFPlayer RX. It reduces noise and hiss. |
| 1 | Breadboard, 830-point | |
| ~18 | Jumper wires, male-to-male | |
| *(optional)* | *Passive buzzer* | *Only for demo mode on real hardware. Not needed with a DFPlayer.* |

## Wiring

| Part | Part pin | ESP32 pin |
|------|----------|-----------|
| DFPlayer | VCC | **VIN** (5 V) |
| DFPlayer | GND (either one) | **GND** |
| DFPlayer | RX | **GPIO 17** through the **1 kΩ** resistor |
| DFPlayer | TX | **GPIO 16** |
| DFPlayer | SPK_1 / SPK_2 | **Speaker** (either way round) |
| PREV button | one leg / opposite leg | **GPIO 32** / GND |
| PLAY button | one leg / opposite leg | **GPIO 33** / GND |
| NEXT button | one leg / opposite leg | **GPIO 25** / GND |
| Potentiometer | outer pins / middle pin | 3V3 and GND / **GPIO 34** |
| Green LED | long leg via 220 Ω / short leg | **GPIO 26** / GND |
| Buzzer *(optional)* | + / − | **GPIO 27** / GND |

The DFPlayer Mini is breadboard-friendly. Plug it across the centre
gap. Pin 1 (VCC) is marked by a small notch or dot on the top-left.

## Troubleshooting (real hardware)

- **"No DFPlayer found" on real hardware:**
  - Check that TX and RX aren't swapped (DFPlayer **TX → GPIO 16**, **RX → GPIO 17**).
  - Make sure a microSD card is inserted. Many DFPlayers won't answer without one.
  - Some clones respond slowly. In `main.cpp`, try `player.begin(Serial2, false)`.
- **Wrong song plays:** songs must be in the `mp3` folder and named
  `0001.mp3`, `0002.mp3`, …
- **Buzzing or hiss:** add the 1 kΩ resistor on RX, keep wires short,
  and power the board from a good USB port.
- **Very quiet:** turn the knob up. The DFPlayer volume goes from 0 to 30.
