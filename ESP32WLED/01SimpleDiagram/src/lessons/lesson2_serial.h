#pragma once
// -------------------------------------------------------------
// LESSON 2: The Serial Monitor
// -------------------------------------------------------------
// The ESP32 can send text back to your computer. This is the #1
// tool for figuring out what your program is doing.
// In Wokwi, the text shows up in the terminal under the circuit.
//
// New ideas:
//   - Variables: "int count" is a box that holds a whole number.
//   - millis(): how many milliseconds since the board started.
//
// TRY THIS:
//   - Print your name in setup().
//   - Only print when count is even (hint: count % 2 == 0).
//   - Turn the LED on when count is a multiple of 5.
// -------------------------------------------------------------

int count = 0;

void setup() {
  Serial.begin(115200);           // Start talking at 115200 bits/second
  Serial.println("Hello from the ESP32!");
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  count = count + 1;

  Serial.print("Count: ");
  Serial.print(count);
  Serial.print("   Uptime (ms): ");
  Serial.println(millis());       // println = print + new line

  // Flash the LED briefly so you can see each count
  digitalWrite(LED_PIN, HIGH);
  delay(100);
  digitalWrite(LED_PIN, LOW);
  delay(900);
}
