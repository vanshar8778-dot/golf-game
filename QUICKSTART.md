# QUICK START GUIDE

## 🚀 Get Started in 3 Steps

### Step 1: Install Node.js
- Go to: https://nodejs.org
- Download the LTS version (green button)
- Install it

### Step 2: Setup the Game
Open your terminal (Command Prompt on Windows, Terminal on Mac) and type:

```bash
cd path/to/golf-game
npm install
npm start
```

### Step 3: Play!
1. Open your browser to: http://localhost:3000
2. Enter your name and create a room
3. Send the room code to your girlfriend
4. She enters her name + room code and joins
5. Click "Start Game" and enjoy!

## 🌐 Playing from Different Locations

If you want to play while actually apart (not just on the same WiFi), you'll need to deploy the game online.

**Easiest Option - Render (Free):**
1. Create account at https://render.com
2. Click "New +" → "Web Service"
3. Connect to GitHub (push your code there first)
4. Render will auto-detect Node.js and deploy
5. Share the render.com URL with your girlfriend!

**Alternative - Railway:**
- Go to https://railway.app
- Deploy from GitHub
- Gets you a URL to share

## 📱 What Each Player Needs

**Player 1 (You):**
- Click "Create New Game"
- Get a 6-letter room code
- Share it with your girlfriend

**Player 2 (Your Girlfriend):**
- Click "Join Game"  
- Enter the room code you sent
- Wait for you to start the game

## 🎮 How to Play Golf

1. **Start:** Each player reveals 2 of their 6 cards
2. **Turns:** Draw from deck/discard and swap with your cards OR reveal a face-down card
3. **Goal:** Get the lowest score!
4. **Special Cards:**
   - King = 0 points 👑
   - 2 = -2 points (subtract!) 💎
   - Matching column = 0 points for that whole column! 🎯

## ❓ Troubleshooting

**"npm not found"**
→ Install Node.js first

**Port 3000 already in use**
→ In server.js, change `const PORT = 3000` to `const PORT = 3001`

**Can't connect to room**
→ Make sure you're both on the same deployed URL (or localhost if testing together)

**Cards not showing**
→ Refresh the page, make sure JavaScript is enabled

## 💡 Pro Tips

- Keep track of your face-down cards mentally
- Try to build columns with matching ranks
- 2s are your friend (negative points!)
- Kings are also great (zero points)
- Watch what your opponent discards

Have fun! 🎴❤️
