const express = require('express');
const fs = require('fs');
const app = express();

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

app.get('/track', (req, res) => {
    // Get real IP (Render passes it directly)
    let ip = req.headers['x-forwarded-for']?.split(',')[0] || 
             req.socket.remoteAddress;
    
    if (ip === '::1') ip = '127.0.0.1';
    if (ip.startsWith('::ffff:')) ip = ip.substring(7);
    
    const logLine = `[${new Date().toISOString()}] IP: ${ip} | UA: ${req.headers['user-agent']} | Referer: ${req.headers['referer'] || 'direct'}\n`;
    
    // Append to log (Render has ephemeral disk, but works)
    fs.appendFileSync('hits.log', logLine);
    console.log(logLine.trim());
    
    res.set('Content-Type', 'image/gif');
    res.send(PIXEL);
});

// Optional: view logs (add ?key=secret to protect)
app.get('/logs', (req, res) => {
    if (req.query.key !== 'your-secret-here') return res.status(403).send('Forbidden');
    res.set('Content-Type', 'text/plain');
    res.send(fs.readFileSync('hits.log', 'utf8'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Ready on port ${PORT}`));