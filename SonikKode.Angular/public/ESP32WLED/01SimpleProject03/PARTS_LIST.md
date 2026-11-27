# Parts List: Mini Weather Station

You don't need any of this to use the Wokwi simulator. Buy these parts
when you want to build the project for real.

## Items needed

| Qty | Item | Notes |
|----:|------|-------|
| 1 | **ESP32 DevKit V1** (ESP32-WROOM-32, 30-pin) | The same board as Projects 01 and 02. |
| 1 | **USB cable** for the board | It must be a *data* cable, not a charge-only one. |
| 1 | **DHT22 temperature & humidity sensor** (also sold as AM2302) | Get the **3-pin module on a small board**. It has the pull-up resistor built in. The bare 4-pin sensor also needs a 10 kΩ resistor (see below). |
| 1 | **16×2 LCD with I2C backpack** (LCD1602 + PCF8574) | Buy the version with the small I2C board already soldered on the back. Then it needs only 4 wires instead of 16. |
| 1 | Red LED, 5 mm | "HOT" warning light |
| 1 | 220 Ω resistor (red-red-brown) | For the LED |
| 1 | Push button, 4-pin tactile | °C / °F switch |
| 1 | Breadboard, 830-point (full size) | |
| ~12 | Jumper wires, male-to-male | |
| 4 | Jumper wires, **female-to-male** | The LCD backpack has pins sticking out, so female ends plug onto them. |
| *(1)* | *10 kΩ resistor (brown-black-orange)* | *Only needed with a bare 4-pin DHT22.* |
| *(1)* | *Small screwdriver* | *To adjust the LCD contrast (see Troubleshooting).* |

**Tip:** the DHT11 (blue) is cheaper but less accurate and only reads
0–50 °C. To use one, change `DHTesp::DHT22` to `DHTesp::DHT11` in
`main.cpp`.

## Wiring

| Part | Part pin | ESP32 pin |
|------|----------|-----------|
| DHT22 | + / VCC | **3V3** |
| DHT22 | OUT / DATA | **GPIO 4** |
| DHT22 | − / GND | **GND** |
| LCD backpack | VCC | **VIN** (5 V from USB) |
| LCD backpack | GND | **GND** |
| LCD backpack | SDA | **GPIO 21** |
| LCD backpack | SCL | **GPIO 22** |
| Red LED | long leg (+) via 220 Ω | **GPIO 25** |
| Red LED | short leg (−) | **GND** |
| Button | one leg | **GPIO 14** |
| Button | diagonally opposite leg | **GND** |

*Bare 4-pin DHT22 only:* put the 10 kΩ resistor between the DATA pin
and 3V3.

## Troubleshooting (real hardware)

- **LCD lights up but shows no text, or only black boxes:** turn the
  small blue contrast knob on the back of the backpack with a screwdriver.
- **LCD shows nothing at all:** your backpack may use address `0x3F`
  instead of `0x27`. Change it in `main.cpp`: `LiquidCrystal_I2C lcd(0x3F, 16, 2);`
- **"Sensor error!":** check the DHT22 DATA wire is on GPIO 4, and that
  the sensor has power.
