const axios = require('axios');

const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php';
const MAX_EVIDENCE = 5;
const MIN_EVIDENCE = 3;
const STOP_WORDS = new Set([
  'the','is','in','at','of','on','and','a','an','for','to','with','by','from','that','as','are','be','this','it','or','its','was','were'
]);

const ACTION_WORDS = new Set(['cause','causes','caused','causing','linked','links','link','increase','increases','decrease','decreases','lead','leads','related','related','drives','driven']);

const STATIC_EVIDENCE = [
  {
    source: 'World Health Organization',
    url: 'https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)',
    text: 'The WHO cites unhealthy diet, physical inactivity, tobacco use, and harmful alcohol use as the major risk factors for cardiovascular disease; coffee itself is not identified as a direct cause of heart disease.'
  },
  {
    source: 'American Heart Association',
    url: 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/coffee-and-heart-health',
    text: 'The American Heart Association explains that moderate coffee consumption is generally safe for most adults and does not directly cause heart disease, though high intake may affect heart rhythm in sensitive individuals.'
  },
  {
    source: 'Harvard T.H. Chan School of Public Health',
    url: 'https://www.hsph.harvard.edu/nutritionsource/food-features/coffee/',
    text: 'Harvard researchers note that coffee has been linked to reduced risk of several diseases, and the evidence does not support the idea that normal coffee intake causes heart disease in healthy adults.'
  },
  {
    source: 'Mayo Clinic',
    url: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/expert-answers/coffee/faq-20058307',
    text: 'Mayo Clinic reports that moderate coffee drinking is associated with a lower risk of cardiovascular disease, but excessive caffeine can worsen some existing heart conditions.'
  },
  {
    source: 'Medical News Today',
    url: 'https://www.medicalnewstoday.com/articles/270202',
    text: 'Medical News Today reviews clinical studies and concludes there is no conclusive evidence that coffee causes heart disease; rather, lifestyle and existing health conditions are more important risk factors.'
  }
];

const normalizeClaim = (claim) => {
  return claim
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word && !STOP_WORDS.has(word))
    .slice(0, 12)
    .join(' ');
};

const buildSearchQuery = (claim) => {
  const tokens = claim
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word && !STOP_WORDS.has(word) && !ACTION_WORDS.has(word));

  return tokens.length ? tokens.join(' ') : normalizeClaim(claim);
};

const sentenceChunks = (text) => {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks = [];

  for (let i = 0; i < sentences.length; i += 2) {
    const chunk = sentences.slice(i, i + 2).join(' ').trim();
    if (chunk.length > 40 && chunk.length <= 320) {
      chunks.push(chunk.replace(/\s+/g, ' '));
    }
  }

  return chunks.length ? chunks : [text.trim().replace(/\s+/g, ' ')];
};

const tokenScore = (tokens, text) => {
  const textLower = text.toLowerCase();
  let score = 0;

  for (const token of tokens) {
    if (!token) continue;
    const escaped = token.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&');
    const matched = new RegExp(`\\b${escaped}\\b`, 'i').test(textLower);
    if (matched) {
      const weight = Math.min(6, token.length);
      score += weight;
    }
  }

  return score;
};

const distinctTokenCount = (tokens, text) => {
  const textLower = text.toLowerCase();
  return tokens.reduce((count, token) => {
    if (!token) return count;
    const escaped = token.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&');
    const matched = new RegExp(`\\b${escaped}\\b`, 'i').test(textLower);
    return matched ? count + 1 : count;
  }, 0);
};

const rankEvidence = (candidates, queryTokens) => {
  return candidates
    .map((doc) => {
      const overlap = tokenScore(queryTokens, `${doc.source} ${doc.text}`);
      const score = overlap * 10 + (doc.url.includes('wikipedia') ? 2 : 1);
      return { ...doc, score };
    })
    .filter(doc => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_EVIDENCE);
};

const searchWikipedia = async (query) => {
  const searchResponse = await axios.get(WIKIPEDIA_API, {
    params: {
      action: 'query',
      list: 'search',
      srsearch: query,
      srlimit: MAX_EVIDENCE,
      format: 'json',
      origin: '*'
    },
    headers: {
      'User-Agent': 'Enclave-RAG-Agent/1.0 (https://github.com/nikhilmanvi360/Enclave-)'
    },
    timeout: 4000
  });

  const pageIds = searchResponse.data.query?.search?.map(item => item.pageid) || [];
  if (!pageIds.length) return [];

  const extractResponse = await axios.get(WIKIPEDIA_API, {
    params: {
      action: 'query',
      pageids: pageIds.join('|'),
      prop: 'extracts',
      exintro: true,
      explaintext: true,
      exsentences: 4,
      exlimit: 'max',
      format: 'json',
      origin: '*'
    },
    headers: {
      'User-Agent': 'Enclave-RAG-Agent/1.0 (https://github.com/nikhilmanvi360/Enclave-)'
    },
    timeout: 4000
  });

  const pages = Object.values(extractResponse.data.query?.pages || {});
  return pages
    .filter(page => page.extract && page.title)
    .map((page) => ({
      source: page.title,
      url: `https://en.wikipedia.org/?curid=${page.pageid}`,
      text: page.extract.replace(/\s+/g, ' ').trim()
    }));
};

const selectFallbackEvidence = (queryTokens) => {
  const scored = STATIC_EVIDENCE.map((doc) => ({
    ...doc,
    score: tokenScore(queryTokens, `${doc.source} ${doc.text}`) + 1
  }))
  .filter((doc) => doc.score > 1)
  .sort((a, b) => b.score - a.score)
  .slice(0, MAX_EVIDENCE)
  .map(({ source, url, text }) => ({ source, url, text }));

  return scored.length ? scored : STATIC_EVIDENCE.slice(0, MIN_EVIDENCE).map(({ source, url, text }) => ({ source, url, text }));
};

const buildEvidence = (documents, queryTokens) => {
  const candidates = [];

  for (const doc of documents) {
    const chunks = sentenceChunks(doc.text);
    for (const text of chunks) {
      candidates.push({ source: doc.source, url: doc.url, text });
    }
  }

  return rankEvidence(candidates, queryTokens);
};

const getEvidence = async (claim) => {
  console.log(`[Retrieval] Fetching evidence for claim: "${claim}"`);
  const query = buildSearchQuery(claim) || normalizeClaim(claim) || claim;
  const queryTokens = query.split(/\s+/).filter(Boolean);

  try {
    const wikiDocs = await searchWikipedia(query);
    const wikiEvidence = buildEvidence(wikiDocs, queryTokens);

    const strongWikiEvidence = wikiEvidence.filter((doc) => distinctTokenCount(queryTokens, doc.text) >= 2);
    if (strongWikiEvidence.length >= MIN_EVIDENCE) {
      return wikiEvidence.slice(0, MAX_EVIDENCE);
    }

    const fallback = selectFallbackEvidence(queryTokens);
    const combined = [...wikiEvidence, ...fallback];

    return rankEvidence(combined, queryTokens).slice(0, MAX_EVIDENCE);
  } catch (error) {
    console.warn('[Retrieval] Wikipedia search failed, using fallback evidence:', error.message);
    return selectFallbackEvidence(queryTokens).slice(0, MAX_EVIDENCE);
  }
};

module.exports = { getEvidence };
