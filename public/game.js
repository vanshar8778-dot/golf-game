const socket = io();

// Game state
let gameState = {
  roomCode: null,
  playerId: null,
  playerName: null,
  yourHand: [],
  opponentHand: [],
  currentPlayer: null,
  gamePhase: null,
  drawnCard: null,
  players: []
};

// DOM elements
const screens = {
  menu: document.getElementById('menu'),
  waitingRoom: document.getElementById('waitingRoom'),
  gameScreen: document.getElementById('gameScreen'),
  roundEndScreen: document.getElementById('roundEndScreen')
};

const elements = {
  playerName: document.getElementById('playerName'),
  createRoomBtn: document.getElementById('createRoomBtn'),
  joinRoomBtn: document.getElementById('joinRoomBtn'),
  roomCodeInput: document.getElementById('roomCodeInput'),
  displayRoomCode: document.getElementById('displayRoomCode'),
  playersList: document.getElementById('playersList'),
  startGameBtn: document.getElementById('startGameBtn'),
  yourHand: document.getElementById('yourHand'),
  opponentHand: document.getElementById('opponentHand'),
  deck: document.getElementById('deck'),
  discard: document.getElementById('discard'),
  turnIndicator: document.getElementById('turnIndicator'),
  actionPrompt: document.getElementById('actionPrompt'),
  yourName: document.getElementById('yourName'),
  opponentName: document.getElementById('opponentName'),
  yourScore: document.getElementById('yourScore'),
  opponentScore: document.getElementById('opponentScore'),
  roundNumber: document.getElementById('roundNumber'),
  roundResults: document.getElementById('roundResults'),
  nextRoundBtn: document.getElementById('nextRoundBtn')
};

// Utility functions
function showScreen(screenName) {
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  screens[screenName].classList.add('active');
}

function getSuitSymbol(suit) {
  const symbols = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠'
  };
  return symbols[suit] || '';
}

function createCardElement(card, isRevealed) {
  const cardDiv = document.createElement('div');
  cardDiv.className = 'card';
  
  if (isRevealed && card) {
    cardDiv.classList.add('card-face', card.suit);
    cardDiv.innerHTML = `
      <span class="card-rank">${card.rank}</span>
      <span class="card-suit">${getSuitSymbol(card.suit)}</span>
    `;
  } else {
    cardDiv.classList.add('card-back');
  }
  
  return cardDiv;
}

function renderHand(handElement, cards, isYours) {
  const slots = handElement.querySelectorAll('.card-slot');
  
  cards.forEach((card, index) => {
    const slot = slots[index];
    slot.innerHTML = '';
    
    const cardElement = createCardElement(card, card.revealed);
    
    if (isYours && !card.revealed && gameState.gamePhase === 'initial_reveal') {
      cardElement.classList.add('selectable');
      cardElement.addEventListener('click', () => revealCardInitial(index));
    }
    
    if (isYours && !card.revealed && gameState.gamePhase === 'playing' && 
        gameState.currentPlayer === gameState.playerId && !gameState.drawnCard) {
      cardElement.classList.add('selectable');
      cardElement.addEventListener('click', () => revealCardDuringPlay(index));
    }
    
    if (isYours && gameState.drawnCard && gameState.currentPlayer === gameState.playerId) {
      cardElement.classList.add('selectable');
      cardElement.addEventListener('click', () => replaceCard(index));
    }
    
    slot.appendChild(cardElement);
  });
}

function updateUI() {
  // Update player names and scores
  const opponent = gameState.players.find(p => p.id !== gameState.playerId);
  const you = gameState.players.find(p => p.id === gameState.playerId);
  
  if (opponent) {
    elements.opponentName.textContent = opponent.name;
    elements.opponentScore.textContent = opponent.score;
  }
  
  if (you) {
    elements.yourName.textContent = you.name;
    elements.yourScore.textContent = you.score;
  }
  
  // Update turn indicator
  if (gameState.currentPlayer === gameState.playerId) {
    elements.turnIndicator.textContent = 'Your Turn';
    elements.turnIndicator.style.borderColor = 'var(--gold)';
  } else {
    elements.turnIndicator.textContent = "Opponent's Turn";
    elements.turnIndicator.style.borderColor = 'rgba(212, 175, 55, 0.3)';
  }
  
  // Update action prompt
  if (gameState.gamePhase === 'initial_reveal') {
    const you = gameState.players.find(p => p.id === gameState.playerId);
    if (you && you.revealedInitial < 2) {
      elements.actionPrompt.textContent = `Reveal ${2 - you.revealedInitial} more card${2 - you.revealedInitial > 1 ? 's' : ''}`;
    } else {
      elements.actionPrompt.textContent = 'Waiting for opponent...';
    }
  } else if (gameState.gamePhase === 'playing') {
    if (gameState.currentPlayer === gameState.playerId) {
      if (!gameState.drawnCard) {
        elements.actionPrompt.textContent = 'Draw from deck, discard, or reveal a card';
      } else {
        elements.actionPrompt.textContent = 'Replace a card or discard';
      }
    } else {
      elements.actionPrompt.textContent = 'Waiting for opponent...';
    }
  }
  
  // Render hands
  renderHand(elements.yourHand, gameState.yourHand, true);
  renderHand(elements.opponentHand, gameState.opponentHand, false);
  
  // Update deck and discard
  updateDeckAndDiscard();
}

function updateDeckAndDiscard() {
  const deckCard = elements.deck.querySelector('.deck-card');
  const discardCardElement = document.getElementById('discardCard');
  
  // Deck is clickable if it's your turn and you haven't drawn
  if (gameState.currentPlayer === gameState.playerId && !gameState.drawnCard && 
      gameState.gamePhase === 'playing') {
    deckCard.classList.add('selectable');
    deckCard.style.cursor = 'pointer';
    deckCard.onclick = drawFromDeck;
  } else {
    deckCard.classList.remove('selectable');
    deckCard.style.cursor = 'default';
    deckCard.onclick = null;
  }
  
  // Discard is clickable if it's your turn and you haven't drawn
  if (gameState.currentPlayer === gameState.playerId && !gameState.drawnCard && 
      gameState.gamePhase === 'playing') {
    discardCardElement.classList.add('selectable');
    discardCardElement.style.cursor = 'pointer';
    discardCardElement.onclick = drawFromDiscard;
  } else {
    discardCardElement.classList.remove('selectable');
    discardCardElement.style.cursor = 'default';
    discardCardElement.onclick = null;
  }
}

// Event handlers
elements.createRoomBtn.addEventListener('click', () => {
  const name = elements.playerName.value.trim();
  if (!name) {
    alert('Please enter your name');
    return;
  }
  gameState.playerName = name;
  socket.emit('createRoom', name);
});

elements.joinRoomBtn.addEventListener('click', () => {
  const name = elements.playerName.value.trim();
  const roomCode = elements.roomCodeInput.value.trim().toUpperCase();
  
  if (!name || !roomCode) {
    alert('Please enter your name and room code');
    return;
  }
  
  gameState.playerName = name;
  socket.emit('joinRoom', { roomCode, playerName: name });
});

elements.startGameBtn.addEventListener('click', () => {
  socket.emit('startGame', gameState.roomCode);
});

elements.nextRoundBtn.addEventListener('click', () => {
  socket.emit('nextRound', gameState.roomCode);
  showScreen('gameScreen');
});

function revealCardInitial(cardIndex) {
  const you = gameState.players.find(p => p.id === gameState.playerId);
  if (you.revealedInitial >= 2) return;
  
  socket.emit('revealCard', {
    roomCode: gameState.roomCode,
    cardIndex
  });
}

function revealCardDuringPlay(cardIndex) {
  if (gameState.drawnCard) return; // Can't reveal if you've drawn
  
  socket.emit('revealCardDuringPlay', {
    roomCode: gameState.roomCode,
    cardIndex
  });
}

function drawFromDeck() {
  socket.emit('drawFromDeck', gameState.roomCode);
}

function drawFromDiscard() {
  socket.emit('drawFromDiscard', gameState.roomCode);
}

function replaceCard(cardIndex) {
  if (!gameState.drawnCard) return;
  
  socket.emit('replaceCard', {
    roomCode: gameState.roomCode,
    cardIndex,
    drawnCard: gameState.drawnCard
  });
  
  gameState.drawnCard = null;
}

function discardDrawnCard() {
  if (!gameState.drawnCard) return;
  
  socket.emit('discardDrawnCard', {
    roomCode: gameState.roomCode,
    drawnCard: gameState.drawnCard
  });
  
  gameState.drawnCard = null;
}

// Socket event handlers
socket.on('roomCreated', ({ roomCode, playerId }) => {
  gameState.roomCode = roomCode;
  gameState.playerId = playerId;
  elements.displayRoomCode.textContent = roomCode;
  showScreen('waitingRoom');
});

socket.on('playerJoined', ({ players }) => {
  gameState.players = players;
  
  elements.playersList.innerHTML = '';
  players.forEach(player => {
    const playerItem = document.createElement('div');
    playerItem.className = 'player-item ready';
    playerItem.textContent = player.name;
    elements.playersList.appendChild(playerItem);
  });
  
  if (players.length === 2) {
    elements.startGameBtn.style.display = 'block';
  }
});

socket.on('gameStarted', ({ yourHand, topDiscard, currentPlayer, gamePhase, players }) => {
  gameState.yourHand = yourHand;
  gameState.opponentHand = Array(6).fill(null).map(() => ({ revealed: false }));
  gameState.currentPlayer = currentPlayer;
  gameState.gamePhase = gamePhase;
  gameState.players = players;
  
  // Update discard pile
  const discardCardElement = document.getElementById('discardCard');
  discardCardElement.className = 'card card-face ' + topDiscard.suit;
  discardCardElement.innerHTML = `
    <span class="card-rank">${topDiscard.rank}</span>
    <span class="card-suit">${getSuitSymbol(topDiscard.suit)}</span>
  `;
  
  showScreen('gameScreen');
  updateUI();
});

socket.on('cardRevealed', ({ playerId, cardIndex, card, gamePhase }) => {
  if (playerId === gameState.playerId) {
    gameState.yourHand[cardIndex] = card;
  } else {
    gameState.opponentHand[cardIndex] = card;
  }
  
  gameState.gamePhase = gamePhase;
  
  // Update revealed count
  const player = gameState.players.find(p => p.id === playerId);
  if (player) {
    player.revealedInitial++;
  }
  
  updateUI();
});

socket.on('cardDrawn', ({ card, source }) => {
  gameState.drawnCard = card;
  
  // Show drawn card temporarily
  elements.actionPrompt.innerHTML = `
    <div>You drew: ${card.rank}${getSuitSymbol(card.suit)}</div>
    <div style="margin-top: 0.5rem; font-size: 0.9rem;">Click a card to replace it, or 
    <span style="color: var(--gold); cursor: pointer; text-decoration: underline;" 
          onclick="discardDrawnCard()">discard this card</span></div>
  `;
  
  updateUI();
});

socket.on('discardDrawn', ({ playerId }) => {
  // Opponent drew from discard
  updateUI();
});

socket.on('cardReplaced', ({ playerId, cardIndex, newCard, topDiscard, currentPlayer }) => {
  if (playerId === gameState.playerId) {
    gameState.yourHand[cardIndex] = newCard;
  } else {
    gameState.opponentHand[cardIndex] = newCard;
  }
  
  gameState.currentPlayer = currentPlayer;
  gameState.drawnCard = null;
  
  // Update discard
  const discardCardElement = document.getElementById('discardCard');
  discardCardElement.className = 'card card-face ' + topDiscard.suit;
  discardCardElement.innerHTML = `
    <span class="card-rank">${topDiscard.rank}</span>
    <span class="card-suit">${getSuitSymbol(topDiscard.suit)}</span>
  `;
  
  updateUI();
});

socket.on('cardDiscarded', ({ playerId, topDiscard, currentPlayer }) => {
  gameState.currentPlayer = currentPlayer;
  gameState.drawnCard = null;
  
  // Update discard
  const discardCardElement = document.getElementById('discardCard');
  discardCardElement.className = 'card card-face ' + topDiscard.suit;
  discardCardElement.innerHTML = `
    <span class="card-rank">${topDiscard.rank}</span>
    <span class="card-suit">${getSuitSymbol(topDiscard.suit)}</span>
  `;
  
  updateUI();
});

socket.on('cardRevealedDuringPlay', ({ playerId, cardIndex, card, currentPlayer }) => {
  if (playerId === gameState.playerId) {
    gameState.yourHand[cardIndex] = card;
  } else {
    gameState.opponentHand[cardIndex] = card;
  }
  
  gameState.currentPlayer = currentPlayer;
  updateUI();
});

socket.on('roundEnded', ({ players, roundNumber }) => {
  elements.roundNumber.textContent = `Round ${roundNumber}`;
  
  // Show results
  elements.roundResults.innerHTML = '';
  players.forEach(player => {
    const resultDiv = document.createElement('div');
    resultDiv.className = 'result-player';
    resultDiv.innerHTML = `
      <div class="result-name">${player.name}</div>
      <div class="result-scores">
        <span>
          <span class="label">This Round</span>
          <span class="value">${player.roundScore}</span>
        </span>
        <span>
          <span class="label">Total Score</span>
          <span class="value">${player.totalScore}</span>
        </span>
      </div>
      <div style="margin-top: 1rem; display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem;">
        ${player.hand.map(card => `
          <div style="display: flex; align-items: center; justify-content: center; 
                      padding: 0.5rem; background: rgba(245,241,232,0.1); 
                      border-radius: 6px; color: var(--card-cream);">
            ${card.rank}${getSuitSymbol(card.suit)}
          </div>
        `).join('')}
      </div>
    `;
    elements.roundResults.appendChild(resultDiv);
  });
  
  showScreen('roundEndScreen');
});

socket.on('playerLeft', ({ playerName }) => {
  alert(`${playerName} has left the game`);
  showScreen('menu');
  gameState = {
    roomCode: null,
    playerId: null,
    playerName: null,
    yourHand: [],
    opponentHand: [],
    currentPlayer: null,
    gamePhase: null,
    drawnCard: null,
    players: []
  };
});

socket.on('error', (message) => {
  alert(message);
});
