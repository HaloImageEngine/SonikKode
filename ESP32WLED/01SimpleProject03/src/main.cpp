// =============================================================
//  Project 03: Mini Weather Station
// =============================================================
//  Reads temperature and humidity from a DHT22 sensor and shows
//  them on a 16x2 LCD screen. The red HOT LED turns on when it
//  gets too warm. The blue button switches between °C and °F.
//
//  In the simulator: CLICK THE DHT22 SENSOR to change the
//  temperature and humidity with sliders.
//
//  New ideas:
//   - Sensors: a chip that measures the real world and reports numbers.
//   - Libraries: code other people wrote so we don't have to.
//     PlatformIO downloads them from the lib_deps list in platformio.ini.
//   - I2C: a "bus" that lets many devices share just 2 wires
//     (SDA = data, SCL = clock). Each device has an address (the LCD is 0x27).
//   - float: a number with a decimal point, like 23.5.
//
//  TRY THIS:
//   - Change HOT_LIMIT_C to a temperature you can test.
//   - Add a "COLD" LED (blue) for temperatures below 10 °C.
//   - Remember the highest temperature seen and show it on the screen.
//   - Show "Muggy!" when humidity is above 70 %.
// =============================================================

#include <Arduino.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHTesp.h>

// ----- Pins (must match diagram.json / your breadboard) -----
const int DHT_PIN    = 4;
const int HOT_LED    = 25;
const int BUTTON_PIN = 14;
// The LCD uses the ESP32's standard I2C pins: SDA = 21, SCL = 22

// ----- Settings -----
const float HOT_LIMIT_C = 30.0;             // HOT LED turns on at/above this
const unsigned long READ_EVERY_MS = 2000;   // the DHT22 can't be read faster than every 2 s

LiquidCrystal_I2C lcd(0x27, 16, 2);         // address 0x27, 16 columns, 2 rows
DHTesp dht;

bool showFahrenheit = false;
float lastTempC = NAN;                      // NAN = "not a number" = no reading yet
float lastHumidity = NAN;
unsigned long lastRead = 0;

int lastButtonState = HIGH;
unsigned long lastButtonChange = 0;

// ----- Helpers -----

bool buttonJustPressed() {
  int reading = digitalRead(BUTTON_PIN);
  if (reading != lastButtonState && millis() - lastButtonChange > 50) {
    lastButtonChange = millis();
    lastButtonState = reading;
    return reading == LOW;
  }
  return false;
}

float toFahrenheit(float c) {
  return c * 9.0 / 5.0 + 32.0;
}

void updateScreen() {
  lcd.clear();

  if (isnan(lastTempC)) {                   // no good reading yet
    lcd.setCursor(0, 0);
    lcd.print("Sensor error!");
    lcd.setCursor(0, 1);
    lcd.print("Check wiring");
    return;
  }

  // Line 1:  Temp: 24.0°C
  lcd.setCursor(0, 0);
  lcd.print("Temp: ");
  lcd.print(showFahrenheit ? toFahrenheit(lastTempC) : lastTempC, 1);  // 1 decimal place
  lcd.print((char)223);                     // the LCD's built-in degree symbol
  lcd.print(showFahrenheit ? "F" : "C");

  // Line 2:  Humidity: 45%
  lcd.setCursor(0, 1);
  lcd.print("Humidity: ");
  lcd.print(lastHumidity, 0);               // no decimal places
  lcd.print("%");
}

void readSensor() {
  TempAndHumidity data = dht.getTempAndHumidity();

  if (dht.getStatus() != DHTesp::ERROR_NONE) {
    Serial.print("DHT22 error: ");
    Serial.println(dht.getStatusString());
    lastTempC = NAN;
    return;
  }

  lastTempC = data.temperature;
  lastHumidity = data.humidity;

  Serial.print("Temp: ");
  Serial.print(lastTempC, 1);
  Serial.print(" C   Humidity: ");
  Serial.print(lastHumidity, 0);
  Serial.println(" %");
}

// ----- Main program -----

void setup() {
  Serial.begin(115200);
  pinMode(HOT_LED, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Weather Station");
  lcd.setCursor(0, 1);
  lcd.print("Starting...");

  dht.setup(DHT_PIN, DHTesp::DHT22);
  Serial.println("Weather station ready. Click the DHT22 to change the weather!");
  delay(1500);                              // let the sensor wake up
}

void loop() {
  // 1) Button: switch °C <-> °F and redraw right away
  if (buttonJustPressed()) {
    showFahrenheit = !showFahrenheit;
    Serial.println(showFahrenheit ? "Showing Fahrenheit" : "Showing Celsius");
    updateScreen();
  }

  // 2) Every 2 seconds: read the sensor, update screen and HOT LED
  if (lastRead == 0 || millis() - lastRead >= READ_EVERY_MS) {
    lastRead = millis();
    readSensor();
    updateScreen();

    bool tooHot = !isnan(lastTempC) && lastTempC >= HOT_LIMIT_C;
    digitalWrite(HOT_LED, tooHot ? HIGH : LOW);
  }
}
