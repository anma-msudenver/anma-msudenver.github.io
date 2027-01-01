const map = L.map("map").setView([39.71, -104.92], 11);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  opacity: 0.5,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");

const classes = [
  { min: 80, color: "#810f7c", label: "80% or more" },
  { min: 60, color: "#8856a7", label: "60% to under 80%" },
  { min: 40, color: "#8c96c6", label: "40% to under 60%" },
  { min: 20, color: "#b3cde3", label: "20% to under 40%" },
  { min: 0, color: "#edf8fb", label: "Under 20%" }
];

function getColor(value) {
  for (const c of classes) {
    if (value >= c.min) {
      return c.color;
    }
  }
  return "#cccccc";
}

function getStyle(feature) {
  return {
    color: "#666666",
    weight: 1,
    fillColor: getColor(feature.properties.renters),
    fillOpacity: 0.7
  };
}

async function loadNeighborhoods() {
  const response = await fetch("../data/neighborhoods.geojson");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const data = await response.json();
  const layer = L.geoJSON(data, {
    style: getStyle,
    attribution: "Neighborhoods: City and County of Denver"
  }).addTo(map);

  map.fitBounds(layer.getBounds());
  summary.textContent = `Neighborhoods on the map: ${data.features.length}`;
}

loadNeighborhoods();