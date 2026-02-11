const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const shortid = require('shortid');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure directories exist
const uploadsDir = path.join(__dirname, 'uploads');
const metadataDir = path.join(__dirname, 'metadata');

[uploadsDir, metadataDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueId = shortid.generate();
    const ext = path.extname(file.originalname);
    const filename = `${uniqueId}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store metadata mapping subdomain to file
const metadataFile = path.join(metadataDir, 'files.json');

function loadMetadata() {
  if (fs.existsSync(metadataFile)) {
    try {
      return JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
    } catch (e) {
      return {};
    }
  }
  return {};
}

function saveMetadata(metadata) {
  fs.writeFileSync(metadataFile, JSON.stringify(metadata, null, 2));
}

// Extract subdomain from host
function getSubdomain(host) {
  if (!host) return null;
  
  // Remove port if present
  const hostWithoutPort = host.split(':')[0];
  const parts = hostWithoutPort.split('.');
  
  // Handle localhost subdomains (e.g., abc123.localhost)
  if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
    return parts[0];
  }
  
  // Handle regular domains (e.g., abc123.imnotdead.wtf)
  // If we have 3+ parts, first part is the subdomain
  if (parts.length >= 3) {
    return parts[0];
  }
  
  // For 2-part domains like imnotdead.wtf, no subdomain
  return null;
}

// Main domain routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const metadata = loadMetadata();
  const subdomain = shortid.generate();
  const fileInfo = {
    subdomain: subdomain,
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
    uploadedAt: new Date().toISOString()
  };

  metadata[subdomain] = fileInfo;
  saveMetadata(metadata);

  // Determine the base URL
  const protocol = req.protocol;
  const host = req.get('host');
  const hostWithoutPort = host.split(':')[0];
  
  // Extract base domain (e.g., imnotdead.wtf from subdomain.imnotdead.wtf or imnotdead.wtf)
  let baseHost;
  const parts = hostWithoutPort.split('.');
  
  // If it's a subdomain (3+ parts like abc.imnotdead.wtf), extract base domain
  if (parts.length >= 2) {
    // Get last 2 parts (domain.tld)
    baseHost = parts.slice(-2).join('.');
  } else {
    baseHost = hostWithoutPort;
  }
  
  // Create subdomain URL
  const port = host.includes(':') ? ':' + host.split(':')[1] : '';
  const fileUrl = `${protocol}://${subdomain}.${baseHost}${port}`;

  res.json({
    success: true,
    subdomain: subdomain,
    url: fileUrl,
    file: fileInfo,
    alternativeUrl: `${protocol}://${host}/f/${subdomain}` // Always provide fallback
  });
});

// Subdomain-based file serving
app.use((req, res, next) => {
  const host = req.get('host') || req.hostname;
  const subdomain = getSubdomain(host);

  if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
    req.subdomain = subdomain;
  }
  next();
});

// Alternative route: /f/:subdomain (works without subdomain setup)
app.get('/f/:subdomain', (req, res) => {
  const metadata = loadMetadata();
  const fileInfo = metadata[req.params.subdomain];

  if (fileInfo) {
    const filePath = path.join(uploadsDir, fileInfo.filename);
    
      if (fs.existsSync(filePath)) {
        // Force download for all files, especially text files
        const isTextFile = fileInfo.mimetype.startsWith('text/') || 
                          fileInfo.mimetype === 'application/json' ||
                          fileInfo.mimetype === 'application/xml';
        
        if (isTextFile) {
          res.setHeader('Content-Type', 'application/octet-stream');
        } else {
          res.setHeader('Content-Type', fileInfo.mimetype);
        }
        res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.originalName}"`);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.sendFile(path.resolve(filePath));
    } else {
      return res.status(404).send('File not found');
    }
  } else {
    return res.status(404).send('File not found');
  }
});

// Serve file via subdomain
app.get('*', (req, res, next) => {
  if (req.subdomain) {
    const metadata = loadMetadata();
    const fileInfo = metadata[req.subdomain];

    if (fileInfo) {
      const filePath = path.join(uploadsDir, fileInfo.filename);
      
      if (fs.existsSync(filePath)) {
        // Force download for all files, especially text files
        const isTextFile = fileInfo.mimetype.startsWith('text/') || 
                          fileInfo.mimetype === 'application/json' ||
                          fileInfo.mimetype === 'application/xml';
        
        if (isTextFile) {
          res.setHeader('Content-Type', 'application/octet-stream');
        } else {
          res.setHeader('Content-Type', fileInfo.mimetype);
        }
        res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.originalName}"`);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.sendFile(path.resolve(filePath));
      } else {
        return res.status(404).send('File not found');
      }
    } else {
      return res.status(404).send('Subdomain not found');
    }
  }
  next();
});

// API endpoint to get file info
app.get('/api/file/:subdomain', (req, res) => {
  const metadata = loadMetadata();
  const fileInfo = metadata[req.params.subdomain];

  if (fileInfo) {
    res.json(fileInfo);
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// List all files (for admin/debugging)
app.get('/api/files', (req, res) => {
  const metadata = loadMetadata();
  res.json(metadata);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Upload files at http://localhost:${PORT}`);
  console.log(`\nFor subdomain access, you need to:`);
  console.log(`1. Add to /etc/hosts (Linux/Mac) or C:\\Windows\\System32\\drivers\\etc\\hosts (Windows):`);
  console.log(`   127.0.0.1 *.localhost`);
  console.log(`2. Or use a tool like localhost.run or ngrok for testing`);
  console.log(`3. Access files at: http://[subdomain].localhost:${PORT}`);
});

