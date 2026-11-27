# Project 02: Pedestrian Crossing Traffic Light

A traffic light for cars plus a crosswalk button for people.

1. Cars have a **green** light.
2. Press the **blue button**. After the cars have had at least 5 seconds
   of green, the light turns **yellow**, then **red**.
3. The **WALK** light turns on and the buzzer beeps slowly. It's safe to cross.
4. The WALK light flashes and the beeps speed up: hurry!
5. Back to green for the cars.

**What you learn:** state machines, timing with `millis()` (no `delay()`),
buttons, and making sounds with `tone()`.

## Run it in the simulator

1. Open **this folder** (`01SimpleProject02`) in VS Code.
2. Build: click the ✓ in the bottom status bar.
3. Press `F1` and run **Wokwi: Start Simulator**.
4. Click the blue button and watch the messages in the terminal panel.

## Files

- [src/main.cpp](src/main.cpp): the program. The **TRY THIS** ideas are at the top.
- [diagram.json](diagram.json): the virtual circuit.
- [PARTS_LIST.md](PARTS_LIST.md): **items needed** to build it for real, plus wiring.
