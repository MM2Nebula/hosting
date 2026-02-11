# Deploying to Vercel

## Important Notes

⚠️ **Limitations:**
- **No wildcard subdomains**: Vercel doesn't support dynamic subdomains like `file123.yourdomain.com`
- **Use path-based URLs**: Files will be at `yourapp.vercel.app/f/file123` instead
- **External storage required**: Vercel serverless functions have ephemeral storage, so files must be stored externally

## Quick Deploy

### Option 1: Deploy with Vercel Blob (Recommended)

1. **Install Vercel CLI** (if not already installed):
```bash
npm i -g vercel
```

2. **Login to Vercel**:
```bash
vercel login
```

3. **Set up Vercel Blob**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Create a new project or select existing
   - Go to Storage → Create Blob Store
   - Copy the `BLOB_READ_WRITE_TOKEN`

4. **Set environment variable**:
```bash
vercel env add BLOB_READ_WRITE_TOKEN
# Paste your token when prompted
```

5. **Deploy**:
```bash
vercel
```

6. **For production**:
```bash
vercel --prod
```

### Option 2: Deploy via GitHub

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variable `BLOB_READ_WRITE_TOKEN` in project settings
6. Deploy!

## Configuration

### Environment Variables

Add these in Vercel Dashboard → Settings → Environment Variables:

- `BLOB_READ_WRITE_TOKEN` - Your Vercel Blob token (required)

### Update Frontend URLs

The frontend will automatically use path-based URLs (`/f/subdomain`) which work perfectly on Vercel.

## How It Works on Vercel

- **Upload**: `POST /api/upload` → Stores file in Vercel Blob
- **Download**: `GET /f/:subdomain` → Retrieves from Vercel Blob and downloads
- **URL Format**: `https://yourapp.vercel.app/f/abc123` (instead of subdomain)

## Alternative: Use External Storage

If you prefer not to use Vercel Blob, you can modify `api/index.js` to use:

- **AWS S3**
- **Cloudflare R2**
- **Google Cloud Storage**
- **Supabase Storage**

Just replace the `@vercel/blob` code with your storage provider's SDK.

## Metadata Storage

⚠️ **Current limitation**: Metadata is stored in-memory and will reset on each deployment.

**For production, use:**
- **Vercel KV** (Redis)
- **Upstash** (Redis)
- **MongoDB Atlas**
- **Supabase**
- **PlanetScale**

Update the `metadataStore` in `api/index.js` to use your database.

## Testing Locally

```bash
# Install Vercel CLI
npm i -g vercel

# Run locally
vercel dev
```

## Custom Domain

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your domain
3. Configure DNS as instructed
4. Note: Wildcard subdomains still won't work, but you can use your custom domain with path-based URLs

## Cost Considerations

- **Vercel Blob**: 
  - Free tier: 1 GB storage, 100 GB bandwidth/month
  - Paid: $0.15/GB storage, $0.15/GB bandwidth

- **Vercel Functions**:
  - Free tier: 100 GB-hours/month
  - Paid: $20/month for additional resources

## Troubleshooting

### Files not persisting
- Make sure `BLOB_READ_WRITE_TOKEN` is set correctly
- Check Vercel Blob dashboard to see if files are being uploaded

### Metadata resetting
- Switch to external database (Vercel KV, Upstash, etc.)

### Upload size limits
- Vercel has a 4.5MB limit for serverless functions
- For larger files, use direct client upload to Vercel Blob (see Vercel docs)

## Next Steps

1. Set up persistent metadata storage (database)
2. Add authentication if needed
3. Set up monitoring
4. Configure custom domain
5. Add rate limiting

