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
const menu = document.querySelector("#popMenu");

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
    filter: (feature) => feature.properties.population >= Number(menu.value),
    attribution: "Neighborhoods: City and County of Denver"
  }).addTo(map);
  layer.on("add", () => layer.bringToBack());
  layerControl.addOverlay(layer, "Neighborhoods");
  map.fitBounds(layer.getBounds());
  summary.textContent = `Neighborhoods on the map: ${data.features.length}`;
  menu.addEventListener("change", () => {
    layer.clearLayers();
    layer.addData(data);
    layer.bringToBack();
    summary.textContent = `Neighborhoods on the map: ${layer.getLayers().length}`;
  });
  loadLibraries();
}

loadNeighborhoods();

function makeCircle(feature, latlng) {
  return L.circleMarker(latlng, {
    radius: 7,
    color: "black",
    weight: 1,
    fillColor: "orange",
    fillOpacity: 0.9
  });
}

function addLibraryPopup(feature, layer) {
  const info = feature.properties;
  layer.bindPopup(`<b>${info.name}</b><br>${info.address}`);
}

async function loadLibraries() {
  const response = await fetch("../data/libraries.geojson");
  const data = await response.json();
  const layer = L.geoJSON(data, {
    pointToLayer: makeCircle,
    onEachFeature: addLibraryPopup,
    attribution: "Libraries: City and County of Denver"
  }).addTo(map);
  layerControl.addOverlay(layer, "Libraries");
}