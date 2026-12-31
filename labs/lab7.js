const map = L.map("map").setView([39.7436, -105.0046], 15);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");

const treeLayer = L.featureGroup().addTo(map);

function getColor(height) {
  if (height >= 50) {
    return "darkgreen";
  } else if (height >= 35) {
    return "mediumseagreen";
  } else {
    return "palegreen";
  }
}

async function loadTrees() {
  const response = await fetch("../data/places.json");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const trees = await response.json();
  for (const tree of trees) {
    L.circleMarker([tree.lat, tree.lng], {
      radius: 9,
      color: "black",
      weight: 1,
      fillColor: getColor(tree.height),
      fillOpacity: 0.9
    })
      .bindPopup(`<b>${tree.name}</b><br>${tree.height} feet`)
      .addTo(treeLayer);
  }
  map.fitBounds(treeLayer.getBounds());
  summary.textContent = `Trees on the map: ${trees.length}`;
}

loadTrees();