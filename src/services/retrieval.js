/**
 * Mock Retrieval Service
 * In a real scenario, this would call a search API (Tavily, Serper) 
 * or a Vector Database (Pinecone, Weaviate).
 */
const getEvidence = async (claim) => {
  console.log(`[Retrieval] Fetching evidence for: "${claim}"`);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Mocked evidence based on common hackathon themes
  // In a real hackathon, you'd integrate with a search API here
  const mockEvidence = [
    {
      source: "Scientific Journal of Climate",
      text: "Recent data indicates a 1.5 degree rise in global temperatures over the last century, largely attributed to greenhouse gas emissions."
    },
    {
      source: "Global Fact Check Org",
      text: "Claims that the moon is made of green cheese have been debunked by multiple lunar missions which returned basaltic rock samples."
    },
    {
      source: "Tech News Daily",
      text: "The new AI model 'Enclave' shows promising results in multi-agent orchestration and claim verification."
    }
  ];

  // Return evidence that might be relevant (simplified mock)
  // If the claim is "moon", return moon evidence, etc.
  const relevantEvidence = mockEvidence.filter(doc => 
    claim.toLowerCase().split(' ').some(word => doc.text.toLowerCase().includes(word))
  );

  return relevantEvidence.length > 0 ? relevantEvidence : mockEvidence.slice(0, 2);
};

module.exports = { getEvidence };
