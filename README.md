# ⬡ PropDesk CRM — Go Live on Every Agent's Phone

---

## OPTION A: Deploy on Render.com (Easiest — Free Tier Available)

### Step 1: Create GitHub account (if you don't have one)
Go to https://github.com → Sign Up

### Step 2: Upload this code to GitHub
1. Go to https://github.com/new
2. Name it `propdesk-crm`
3. Click "Create repository"
4. Click "uploading an existing file" link
5. Drag and drop ALL files from this folder
6. Click "Commit changes"

### Step 3: Deploy on Render
1. Go to https://render.com → Sign up with GitHub
2. Click **"New +"** → **"Web Service"**
3. Connect your `propdesk-crm` repository
4. Settings:
   - **Name:** `propdesk-crm`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && cd frontend && npm install && npm run build`
   - **Start Command:** `node server.js`
5. Click **"Create Web Service"**
6. Wait 3-5 minutes for build to finish

### Step 4: Get your live URL
Render gives you: `https://propdesk-crm.onrender.com`
This is your live CRM! Share this link with all agents.

---

## OPTION B: Deploy on Railway.app (Fast — $5/month)

### Step 1: Upload to GitHub (same as above)

### Step 2: Deploy on Railway
1. Go to https://railway.app → Sign in with GitHub
2. Click **"New Project"** → **"Deploy from GitHub Repo"**
3. Select your `propdesk-crm` repo
4. Railway auto-detects Node.js
5. Go to **Settings** → **Networking** → **Generate Domain**
6. Your app is live at `https://propdesk-crm.up.railway.app`

---

## HOW AGENTS USE IT ON THEIR PHONES

### Android:
1. Open Chrome → go to your live URL
2. Tap the **3 dots menu (⋮)** at top right
3. Tap **"Add to Home Screen"**
4. Tap **"Add"**
5. PropDesk icon appears on home screen — opens like a real app!

### iPhone:
1. Open Safari → go to your live URL
2. Tap the **Share button (□↑)** at the bottom
3. Scroll down → tap **"Add to Home Screen"**
4. Tap **"Add"**
5. PropDesk icon appears on home screen — opens full screen like an app!

### Desktop/Laptop:
Just bookmark the URL. Works in any browser.

---

## SHARE WITH YOUR TEAM

Send this message to your agents on WhatsApp:

```
Hi Team! 👋

Our new CRM is live. Open this link on your phone:
🔗 https://propdesk-crm.onrender.com

To install as app:
📱 Android: Chrome → ⋮ menu → "Add to Home Screen"
🍎 iPhone: Safari → Share → "Add to Home Screen"

Your login: [their email]@propdesk.in
Password: agent123

— PropDesk Team
```

---

## CONNECT META ADS (After Deployment)

### On Render:
1. Go to your service → **Environment** tab
2. Add these variables:
   - `META_ACCESS_TOKEN` = your token
   - `META_PIXEL_ID` = your pixel ID
   - `META_APP_SECRET` = your app secret
3. Render auto-redeploys

### Set up webhook:
1. Go to Meta Developer Dashboard → Webhooks → Page
2. Callback URL: `https://propdesk-crm.onrender.com/webhook/meta-leads`
3. Verify Token: `propdesk_verify_2026`
4. Subscribe to: `leadgen`

Now Meta leads automatically flow into PropDesk CRM!

---

## CUSTOM DOMAIN (Optional)

Want `crm.yourcompany.com` instead of the Render URL?

1. Buy a domain (GoDaddy, Namecheap, etc.)
2. In Render → Settings → Custom Domain → Add your domain
3. Add the CNAME record in your domain's DNS settings
4. SSL/HTTPS is automatic — done!

---

## FILE STRUCTURE

```
PropDesk-CRM-Live/
├── server.js          ← Backend API + serves frontend
├── package.json       ← Root config
├── .env               ← Meta credentials
├── Dockerfile         ← For Docker/Railway deploy
├── render.yaml        ← For Render deploy
├── frontend/
│   ├── src/App.jsx    ← CRM interface
│   ├── src/main.jsx   ← React entry
│   ├── index.html     ← PWA-enabled HTML
│   ├── public/
│   │   ├── manifest.json  ← PWA config
│   │   ├── sw.js          ← Offline caching
│   │   ├── icon.svg       ← App icon
│   │   ├── icon-192.png   ← Android icon
│   │   └── icon-512.png   ← Splash icon
│   ├── vite.config.js
│   └── package.json
└── README.md          ← This file
```

---

## LOCAL TESTING (Before Deploying)

```bash
npm install
cd frontend && npm install && npm run build && cd ..
node server.js
# Open http://localhost:4000
```
