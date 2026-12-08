/*
  Analog input, analog output, serial output

  Reads an analog input pin, maps the result to a range from 0 to 255 and uses
  the result to set the pulse width modulation (PWM) of an output pin.
  Also prints the results to the Serial Monitor.

  The circuit:
  - potentiometer connected to analog pin 0.
    Center pin of the potentiometer goes to the analog pin.
    side pins of the potentiometer go to +5V and ground
  - LED connected from digital pin 9 to ground through 220 ohm resistor

  created 29 Dec. 2008
  modified 9 Apr 2012
  by Tom Igoe

  This example code is in the public domain.

  https://www.arduino.cc/en/Tutorial/BuiltInExamples/AnalogInOutSerial
*/

// These constants won't change. They're used to give names to the pins used:
const int analogInPin_0 = A0;  // Analog
const int analogInPin_1 = A1;  // Analog
const int analogInPin_2 = A2;  // Analog
const int analogInPin_3 = A3;  // Analog
const int analogInPin_4 = A4;  // Analog
const int analogInPin_5 = A5;  // Analog
const int analogInPin_6 = A6;  // Analog
const int analogInPin_7 = A7;  // Analog

int sensorValue_0 = 0;        // value
int sensorValue_1 = 0;        // value
int sensorValue_2 = 0;        // value
int sensorValue_3 = 0;        // value
int sensorValue_4 = 0;        // value
int sensorValue_5 = 0;        // value
int sensorValue_6 = 0;        // value
int sensorValue_7 = 0;        // value

void setup() {
  // initialize serial communications at 9600 bps:
  Serial.begin(9600);
}

void loop() {
  // read the analog in value:
  sensorValue_0 = analogRead(analogInPin_0);
  sensorValue_1 = analogRead(analogInPin_1);
  sensorValue_2 = analogRead(analogInPin_2);
  sensorValue_3 = analogRead(analogInPin_3);
  sensorValue_4 = analogRead(analogInPin_4);
  sensorValue_5 = analogRead(analogInPin_5);
  sensorValue_6 = analogRead(analogInPin_6);
  sensorValue_7 = analogRead(analogInPin_7);

  // print the results to the Serial Monitor:
  Serial.print("s0:");
  Serial.println(sensorValue_0);
  Serial.print("s1:");
  Serial.println(sensorValue_1);
  Serial.print("s2:");
  Serial.println(sensorValue_2);
  Serial.print("s3:");
  Serial.println(sensorValue_3);
  Serial.print("s4:");
  Serial.println(sensorValue_4);
  Serial.print("s5:");
  Serial.println(sensorValue_5);
  Serial.print("s6:");
  Serial.println(sensorValue_6);
  Serial.print("s7:");
  Serial.println(sensorValue_7);

  // wait 2 milliseconds before the next loop for the analog-to-digital
  // converter to settle after the last reading:
  delay(1000);
}
