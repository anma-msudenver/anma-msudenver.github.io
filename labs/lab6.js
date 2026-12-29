let trees = [];
const summary = document.querySelector("#summary");
const list = document.querySelector("#place-list");
 
async function loadTrees() {
  const response = await fetch("../data/places.json");
  trees = await response.json();
  console.log(trees.length);
}
 
loadTrees();
