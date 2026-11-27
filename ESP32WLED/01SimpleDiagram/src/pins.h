#pragma once
// Where every part is wired on the ESP32 (matches diagram.json).
// Giving pins names means you never have to remember "was it 26 or 27?"

const int LED_PIN    = 26;  // Red LED (through a 220 ohm resistor)
const int BUTTON_PIN = 14;  // Green push button (other leg to GND)
const int POT_PIN    = 34;  // Potentiometer middle pin (analog input)
const int RING_PIN   = 13;  // Data-in of the 16-LED NeoPixel ring
const int RING_LEDS  = 16;  // Number of LEDs on the ring
