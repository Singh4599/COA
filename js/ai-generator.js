// ai-generator.js — Google Gemini AI Engine with Key Rotation and Persistent Caching
// Formulates specialized lab specifications and culinary product guides for 365 Spicery

import { getActiveGeminiKey, rotateGeminiKey, getCurrentKeyIndex, getTotalKeys, GEMINI_KEYS } from './keys.js';

const CACHE_PREFIX = 'spicery_coa_ai_';

export async function generateProductDetailsWithAI(product, onProgress = () => {}) {
  const cacheKey = CACHE_PREFIX + (product.name || '').toLowerCase().trim();
  
  // 1. Check local storage cache
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.shortDescription) {
        onProgress(100, 'Loaded from instant AI cache');
        console.log(`[AI Generator] Loaded cached data for ${product.name}`);
        return { data: parsed, fromCache: true };
      }
    }
  } catch (e) {
    console.warn('[AI Generator] Cache read error:', e);
  }

  onProgress(15, `Initializing Gemini AI Engine (Key #${getCurrentKeyIndex()} of ${getTotalKeys()})...`);

  const prompt = `
You are an expert Chief Food Technologist and Senior QA Auditor for "365 Spicery" (LV SPICES, Mumbai, India), specialized in Indian spices, seasonings, condiments, blends, and Jain foods.

Generate precise laboratory analysis report data (COA) and a commercial Quick Product Guide for the following product:
- Product Name: "${product.name}"
- Category: "${product.category || 'Spices'}"
- Is Jain (No Onion No Garlic): ${product.isJain ? 'YES (Strictly No Onion, No Garlic)' : 'NO'}
- Existing Ingredients: "${product.ingredients || 'Natural Spices & Condiments'}"

RETURN ONLY A VALID JSON OBJECT WITH THIS EXACT FORMAT:
{
  "color_value": "Short exact visual color (e.g., 'Whitish', 'Vibrant Deep Red', 'Bright Golden Yellow', 'Reddish Brown')",
  "smell_value": "Sensory aroma note (e.g., 'Creamy onion notes', 'Pungent & Sharp Chilli aroma', 'Rich warm garam masala bouquet')",
  "taste_value": "Sensory taste description (e.g., 'Creamy onion after taste', 'Tangy & Spicy with rich umami', 'Fiery pungent with capsicum warmth')",
  "consistency": "Physical consistency (e.g., 'Free Flowing Fine Powder', 'Uniform Coarse Ground Powder', 'Smooth Homogeneous Paste')",
  "volatile_oil_percent": "e.g. '0.85 %' (realistic lab percentage based on spice oils)",
  "extraneous_matter_percent": "e.g. '0.35 %'",
  "total_ash_percent": "e.g. '0.94 %'",
  "ash_insoluble_hcl_percent": "e.g. '0.78 %'",
  "moisture_percent": "e.g. '0.82 %'",
  "short_description": "2-sentence compelling professional description of the product, its flavor characteristics, and use for consumers/chefs.",
  "flavour_profile": "Sensory flavour description highlighting primary notes, aroma, balance, and aftertaste (approx 15-25 words).",
  "how_to_use": "Exact, actionable culinary usage instructions with teaspoons/tablespoons measurements and cooking steps (20-35 words).",
  "texture_spec": "e.g. 'Fine Powder' or 'Thick Paste'",
  "taste_spec": "e.g. 'Creamy & Savoury' or 'Tangy & Spicy' or 'Sharp & Pungent'",
  "allergen_advice": "Clear allergen statement noting spices and potential cross-contamination during manufacturing."
}

CRITICAL RULES:
1. Return ONLY the JSON object. No markdown ticks, no preamble.
2. Specifications must strictly reflect the product type: if it is Jain, ensure NO mention of onion or garlic in smell/taste/ingredients.
3. Realistic Indian Standard / ASTA compliant test values.
4. STRICTLY 100% PURE VEGETARIAN: NEVER mention meat, chicken, mutton, fish, seafood, eggs, beef, pork, or any non-vegetarian ingredient under any circumstances. All applications must strictly feature vegetarian ingredients (e.g. paneer, vegetables, dals, rice, tofu, makhanas, snacks).
`;

  let attempts = 0;
  const maxAttempts = (GEMINI_KEYS && GEMINI_KEYS.length) ? GEMINI_KEYS.length * 2 : 5;

  while (attempts < maxAttempts) {
    const key = getActiveGeminiKey();
    if (!key) {
      rotateGeminiKey();
      attempts++;
      continue;
    }

    const currentKeyNum = getCurrentKeyIndex();
    onProgress(35 + (attempts * 10), `Contacting Gemini AI (Key #${currentKeyNum})...`);

    // Modern, ultra-fast Gemini 1.5 Flash endpoint
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`;

    const payload = {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.status === 429 || response.status === 403 || response.status === 400) {
        console.warn(`[Gemini AI] Status ${response.status} on Key #${currentKeyNum}. Rotating...`);
        rotateGeminiKey();
        attempts++;
        continue;
      }

      if (!response.ok) {
        console.warn(`[Gemini AI] HTTP Error ${response.status}. Rotating...`);
        rotateGeminiKey();
        attempts++;
        continue;
      }

      const json = await response.json();
      let rawText = '';

      if (json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts) {
        const parts = json.candidates[0].content.parts;
        for (const p of parts) {
          if (p.text && !p.thought) {
            rawText = p.text;
            break;
          }
        }
        if (!rawText && parts[0] && parts[0].text) {
          rawText = parts[0].text;
        }
      }

      if (!rawText) {
        throw new Error('Empty AI response candidate');
      }

      // Clean markdown fencing if any
      const cleanedText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(cleanedText);

      onProgress(90, 'Validating and caching AI response...');

      // Save to localStorage
      try {
        localStorage.setItem(cacheKey, JSON.stringify(parsedData));
      } catch (err) {
        console.warn('[AI Generator] localStorage write error (possibly full):', err);
      }

      onProgress(100, 'AI Generation Complete!');
      return { data: parsedData, fromCache: false };

    } catch (err) {
      console.warn(`[Gemini AI] Attempt ${attempts + 1} failed:`, err);
      rotateGeminiKey();
      attempts++;
    }
  }

  throw new Error('All Gemini API keys reached rate limit or failed. Using standard laboratory specifications.');
}

export function clearProductAICache(productName) {
  if (!productName) return;
  const cacheKey = CACHE_PREFIX + productName.toLowerCase().trim();
  localStorage.removeItem(cacheKey);
  console.log(`[AI Generator] Cleared cache for ${productName}`);
}

if (typeof window !== 'undefined') {
  window.generateProductDetailsWithAI = generateProductDetailsWithAI;
  window.clearProductAICache = clearProductAICache;
}

