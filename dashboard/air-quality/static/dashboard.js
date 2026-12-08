"use strict";

const sensors = [
  ["MQ-2", "#79f8c6"], ["MQ-3", "#9ad8ff"], ["MQ-4", "#c7acff"], ["MQ-5", "#ffd07c"],
  ["MQ-6", "#79f8c6"], ["MQ-7", "#9ad8ff"], ["MQ-8", "#c7acff"], ["MQST", "#ffd07c"],
];
const byId = (id) => document.getElementById(id);
const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "medium" });
const staleAfterMs = 180_000;
let selected = 0;
let period = "6h";
let loadedPeriod = "";
let data = null;
let requestId = 0;
let pending = false;
let unavailable = false;

const buttons = sensors.map(([name, color], index) => {
  const button = document.createElement("button");
  button.className = "channel";
  button.type = "button";
  button.style.setProperty("--accent", color);

  const pin = document.createElement("span");
  pin.className = "pin";
  pin.textContent = "A" + index + " / S" + index;
  const sensor = document.createElement("span");
  sensor.className = "name";
  sensor.textContent = name;
  const value = document.createElement("span");
  value.className = "value";
  const meter = document.createElement("progress");
  meter.className = "meter";
  meter.max = 1023;
  meter.value = 0;
  meter.setAttribute("aria-hidden", "true");

  button.append(pin, sensor, value, meter);
  button.addEventListener("click", () => {
    selected = index;
    render();
  });
  byId("channels").append(button);
  return { button, value, meter };
});

function paintLandscape() {
  const ctx = byId("landscape").getContext("2d");
  const box = (x, y, width, height, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
  };
  const layers = ["#171730", "#1c193b", "#241d46", "#2b2252", "#35285d"];
  layers.forEach((color, index) => box(0, 9 + index * 9, 176, 9, color));
  for (let index = 0; index < 45; index++) {
    const x = (index * 53 + 39) % 174;
    const y = (index * 17 + 7) % 42 + 3;
    if (x > 27 || index % 5 === 0) box(x, y, 1, 1, index % 6 === 0 ? "#a19cd3" : "#55517f");
  }

  // The moon and ground planes use stepped silhouettes with crisp edges.
  box(137, 7, 10, 2, "#ffcf93");
  box(134, 9, 16, 3, "#ffcf93");
  box(132, 12, 20, 10, "#ffd7a4");
  box(134, 22, 16, 3, "#ffd7a4");
  box(137, 25, 10, 2, "#ffcf93");
  box(139, 11, 4, 2, "#e9a78e");
  box(145, 18, 4, 3, "#e9a78e");
  box(134, 18, 3, 2, "#e9a78e");

  const skyline = [12, 20, 21, 27, 29, 23, 20, 17, 22, 25, 21, 19, 25, 31, 26, 24, 27, 20, 15, 15, 12, 10];
  skyline.forEach((height, index) => box(index * 8, 59 - height, 8, height, "#29234c"));
  const hills = [4, 5, 8, 8, 13, 10, 7, 8, 11, 14, 16, 19, 15, 12, 9, 8, 9, 13, 14, 10, 9, 7];
  hills.forEach((height, index) => box(index * 8, 63 - height, 8, height + 5, "#202040"));
  box(0, 61, 176, 7, "#1b2035");
  box(55, 59, 121, 2, "#293953");

  // Weather station mast, dish and field shelter.
  box(112, 24, 3, 35, "#9de1e4");
  box(115, 25, 1, 34, "#4b8299");
  [29, 39, 49].forEach((y) => {
    box(110, y, 8, 2, "#b6d1ed");
    box(111, y + 3, 1, 6, "#707aad");
    box(116, y + 3, 1, 6, "#707aad");
  });
  box(113, 54, 2, 8, "#c8cfed");
  box(111, 17, 5, 3, "#ff9d96");
  box(113, 20, 1, 5, "#f0c9ba");
  box(96, 32, 2, 6, "#7bf1ce");
  box(98, 36, 3, 5, "#7bf1ce");
  box(101, 39, 9, 3, "#7bf1ce");
  box(106, 37, 4, 2, "#a6ffe3");
  box(98, 35, 7, 1, "#d0fff1");
  box(105, 31, 2, 6, "#d0fff1");
  box(114, 63, 38, 3, "#14162b");
  box(120, 47, 28, 13, "#544d85");
  box(123, 43, 22, 2, "#b69fdc");
  box(120, 45, 28, 2, "#9383c4");
  box(117, 47, 34, 2, "#7265a1");
  box(120, 59, 28, 2, "#a092cb");
  box(141, 50, 5, 9, "#3c366a");
  box(124, 51, 11, 5, "#ffcc7d");
  box(129, 51, 1, 5, "#785d84");
  box(123, 55, 13, 1, "#e39f80");
  box(146, 56, 1, 1, "#ffcc7d");
  [60, 71, 89, 102, 155, 171].forEach((x, index) => {
    const y = 63 - index % 3;
    box(x, y, 3, 1, "#548887");
    box(x + 1, y - 2, 1, 3, "#548887");
  });
}

function drawChart(series, start, end, color) {
  const canvas = byId("plot");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.font = '13px "Courier New", monospace';
  const left = 54, right = width - 14, top = 17, bottom = height - 32;
  const values = series.map((point) => point.value);
  const low = values.length ? Math.min(...values) : 0;
  const high = values.length ? Math.max(...values) : 1023;
  const spread = high - low;
  const step = spread < 16 ? 4 : spread < 40 ? 10 : spread < 100 ? 25 : spread < 400 ? 100 : 256;
  const min = Math.max(0, Math.floor((low - (spread === 0 ? step : 0)) / step) * step);
  const max = Math.ceil((high + (spread === 0 ? step : 0)) / step) * step;
  const y = (value) => bottom - (value - min) * (bottom - top) / (max - min);
  const x = (time) => left + (time - start) * (right - left) / Math.max(end - start, 1);

  ctx.fillStyle = "#aaa9cb";
  ctx.strokeStyle = "#343454";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let value = min; value <= max; value += step) {
    const lineY = Math.round(y(value)) + .5;
    ctx.beginPath();
    ctx.moveTo(left, lineY);
    ctx.lineTo(right, lineY);
    ctx.stroke();
    ctx.fillText(value, left - 8, lineY);
  }

  const columns = width < 420 ? 2 : 4;
  ctx.textBaseline = "top";
  for (let index = 0; index <= columns; index++) {
    const time = start + (end - start) * index / columns;
    const lineX = Math.round(x(time)) + .5;
    ctx.beginPath();
    ctx.moveTo(lineX, top);
    ctx.lineTo(lineX, bottom);
    ctx.stroke();
    ctx.textAlign = index === 0 ? "left" : index === columns ? "right" : "center";
    ctx.fillText(clock.format(time), lineX, bottom + 9);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(left - 1, top - 2, right - left + 3, bottom - top + 4);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  let previous;
  for (const point of series) {
    const px = Math.round(x(point.time));
    const py = Math.round(y(point.value));
    if (!previous || point.time - previous.time >= staleAfterMs) {
      ctx.moveTo(px, py);
      ctx.fillRect(px - 1, py - 1, 3, 3);
    } else {
      ctx.lineTo(px, Math.round(y(previous.value)));
      ctx.lineTo(px, py);
    }
    previous = point;
  }
  ctx.stroke();
  if (previous) ctx.fillRect(Math.round(x(previous.time)) - 2, Math.round(y(previous.value)) - 2, 5, 5);
  ctx.restore();
}

function render() {
  const latest = data?.latest;
  const status = byId("connection");
  let state = "waiting";
  let label = "NO READINGS";
  if (unavailable) {
    state = "offline";
    label = "DATA OFFLINE";
  } else if (latest) {
    const age = Date.parse(data.now) - Date.parse(latest.collected_at);
    state = age >= staleAfterMs ? "stale" : "live";
    label = state === "live" ? "LIVE" : "STALE DATA";
  } else if (!data) {
    label = "CONNECTING";
  }
  if (status.textContent !== label) status.textContent = label;
  status.dataset.state = state;
  byId("updated").textContent = latest ? "Last sample · " + dateTime.format(Date.parse(latest.collected_at)) : "Last sample · —";

  buttons.forEach(({ button, value, meter }, index) => {
    const reading = latest?.["s" + index];
    button.setAttribute("aria-pressed", selected === index);
    value.textContent = reading ?? "–";
    meter.value = reading ?? 0;
  });

  const [name, color] = sensors[selected];
  byId("history-pin").textContent = "A" + selected + " / S" + selected;
  byId("history-title").textContent = name + " HISTORY";
  const history = loadedPeriod === period ? data.history : [];
  const series = history.map((reading) => ({
    time: Date.parse(reading.collected_at), value: reading["s" + selected],
  })).filter((point) => Number.isFinite(point.time) && Number.isFinite(point.value));

  const empty = byId("empty");
  empty.hidden = series.length > 0;
  empty.textContent = unavailable ? "Collector data unavailable"
    : pending || !data ? "Loading readings…" : "No readings in this window";
  const values = series.map((point) => point.value);
  const count = values.length;
  const low = count ? Math.min(...values) : "–";
  const high = count ? Math.max(...values) : "–";
  const avg = count ? (values.reduce((total, value) => total + value, 0) / count).toFixed(1) : "–";
  byId("low").textContent = low;
  byId("high").textContent = high;
  byId("average").textContent = avg;
  byId("sample-count").textContent = count ? count + (count === 1 ? " sample" : " samples") : "";
  byId("plot").setAttribute("aria-label", count
    ? name + " history, " + count + " samples, low " + low + ", high " + high + ", average " + avg + ", raw ADC counts"
    : name + " history, no readings");
  const end = data ? Date.parse(data.now) : Date.now();
  const start = loadedPeriod === period ? Date.parse(data.since) : end - Number.parseInt(period, 10) * 3_600_000;
  drawChart(series, start, end, color);
}

async function loadReadings() {
  const id = ++requestId;
  pending = true;
  try {
    const result = await fetch("/api/readings?window=" + period, {
      cache: "no-store", signal: AbortSignal.timeout(8_000),
    });
    if (!result.ok) throw new Error("Collector data unavailable");
    const readings = await result.json();
    if (id !== requestId) return;
    data = readings;
    loadedPeriod = period;
    unavailable = false;
  } catch {
    if (id !== requestId) return;
    unavailable = true;
  } finally {
    if (id === requestId) {
      pending = false;
      render();
    }
  }
}

byId("periods").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-window]");
  if (!button || button.dataset.window === period) return;
  period = button.dataset.window;
  byId("periods").querySelectorAll("button").forEach((option) => {
    option.setAttribute("aria-pressed", option === button);
  });
  loadReadings();
  render();
});

paintLandscape();
new ResizeObserver(render).observe(byId("plot"));
render();
loadReadings();
window.setInterval(() => {
  if (!pending) loadReadings();
}, 15_000);
