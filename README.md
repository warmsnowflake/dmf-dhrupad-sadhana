# DMF Dhrupad Sadhana — Mukund Dev | Dhrupad Music Foundation

**Live Demo (Desktop, iPhone & Android Installable PWA):** https://warmsnowflake.github.io/dmf-dhrupad-sadhana/

Cross-platform **iOS, Android, and Web** Dhrupad student practice (*sadhana*) app built for disciples of **Shri Mukund Dev Sahoo** at the **Dhrupad Music Foundation (DMF, Bhubaneswar • Est. 2020)**, honoring the Dhrupad *parampara* and pedagogy of his revered Gurus, **Padma Shri Gundecha Brothers** (*Umakant Gundecha, Ramakant Gundecha & Akhilesh Gundecha — Dhrupad Sansthan, Bhopal*).

## Five Core Dhrupad Practice Areas

1. **Chhand Practice (11 Unique 16-Beat Narayan / Hari Permutations)**:
   - All 11 unique 16-matra permutations (`Narayan` = 4 beats, `Hari` = 2 beats) visually mapped onto a proportional 16-column Vibhag grid (`Sam X | Taali 2 | Khaali 0 | Taali 3`).
   - Synchronized in real time with selectable 16-beat accompaniment: **Pakhawaj Adi Taal (16)**, **Teentaal (16)**, **Tilwada Vilambit (16)**, or **16-Beat Manjira Pulse**, plus optional **Gamak Accent Guide** and auto-progression (`1 → 11`).
2. **Bandish Fragments (WhatsApp Voice Loop & Auto-Swara Studio)**:
   - Import Guruji's WhatsApp voice fragments (`.opus`, `.ogg`, `.m4a`, `.mp3`, `.wav`, `.aac`) stored persistently on device via IndexedDB.
   - Play **Once (`1x`)**, **Infinite Loop (`∞`)**, or **Call & Response (`Guru → You` Loop)** with `0.75x` slow study.
   - **Offline DSP Auto-Swara Extractor**: Decodes Guruji's audio calibrated to Guru's `Sa` (or auto-detected tonic), maps notes to the active Raga's 22-Shruti scale (*Bhupali*, *Charukeshi*, *Adana*, *Hamsadhwani*, etc.), renders a live karaoke-highlighted **Swara Lipi** ribbon, and pairs with optional **Gemini Multimodal AI Lyrics (`Sahitya`) + Sargam** transcription.
3. **Gamak Practice (`Pa–Sa` Endurance → Gamak Chhand)**:
   - Long `Pa–Sa` diaphragm-bounce oscillation tracker (`Mandra Pạ ↔ Sa`, `Madhya Pa ↔ Sa`, `Madhya Pa ↔ Taar Sȧ`) with endurance timer, cycle counter, audible reference bounce, and one-tap transition into **Gamak-Style Chhand**.
4. **Kharaj Morning Practice (Lower-Octave Mandra Saptak)**:
   - Interactive Mandra Swara ladder (`Sa → Nị → ṇ₁ → Dhạ → ḍ₁ → Pạ`) with sustained reference tones, 24-second breath pacer (`4s Inhale • 16s Sustain • 4s Listen`), and live microphone Mandra pitch stability counter.
5. **Dual Stereo Jodi Tanpura, Pakhawaj, Swar Mandal & 22-Shruti Vocal Graph**:
   - Physical-modeling *Jawari* Tanpura + *Sa*-tuned Pakhawaj (*Chautaal*, *Sooltaal*, *Dhamar*, *Tivra*, *Sadra*, *Adi Taal 16*, *Teentaal 16*) + persistent **Teacher Mini-Recordings** in every practice tab.

## Quick Start

```bash
# Verify TypeScript, 11 16-beat Chhands, 16-matra Taals & Bandish Auto-Swara DSP
npm run verify

# Launch Expo development server (iOS / Android / Web)
npm run start
```
