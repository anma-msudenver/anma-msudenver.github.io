const map = L.map("map").setView([39.71, -104.92], 11);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  opacity: 0.5,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");

async function loadNeighborhoods() {
  const response = await fetch("../data/neighborhoods.geojson");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const data = await response.json();
  const layer = L.geoJSON(data, {
    attribution: "Neighborhoods: City and County of Denver"
  }).addTo(map);
  map.fitBounds(layer.getBounds());
  summary.textContent = `Neighborhoods on the map: ${data.features.length}`;
}

loadNeighborhoods();