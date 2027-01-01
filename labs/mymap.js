const map = L.map("map").setView([39.71, -104.92], 11);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  opacity: 0.5,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");

const classes = [
  { min: 20, color: "#993404", label: "20% or more" },
  { min: 15, color: "#d95f0e", label: "15% to under 20%" },
  { min: 10, color: "#fe9929", label: "10% to under 15%" },
  { min: 5, color: "#fed98e", label: "5% to under 10%" },
  { min: 0, color: "#ffffd4", label: "Under 5%" }
];

function getColor(value) {
  if (value === null) {
    return "#cccccc";
  }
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
    fillColor: getColor(feature.properties.nocar),
    fillOpacity: 0.7
  };
}

function addPopup(feature, layer) {
  const info = feature.properties;
  layer.bindPopup(
    `<b>${info.name}</b><br>
     ${info.nocar.toFixed(1)}% of the households have no car<br>
     ${info.households.toLocaleString()} households`
  );
  layer.on("mouseover", () => {
    document.querySelector("#hoverText").textContent =
      `${info.name}: ${info.nocar.toFixed(1)}%`;
  });
  layer.on("mouseout", () => {
    document.querySelector("#hoverText").textContent = "Point at a neighborhood";
  });
}

async function loadNeighborhoods() {
  const response = await fetch("../data/mymap.geojson");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const data = await response.json();
  const layer = L.geoJSON(data, {
    style: getStyle,
    onEachFeature: addPopup,
    attribution: "Neighborhoods: City and County of Denver"
  }).addTo(map);
  map.fitBounds(layer.getBounds());
  summary.textContent = `Neighborhoods on the map: ${data.features.length}`;
}

loadNeighborhoods();

const legend = L.control({ position: "bottomright" });

legend.onAdd = function () {
  const box = L.DomUtil.create("div", "legend");
  box.innerHTML = "<b>Households without a car</b><br>";
  for (const c of classes) {
    box.innerHTML += `<span style="background: ${c.color}"></span>${c.label}<br>`;
  }
  return box;
};

legend.addTo(map);

const hoverBox = L.control({ position: "topright" });

hoverBox.onAdd = function () {
  const box = L.DomUtil.create("div", "legend");
  box.id = "hoverText";
  box.textContent = "Point at a neighborhood";
  return box;
};

hoverBox.addTo(map);