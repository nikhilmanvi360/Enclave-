const express = require('express');
const cors = require('cors');

let analyzeClaim;
try {
  analyzeClaim = require('./src/services/orchestrator').analyzeClaim;
  console.log('[Server] Orchestrator loaded successfully');
} catch (error) {
  console.error('[Server] Failed to load orchestrator:', error.message);
  analyzeClaim = async () => ({ error: "Orchestrator failed to load" });
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Add CSP headers for development
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'self' http://localhost:* https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'");
  next();
});

app.post('/rag', async (req, res) => {
  try {
    const { claim } = req.body;

    if (!claim) {
      return res.status(400).json({ error: "Claim is required" });
    }

    console.log(`[Server] Processing claim: "${claim}"`);
    const result = await analyzeClaim(claim);
    res.json(result);
  } catch (error) {
    console.error('[Server] Error processing request:', error);
    res.status(500).json({ error: "Internal server error", message: error.message });
  }
});

// Alias for compatibility
app.post('/analyze', async (req, res) => {
  try {
    const { claim } = req.body;

    if (!claim) {
      return res.status(400).json({ error: "Claim is required" });
    }

    console.log(`[Server] Processing claim: "${claim}"`);
    const result = await analyzeClaim(claim);
    res.json(result);
  } catch (error) {
    console.error('[Server] Error processing request:', error);
    res.status(500).json({ error: "Internal server error", message: error.message });
  }
});

// Handle .well-known requests (Chrome devtools)
app.get('/.well-known/appspecific/:file', (req, res) => {
  res.status(204).send(); // Return 204 No Content
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught exception:', err);
});

// Start server
try {
  const server = app.listen(PORT, () => {
    console.log(`[Server] Running on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('[Server] Listen error:', err);
  });
} catch (err) {
  console.error('[Server] Failed to start:', err);
}
