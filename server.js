const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static('public'));

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Game state storage
const rooms = {};

// Card deck creation
function createDeck() {
  const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck = [];
  
  for (let suit of suits) {
    for (let rank of ranks) {
      deck.push({ rank, suit });
    }
  }
  
  return shuffle(deck);
}

function shuffle(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Calculate card value for scoring
function getCardValue(card) {
  if (card.rank === 'K') return 0;
  if (card.rank === 'J' || card.rank === 'Q') return 10;
  if (card.rank === 'A') return 1;
  if (card.rank === '2') return -2;
  return parseInt(card.rank);
}

// Calculate player's total score with column matching
function calculateScore(hand) {
  // hand is array of 6 cards in order [top-left, top-right, mid-left, mid-right, bot-left, bot-right]
  let total = 0;
  
  // Check columns: [0,2,4], [1,3,5]
  const col1 = [hand[0], hand[2], hand[4]];
  const col2 = [hand[1], hand[3], hand[5]];
  
  // Column 1
  if (col1.every(card => card && card.revealed && card.rank === col1[0].rank)) {
    // All same rank, column = 0
  } else {
    col1.forEach(card => {
      if (card && card.revealed) total += getCardValue(card);
    });
  }
  
  // Column 2
  if (col2.every(card => card && card.revealed && card.rank === col2[0].rank)) {
    // All same rank, column = 0
  } else {
    col2.forEach(card => {
      if (card && card.revealed) total += getCardValue(card);
    });
  }
  
  return total;
}

function initializeGame(roomCode) {
  const deck = createDeck();
  const players = rooms[roomCode].players;
  
  // Deal 6 cards to each player
  players.forEach(player => {
    player.hand = [];
    for (let i = 0; i < 6; i++) {
      player.hand.push({
        ...deck.pop(),
        revealed: false
      });
    }
    player.score = 0;
    player.roundScore = 0;
    player.revealedInitial = 0;
  });
  
  rooms[roomCode].deck = deck;
  rooms[roomCode].discardPile = [deck.pop()];
  rooms[roomCode].currentPlayerIndex = 0;
  rooms[roomCode].gameStarted = true;
  rooms[roomCode].gamePhase = 'initial_reveal'; // Players must reveal 2 cards first
  rooms[roomCode].roundNumber = 1;
  rooms[roomCode].lastAction = null;
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('createRoom', (playerName) => {
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    rooms[roomCode] = {
      players: [{
        id: socket.id,
        name: playerName,
        hand: [],
        score: 0,
        roundScore: 0,
        revealedInitial: 0
      }],
      deck: [],
      discardPile: [],
      currentPlayerIndex: 0,
      gameStarted: false,
      gamePhase: 'waiting',
      roundNumber: 1,
      lastAction: null
    };
    
    socket.join(roomCode);
    socket.emit('roomCreated', { roomCode, playerId: socket.id });
    console.log(`Room created: ${roomCode}`);
  });
  
  socket.on('joinRoom', ({ roomCode, playerName }) => {
    const room = rooms[roomCode];
    
    if (!room) {
      socket.emit('error', 'Room not found');
      return;
    }
    
    if (room.players.length >= 2) {
      socket.emit('error', 'Room is full');
      return;
    }
    
    if (room.gameStarted) {
      socket.emit('error', 'Game already in progress');
      return;
    }
    
    room.players.push({
      id: socket.id,
      name: playerName,
      hand: [],
      score: 0,
      roundScore: 0,
      revealedInitial: 0
    });
    
    socket.join(roomCode);
    io.to(roomCode).emit('playerJoined', {
      players: room.players.map(p => ({ id: p.id, name: p.name, score: p.score }))
    });
    
    console.log(`Player ${playerName} joined room ${roomCode}`);
  });
  
  socket.on('startGame', (roomCode) => {
    const room = rooms[roomCode];
    if (!room || room.players.length !== 2) {
      socket.emit('error', 'Need 2 players to start');
      return;
    }
    
    initializeGame(roomCode);
    
    // Send game state to all players
    room.players.forEach(player => {
      io.to(player.id).emit('gameStarted', {
        yourHand: player.hand,
        opponentHandSize: 6,
        topDiscard: room.discardPile[room.discardPile.length - 1],
        currentPlayer: room.players[room.currentPlayerIndex].id,
        gamePhase: room.gamePhase,
        players: room.players.map(p => ({ 
          id: p.id, 
          name: p.name, 
          score: p.score,
          revealedInitial: p.revealedInitial
        }))
      });
    });
    
    console.log(`Game started in room ${roomCode}`);
  });
  
  socket.on('revealCard', ({ roomCode, cardIndex }) => {
    const room = rooms[roomCode];
    if (!room) return;
    
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;
    
    if (room.gamePhase === 'initial_reveal' && player.revealedInitial < 2) {
      player.hand[cardIndex].revealed = true;
      player.revealedInitial++;
      
      // Check if both players revealed 2 cards
      const allRevealed = room.players.every(p => p.revealedInitial >= 2);
      if (allRevealed) {
        room.gamePhase = 'playing';
      }
      
      // Broadcast update
      io.to(roomCode).emit('cardRevealed', {
        playerId: socket.id,
        cardIndex,
        card: player.hand[cardIndex],
        gamePhase: room.gamePhase
      });
    }
  });
  
  socket.on('drawFromDeck', (roomCode) => {
    const room = rooms[roomCode];
    if (!room || room.gamePhase !== 'playing') return;
    
    const currentPlayer = room.players[room.currentPlayerIndex];
    if (currentPlayer.id !== socket.id) return;
    
    const drawnCard = room.deck.pop();
    room.lastAction = { type: 'draw', card: drawnCard };
    
    io.to(socket.id).emit('cardDrawn', { card: drawnCard, source: 'deck' });
  });
  
  socket.on('drawFromDiscard', (roomCode) => {
    const room = rooms[roomCode];
    if (!room || room.gamePhase !== 'playing') return;
    
    const currentPlayer = room.players[room.currentPlayerIndex];
    if (currentPlayer.id !== socket.id) return;
    
    const drawnCard = room.discardPile.pop();
    room.lastAction = { type: 'draw', card: drawnCard };
    
    io.to(roomCode).emit('discardDrawn', { playerId: socket.id });
    io.to(socket.id).emit('cardDrawn', { card: drawnCard, source: 'discard' });
  });
  
  socket.on('replaceCard', ({ roomCode, cardIndex, drawnCard }) => {
    const room = rooms[roomCode];
    if (!room || room.gamePhase !== 'playing') return;
    
    const currentPlayer = room.players[room.currentPlayerIndex];
    if (currentPlayer.id !== socket.id) return;
    
    const replacedCard = currentPlayer.hand[cardIndex];
    currentPlayer.hand[cardIndex] = { ...drawnCard, revealed: true };
    room.discardPile.push(replacedCard);
    
    // Next player's turn
    room.currentPlayerIndex = (room.currentPlayerIndex + 1) % 2;
    room.lastAction = null;
    
    // Check if all cards revealed
    const allRevealed = currentPlayer.hand.every(card => card.revealed);
    if (allRevealed) {
      // End round
      endRound(roomCode);
      return;
    }
    
    io.to(roomCode).emit('cardReplaced', {
      playerId: socket.id,
      cardIndex,
      newCard: currentPlayer.hand[cardIndex],
      topDiscard: room.discardPile[room.discardPile.length - 1],
      currentPlayer: room.players[room.currentPlayerIndex].id
    });
  });
  
  socket.on('discardDrawnCard', ({ roomCode, drawnCard }) => {
    const room = rooms[roomCode];
    if (!room || room.gamePhase !== 'playing') return;
    
    const currentPlayer = room.players[room.currentPlayerIndex];
    if (currentPlayer.id !== socket.id) return;
    
    room.discardPile.push(drawnCard);
    room.currentPlayerIndex = (room.currentPlayerIndex + 1) % 2;
    room.lastAction = null;
    
    io.to(roomCode).emit('cardDiscarded', {
      playerId: socket.id,
      topDiscard: room.discardPile[room.discardPile.length - 1],
      currentPlayer: room.players[room.currentPlayerIndex].id
    });
  });
  
  socket.on('revealCardDuringPlay', ({ roomCode, cardIndex }) => {
    const room = rooms[roomCode];
    if (!room || room.gamePhase !== 'playing') return;
    
    const currentPlayer = room.players[room.currentPlayerIndex];
    if (currentPlayer.id !== socket.id) return;
    
    currentPlayer.hand[cardIndex].revealed = true;
    
    // Next player's turn
    room.currentPlayerIndex = (room.currentPlayerIndex + 1) % 2;
    room.lastAction = null;
    
    // Check if all cards revealed
    const allRevealed = currentPlayer.hand.every(card => card.revealed);
    if (allRevealed) {
      endRound(roomCode);
      return;
    }
    
    io.to(roomCode).emit('cardRevealedDuringPlay', {
      playerId: socket.id,
      cardIndex,
      card: currentPlayer.hand[cardIndex],
      currentPlayer: room.players[room.currentPlayerIndex].id
    });
  });
  
  function endRound(roomCode) {
    const room = rooms[roomCode];
    
    // Reveal all cards
    room.players.forEach(player => {
      player.hand.forEach(card => card.revealed = true);
    });
    
    // Calculate scores
    room.players.forEach(player => {
      player.roundScore = calculateScore(player.hand);
      player.score += player.roundScore;
    });
    
    room.gamePhase = 'round_end';
    
    io.to(roomCode).emit('roundEnded', {
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        hand: p.hand,
        roundScore: p.roundScore,
        totalScore: p.score
      })),
      roundNumber: room.roundNumber
    });
  }
  
  socket.on('nextRound', (roomCode) => {
    const room = rooms[roomCode];
    if (!room) return;
    
    room.roundNumber++;
    initializeGame(roomCode);
    
    room.players.forEach(player => {
      io.to(player.id).emit('gameStarted', {
        yourHand: player.hand,
        opponentHandSize: 6,
        topDiscard: room.discardPile[room.discardPile.length - 1],
        currentPlayer: room.players[room.currentPlayerIndex].id,
        gamePhase: room.gamePhase,
        players: room.players.map(p => ({ 
          id: p.id, 
          name: p.name, 
          score: p.score,
          revealedInitial: p.revealedInitial
        }))
      });
    });
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Find and clean up room
    for (let roomCode in rooms) {
      const room = rooms[roomCode];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);
      
      if (playerIndex !== -1) {
        io.to(roomCode).emit('playerLeft', {
          playerName: room.players[playerIndex].name
        });
        delete rooms[roomCode];
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
