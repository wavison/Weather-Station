import { sensors } from "/sensors.js";

const grid = document.getElementById("guide-channels");
sensors.forEach(({ model, name, color, range, note, sources }, index) => {
  const card = document.createElement("article");
  card.className = "guide-card";
  card.style.setProperty("--accent", color);
  const pin = document.createElement("p");
  pin.className = "pin";
  pin.textContent = "A" + index + " / S" + index + " · " + model;
  const title = document.createElement("h3");
  title.textContent = name;
  const spec = document.createElement("p");
  spec.className = "guide-range";
  spec.textContent = range;
  const details = document.createElement("p");
  details.textContent = note;
  card.append(pin, title, spec, details);
  if (sources.length) {
    const list = document.createElement("ul");
    list.className = "guide-sources";
    sources.forEach(([label, url]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      item.append(link);
      list.append(item);
    });
    card.append(list);
  }
  grid.append(card);
});
