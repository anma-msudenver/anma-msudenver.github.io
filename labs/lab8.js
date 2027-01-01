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
const menu = document.querySelector("#nbhdMenu");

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
  layer.on("add", () => layer.bringToBack());
  layerControl.addOverlay(layer, "Neighborhoods");
  map.fitBounds(layer.getBounds());
  summary.textContent = `Neighborhoods on the map: ${data.features.length}`;
  data.features.sort((a, b) => a.properties.name.localeCompare(b.properties.name));
  for (const feature of data.features) {
    const option = document.createElement("option");
    option.textContent = feature.properties.name;
    menu.append(option);
  }
  menu.addEventListener("change", () => {
    layer.eachLayer((item) => {
      if (item.feature.properties.name === menu.value) {
        map.fitBounds(item.getBounds());
        item.openPopup();
      }
    });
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