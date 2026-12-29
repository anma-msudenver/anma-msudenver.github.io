let trees = [];
const summary = document.querySelector("#summary");
const list = document.querySelector("#place-list");

function showTrees() {
  list.textContent = "";
  for (const tree of trees) {
    const item = document.createElement("li");
    item.textContent = `${tree.name}: ${tree.height} feet`;
    list.append(item);
  }
  summary.textContent = `Trees shown: ${trees.length}`;
}

async function loadTrees() {
  const response = await fetch("../data/places.json");
  trees = await response.json();
  showTrees();
}
 
loadTrees();
