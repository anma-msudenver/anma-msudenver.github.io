const map = L.map("map").setView([39.7436, -105.0046], 15);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const summary = document.querySelector("#summary");

const treeLayer = L.featureGroup().addTo(map);

async function loadTrees() {
  const response = await fetch("../data/places.json");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  const trees = await response.json();
  for (const tree of trees) {
    L.marker([tree.lat, tree.lng], { alt: tree.name })
      .bindPopup(`<b>${tree.name}</b><br>${tree.height} feet`)
      .addTo(treeLayer);
  }
  map.fitBounds(treeLayer.getBounds());
  summary.textContent = `Trees on the map: ${trees.length}`;
}

const burOak = [39.7432, -105.0051];

map.on("click", (event) => {
  const meters = Math.round(map.distance(event.latlng, burOak));
  let text = `${meters} meters from the Bur Oak`;
  if (meters < 25) {
    text = "You are right next to the Bur Oak!";
  }
  L.popup()
    .setLatLng(event.latlng)
    .setContent(text)
    .openOn(map);
});

loadTrees();