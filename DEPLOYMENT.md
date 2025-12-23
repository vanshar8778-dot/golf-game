# Deployment Guide - Playing from Different Locations

When you're ready to play from different locations (not just same WiFi), you need to host the game online. Here are your best free options:

## Option 1: Render (Recommended - Easiest)

**Why Render:**
✅ Completely free tier
✅ Auto-detects Node.js
✅ Simple setup
✅ Always-on URL

**Steps:**

1. **Push to GitHub (if you haven't already):**
   ```bash
   cd golf-game
   git init
   git add .
   git commit -m "Golf card game"
   # Create repo on github.com, then:
   git remote add origin https://github.com/YOUR-USERNAME/golf-game.git
   git push -u origin main
   ```

2. **Deploy on Render:**
   - Go to https://render.com and sign up
   - Click "New +" → "Web Service"
   - Connect your GitHub account
   - Select your golf-game repository
   - Render auto-detects Node.js settings!
   - Click "Create Web Service"
   - Wait 2-3 minutes for deployment

3. **Get Your URL:**
   - Render gives you a URL like: `https://golf-game-xyz.onrender.com`
   - Share this URL with your girlfriend!
   - Both of you visit this URL to play

**Note:** Free Render services "sleep" after 15 minutes of inactivity. First load might take 30 seconds to wake up.

## Option 2: Railway

**Why Railway:**
✅ Free $5 monthly credit
✅ Fast deployment
✅ No sleep mode

**Steps:**

1. Push to GitHub (same as above)

2. **Deploy on Railway:**
   - Go to https://railway.app and sign up
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your golf-game repository
   - Railway auto-deploys!

3. **Get Your URL:**
   - Click "Generate Domain" in Railway dashboard
   - Share the URL!

## Option 3: Fly.io

**Why Fly.io:**
✅ Free tier available
✅ Global edge network
✅ Fast performance

**Steps:**

1. **Install Fly CLI:**
   ```bash
   # Mac/Linux:
   curl -L https://fly.io/install.sh | sh
   
   # Windows:
   # Download from https://fly.io/docs/hands-on/install-flyctl/
   ```

2. **Deploy:**
   ```bash
   cd golf-game
   fly launch
   # Answer prompts (use defaults)
   fly deploy
   ```

3. **Get Your URL:**
   - Fly gives you a URL like: `https://golf-game.fly.dev`
   - Share it!

## Environment Variables (if needed later)

If you add features requiring secrets (like API keys), set environment variables:

**Render:**
- Dashboard → Environment → Add Variable

**Railway:**
- Dashboard → Variables → Add

**Fly.io:**
```bash
fly secrets set SECRET_NAME=value
```

## Custom Domain (Optional)

Want your own domain like `golf.yourdomain.com`?

1. Buy a domain (Namecheap, Google Domains)
2. In your hosting dashboard:
   - **Render:** Settings → Custom Domain
   - **Railway:** Settings → Domains
   - **Fly.io:** `fly certs add yourdomain.com`
3. Update your domain's DNS records as instructed

## Testing Your Deployment

After deploying:

1. Visit your URL
2. Open in two different browsers (or incognito)
3. Create a game in one browser
4. Join with the room code in the other
5. Start playing!

## Monitoring & Logs

**Check if it's running:**
- **Render:** Dashboard → Logs tab
- **Railway:** Click your service → Logs
- **Fly.io:** `fly logs`

**Common deployment issues:**

❌ **Build fails:**
- Check that package.json is correct
- Make sure `node_modules` is NOT in GitHub (it shouldn't be)

❌ **App crashes on start:**
- Check logs for error messages
- Ensure PORT is from environment: `process.env.PORT || 3000`

❌ **Can't connect:**
- Make sure both players use HTTPS URL (not HTTP)
- Check that WebSocket connections are allowed

## Costs

All three services offer generous free tiers:

| Service | Free Tier | Limits |
|---------|-----------|--------|
| Render | Forever free | Sleeps after 15min inactivity |
| Railway | $5/month credit | ~500 hours/month |
| Fly.io | Free tier | 3 shared VMs |

For a simple two-player game, any free tier is plenty!

## Keeping It Running 24/7

**Render's sleep problem:**
Free Render services sleep after 15 minutes of no activity. Solutions:

1. **Accept it:** First load takes 30 seconds to wake up (usually fine!)

2. **Ping service:** Use a service like UptimeRobot to ping your URL every 14 minutes
   - Sign up at https://uptimerobot.com
   - Add HTTP monitor for your URL
   - Free tier allows 50 monitors

3. **Upgrade:** Render's paid tier ($7/month) never sleeps

**Railway & Fly.io** don't have this issue on free tier!

## Pro Tips

1. **Test locally first:** Always `npm start` locally before deploying
2. **Use Git:** Commit changes before each deploy
3. **Check logs:** If something breaks, logs tell you why
4. **Start simple:** Don't add features until basic deploy works
5. **Have fun:** Once deployed, the URL is permanent - bookmark it!

## Future Upgrades

Once you're comfortable with basic deployment, you could add:

- Database (MongoDB/PostgreSQL) for game history
- User accounts and saved stats
- Multiple game rooms
- Mobile app wrapper
- Sound effects and animations

But for now - get it deployed and start playing! 🎴

---

**Need help?** 
- Render docs: https://render.com/docs
- Railway docs: https://docs.railway.app
- Fly.io docs: https://fly.io/docs

Good luck! 🚀
