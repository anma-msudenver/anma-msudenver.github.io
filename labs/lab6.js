let trees = [];
const summary = document.querySelector("#summary");
const list = document.querySelector("#place-list");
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
  let count = 0;
  list.textContent = "";
  for (const tree of trees) {
    if (size === "all" || getClass(tree.height) === size) {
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
loadTrees();
