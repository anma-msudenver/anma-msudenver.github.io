const limit = 50; // kilometers

const questions = [
  {
    text: "Where is Denver, the state capital?",
    answer: [39.7392, -104.9903],
    fact: "Denver is also called the Mile High City."
  },
  {
    text: "Where is Pikes Peak, the mountain near Colorado Springs?",
    answer: [38.8405, -105.0442],
    fact: "You can drive or take a train to the top."
  },
  {
    text: "Where are the Great Sand Dunes?",
    answer: [37.7800, -105.5600],
    fact: "They are the tallest sand dunes in North America."
  },
  {
    text: "Where is Mesa Verde, famous for its cliff dwellings?",
    answer: [37.1838, -108.4887],
    fact: "It became a national park in 1906."
  },
  {
    text: "Where is Grand Junction?",
    answer: [39.0639, -108.5506],
    fact: "Two rivers meet here: the Colorado and the Gunnison."
  }
];

const map = L.map("map").setView([39.0000, -105.5500], 6);

const tiles = "https://basemap.nationalmap.gov/arcgis/rest/services/" +
  "USGSImageryOnly/MapServer/tile/{z}/{y}/{x}";
L.tileLayer(tiles, {
  maxZoom: 16,
  attribution: "USGS The National Map"
}).addTo(map);

const answerLayer = L.featureGroup().addTo(map);

L.polygon([
  [41.0000, -109.0500],
  [41.0000, -102.0500],
  [37.0000, -102.0500],
  [37.0000, -109.0500]
], { color: "white", weight: 2, fill: false, interactive: false })
  .addTo(map);

const questionText = document.querySelector("#question");
const resultText = document.querySelector("#result");
const scoreText = document.querySelector("#score");
const nextButton = document.querySelector("#next");

let current = 0;
let score = 0;
let answered = false;

function showQuestion() {
  const question = questions[current];
  const number = `Question ${current + 1} of ${questions.length}`;
  questionText.textContent = `${number}: ${question.text}`;
  resultText.textContent = "Click the map to make your guess.";
  answerLayer.clearLayers();
  nextButton.disabled = true;
  answered = false;
}

function checkGuess(guess) {
  const question = questions[current];
  const km = Math.round(map.distance(guess, question.answer) / 1000);
  answered = true;
  nextButton.disabled = false;

  if (km <= limit) {
    score = score + 1;
    scoreText.textContent = score;
    resultText.textContent =
      `Correct! You were ${km} km away. ${question.fact}`;
  } else {
    resultText.textContent =
      `Not quite. You were ${km} km away. ${question.fact}`;
  }

  L.marker(question.answer, { alt: "The correct place" })
    .addTo(answerLayer);
  L.polyline([guess, question.answer], { color: "yellow", weight: 3 })
    .addTo(answerLayer);
}

function endGame() {
  answerLayer.clearLayers();
  questionText.textContent = "Game over!";
  resultText.textContent =
    `You found ${score} of ${questions.length} places.`;
  nextButton.disabled = true;
  againButton.hidden = false;
}

map.on("click", (event) => {
  if (answered === false) {
    checkGuess(event.latlng);
  }
});

nextButton.addEventListener("click", () => {
  current = current + 1;
  if (current < questions.length) {
    showQuestion();
  } else {
    endGame();
  }
});

const againButton = document.querySelector("#again");

function startGame() {
  questions.sort(() => Math.random() - 0.5); // random order
  current = 0;
  score = 0;
  scoreText.textContent = score;
  againButton.hidden = true;
  showQuestion();
}

againButton.addEventListener("click", startGame);

startGame();