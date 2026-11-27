#pragma once
// -------------------------------------------------------------
// LESSON 3: Reading a Button
// -------------------------------------------------------------
// Click the green button in the simulator to toggle the LED.
//
// New ideas:
//   - INPUT_PULLUP: the pin reads HIGH by default. Pressing the
//     button connects it to GND, so a press reads LOW.
//   - "Edge detection": we act only at the moment the button goes
//     from released -> pressed, not the whole time it's held.
//   - Debouncing: real buttons "bounce" for a few milliseconds,
//     so we ignore changes that happen too fast.
//   - bool: a variable that is only true or false.
//
// TRY THIS:
//   - Count the presses and print the count to Serial.
//   - Make the LED stay on only WHILE the button is held.
//   - Need 3 presses to turn the LED on.
// -------------------------------------------------------------

bool ledOn = false;
int lastButtonState = HIGH;          // HIGH = not pressed
unsigned long lastChangeTime = 0;
const unsigned long DEBOUNCE_MS = 50;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.println("Press the green button!");
}

void loop() {
  int buttonState = digitalRead(BUTTON_PIN);

  bool changed = (buttonState != lastButtonState);
  bool settled = (millis() - lastChangeTime > DEBOUNCE_MS);

  if (changed && settled) {
    lastChangeTime = millis();
    lastButtonState = buttonState;

    if (buttonState == LOW) {        // it was just pressed
      ledOn = !ledOn;                // ! flips true <-> false
      digitalWrite(LED_PIN, ledOn ? HIGH : LOW);
      Serial.println(ledOn ? "LED ON" : "LED OFF");
    }
  }
}
