const map = L.map("map").setView([39.744, -105.006], 16);
 
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  opacity: 0.5,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);
 
const summary = document.querySelector("#summary");
const layerUrl = "https://services5.arcgis.com/uv9ZRM2b74388t77/arcgis/rest/services/Tree_anma/FeatureServer/0";

async function loadTrees() {
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "species,health,height_ft,date_collected",
    f: "geojson"
  });
  const response = await fetch(`${layerUrl}/query?${params}`);
  if (!response.ok) {
    summary.textContent = "Sorry, the trees could not be loaded.";
    return;
  }
  const data = await response.json();
  if (data.error) {
    summary.textContent = "Sorry, the trees could not be loaded.";
    console.log(data.error);
    return;
  }
  const layer = L.geoJSON(data, {
    attribution: "Trees: GIS 3410 student project, MSU Denver"
  }).addTo(map);
  map.fitBounds(layer.getBounds());
  summary.textContent = `Trees that I mapped: ${data.features.length}`;
}
 
loadTrees();

