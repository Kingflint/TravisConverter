
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const archiver = require('archiver');

console.log('🚀 Starting static build process...');

// Clean and build
console.log('📦 Building with Vite...');
try {
  execSync('npm run build', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

const distPath = path.join(__dirname, 'dist');

// Create 404.html for client-side routing fallback
console.log('📄 Creating 404.html fallback...');
const indexPath = path.join(distPath, 'index.html');
const fallbackPath = path.join(distPath, '404.html');

if (fs.existsSync(indexPath)) {
  fs.copyFileSync(indexPath, fallbackPath);
}

// Create _redirects file for Netlify
console.log('🔄 Creating _redirects file...');
const redirectsContent = `/*    /index.html   200`;
fs.writeFileSync(path.join(distPath, '_redirects'), redirectsContent);

// Create .htaccess for Apache servers
console.log('🔧 Creating .htaccess file...');
const htaccessContent = `Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QSA,L]`;
fs.writeFileSync(path.join(distPath, '.htaccess'), htaccessContent);

// Create vercel.json for Vercel
console.log('⚡ Creating vercel.json...');
const vercelConfig = {
  "routes": [
    { "handle": "filesystem" },
    { "src": "/.*", "dest": "/index.html" }
  ]
};
fs.writeFileSync(path.join(distPath, 'vercel.json'), JSON.stringify(vercelConfig, null, 2));

// Create deployment README
console.log('📋 Creating deployment instructions...');
const deploymentReadme = `# Static Deployment Files

This zip contains a fully built static website that can be deployed to any static hosting service.

## Files included:
- \`index.html\` - Main application entry point
- \`assets/\` - All CSS, JS, and static assets (minified and optimized)
- \`404.html\` - Fallback for client-side routing
- \`_redirects\` - Netlify configuration
- \`.htaccess\` - Apache server configuration
- \`vercel.json\` - Vercel deployment configuration

## Deployment Options:

### Netlify
1. Drag and drop the entire \`dist\` folder to Netlify
2. The \`_redirects\` file will handle routing automatically

### Vercel
1. Upload the contents and deploy
2. The \`vercel.json\` file configures routing

### GitHub Pages
1. Upload all files to your gh-pages branch
2. Enable GitHub Pages in repository settings

### AWS S3 + CloudFront
1. Upload all files to S3 bucket
2. Configure CloudFront with custom error pages pointing to \`index.html\`

### Apache Server
1. Upload all files to your web directory
2. The \`.htaccess\` file will handle routing

## Notes:
- This build uses HashRouter for maximum compatibility
- All assets are minified and optimized
- Source maps are disabled for smaller file sizes
- The app is configured for relative paths (\`./\`)

## Backend Features:
Some features that require backend services (like file conversion via Supabase) may have limited functionality in static mode. The UI will remain fully functional for demonstration purposes.
`;

fs.writeFileSync(path.join(distPath, 'README.md'), deploymentReadme);

// Create zip file
console.log('🗜️  Creating zip file...');
const output = fs.createWriteStream('static-website.zip');
const archive = archiver('zip', {
  zlib: { level: 9 } // Maximum compression
});

output.on('close', function() {
  console.log(`✅ Static website built successfully!`);
  console.log(`📦 Total size: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`);
  console.log(`📁 Files packaged: ${archive.pointer()} bytes`);
  console.log(`🎉 Download: static-website.zip`);
  console.log(`\n📋 Deployment ready! Extract the zip and upload to your hosting service.`);
});

output.on('error', function(err) {
  console.error('❌ Error creating zip:', err);
  process.exit(1);
});

archive.pipe(output);
archive.directory(distPath, false);
archive.finalize();
