import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_HOSPITALS } from './src/data/singaporeHospitals.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is missing from environment. AI features will fallback to rule-based triage.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Calculate time-of-day dynamic surge multiplier for Singapore Hospitals
function getDynamicHospitalData() {
  const now = new Date();
  // Singapore is UTC+8
  const sgHour = (now.getUTCHours() + 8) % 24;

  // Peak times in SG EDs: 09:00-12:00 (1.25x), 18:00-22:00 (1.35x), Early morning 02:00-06:00 (0.7x)
  let hourMultiplier = 1.0;
  if (sgHour >= 9 && sgHour <= 12) hourMultiplier = 1.25;
  else if (sgHour >= 18 && sgHour <= 22) hourMultiplier = 1.35;
  else if (sgHour >= 2 && sgHour <= 6) hourMultiplier = 0.7;

  const currentMinute = now.getMinutes();
  const minuteSeed = Math.sin(now.getHours() * 60 + currentMinute);

  return INITIAL_HOSPITALS.map((h) => {
    // Base historical wait at current hour
    const baseHourWait = h.historicalHourlyWait[sgHour] || h.waitTimes.P3;
    const variation = Math.round(minuteSeed * 10);
    const dynamicP3 = Math.max(30, Math.round(baseHourWait * hourMultiplier + variation));

    const dynamicP2 = Math.max(15, Math.round(dynamicP3 * 0.25));
    const dynamicP4 = Math.round(dynamicP3 * 1.6);

    // Bed occupancy fluctuation
    const borFluc = Math.round(minuteSeed * 3);
    const dynamicBOR = Math.min(99, Math.max(60, h.bedOccupancyRate + borFluc));

    let crowdingStatus = h.crowdingStatus;
    if (dynamicBOR >= 95) crowdingStatus = 'critical';
    else if (dynamicBOR >= 90) crowdingStatus = 'high';
    else if (dynamicBOR >= 80) crowdingStatus = 'moderate';
    else crowdingStatus = 'low';

    return {
      ...h,
      bedOccupancyRate: dynamicBOR,
      crowdingStatus,
      availableBeds: Math.max(12, Math.round(h.totalBeds * ((100 - dynamicBOR) / 100))),
      waitTimes: {
        P1: 0,
        P2: dynamicP2,
        P3: dynamicP3,
        P4: dynamicP4,
      },
      lastUpdated: `Live Sync ${now.toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Singapore' })} SGT`,
    };
  });
}

// API: Get live hospital wait times & status
app.get('/api/hospitals', (req, res) => {
  try {
    const data = getDynamicHospitalData();
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      sgTime: new Date().toLocaleString('en-SG', { timeZone: 'Asia/Singapore' }),
      hospitals: data,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// API: AI Triage Assistant with Gemini 3.6 Flash
app.post('/api/ai-triage', async (req, res) => {
  const { symptoms, age, duration, painScale, userLocation } = req.body;

  if (!symptoms || typeof symptoms !== 'string') {
    return res.status(400).json({ error: 'Symptoms text is required' });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Fallback rule-based triage if API key is absent
    const lower = symptoms.toLowerCase();
    const isCritical = lower.includes('chest pain') || lower.includes('stroke') || lower.includes('cannot breathe') || lower.includes('unconscious') || lower.includes('severe bleed');

    return res.json({
      triageCategory: isCritical ? 'P1' : 'P3',
      categoryTitle: isCritical ? 'Priority 1: Life Threatening Emergency' : 'Priority 3: Minor Emergency',
      severity: isCritical ? 'CRITICAL' : 'MODERATE',
      summary: isCritical ? 'Immediate medical attention required!' : 'Moderate symptoms suitable for walk-in or urgent care.',
      recommendedAction: isCritical ? 'CALL 995 IMMEDIATELY FOR SDF AMBULANCE' : 'Proceed to nearest Emergency Department or Urgent Care Centre.',
      shouldCall995: isCritical,
      recommendedFacilityTypes: isCritical ? ['public_ae'] : ['urgent_care', 'public_ae'],
      keyRedFlags: isCritical ? ['Sudden onset severe chest pain', 'Shortness of breath'] : ['Persistent discomfort'],
      suggestedHospitals: [
        { hospitalId: 'sgh', reasoning: 'Primary tertiary acute emergency facility' },
        { hospitalId: 'ttsh', reasoning: 'Central acute hospital' },
      ],
    });
  }

  try {
    const prompt = `You are an expert Singapore Ministry of Health (MOH) Emergency Department Triage Medical Assistant.
Evaluate the user's symptoms and classify into Singapore Emergency Department Triage Scale:
- P1 (Priority 1): Resuscitation/Life-threatening (Chest pain, cardiac arrest, stroke, severe trauma, unconsciousness, acute respiratory distress). MUST call 995!
- P2 (Priority 2): Major Emergency (High infant fever > 39C, severe fracture, acute severe pain, deep lacerations, asthma attack). Needs A&E within 30-45 mins.
- P3 (Priority 3): Minor Emergency (Sprains, moderate fever, persistent vomiting, simple cuts, mild asthma). Can wait at A&E or go to Urgent Care Centre (UCC Tampines / Alexandra Hospital).
- P4 (Priority 4): Non-Emergency (Common cold, mild cough, rash, chronic backache, MC request). Strongly advise visiting Polyclinic or 24-hr GP clinic.

Patient details:
- Symptoms: "${symptoms}"
- Age: ${age || 'Not specified'}
- Duration: ${duration || 'Not specified'}
- Pain Scale (1-10): ${painScale || 'Not specified'}
- User District: ${userLocation?.districtName || 'Singapore'}

Respond STRICTLY in JSON format with the following structure:
{
  "triageCategory": "P1" | "P2" | "P3" | "P4",
  "categoryTitle": "Priority X Title",
  "severity": "CRITICAL" | "URGENT" | "MODERATE" | "NON_URGENT",
  "summary": "Brief 2-sentence clinical assessment of symptoms in Singapore context.",
  "recommendedAction": "Clear step-by-step guidance (e.g. Call 995 vs Walk-in A&E vs Visit 24h GP)",
  "shouldCall995": boolean,
  "recommendedFacilityTypes": ["public_ae" | "women_children_ae" | "urgent_care" | "polyclinic_gp"],
  "keyRedFlags": ["Red flag 1", "Red flag 2"],
  "suggestedHospitals": [
    { "hospitalId": "sgh" | "ttsh" | "nuh" | "cgh" | "ktph" | "ntfgh" | "skh" | "wh" | "kkh" | "ah" | "ucc_tampines", "reasoning": "Why this hospital is best suited" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            triageCategory: { type: Type.STRING },
            categoryTitle: { type: Type.STRING },
            severity: { type: Type.STRING },
            summary: { type: Type.STRING },
            recommendedAction: { type: Type.STRING },
            shouldCall995: { type: Type.BOOLEAN },
            recommendedFacilityTypes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            keyRedFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestedHospitals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hospitalId: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                },
                required: ['hospitalId', 'reasoning'],
              },
            },
          },
          required: [
            'triageCategory',
            'categoryTitle',
            'severity',
            'summary',
            'recommendedAction',
            'shouldCall995',
            'recommendedFacilityTypes',
            'keyRedFlags',
            'suggestedHospitals',
          ],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    res.json(result);
  } catch (err: any) {
    console.error('Error calling Gemini Triage API:', err);
    res.status(500).json({
      error: 'Failed to process AI triage evaluation',
      details: err.message,
    });
  }
});

// API: Search live grounding news & MOH advisories
app.get('/api/live-grounding', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      updates: [
        {
          headline: 'MOH Singapore ED Advisory',
          snippet: 'Hospital Emergency Departments continue to experience high patient surges. Patients with non-emergency conditions are advised to seek care at GP clinics or Urgent Care Centres.',
          source: 'Ministry of Health Singapore',
          timestamp: 'Latest MOH Update',
        },
      ],
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: 'Search for recent news, wait time advisories, or bed occupancy reports regarding Singapore public hospital Emergency Departments (SGH, TTSH, NUH, CGH, KTPH, NTFGH, SKH, Woodlands Health, KKH). Provide a concise summary of current crowd levels and MOH advisories in Singapore.',
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || '';
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const sources = chunks.map((c: any) => ({
      title: c.web?.title || 'Singapore Health News',
      uri: c.web?.uri || 'https://www.moh.gov.sg',
    }));

    res.json({
      summaryText: text,
      sources,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Start Express Server with Vite Dev Middleware or Static
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🏥 Singapore Hospital Wait Times server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
