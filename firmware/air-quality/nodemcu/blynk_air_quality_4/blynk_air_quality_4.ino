/*
    Sketch title

    Describe what it does in layman's terms.  Refer to the components
    attached to the various pins.

    The circuit:
    * list the components attached to each input
    * list the components attached to each output

    Created day month year
    By author's name
    Modified day month year
    By author's name

    http://url/of/online/tutorial.cc

*/

// Template ID, Device Name and Auth Token are provided by the Blynk.Cloud
// See the Device Info tab, or Template settings
#include "secrets.h"

// Comment this out to disable prints and save space
#define BLYNK_PRINT Serial

/************ Libraries ************/
#include <ESP8266WiFi.h>
#include <BlynkSimpleEsp8266.h>

char auth[] = BLYNK_AUTH_TOKEN;

/************ WiFi credentials ************/
char ssid[] = WIFI_SSID;
char pass[] = WIFI_PASSWORD;

/************ Variables ************/
const unsigned int MAX_MESSAGE_LENGTH = 8;
int sensor_0; // MQ-2 Methane / Butane
int sensor_1; // MQ-3 Alcohol / Ethanol / Smoke
int sensor_2; // MQ-4 Methane / CNG Gas
int sensor_3; // MQ-5 Natural Gas / LMG
int sensor_4; // MQ-6 LPG / Butane Gas
int sensor_5; // MQ-7 Carbon Monoxide
int sensor_6; // MQ-8 Hydrogen Gas
int sensor_7; // MQ-135 Carbon Monoxide ???

BlynkTimer timer;

// This function is called every time the Virtual Pin 0 state changes
BLYNK_WRITE(V0)
{
  // Set incoming value from pin V0 to a variable
  int value = param.asInt();

  // Update state
  Blynk.virtualWrite(V1, value);
}

// This function is called every time the device is connected to the Blynk.Cloud
BLYNK_CONNECTED()
{
  // Change Web Link Button message to "Congratulations!"
  Blynk.setProperty(V3, "offImageUrl", "https://static-image.nyc3.cdn.digitaloceanspaces.com/general/fte/congratulations.png");
  Blynk.setProperty(V3, "onImageUrl",  "https://static-image.nyc3.cdn.digitaloceanspaces.com/general/fte/congratulations_pressed.png");
  Blynk.setProperty(V3, "url", "https://docs.blynk.io/en/getting-started/what-do-i-need-to-blynk/how-quickstart-device-was-made");
}

// This function sends Arduino's uptime every second to Virtual Pin 2.
void myTimerEvent()
{
  // You can send any value at any time.
  // Please don't send more that 10 values per second.
  Blynk.virtualWrite(V2, millis() / 1000);
  Blynk.virtualWrite(V5, "abc");
  Blynk.virtualWrite(V4, 567);

  //Check to see if anything is available in the serial receive buffer
  while (Serial.available() > 0) {
    //Create a place to hold the incoming message
    static char message[MAX_MESSAGE_LENGTH];
    static unsigned int message_pos = 0;

    //Read the next available byte in the serial receive buffer
    char inByte = Serial.read();

    //Message coming in (check not terminating character) and guard for over message size
    if ( inByte != '\n' && (message_pos < MAX_MESSAGE_LENGTH - 1) ) {
      //Add the incoming byte to our message
      message[message_pos] = inByte;
      message_pos++;
    }

    //Full message received...
    else {
      //Add null character to string
      message[message_pos] = '\0';

      //Print the message (or do other things)
      // initially
      //Serial.println(message);
      String myString = String(message);
      Serial.println(myString);

      // identify the sensor
      if (myString.startsWith("s0:")) {
        Serial.println("Got an OK from the server");
        // pull out the data
        myString.remove(0,3);
        Serial.println(myString);
        // store as integer
        sensor_0 = myString.toInt();
        Serial.println(sensor_0);
        Blynk.virtualWrite(V10, sensor_0);
      }
      else if (myString.startsWith("s1:")) {
        myString.remove(0,3);
        sensor_1 = myString.toInt();
        Blynk.virtualWrite(V11, sensor_1);
      }
      else if (myString.startsWith("s2:")) {
        myString.remove(0,3);
        sensor_2 = myString.toInt();
        Blynk.virtualWrite(V12, sensor_2);
      }
      else if (myString.startsWith("s3:")) {
        myString.remove(0,3);
        sensor_3 = myString.toInt();
        Blynk.virtualWrite(V13, sensor_3);
      }
      else if (myString.startsWith("s4:")) {
        myString.remove(0,3);
        sensor_4 = myString.toInt();
        Blynk.virtualWrite(V14, sensor_4);
      }
      else if (myString.startsWith("s5:")) {
        myString.remove(0,3);
        sensor_5 = myString.toInt();
        Blynk.virtualWrite(V15, sensor_5);
      }
      else if (myString.startsWith("s6:")) {
        myString.remove(0,3);
        sensor_6 = myString.toInt();
        Blynk.virtualWrite(V16, sensor_6);
      }
      else if (myString.startsWith("s7:")) {
        myString.remove(0,3);
        sensor_7 = myString.toInt();
        Blynk.virtualWrite(V17, sensor_7);
      }

      //Reset for the next message
      message_pos = 0;
    }
  }
}

void setup()
{
  // Debug console
  //Serial.begin(115200);
  Serial.begin(9600);

  Blynk.begin(auth, ssid, pass);
  // You can also specify server:
  //Blynk.begin(auth, ssid, pass, "blynk.cloud", 80);
  //Blynk.begin(auth, ssid, pass, IPAddress(192,168,1,100), 8080);

  // Setup a function to be called every second
  timer.setInterval(1000L, myTimerEvent);
}

void loop()
{
  Blynk.run();
  timer.run();
  // You can inject your own code or combine it with other sketches.
  // Check other examples on how to communicate with Blynk. Remember
  // to avoid delay() function!
}
