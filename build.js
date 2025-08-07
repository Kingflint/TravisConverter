
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Building static version...');

try {
  // Run the build command
  execSync('npm run build', { stdio: 'inherit' });
  
  // Create a simple index.html fallback for SPA routing
  const distPath = path.join(__dirname, 'dist');
  const indexPath = path.join(distPath, 'index.html');
  
  if (fs.existsSync(indexPath)) {
    // Copy index.html to 404.html for GitHub Pages
    fs.copyFileSync(indexPath, path.join(distPath, '404.html'));
    
    // Create _redirects file for Netlify
    const redirectsContent = '/*    /index.html   200';
    fs.writeFileSync(path.join(distPath, '_redirects'), redirectsContent);
    
    console.log('✅ Build complete!');
    console.log('📁 Files are in the dist/ folder');
    console.log('🌐 Ready for static hosting');
  }
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}
