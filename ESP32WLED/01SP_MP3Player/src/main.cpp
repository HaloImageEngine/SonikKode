// =============================================================
//  01SP_MP3Player: ESP32 + DFPlayer Mini MP3 Player
// =============================================================
//  Controls:
//    |<< PREV button     -> previous track
//    PLAY / PAUSE button -> start, pause, resume
//    NEXT >>| button     -> next track
//    Knob                -> volume
//    Green LED           -> on while playing
//
//  REAL HARDWARE: a DFPlayer Mini plays MP3 files from a microSD card.
//  The ESP32 just sends it commands ("play track 2", "volume 20")
//  over a serial connection (Serial2, GPIO 16 + 17).
//
//  SIMULATOR: Wokwi has no DFPlayer, so when none is found the program
//  switches to "demo mode" and plays simple melodies on the buzzer
//  instead. All the buttons work the same way, so you can test everything.
//
//  New ideas:
//   - Serial2: the ESP32 has 3 serial ports. Serial (USB) talks to your
//     computer; Serial2 talks to the DFPlayer.
//   - struct: bundle related variables together (see Button and Note).
//   - Arrays: a list of values, like the notes in a song.
//
//  TRY THIS:
//   - Set TRACK_COUNT to the number of MP3s on your card.
//   - Add a 4th melody to the demo mode.
//   - Make a long press on PLAY stop the music and go back to track 1.
//   - Blink the LED while paused.
// =============================================================

#include <Arduino.h>
#include <DFRobotDFPlayerMini.h>

// ----- Pins (must match diagram.json / your breadboard) -----
const int BTN_PREV   = 32;
const int BTN_PLAY   = 33;
const int BTN_NEXT   = 25;
const int VOLUME_POT = 34;
const int PLAY_LED   = 26;
const int BUZZER_PIN = 27;   // only used in demo mode
const int DF_RX_PIN  = 16;   // ESP32 receives here  <- DFPlayer TX
const int DF_TX_PIN  = 17;   // ESP32 sends here     -> DFPlayer RX (via 1k resistor)

// ----- Settings -----
const int TRACK_COUNT = 3;   // how many MP3s are in the /mp3 folder on your SD card

// =============================================================
//  Buttons
// =============================================================
struct Button {
  int pin;
  int lastState;
  unsigned long lastChange;
};

Button prevBtn = { BTN_PREV, HIGH, 0 };
Button playBtn = { BTN_PLAY, HIGH, 0 };
Button nextBtn = { BTN_NEXT, HIGH, 0 };

// The & means "use the real button, not a copy", so we can update it
bool justPressed(Button& b) {
  int reading = digitalRead(b.pin);
  if (reading != b.lastState && millis() - b.lastChange > 50) {
    b.lastChange = millis();
    b.lastState = reading;
    return reading == LOW;
  }
  return false;
}

// =============================================================
//  Demo-mode melodies (simulator only)
// =============================================================
struct Note { int freq; int ms; };   // freq 0 = silence

const int N_C4 = 262, N_D4 = 294, N_E4 = 330, N_F4 = 349, N_G4 = 392, N_A4 = 440;

const Note TWINKLE[] = {
  {N_C4,400},{N_C4,400},{N_G4,400},{N_G4,400},{N_A4,400},{N_A4,400},{N_G4,800},
  {N_F4,400},{N_F4,400},{N_E4,400},{N_E4,400},{N_D4,400},{N_D4,400},{N_C4,800},{0,600} };
const Note ODE_TO_JOY[] = {
  {N_E4,400},{N_E4,400},{N_F4,400},{N_G4,400},{N_G4,400},{N_F4,400},{N_E4,400},{N_D4,400},
  {N_C4,400},{N_C4,400},{N_D4,400},{N_E4,400},{N_E4,600},{N_D4,200},{N_D4,800},{0,600} };
const Note MARY_LAMB[] = {
  {N_E4,400},{N_D4,400},{N_C4,400},{N_D4,400},{N_E4,400},{N_E4,400},{N_E4,800},
  {N_D4,400},{N_D4,400},{N_D4,800},{N_E4,400},{N_G4,400},{N_G4,800},{0,600} };

const Note* const TUNES[]   = { TWINKLE, ODE_TO_JOY, MARY_LAMB };
const int   TUNE_LENGTHS[]  = { sizeof(TWINKLE) / sizeof(Note),
                                sizeof(ODE_TO_JOY) / sizeof(Note),
                                sizeof(MARY_LAMB) / sizeof(Note) };
const char* TUNE_NAMES[]    = { "Twinkle Twinkle", "Ode to Joy", "Mary Had a Little Lamb" };
const int   NUM_TUNES       = 3;

int noteIndex = 0;
unsigned long noteStart = 0;
bool inGap = false;          // short silence between notes so repeats sound separate

// =============================================================
//  Player state
// =============================================================
DFRobotDFPlayerMini player;
bool hasPlayer = false;      // true = real DFPlayer found, false = demo mode
int  track = 1;              // tracks are numbered from 1
bool playing = false;
bool started = false;        // has anything been played yet?
int  volume = -1;
int  lastVolumeRaw = -1000;
unsigned long trackStartedAt = 0;

int trackCount() {
  return hasPlayer ? TRACK_COUNT : NUM_TUNES;
}

void updateLed() {
  digitalWrite(PLAY_LED, playing ? HIGH : LOW);
}

void playCurrentNote() {
  const Note& n = TUNES[track - 1][noteIndex];
  if (n.freq > 0) tone(BUZZER_PIN, n.freq);
  else            noTone(BUZZER_PIN);
  noteStart = millis();
  inGap = false;
}

void startTrack(int n) {
  track = n;
  playing = true;
  started = true;
  trackStartedAt = millis();

  Serial.print("Playing track ");
  Serial.print(track);
  if (hasPlayer) {
    Serial.println();
    player.playMp3Folder(track);       // plays /mp3/0001.mp3, /mp3/0002.mp3, ...
  } else {
    Serial.print(" (demo: ");
    Serial.print(TUNE_NAMES[track - 1]);
    Serial.println(")");
    noteIndex = 0;
    playCurrentNote();
  }
  updateLed();
}

void pausePlayback() {
  playing = false;
  Serial.println("Paused");
  if (hasPlayer) player.pause();
  else           noTone(BUZZER_PIN);
  updateLed();
}

void resumePlayback() {
  playing = true;
  Serial.println("Resumed");
  if (hasPlayer) player.start();
  else           playCurrentNote();      // restart the note we paused on
  updateLed();
}

void nextTrack()     { startTrack(track % trackCount() + 1); }
void previousTrack() { startTrack(track == 1 ? trackCount() : track - 1); }

// Demo mode: move through the notes without using delay()
void updateMelody() {
  if (hasPlayer || !playing) return;

  const Note& n = TUNES[track - 1][noteIndex];
  unsigned long elapsed = millis() - noteStart;

  if (!inGap && elapsed >= (unsigned long)(n.ms - 40)) {
    noTone(BUZZER_PIN);
    inGap = true;
  }
  if (elapsed >= (unsigned long)n.ms) {
    noteIndex++;
    if (noteIndex >= TUNE_LENGTHS[track - 1]) {
      nextTrack();                        // song finished -> auto-play the next one
    } else {
      playCurrentNote();
    }
  }
}

// Real DFPlayer: listen for "track finished" messages
void checkPlayerEvents() {
  if (!hasPlayer || !player.available()) return;

  if (player.readType() == DFPlayerPlayFinished && playing) {
    // The DFPlayer sometimes sends "finished" twice; ignore repeats
    if (millis() - trackStartedAt > 1000) {
      nextTrack();
    }
  }
}

void updateVolume() {
  int raw = analogRead(VOLUME_POT);
  if (abs(raw - lastVolumeRaw) < 80) return;  // ignore tiny wobbles in the knob
  lastVolumeRaw = raw;

  int v = map(raw, 0, 4095, 0, 30);           // DFPlayer volume is 0..30
  if (v == volume) return;
  volume = v;

  Serial.print("Volume: ");
  Serial.print(volume);
  Serial.println(" / 30");
  if (hasPlayer) player.volume(volume);
}

// =============================================================
//  Main program
// =============================================================
void setup() {
  Serial.begin(115200);
  pinMode(BTN_PREV, INPUT_PULLUP);
  pinMode(BTN_PLAY, INPUT_PULLUP);
  pinMode(BTN_NEXT, INPUT_PULLUP);
  pinMode(PLAY_LED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  Serial.println("ESP32 MP3 Player starting...");
  Serial2.begin(9600, SERIAL_8N1, DF_RX_PIN, DF_TX_PIN);

  if (player.begin(Serial2)) {
    hasPlayer = true;
    Serial.println("DFPlayer Mini found!");
  } else {
    hasPlayer = false;
    Serial.println("No DFPlayer found -> DEMO MODE (buzzer melodies).");
    Serial.println("(This is normal in the Wokwi simulator.)");
  }

  updateVolume();
  Serial.println("Press PLAY to start.");
}

void loop() {
  if (justPressed(playBtn)) {
    if (!started)      startTrack(track);
    else if (playing)  pausePlayback();
    else               resumePlayback();
  }
  if (justPressed(nextBtn)) nextTrack();
  if (justPressed(prevBtn)) previousTrack();

  updateVolume();
  updateMelody();
  checkPlayerEvents();
}
