<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/3620d760-4cff-4552-b904-bed1357463c2

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


RAG systems are deployed as high-reliability operations copilots. Simply indexing clean, standard sentences is trivial. To build systems that achieve five-nines of reliability (99.999% uptime), engineers must treat telemetry ingestion as a chaos domain.
 
This project simulates a satellite antenna attitude/cascade alignment failure across exactly 100 entries to test four critical limits of RAG systems:
Differentiating Signal from Noise (60% Cascade Failure vs. 20% Baseline Noise): Tests whether semantic vector databases (Cosine, Dot-Product) correctly retrieve high-weight anomalies without capturing adjacent operational noise.

Preventing LLM Hallucinations (10% Grounding Traps): Navigates "ghost" systems like SAT-LINK-99 emitting strings like Payload: None or Payload: ERROR_CODE_0xNULL. Standard LLMs instructed to answer "according to retrieved logs" will make up responses if empty payloads are not gated and sanitized.

Chunking & Token Boundary Safety (>2,000 Byte Overruns): Standard vector splitters (e.g., recursive character splits at 512 tokens) split text in mid-statement. Testing with >2,000-byte raw stack trace log bursts verifies if your semantic chuck separators split variables or preserve global contextual frames.

Injection Guarding & Sanitizer Audits (XSS, SQL, LFI vectors): Telemetry systems are prone to supply chain attacks. Standard prompt generation inserts raw document contents straight into the LLM system context. Packets containing scripts (<script>) or SQL constructs (UNION SELECT) verify if your RAG ingest parser escapes strings or remains vulnerable to prompt hijacking.
