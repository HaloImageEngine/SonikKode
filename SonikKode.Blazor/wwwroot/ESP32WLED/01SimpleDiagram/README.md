# ESP32 Beginner Lab (with the Wokwi Simulator)

Learn the ESP32 step by step without any hardware. Everything runs on a
virtual ESP32 inside VS Code using **Wokwi**. When you buy a real board,
the same code works on it.

## The virtual circuit

| Part                  | ESP32 pin | Used in lessons |
|-----------------------|-----------|-----------------|
| Red LED + 220 Ω       | GPIO 26   | 1, 2, 3, 4      |
| Green push button     | GPIO 14   | 3, 5            |
| Potentiometer (knob)  | GPIO 34   | 4, 5            |
| 16-LED NeoPixel ring  | GPIO 13   | 5               |

The wiring is defined in [diagram.json](diagram.json). The pin names
used in the code are in [src/pins.h](src/pins.h).

## One-time setup

1. Install the VS Code extensions **PlatformIO IDE** and **Wokwi Simulator**.
2. Open this folder in VS Code. PlatformIO will download the ESP32 tools
   the first time. This takes a few minutes.
3. Press `F1` and run **Wokwi: Request a New License**. It's free and
   only needs a Wokwi account.

## Running a lesson

1. Open [src/main.cpp](src/main.cpp) and set `#define LESSON 1` (1 to 5).
2. **Build**: click the ✓ in the bottom status bar (or `Ctrl+Alt+B`).
3. **Simulate**: open `diagram.json` or press `F1` and run
   **Wokwi: Start Simulator**.
4. Click the button and drag the knob directly in the simulator window.
   Serial output appears in the terminal panel.

> After changing code, **build again**. Wokwi runs whatever was built last.

## Lessons

| # | File | You learn |
|---|------|-----------|
| 1 | [lesson1_blink.h](src/lessons/lesson1_blink.h) | `setup()`/`loop()`, digital output, `delay()` |
| 2 | [lesson2_serial.h](src/lessons/lesson2_serial.h) | Serial Monitor, variables, `millis()` |
| 3 | [lesson3_button.h](src/lessons/lesson3_button.h) | Digital input, pull-ups, debouncing, `if` |
| 4 | [lesson4_potentiometer.h](src/lessons/lesson4_potentiometer.h) | Analog input (ADC), PWM dimming, `map()` |
| 5 | [lesson5_led_ring.h](src/lessons/lesson5_led_ring.h) | Libraries, RGB color, non-blocking animation (how WLED works) |

Each lesson file ends its header comment with **TRY THIS** challenges.
Do them! Changing code and seeing what happens is how you learn.

## Troubleshooting

- **"firmware not found"** in Wokwi: build first. The file must exist at
  `.pio/build/esp32dev/firmware.bin`.
- **Nothing changes after editing**: you forgot to build again.
- **Lesson 5 compile error about NeoPixel**: PlatformIO downloads the
  library automatically from `platformio.ini`. Check your internet
  connection and build again.

## Next steps

- Add a second LED or a buzzer by editing `diagram.json` (in Wokwi, click
  **+** to add parts. The file updates for you).
- Connect the ESP32 to Wi-Fi (Wokwi simulates Wi-Fi too: use SSID
  `Wokwi-GUEST`, no password).
- Flash the real [WLED](https://kno.wled.ge/) firmware to a real ESP32 and
  LED strip.
