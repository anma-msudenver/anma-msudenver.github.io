const map = L.map("map").setView([39.744, -105.006], 16);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  opacity: 0.5,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");
const layerUrl = "https://services5.arcgis.com/uv9ZRM2b74388t77/arcgis/rest/services/Tree_anma/FeatureServer/0";
const layerControl = L.control.layers(null, null, { collapsed: false }).addTo(map);

const kinds = [
  { species: "Ash", color: "#1b9e77" },
  { species: "Cottonwood", color: "#d95f02" },
  { species: "Honeylocust", color: "#7570b3" },
  { species: "Linden", color: "#e7298a" }
];

function getColor(species) {
  for (const k of kinds) {
    if (k.species === species) {
      return k.color;
    }
  }
  return "#999999";
}

function makeCircle(feature, latlng) {
  return L.circleMarker(latlng, {
    radius: 8,
    color: "#333333",
    weight: 1,
    fillColor: getColor(feature.properties.species),
    fillOpacity: 0.7
  });
}

function addPopup(feature, layer) {
  const info = feature.properties;
  let height = "not measured";
  if (info.height_ft !== null) {
    height = `about ${info.height_ft} feet`;
  }
  layer.bindPopup(
    `<b>${info.species}</b><br>
     Health: ${info.health}<br>
     Height: ${height}<br>
     Mapped on: ${info.date_collected}`
  );
}

const healthMenu = document.querySelector("#health");
let treeData = null;

function isVisible(feature) {
  return healthMenu.value === "all" || feature.properties.health === healthMenu.value;
}

const treeLayer = L.geoJSON(null, {
  filter: isVisible,
  pointToLayer: makeCircle,
  onEachFeature: addPopup,
  attribution: "Trees: GIS 3410 student project, MSU Denver"
}).addTo(map);
layerControl.addOverlay(treeLayer, "My trees");

function showTrees() {
  if (treeData === null) {
    return;
  }
  treeLayer.clearLayers();
  treeLayer.addData(treeData);
  summary.textContent = `Trees that I mapped: ${treeLayer.getLayers().length}`;
}

healthMenu.addEventListener("change", showTrees);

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
  treeData = data;
  showTrees();
  map.fitBounds(treeLayer.getBounds());
}

loadTrees();

const legend = L.control({ position: "bottomright" });

legend.onAdd = function () {
  const box = L.DomUtil.create("div", "legend");
  box.innerHTML = "<b>Trees that I mapped</b><br>";
  for (const k of kinds) {
    box.innerHTML += `<span style="background: ${k.color}"></span>${k.species}<br>`;
  }
  box.innerHTML += `<span style="background: #999999"></span>Other<br>`;
  return box;
};

legend.addTo(map);

const cityUrl = "https://services1.arcgis.com/zdB7qR0BtYrg0Xpl/arcgis/rest/services/ODC_PARK_TREEINVENTORY_P/FeatureServer/241";
const citySummary = document.querySelector("#city-summary");

function makeCityCircle(feature, latlng) {
  return L.circleMarker(latlng, {
    radius: 4,
    color: "#666666",
    weight: 1,
    fillColor: "#ffffff",
    fillOpacity: 0.8
  });
}

function addCityPopup(feature, layer) {
  const info = feature.properties;
  layer.bindPopup(
    `<b>${info.SPECIES_COMMON}</b><br>
     Condition: ${info.CONDITION}<br>
     From the city's list`
  );
}

async function loadCityTrees() {
  const params = new URLSearchParams({
    where: "NEIGHBOR = 'Auraria' AND SPECIES_COMMON NOT LIKE '%Vacant%' AND SPECIES_COMMON NOT LIKE '%Stump%'",
    outFields: "SPECIES_COMMON,CONDITION",
    f: "geojson"
  });
  const response = await fetch(`${cityUrl}/query?${params}`);
  if (!response.ok) {
    citySummary.textContent = "Sorry, the city's trees could not be loaded.";
    return;
  }
  const data = await response.json();
  if (data.error) {
    citySummary.textContent = "Sorry, the city's trees could not be loaded.";
    console.log(data.error);
    return;
  }
  const cityLayer = L.geoJSON(data, {
    pointToLayer: makeCityCircle,
    onEachFeature: addCityPopup,
    attribution: "City trees: City and County of Denver"
  }).addTo(map);
  cityLayer.bringToBack();
  layerControl.addOverlay(cityLayer, "The city's trees");
  citySummary.textContent = `Trees on the city's list: ${data.features.length.toLocaleString()}`;
}

loadCityTrees();