const map = L.map("map").setView([39.74, -104.98], 11);
 
const streets = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const topo = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 17,
  attribution: "&copy; OpenStreetMap contributors | &copy; OpenTopoMap (CC-BY-SA)"
});
 
const baseMaps = {
  "Streets": streets,
  "Topographic": topo
};
const layerControl = L.control.layers(baseMaps).addTo(map);

const summary = document.querySelector("#summary");

const neighborhoodStyle = {
  color: "#5B2C83",
  weight: 1.5,
  fillColor: "#B39DDB",
  fillOpacity: 0.3
};

function addPopup(feature, layer) {
  const info = feature.properties;
  layer.bindPopup(
    `<b>${info.name}</b><br>
     ${info.population.toLocaleString()} people<br>
     ${Math.round(info.renters)}% of the homes are rented`
  );
}

async function loadNeighborhoods() {
  const response = await fetch("../data/neighborhoods.geojson");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const data = await response.json();
  const layer = L.geoJSON(data, {
    style: neighborhoodStyle,
    onEachFeature: addPopup,
    attribution: "Neighborhoods: City and County of Denver"
  }).addTo(map);

  layerControl.addOverlay(layer, "Neighborhoods");
  
  map.fitBounds(layer.getBounds());
  summary.textContent = `Neighborhoods on the map: ${data.features.length}`;
}
 
loadNeighborhoods();
