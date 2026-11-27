// =============================================================
//  ESP32 Beginner Lab
// =============================================================
//  Pick a lesson by changing the number below, then:
//    1. PlatformIO: Build        (checkmark icon in the status bar)
//    2. F1 -> "Wokwi: Start Simulator"
//
//  1 = Blink an LED
//  2 = Talk to the Serial Monitor
//  3 = Read a button (toggle the LED)
//  4 = Read a potentiometer (dim the LED)
//  5 = Mini-WLED: animated LED ring (button = effect, knob = brightness)
// =============================================================

#ifndef LESSON
#define LESSON 1
#endif

#include <Arduino.h>
#include "pins.h"

#if   LESSON == 1
  #include "lessons/lesson1_blink.h"
#elif LESSON == 2
  #include "lessons/lesson2_serial.h"
#elif LESSON == 3
  #include "lessons/lesson3_button.h"
#elif LESSON == 4
  #include "lessons/lesson4_potentiometer.h"
#elif LESSON == 5
  #include "lessons/lesson5_led_ring.h"
#else
  #error "LESSON must be a number from 1 to 5"
#endif
