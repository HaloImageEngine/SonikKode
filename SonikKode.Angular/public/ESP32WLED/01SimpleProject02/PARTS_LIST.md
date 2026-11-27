# Parts List: Pedestrian Crossing Traffic Light

You don't need any of this to use the Wokwi simulator. Buy these parts
when you want to build the project for real.

## Items needed

| Qty | Item | Notes |
|----:|------|-------|
| 1 | **ESP32 DevKit V1** (ESP32-WROOM-32, 30-pin) | The board used in the simulator. Most "ESP32 dev board" listings work. |
| 1 | **USB cable** for the board | Usually micro-USB or USB-C. It must be a *data* cable, not a charge-only one. |
| 1 | Red LED, 5 mm | Car "stop" light |
| 1 | Yellow LED, 5 mm | Car "slow" light |
| 1 | Green LED, 5 mm | Car "go" light |
| 1 | White LED, 5 mm | Pedestrian "WALK" light |
| 4 | **220 Ω resistors** (red-red-brown bands) | One per LED. Without them the LEDs can burn out. 150–330 Ω also works. |
| 1 | Push button, 4-pin tactile (6×6 mm or 12×12 mm) | The "Press to cross" button |
| 1 | **Passive** buzzer (3–5 V) | Must be *passive* so it can play different pitches. An *active* buzzer will only make one sound. |
| 1 | Breadboard, 830-point (full size) | A 30-pin ESP32 is wide, so a full-size board gives room on both sides. |
| ~15 | Jumper wires, male-to-male | Assorted colors make wiring easier to follow. |

**Tip:** an "ESP32 starter kit" or "Arduino starter kit" usually includes
everything here except the ESP32 board, and works for lots of future
projects too.

## Wiring

| Part | Connect from | To |
|------|--------------|----|
| Red LED | GPIO **25** → 220 Ω → LED long leg (+) | LED short leg (−) → GND |
| Yellow LED | GPIO **26** → 220 Ω → LED long leg (+) | LED short leg (−) → GND |
| Green LED | GPIO **27** → 220 Ω → LED long leg (+) | LED short leg (−) → GND |
| White WALK LED | GPIO **19** → 220 Ω → LED long leg (+) | LED short leg (−) → GND |
| Button | GPIO **14** → one leg | The diagonally opposite leg → GND |
| Buzzer | GPIO **18** → buzzer **+** | Buzzer **−** → GND |

LEDs only work one way round. The **longer leg** is +.
