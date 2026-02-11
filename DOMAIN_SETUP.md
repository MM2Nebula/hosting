# Setting Up Subdomains for imnotdead.wtf

## ✅ YES - Your domain WILL support subdomains!

Once configured, uploaded files will be accessible at:
- `abc123.imnotdead.wtf`
- `xyz789.imnotdead.wtf`
- etc.

## DNS Configuration

### Step 1: Set up your main domain

1. Go to your domain registrar (where you bought `imnotdead.wtf`)
2. Find DNS settings / DNS management
3. Add an **A record**:
   - **Name/Host**: `@` or leave blank (for root domain)
   - **Type**: `A`
   - **Value/IP**: Your server's IP address
   - **TTL**: 3600 (or default)

### Step 2: Set up wildcard subdomain (IMPORTANT!)

Add a **wildcard A record** to enable all subdomains:

- **Name/Host**: `*` (asterisk)
- **Type**: `A`
- **Value/IP**: Your server's IP address (same as above)
- **TTL**: 3600 (or default)

### Example DNS Records:

```
Type    Name    Value           TTL
A       @       123.45.67.89    3600
A       *       123.45.67.89    3600
```

### Step 3: Update Nginx Configuration

If using Nginx, update your config to handle wildcard subdomains:

```nginx
server {
    listen 80;
    server_name imnotdead.wtf *.imnotdead.wtf;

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

### Step 4: SSL Certificate (HTTPS)

For HTTPS with wildcard subdomains, use Let's Encrypt:

```bash
sudo certbot --nginx -d imnotdead.wtf -d *.imnotdead.wtf
```

Or use Cloudflare (free SSL):
1. Add your domain to Cloudflare
2. Change nameservers at your registrar
3. Cloudflare automatically provides SSL for all subdomains

## Testing

After DNS propagation (can take a few minutes to 48 hours):

1. Upload a file at `https://imnotdead.wtf`
2. Get the subdomain URL (e.g., `abc123.imnotdead.wtf`)
3. Access it - the file should download!

## DNS Propagation Check

Check if your DNS is set up correctly:

```bash
# Check main domain
nslookup imnotdead.wtf

# Check wildcard (should return same IP)
nslookup test123.imnotdead.wtf
```

## Common Issues

### Subdomains not working?
- Wait for DNS propagation (up to 48 hours, usually 5-30 minutes)
- Verify wildcard record is set (`*` record)
- Check Nginx/server config includes `*.imnotdead.wtf`
- Clear DNS cache: `ipconfig /flushdns` (Windows) or `sudo dscacheutil -flushcache` (Mac)

### SSL certificate issues?
- Use Cloudflare (easiest - free SSL for all subdomains)
- Or use Let's Encrypt with wildcard DNS challenge

## Using Cloudflare (Recommended)

Cloudflare makes this super easy:

1. **Sign up** at [cloudflare.com](https://cloudflare.com)
2. **Add site**: `imnotdead.wtf`
3. **Change nameservers** at your registrar to Cloudflare's
4. **Add DNS records**:
   - A record: `@` → Your server IP
   - A record: `*` → Your server IP
5. **Enable SSL**: Automatic (Full mode)
6. **Done!** All subdomains get free SSL automatically

## Server Configuration

Make sure your server (server.js) is running on the correct port and accessible. The code will automatically detect `imnotdead.wtf` and create subdomain URLs.

## Example URLs After Setup

- Main site: `https://imnotdead.wtf`
- Uploaded file: `https://abc123.imnotdead.wtf` (auto-downloads)
- Another file: `https://xyz789.imnotdead.wtf` (auto-downloads)

All subdomains will work automatically once DNS is configured!

