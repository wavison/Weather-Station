# Weather Station

This repository contains the air-quality prototype. A classic Arduino Nano reads eight analogue sensor channels. An ESP8266 NodeMCU receives the readings through a level shifter and sends the raw ADC counts to Blynk.

## Repository layout

| Path | Contents |
| --- | --- |
| [docs/air-quality/](docs/air-quality/) | Inferred wiring and the channel map, with details to confirm on the build |
| [firmware/air-quality/nano/](firmware/air-quality/nano/) | Arduino Nano transmitter |
| [firmware/air-quality/nodemcu/](firmware/air-quality/nodemcu/) | ESP8266 Blynk receiver and example configuration |
| [firmware/air-quality/archive/](firmware/air-quality/archive/) | Earlier serial tests and Blynk experiments |

## Sketches to open

1. Open [air_quality_sensors_2.ino](firmware/air-quality/nano/air_quality_sensors_2/air_quality_sensors_2.ino) for the Nano.
2. Copy [secrets.example.h](firmware/air-quality/nodemcu/blynk_air_quality_4/secrets.example.h) to `secrets.h` in the same directory and enter your Blynk template and device settings, token, and Wi-Fi details. Git ignores `secrets.h`. To run an archived Blynk sketch, put a local copy of that header beside its `.ino` file.
3. Open [blynk_air_quality_4.ino](firmware/air-quality/nodemcu/blynk_air_quality_4/blynk_air_quality_4.ino) for the NodeMCU with the ESP8266 board package and Blynk library installed.
4. See the [wiring and channel map](docs/air-quality/wiring.md) for the UART link and Blynk pins V10–V17.

Hardware operation and live Blynk delivery are unverified. The prototype has no sensor-specific calibration or ppm conversion.
