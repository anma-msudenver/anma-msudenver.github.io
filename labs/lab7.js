const map = L.map("map").setView([39.7436, -105.0046], 15);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let trees = [];
const summary = document.querySelector("#summary");
const sizeMenu = document.querySelector("#size");
const treeLayer = L.featureGroup().addTo(map);

function getClass(height) {
  if (height >= 50) {
    return "tall";
  } else if (height >= 35) {
    return "medium";
  } else {
    return "short";
  }
}

function showTrees() {
  const size = sizeMenu.value;
  let count = 0;
  treeLayer.clearLayers();
  for (const tree of trees) {
    if (size === "all" || getClass(tree.height) === size) {
      L.marker([tree.lat, tree.lng], { alt: tree.name })
        .bindPopup(`<b>${tree.name}</b><br>${tree.height} feet`)
        .addTo(treeLayer);
      count = count + 1;
    }
  }
  summary.textContent = `Trees on the map: ${count}`;
}

async function loadTrees() {
  const response = await fetch("../data/places.json");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  trees = await response.json();
  showTrees();
  map.fitBounds(treeLayer.getBounds());
}

sizeMenu.addEventListener("change", showTrees);
loadTrees();