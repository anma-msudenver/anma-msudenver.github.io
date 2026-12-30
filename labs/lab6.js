// OPTION 3: minimum height. Replaces the whole lab6.js.
// In lab6.html, add these two lines above <p id="summary">:
//   <label for="min-height">At least this tall (feet):</label>
//   <input type="number" id="min-height" value="0">
let trees = [];
const summary = document.querySelector("#summary");
const list = document.querySelector("#place-list");
const minBox = document.querySelector("#min-height");
const sizeMenu = document.querySelector("#size");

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
  const min = Number(minBox.value);
  let count = 0;
  list.textContent = "";
  for (const tree of trees) {
    if ((size === "all" || getClass(tree.height) === size) && tree.height >= min) {
      const item = document.createElement("li");
      item.textContent = `${tree.name}: ${tree.height} feet`;
      list.append(item);
      count = count + 1;
    }
  }
  summary.textContent = `Trees shown: ${count}`;
}

async function loadTrees() {
  const response = await fetch("../data/places.json");
  if (!response.ok) {
    summary.textContent = "Sorry, the data could not be loaded.";
    return;
  }
  trees = await response.json();
  showTrees();
}

sizeMenu.addEventListener("change", showTrees);
minBox.addEventListener("input", showTrees);
loadTrees();