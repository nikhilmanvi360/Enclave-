const express = require('express');
const cors = require('cors');
const { analyzeClaim } = require('./src/services/orchestrator');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.post('/analyze', async (req, res) => {
  const { claim } = req.body;

  if (!claim) {
    return res.status(400).json({ error: "Claim is required" });
  }

  console.log(`[Server] Received analyze request for claim: "${claim}"`);

  let retries = 1;
  let success = false;
  let result = null;

  while (retries >= 0 && !success) {
    try {
      // Set a 11s timeout to stay within the 12s limit
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Request timed out")), 11000)
      );

      result = await Promise.race([
        analyzeClaim(claim),
        timeoutPromise
      ]);
      
      success = true;
    } catch (error) {
      console.error(`[Server] Error during analysis (Retries left: ${retries}):`, error.message);
      retries--;
      if (retries < 0) {
        // Final fallback
        return res.status(500).json({
          debate: [],
          verdict: "Error",
          confidence: 0.0,
          reasoning: "The system encountered an error or timed out during analysis.",
          uncertainty: error.message,
          sources: []
        });
      }
    }
  }

  res.json(result);
});

app.listen(PORT, () => {
  console.log(`[Server] Enclave Backend running on http://localhost:${PORT}`);
});
