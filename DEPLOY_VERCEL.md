# Deploy to Vercel - Quick Guide

## Method 1: Deploy via Vercel Dashboard (Easiest)

### Step 1: Push to GitHub
```bash
# Initialize git (if not already)
git init
git add .
git commit -m "Initial commit"

# Create a repo on GitHub, then:
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign up/login
2. Click **"Add New..."** → **"Project"**
3. Click **"Import Git Repository"**
4. Select your GitHub repository
5. Vercel will auto-detect settings - click **"Deploy"**

### Step 3: Set up Vercel Blob Storage
1. In your Vercel project dashboard, go to **Storage** tab
2. Click **"Create Database"** or **"Create Blob Store"**
3. Select **"Blob"**
4. Give it a name (e.g., "file-storage")
5. Copy the **`BLOB_READ_WRITE_TOKEN`** that appears

### Step 4: Add Environment Variable
1. In Vercel dashboard, go to **Settings** → **Environment Variables**
2. Click **"Add New"**
3. Name: `BLOB_READ_WRITE_TOKEN`
4. Value: Paste the token you copied
5. Select all environments (Production, Preview, Development)
6. Click **"Save"**

### Step 5: Redeploy
1. Go to **Deployments** tab
2. Click the **"..."** menu on latest deployment
3. Click **"Redeploy"**

**Done!** Your site is live at `your-project.vercel.app`

---

## Method 2: Deploy via Vercel CLI

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Login
```bash
vercel login
```

### Step 3: Set up Vercel Blob
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Create a new project or select existing
3. Go to **Storage** → Create **Blob Store**
4. Copy the `BLOB_READ_WRITE_TOKEN`

### Step 4: Add Environment Variable
```bash
vercel env add BLOB_READ_WRITE_TOKEN
# Paste your token when prompted
# Select: Production, Preview, Development
```

### Step 5: Deploy
```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

---

## Connect Your Domain (imnotdead.wtf)

### Step 1: Add Domain in Vercel
1. Go to your project → **Settings** → **Domains**
2. Enter: `imnotdead.wtf`
3. Click **"Add"**

### Step 2: Configure DNS
Vercel will show you DNS records to add:

1. Go to your domain registrar (where you bought imnotdead.wtf)
2. Add the DNS records Vercel shows you:
   - Usually an **A record** or **CNAME record**
   - Follow Vercel's exact instructions

### Step 3: Wait for DNS
- DNS propagation takes 5 minutes to 48 hours
- Usually works within 30 minutes

### Step 4: SSL (Automatic!)
- Vercel automatically provides SSL/HTTPS
- No extra setup needed!

---

## Important Notes

⚠️ **Subdomains on Vercel:**
- Vercel **does NOT support wildcard subdomains** (`*.imnotdead.wtf`)
- Files will use path-based URLs: `imnotdead.wtf/f/abc123`
- This still works perfectly, just different URL format!

✅ **What works:**
- File uploads ✅
- File downloads ✅
- Path-based URLs (`/f/subdomain`) ✅
- Auto-download ✅
- Your custom domain ✅

❌ **What doesn't work:**
- True subdomains (`abc123.imnotdead.wtf`) ❌
- Need VPS for that

---

## Testing Your Deployment

1. Visit your site: `https://imnotdead.wtf` (or your Vercel URL)
2. Upload a file
3. Get the URL (will be `imnotdead.wtf/f/abc123`)
4. Click the link - file should download!

---

## Troubleshooting

### "BLOB_READ_WRITE_TOKEN is not defined"
- Make sure you added the environment variable
- Redeploy after adding it

### Files not uploading
- Check Vercel function logs: Dashboard → Deployments → Click deployment → Functions tab
- Make sure Blob store is created and token is correct

### Domain not working
- Wait for DNS propagation (can take up to 48 hours)
- Check DNS records match Vercel's instructions exactly
- Use Vercel's DNS check tool in the Domains section

---

## Need True Subdomains?

If you want `abc123.imnotdead.wtf` instead of `imnotdead.wtf/f/abc123`, you need to:
- Use a VPS (not Vercel)
- See `HOSTING.md` for VPS setup
- See `DOMAIN_SETUP.md` for subdomain DNS config

