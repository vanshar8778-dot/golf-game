# Golf Card Game - Online Multiplayer

A beautiful, real-time two-player implementation of the classic Golf card game.

## Game Rules

**Objective:** Get the lowest score over multiple rounds.

**Setup:**
- Each player gets 6 cards arranged in a 2x3 grid
- At the start, each player reveals 2 cards of their choice
- Remaining cards stay face-down until revealed

**Gameplay:**
On your turn, you can either:
1. **Draw from deck** → Replace one of your cards OR discard
2. **Draw from discard pile** → Must replace one of your cards
3. **Reveal a face-down card** → Ends your turn

**Scoring:**
- **King** = 0 points
- **Queen/Jack** = 10 points each
- **Ace** = 1 point
- **2** = -2 points (subtract 2!)
- **Other cards** = face value (3-10)
- **Column Match** = If all 3 cards in a column have the same rank, that column scores 0!

**Round End:**
When a player reveals all their cards, the round ends and scores are calculated.

## Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Install Node.js
1. Go to https://nodejs.org
2. Download the LTS (Long Term Support) version
3. Run the installer
4. Verify installation by opening terminal/command prompt and typing:
   ```bash
   node --version
   npm --version
   ```

### Setup the Game

1. **Install dependencies:**
   ```bash
   cd golf-game
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open in browser:**
   - Open http://localhost:3000
   - You should see the Golf game menu!

## How to Play Online

### Player 1 (Host):
1. Enter your name
2. Click "Create New Game"
3. Share the room code with your friend

### Player 2:
1. Enter your name
2. Enter the room code
3. Click "Join Game"

### Both Players:
- Wait for both players to join
- Player 1 clicks "Start Game"
- Follow the on-screen prompts!

## Development

### Project Structure
```
golf-game/
├── server.js          # Backend game logic & Socket.io server
├── package.json       # Node.js dependencies
└── public/
    ├── index.html     # Main HTML structure
    ├── style.css      # Retro card game styling
    └── game.js        # Frontend game logic
```

### Tech Stack
- **Backend:** Node.js + Express + Socket.io
- **Frontend:** Vanilla JavaScript + HTML/CSS
- **Real-time Communication:** WebSocket (Socket.io)

### Running Locally
Both players can test on the same computer by opening multiple browser tabs to http://localhost:3000

### Deploying Online
To play from different locations, deploy to a free hosting service:

**Option 1: Render** (Recommended)
1. Create account at render.com
2. Connect your GitHub repo
3. Deploy as Web Service
4. Share the deployed URL with your girlfriend

**Option 2: Railway**
1. Create account at railway.app
2. Deploy from GitHub
3. Share the URL

**Option 3: Fly.io**
1. Install Fly CLI
2. Run `fly launch` in project directory
3. Share the URL

## Customization Ideas

Want to personalize the game? Here are some easy modifications:

### Change Colors (in style.css):
```css
:root {
  --felt-green: #0d4d3b;    /* Table color */
  --gold: #d4af37;          /* Accent color */
  --red-suit: #c41e3a;      /* Red cards */
}
```

### Adjust Rules (in server.js):
- Change number of rounds
- Modify scoring values
- Add new card abilities

### Add Features:
- Chat system
- Game statistics
- Multiple simultaneous games
- Spectator mode
- Sound effects

## Troubleshooting

**"Cannot find module" error:**
- Run `npm install` again

**"Port already in use" error:**
- Change the port in server.js: `const PORT = 3001;`

**Players can't connect:**
- Make sure both are using the same room code
- Check that server is running
- Refresh browser pages

**Cards not appearing:**
- Check browser console (F12) for errors
- Make sure Socket.io is connected

## Tips & Strategy

- **Remember your hidden cards!**
- **Column matching is powerful** - try to build matching columns
- **2s are valuable** - they subtract points!
- **Kings are great** - zero points
- **Watch the discard pile** - sometimes it's better than the deck
- **Timing matters** - revealing all cards ends the round for everyone

## Credits

Built with love for long-distance card game nights ❤️

Enjoy the game! 🎴
