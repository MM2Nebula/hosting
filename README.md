# File Cloud - Subdomain File Upload Service

A beautiful file upload service where each uploaded file gets its own subdomain URL.

## Features

- 🚀 Simple drag-and-drop file upload
- 🌐 Automatic subdomain generation for each file
- 📁 Support for all file types
- 💾 Local file storage
- 🎨 Modern, responsive UI

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Usage

1. Open your browser and go to `http://localhost:3000`
2. Upload a file by dragging and dropping or clicking to browse
3. Get your unique subdomain URL (e.g., `http://abc123.localhost:3000`)
4. Share the URL - anyone can access the file via that subdomain!

## Subdomain Access Setup

### For Local Development:

**Windows:**
1. Open `C:\Windows\System32\drivers\etc\hosts` as Administrator
2. Add this line:
```
127.0.0.1 *.localhost
```

**Linux/Mac:**
1. Edit `/etc/hosts`:
```bash
sudo nano /etc/hosts
```
2. Add this line:
```
127.0.0.1 *.localhost
```

### For Production:

1. Set up a wildcard DNS record pointing to your server:
   - `*.yourdomain.com` → Your server IP

2. Update the server to use your domain:
   - Set environment variable `DOMAIN=yourdomain.com`
   - Or modify the server code to use your domain

3. Use a reverse proxy (nginx/Apache) to handle subdomain routing

## API Endpoints

- `POST /api/upload` - Upload a file
- `GET /api/file/:subdomain` - Get file metadata
- `GET /api/files` - List all files
- `GET /:subdomain` - Access file via subdomain

## File Storage

- Files are stored in the `uploads/` directory
- Metadata is stored in `metadata/files.json`
- Each file gets a unique ID and subdomain

## Hosting

For detailed hosting instructions, see [HOSTING.md](HOSTING.md)

**Setting up your custom domain?** See [DOMAIN_SETUP.md](DOMAIN_SETUP.md) for subdomain configuration.

**Quick hosting options:**
- **VPS** (DigitalOcean, Linode, AWS) - Full control
- **Railway** - Easy deployment, auto-scaling
- **Render** - Free tier available
- **Heroku** - Simple deployment

All files download automatically (including text files).

## Limitations

- Maximum file size: 100MB (configurable in `server.js`)
- Files are stored locally (consider cloud storage for production)
- Subdomain routing requires DNS configuration for production use

## License

MIT

