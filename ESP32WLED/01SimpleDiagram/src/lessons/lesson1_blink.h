#pragma once
// -------------------------------------------------------------
// LESSON 1: Blink
// -------------------------------------------------------------
// Every Arduino program has two functions:
//   setup() runs ONCE when the board powers on.
//   loop()  runs FOREVER, over and over.
//
// TRY THIS:
//   - Change 500 to 100. Faster blinking!
//   - Make it "on" longer than it's "off".
//   - Blink out SOS in Morse code (... --- ...).
// -------------------------------------------------------------

void setup() {
  pinMode(LED_PIN, OUTPUT);       // This pin will send out voltage
}

void loop() {
  digitalWrite(LED_PIN, HIGH);    // 3.3 V on the pin -> LED on
  delay(500);                     // wait 500 milliseconds (half a second)
  digitalWrite(LED_PIN, LOW);     // 0 V on the pin -> LED off
  delay(500);
}
