#pragma once
// -------------------------------------------------------------
// LESSON 4: Analog Input and Output (dimming)
// -------------------------------------------------------------
// Click the knob in the simulator and drag it to turn it.
//
// New ideas:
//   - analogRead(): reads a voltage as a number from 0 to 4095
//     (the ESP32 has a 12-bit ADC: 2^12 = 4096 steps).
//   - analogWrite(): fakes "half power" by switching the pin on and
//     off very fast (PWM). 0 = off, 255 = fully on.
//   - map(): converts a number from one range into another.
//
// TRY THIS:
//   - Use the knob to change BLINK SPEED instead of brightness.
//   - Turn the LED fully off when the knob is below 10%.
//   - Print a bar graph:  ##########------
// -------------------------------------------------------------

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int raw = analogRead(POT_PIN);                  // 0 .. 4095
  int brightness = map(raw, 0, 4095, 0, 255);     // 0 .. 255
  int percent    = map(raw, 0, 4095, 0, 100);     // 0 .. 100

  analogWrite(LED_PIN, brightness);

  Serial.print("Knob: ");
  Serial.print(raw);
  Serial.print("  ->  Brightness: ");
  Serial.print(percent);
  Serial.println("%");

  delay(200);
}
