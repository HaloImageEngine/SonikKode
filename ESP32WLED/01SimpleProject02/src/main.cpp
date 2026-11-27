// =============================================================
//  Project 02: Pedestrian Crossing Traffic Light
// =============================================================
//  Cars get a green light until someone presses the button.
//  Then: green -> yellow -> red, and the WALK light comes on with
//  a slow "beep... beep..." so people know it's safe to cross.
//  Near the end the WALK light flashes and the beeps speed up.
//
//  Big new idea: a STATE MACHINE.
//  The program is always in exactly ONE "state" (CARS_GO, CARS_SLOW,
//  WALK, WALK_ENDING). Each state knows which lights are on and
//  when to move to the next state. Real traffic lights, vending
//  machines and washing machines all work this way.
//
//  We never use delay(), so the button works at ANY moment.
//
//  TRY THIS:
//   - Make the walk time longer for slow walkers.
//   - Change the beep pitch (the 2000 in tone()).
//   - Add a "WAIT" LED that lights up after the button is pressed.
//   - Add a night mode: flashing yellow when no one is around.
// =============================================================

#include <Arduino.h>

// ----- Pins (must match diagram.json / your breadboard) -----
const int CAR_RED    = 25;
const int CAR_YELLOW = 26;
const int CAR_GREEN  = 27;
const int WALK_LED   = 19;
const int BUTTON_PIN = 14;
const int BUZZER_PIN = 18;

// ----- Timings in milliseconds (1000 ms = 1 second) -----
const unsigned long GREEN_MIN_MS   = 5000;  // cars always get at least this much green
const unsigned long YELLOW_MS      = 2000;
const unsigned long WALK_MS        = 6000;
const unsigned long WALK_ENDING_MS = 3000;

// ----- The states our traffic light can be in -----
enum State { CARS_GO, CARS_SLOW, WALK, WALK_ENDING };
const char* STATE_NAMES[] = { "CARS GO (green)", "CARS SLOW (yellow)",
                              "WALK", "WALK ENDING (hurry!)" };

State state = CARS_GO;
unsigned long stateStart = 0;    // when we entered the current state
bool walkRequested = false;      // has someone pressed the button?

int lastButtonState = HIGH;
unsigned long lastButtonChange = 0;
bool buzzerOn = false;

// ----- Helpers -----

void setCarLights(bool red, bool yellow, bool green) {
  digitalWrite(CAR_RED,    red    ? HIGH : LOW);
  digitalWrite(CAR_YELLOW, yellow ? HIGH : LOW);
  digitalWrite(CAR_GREEN,  green  ? HIGH : LOW);
}

void setBuzzer(bool on) {
  if (on == buzzerOn) return;    // already in that state, nothing to do
  buzzerOn = on;
  if (on) tone(BUZZER_PIN, 2000); // 2000 Hz beep
  else    noTone(BUZZER_PIN);
}

void enterState(State newState) {
  state = newState;
  stateStart = millis();
  setBuzzer(false);
  Serial.print("-> ");
  Serial.println(STATE_NAMES[state]);
}

// Returns true only at the moment the button is pressed down
bool buttonJustPressed() {
  int reading = digitalRead(BUTTON_PIN);
  if (reading != lastButtonState && millis() - lastButtonChange > 50) {
    lastButtonChange = millis();
    lastButtonState = reading;
    return reading == LOW;       // LOW = pressed (INPUT_PULLUP)
  }
  return false;
}

// ----- Main program -----

void setup() {
  Serial.begin(115200);
  pinMode(CAR_RED, OUTPUT);
  pinMode(CAR_YELLOW, OUTPUT);
  pinMode(CAR_GREEN, OUTPUT);
  pinMode(WALK_LED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  Serial.println("Traffic light ready. Press the blue button to cross.");
  enterState(CARS_GO);
}

void loop() {
  // 1) Check the button at all times
  if (buttonJustPressed()) {
    if (state == CARS_GO && !walkRequested) {
      walkRequested = true;
      Serial.println("Button pressed: please wait...");
    }
  }

  unsigned long elapsed = millis() - stateStart;

  // 2) Do whatever the current state needs
  switch (state) {

    case CARS_GO:
      setCarLights(false, false, true);
      digitalWrite(WALK_LED, LOW);
      if (walkRequested && elapsed >= GREEN_MIN_MS) {
        enterState(CARS_SLOW);
      }
      break;

    case CARS_SLOW:
      setCarLights(false, true, false);
      if (elapsed >= YELLOW_MS) {
        walkRequested = false;
        enterState(WALK);
      }
      break;

    case WALK:
      setCarLights(true, false, false);
      digitalWrite(WALK_LED, HIGH);
      setBuzzer(elapsed % 1000 < 100);           // short beep once a second
      if (elapsed >= WALK_MS) {
        enterState(WALK_ENDING);
      }
      break;

    case WALK_ENDING:
      setCarLights(true, false, false);
      digitalWrite(WALK_LED, (elapsed % 500 < 250) ? HIGH : LOW);  // flash
      setBuzzer(elapsed % 250 < 60);             // fast beeps
      if (elapsed >= WALK_ENDING_MS) {
        enterState(CARS_GO);
      }
      break;
  }
}
