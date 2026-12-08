# Hardware wiring

The sketches implement a one-way **9600 baud** hardware serial link. The Nano reads the eight analogue inputs A0–A7 and prints one tagged reading for each channel. The ESP8266 NodeMCU receives those lines on its default UART and forwards the readings to Blynk V10–V17.

## Wiring inferred from the sketches and slide 2

The table assumes a classic **5 V Arduino Nano**, an **ESP8266 NodeMCU**, and the **SparkFun level converter shown on slide 2 of Air Quality.pptx**. On that converter, `RX_HV` and `RX_LV` name the high-to-low signal path. Use the matching pair on the same channel.

| Connection | Expected wiring |
| --- | --- |
| Serial data | Nano `D1/TX` → shifter `RX_HV` → shifter `RX_LV` → NodeMCU `RX/GPIO3` |
| Level shifter high-side reference | `HV` → 5 V |
| Level shifter low-side reference | `LV` → 3.3 V |
| Ground | Nano GND, level shifter GND and NodeMCU GND connected together |

The sketches implement no return messages from the NodeMCU. The physical shifter channel, any return wire, and the power supplies for the boards and sensors are still unconfirmed. The 5 V and 3.3 V connections above describe the shifter references. They leave the overall power distribution to be verified on the build.

## Sensor channels

The mapping below comes from the sketch comments. The physical sensor connections remain to be checked.

| Nano input | Serial prefix | Sensor | Blynk pin |
| --- | --- | --- | --- |
| A0 | `s0:` | MQ-2 | V10 |
| A1 | `s1:` | MQ-3 | V11 |
| A2 | `s2:` | MQ-4 | V12 |
| A3 | `s3:` | MQ-5 | V13 |
| A4 | `s4:` | MQ-6 | V14 |
| A5 | `s5:` | MQ-7 | V15 |
| A6 | `s6:` | MQ-8 | V16 |
| A7 | `s7:` | MQ-135 | V17 |

## References

- [Classic Arduino Nano pinout](https://docs.arduino.cc/static/11f0c2880b9a2f2add7890e0de0ff192/A000005-full-pinout.pdf#page=1)
- [ESP8266 hardware serial pin reference](https://github.com/esp8266/Arduino/blob/master/doc/boards.rst)
