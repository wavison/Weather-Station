// In order of the Nano inputs A0–A7 and collector columns s0–s7.
export const sensors = [
  {
    "model": "MQ-2",
    "name": "Flammable gas / smoke",
    "color": "#79f8c6",
    "range": "300–10,000 ppm flammable gas",
    "note": "Responds to several combustible gases and to smoke. A change alone cannot identify the gas or report a smoke particle concentration.",
    "sources": [
      [
        "Winsen MQ-2 datasheet",
        "https://www.winsen-sensor.com/d/files/MQ-2.pdf#page=3"
      ]
    ]
  },
  {
    "model": "MQ-3",
    "name": "Ethanol vapour",
    "color": "#9ad8ff",
    "range": "25–500 ppm ethanol",
    "note": "Tracks changes in alcohol vapour near the sensor. A spike can follow a nearby source such as alcohol-based cleaner.",
    "sources": [
      [
        "Winsen MQ-3 datasheet",
        "https://cdn.sparkfun.com/datasheets/Sensors/Biometric/MQ-3%20ver1.3%20-%20Manual.pdf#page=3"
      ]
    ]
  },
  {
    "model": "MQ-4",
    "name": "Methane",
    "color": "#c7acff",
    "range": "300–10,000 ppm methane",
    "note": "Most useful for methane trends. Methane is the main component of natural gas, and the sensor can also respond to other gases.",
    "sources": [
      [
        "Winsen MQ-4 datasheet",
        "https://www.winsen-sensor.com/d/files/mq-4-%28ver1_6%29---manual.pdf#page=3"
      ]
    ]
  },
  {
    "model": "MQ-5",
    "name": "LPG / natural gas",
    "color": "#ffd07c",
    "range": "300–10,000 ppm methane or propane",
    "note": "Responds to methane and LPG gases such as propane and butane. Its single output cannot tell which gas caused a change.",
    "sources": [
      [
        "Winsen MQ-5 datasheet",
        "https://www.winsen-sensor.com/d/files/manual/mq-5.pdf#page=3"
      ]
    ]
  },
  {
    "model": "MQ-6",
    "name": "LPG / butane",
    "color": "#79f8c6",
    "range": "300–10,000 ppm methane or propane",
    "note": "Responds to LPG gases including butane and propane, as well as methane. The cited range is specified for methane and propane.",
    "sources": [
      [
        "Winsen MQ-6 datasheet",
        "https://www.winsen-sensor.com/d/files/manual/mq-6.pdf#page=3"
      ]
    ]
  },
  {
    "model": "MQ-7",
    "name": "Carbon monoxide",
    "color": "#9ad8ff",
    "range": "10–500 ppm CO (Winsen)",
    "note": "Hanwei lists 20–2,000 ppm for its version. The module’s make is unconfirmed. Quantitative CO readings require the specified heater cycle and calibration. Use a certified CO alarm for safety.",
    "sources": [
      [
        "Winsen MQ-7 datasheet",
        "https://cdn.sparkfun.com/datasheets/Sensors/Biometric/MQ-7%20Ver1.3%20-%20Manual.pdf#page=3"
      ],
      [
        "Hanwei MQ-7 datasheet",
        "https://cdn.sparkfun.com/assets/b/b/b/3/4/MQ-7.pdf#page=1"
      ]
    ]
  },
  {
    "model": "MQ-8",
    "name": "Hydrogen",
    "color": "#c7acff",
    "range": "100–1,000 ppm hydrogen",
    "note": "Responds mainly to hydrogen. Other gases can affect the output, so use the trace to compare changes on this channel over time.",
    "sources": [
      [
        "Winsen MQ-8 datasheet",
        "https://www.winsen-sensor.com/d/files/mq-8-%28ver1_6%29---manual.pdf#page=3"
      ]
    ]
  },
  {
    "model": "MQST",
    "name": "Unknown target",
    "color": "#ffd07c",
    "range": "Gas range unconfirmed",
    "note": "The visible marking is MQST. The full part number and target gas are unconfirmed, so only the raw ADC trend is available for interpretation.",
    "sources": []
  }
];
