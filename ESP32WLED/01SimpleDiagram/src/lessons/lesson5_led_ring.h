#pragma once
// -------------------------------------------------------------
// LESSON 5: Mini-WLED. An animated, addressable LED ring
// -------------------------------------------------------------
// This is how WLED works underneath: each LED on the strip/ring has
// its own color, and the ESP32 redraws them many times per second.
//
//   Green button -> next effect
//   Knob         -> brightness
//
// New ideas:
//   - Libraries: Adafruit_NeoPixel does the hard timing work for us.
//   - Colors are Red, Green, Blue values from 0 to 255.
//   - NO delay()! We use millis() to check "is it time yet?" so the
//     button and knob stay responsive while the animation runs.
//   - switch/case: choose one block of code based on a number.
//
// TRY THIS:
//   - Change the solid color to your favorite color.
//   - Make the rainbow spin faster or backwards.
//   - Write your own effect #4 (police lights? fire? a heartbeat?)
// -------------------------------------------------------------

#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ring(RING_LEDS, RING_PIN, NEO_GRB + NEO_KHZ800);

const int NUM_EFFECTS = 4;
const char* EFFECT_NAMES[NUM_EFFECTS] = { "Solid", "Rainbow", "Chase", "Sparkle" };

int effect = 0;
int lastButtonState = HIGH;
unsigned long lastButtonChange = 0;
unsigned long lastFrame = 0;
uint16_t step = 0;                   // animation counter, goes up every frame

// ----- Effects: each one draws ONE frame -----

void effectSolid() {
  ring.fill(ring.Color(255, 80, 0)); // warm orange
}

void effectRainbow() {
  for (int i = 0; i < RING_LEDS; i++) {
    // Spread the 65536 possible hues around the ring, then rotate them
    uint16_t hue = (i * 65536L / RING_LEDS) + step * 256;
    ring.setPixelColor(i, ring.gamma32(ring.ColorHSV(hue)));
  }
}

void effectChase() {
  ring.clear();
  int head = step % RING_LEDS;
  for (int tail = 0; tail < 4; tail++) {         // a dot with a fading tail
    int pos = (head - tail + RING_LEDS) % RING_LEDS;
    int level = 255 >> (tail * 2);               // 255, 63, 15, 3
    ring.setPixelColor(pos, ring.Color(0, level, level));
  }
}

void effectSparkle() {
  // Fade every pixel a little, then light one random pixel
  for (int i = 0; i < RING_LEDS; i++) {
    uint32_t c = ring.getPixelColor(i);
    uint8_t r = (c >> 16) & 0xFF, g = (c >> 8) & 0xFF, b = c & 0xFF;
    ring.setPixelColor(i, ring.Color(r * 0.8, g * 0.8, b * 0.8));
  }
  if (random(3) == 0) {
    ring.setPixelColor(random(RING_LEDS), ring.Color(255, 255, 255));
  }
}

// ----- Main program -----

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  ring.begin();
  ring.show();                       // start with all LEDs off
  Serial.println("Mini-WLED ready! Button = next effect, knob = brightness");
  Serial.print("Effect: ");
  Serial.println(EFFECT_NAMES[effect]);
}

void loop() {
  // 1) Button: go to the next effect (same debounce idea as lesson 3)
  int buttonState = digitalRead(BUTTON_PIN);
  if (buttonState != lastButtonState && millis() - lastButtonChange > 50) {
    lastButtonChange = millis();
    lastButtonState = buttonState;
    if (buttonState == LOW) {
      effect = (effect + 1) % NUM_EFFECTS;       // wraps 3 -> 0
      ring.clear();
      Serial.print("Effect: ");
      Serial.println(EFFECT_NAMES[effect]);
    }
  }

  // 2) Draw a new frame about 30 times per second
  if (millis() - lastFrame >= 33) {
    lastFrame = millis();
    step++;

    // Brightness comes from the knob (keep a minimum so it's never fully dark)
    ring.setBrightness(map(analogRead(POT_PIN), 0, 4095, 5, 255));

    switch (effect) {
      case 0: effectSolid();   break;
      case 1: effectRainbow(); break;
      case 2: effectChase();   break;
      case 3: effectSparkle(); break;
    }
    ring.show();                     // send the colors to the LEDs
  }
}
