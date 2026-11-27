# Project 03: Mini Weather Station

Measure temperature and humidity and show them on an LCD screen.

- The **LCD** shows the temperature (line 1) and humidity (line 2).
- The **blue button** switches between °C and °F.
- The **red HOT LED** turns on at 30 °C or above.
- The Serial Monitor prints every reading.

**What you learn:** reading a sensor, using libraries, the I2C bus,
LCD screens, decimal numbers (`float`), and handling sensor errors.

## Run it in the simulator

1. Open **this folder** (`01SimpleProject03`) in VS Code.
2. Build: click the ✓ in the bottom status bar. The first build downloads
   the sensor and LCD libraries.
3. Press `F1` and run **Wokwi: Start Simulator**.
4. **Click the DHT22 sensor** (the white box) and drag the sliders to
   change the weather. Push the temperature above 30 °C to light the HOT LED.

## Files

- [src/main.cpp](src/main.cpp): the program. The **TRY THIS** ideas are at the top.
- [diagram.json](diagram.json): the virtual circuit.
- [PARTS_LIST.md](PARTS_LIST.md): **items needed** to build it for real,
  wiring, and troubleshooting.
