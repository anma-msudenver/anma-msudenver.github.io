const map = L.map("map").setView([39.7436, -105.0046], 15);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");
 
async function loadTrees() {
  const response = await fetch("../data/places.json");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const trees = await response.json();
  for (const tree of trees) {
    L.marker([tree.lat, tree.lng])
      .bindPopup(tree.name)
      .addTo(map);
  }
  summary.textContent = `Trees on the map: ${trees.length}`;
}
 
loadTrees();
