
if (!localStorage.getItem("users")) {
  const users = [
    { username: "Ahmad", password: "ahmad34", money: 3000 }
  ];
  localStorage.setItem("users", JSON.stringify(users));
}


function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  
  const users = JSON.parse(localStorage.getItem("users")) || [];

  

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    window.location.href = "game.html";
  } else {
    message.innerText = "Fel inloggning!";
  }
}




let deck = [];
let playerCards = [];
let dealerCards = [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
let currentBet = 0;
let gameOver = false;


if (!currentUser && document.getElementById("welcome")) {
  window.location.href = "index.html";
}


if (currentUser && document.getElementById("welcome")) {
  document.getElementById("welcome").innerText =
    "Välkommen " + currentUser.username;
  updateMoney();
}


function updateMoney() {
  document.getElementById("money").innerText =
    "Saldo: " + currentUser.money + " kr";
}

 

function createDeck() {
  const suits = ["hearts", "spades", "clubs", "diamonds"];
  const values = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
  deck = [];

  

  for (let suit of suits) {
    for (let value of values) {
      deck.push({ suit, value }); 
    }
  }

  deck.sort(() => Math.random() - 0.5);
}

function getCardValue(card) {
  if (["J","Q","K"].includes(card.value)) return 10;
  if (card.value === "A") return 11;
  return parseInt(card.value);
}



function calculateScore(cards) {
  let score = 0;
  let aces = 0;

  for (let card of cards) {
    score += getCardValue(card);
    if (card.value === "A") aces++;
  }

  while (score > 21 && aces > 0) {
    score -= 10;
    aces--;
  }

  return score;
}

 

function renderCards(cards, elementId) {
  const container = document.getElementById(elementId);
  container.innerHTML = "";

  for (let card of cards) {
    const img = document.createElement("img");

    let valueName = card.value;
    if (card.value === "J") valueName = "jack";
    if (card.value === "Q") valueName = "queen";
    if (card.value === "K") valueName = "king";
    if (card.value === "A") valueName = "ace";

    img.src = `images/cards/${valueName}_of_${card.suit}.svg`;
    container.appendChild(img);
  }
}


function startGame() {
  if (!currentUser) return;

  const bet = parseInt(document.getElementById("bet").value);

  if (!bet || bet <= 0) {
    alert("Ogiltig satsning!");
    return;
  }

  if (currentUser.money < bet) {
    alert("Inte tillräckligt med pengar!");
    return;
  }

  resetGame();

  currentBet = bet;
  currentUser.money -= bet;

  createDeck();

  playerCards = [deck.pop(), deck.pop()];
  dealerCards = [deck.pop(), deck.pop()];

  renderCards(playerCards, "player-cards");
  renderCards(dealerCards, "dealer-cards");

  updateMoney();
}

function hit() {
  if (gameOver) return;

  playerCards.push(deck.pop());
  renderCards(playerCards, "player-cards");

  if (calculateScore(playerCards) > 21) {
    endGame();
  }
}
 

function stand() {
  if (gameOver) return;

  while (calculateScore(dealerCards) < 17) {
    dealerCards.push(deck.pop());
  }

  renderCards(dealerCards, "dealer-cards");
  endGame();
}



function endGame() {
  gameOver = true;

  const playerScore = calculateScore(playerCards);
  const dealerScore = calculateScore(dealerCards);
  const result = document.getElementById("result");

  if (playerScore > 21) {
    result.innerText = "Du förlorade!";
    result.className = "lose";
  } 
  else if (dealerScore > 21 || playerScore > dealerScore) {
    result.innerText = "Du vann!";
    result.className = "win";
    currentUser.money += currentBet * 2;
  } 
  else if (playerScore === dealerScore) {
    result.innerText = "Oavgjort!";
    result.className = "draw";
    currentUser.money += currentBet;
  } 
  else {
    result.innerText = "Du förlorade!";
    result.className = "lose";
  }

  saveUser();
  updateMoney();
}

function resetGame() {
  gameOver = false;
  playerCards = [];
  dealerCards = [];

  document.getElementById("player-cards").innerHTML = "";
  document.getElementById("dealer-cards").innerHTML = "";
  document.getElementById("result").innerText = "";
}

function addMoney() {
  currentUser.money += 1000;
  saveUser();
  updateMoney();
}

function saveUser() {
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  let users = JSON.parse(localStorage.getItem("users")) || [];
  const index = users.findIndex(u => u.username === currentUser.username);

  if (index !== -1) {
    users[index] = currentUser;
    localStorage.setItem("users", JSON.stringify(users));
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}