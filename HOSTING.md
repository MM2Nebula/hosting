# How to Host Your File Cloud Service

## Option 1: Deploy to a VPS (Recommended)

### Requirements:
- A VPS (Virtual Private Server) - DigitalOcean, Linode, AWS EC2, etc.
- A domain name (optional but recommended)
- SSH access to your server

### Steps:

#### 1. Set up your server
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js (v18 or higher)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### 2. Upload your files
```bash
# Use SCP or SFTP to upload your project files
scp -r /path/to/lasmdo user@your-server-ip:/home/user/

# Or use Git
git clone your-repo-url
cd lasmdo
npm install
```

#### 3. Set up the application
```bash
cd /home/user/lasmdo
npm install
```

#### 4. Configure environment (optional)
Create a `.env` file:
```
PORT=3000
NODE_ENV=production
```

#### 5. Start with PM2
```bash
# Start the application
pm2 start server.js --name file-cloud

# Make it start on boot
pm2 startup
pm2 save
```

#### 6. Set up Nginx reverse proxy (for better performance)

Install Nginx:
```bash
sudo apt install nginx
```

Create config file `/etc/nginx/sites-available/file-cloud`:
```nginx
server {
    listen 80;
    server_name yourdomain.com *.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/file-cloud /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 7. Set up SSL with Let's Encrypt (HTTPS)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d *.yourdomain.com
```

#### 8. Configure DNS
- Add an A record: `yourdomain.com` → Your server IP
- Add a wildcard A record: `*.yourdomain.com` → Your server IP

---

## Option 2: Deploy to Railway

1. Go to [railway.app](https://railway.app)
2. Sign up/login
3. Click "New Project"
4. Select "Deploy from GitHub repo" or "Empty Project"
5. If empty, upload your files
6. Railway will auto-detect Node.js and install dependencies
7. Set PORT environment variable (Railway provides this automatically)
8. Deploy!

---

## Option 3: Deploy to Render

1. Go to [render.com](https://render.com)
2. Sign up/login
3. Click "New +" → "Web Service"
4. Connect your GitHub repo or upload files
5. Settings:
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Environment: Node
6. Deploy!

---

## Option 4: Deploy to Heroku

1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Deploy: `git push heroku main`
5. Set up wildcard domain (requires paid plan)

---

## Option 5: Use a Domain with Subdomain Support

### Free Options:
- **Freenom** (.tk, .ml, .ga domains - free)
- **No-IP** (free dynamic DNS)

### Paid Options:
- **Namecheap** (~$10/year)
- **Cloudflare** (domain registration + free DNS)

### DNS Configuration:
Once you have a domain:
1. Point your domain to your server IP (A record)
2. Add wildcard subdomain: `*.yourdomain.com` → Your server IP
3. Update server.js to use your domain instead of localhost

---

## Quick Start Script for VPS

Save this as `deploy.sh`:

```bash
#!/bin/bash

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Navigate to project
cd /path/to/your/project

# Install dependencies
npm install

# Start with PM2
pm2 start server.js --name file-cloud
pm2 startup
pm2 save

echo "Deployment complete! Configure Nginx and DNS next."
```

---

## Important Notes:

1. **File Storage**: Files are stored locally. For production, consider:
   - AWS S3
   - Google Cloud Storage
   - DigitalOcean Spaces

2. **Backup**: Set up regular backups of the `uploads/` and `metadata/` directories

3. **Security**: 
   - Use HTTPS (SSL)
   - Consider adding authentication
   - Set file size limits
   - Add rate limiting

4. **Monitoring**: Use PM2 monitoring or services like:
   - UptimeRobot
   - Pingdom
   - StatusCake

---

## Testing Your Deployment

1. Upload a file at `http://yourdomain.com`
2. Get the subdomain URL
3. Access it: `http://subdomain.yourdomain.com`
4. File should download automatically!

