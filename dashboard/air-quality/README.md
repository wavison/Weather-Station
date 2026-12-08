# 8-bit air quality dashboard

This is a read-only local dashboard for the Pi's standalone Weather Station collector. The server uses Python 3's standard library and serves its browser assets locally. It opens the collector database in read-only mode. The collector keeps running while the dashboard is open.

## Review the branch

- `server.py` serves the page and the `/api/readings?window=6h` JSON endpoint. SQLite supplies the latest saved row and the selected history window.
- `static/index.html`, `dashboard.css` and `dashboard.js` render the page, refresh readings every 15 seconds, and draw the chart and pixel-art skyline.
- `/sensors` explains raw ADC counts and gives a datasheet reference range for each identified sensor. The guide and dashboard share channel labels from `static/sensors.js`.
- The latest sample becomes stale after three minutes. Gaps of three minutes or more break the history trace. An unavailable database and a valid window with no readings have distinct states.

## Try it on the Raspberry Pi after review

From a checkout of this branch, run:

```sh
python3 dashboard/air-quality/server.py --host 0.0.0.0
```

On the same local network, open `http://<pi-address>:8086/`. Use Ctrl+C to stop the preview. There is no service installation step for this review. The default database is `~/weather-station/air-quality/air-quality.sqlite3`. For a different path, pass `--db /path/to/air-quality.sqlite3`. The default bind address without `--host` is loopback.

## Sensor labels

`s0` through `s7` follow the Nano inputs A0 through A7. A2 is MQ-4 and A3 is MQ-5 after the wiring correction. Earlier records may have those two channels reversed. A7 shows “Unknown target” with its visible MQST marking. The tiles and history use raw ADC counts.

The local Press Start 2P font is licensed under the [SIL Open Font License](static/press-start-2p-OFL.txt).
