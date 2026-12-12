# DMF Dhrupad Sadhana — Mukund Dev | Dhrupad Music Foundation

**Live Demo (Desktop, iPhone & Android Installable PWA):** https://warmsnowflake.github.io/dmf-dhrupad-sadhana/

Cross-platform **iOS, Android, and Web** Dhrupad practice (*sadhana*) companion built for students of **Shri Mukund Dev Sahoo** at the **Dhrupad Music Foundation (DMF, Bhubaneswar • Est. 2020)**, honoring the Dhrupad *parampara* and pedagogy of his revered Gurus, **Padma Shri Gundecha Brothers** (*Umakant Gundecha, Ramakant Gundecha & Akhilesh Gundecha — Dhrupad Sansthan, Bhopal*).

## Key Features

- **Dual Stereo Jodi Tanpura**: Physical-modeling *Jawari* harmonic bloom and *Tumba* gourd resonance (`Pa / Ma / Ni / Dha / Sa` tuning, 5-beat North Indian Dhrupad cycle, *Vary Tempo* humanization) with drop-in multi-sample `.flac`/`.wav` support (`registerStudioSample`).
- **22-Shruti Swar Mandal Strip**: Instant one-tap Just Intonation string auditioning across the active Raga's Shrutis.
- **Gundecha Brothers Curriculum Ragas (22-Shruti Just Intonation)**:
  - **Raga Bhupali** (`Sa, 9/8 Re, 5/4 Ga, 3/2 Pa, 27/16 Dha`)
  - **Raga Charukeshi** (`Sa, 9/8 Re, 5/4 Ga, 4/3 Ma, 3/2 Pa, 128/81 dha, 16/9 ni`)
  - **Raga Adana** (`Sa, 9/8 Re, 32/27 ga, 4/3 Ma, 3/2 Pa, 128/81 dha, 16/9 ni, 15/8 Ni`)
  - **Raga Hamsadhwani** (`Sa, 9/8 Re, 5/4 Ga, 3/2 Pa, 15/8 Ni`)
  - Plus *Bhairav*, *Yaman*, *Malkauns*, and *Bairagi*.
- **Sa-Tuned Pakhawaj Engine**: *Chautaal (12)*, *Sooltaal (10)*, *Dhamar (14)*, *Tivra (7)*, and *Sadra (10)* with split-matra compound *bols* (`KiTa`, `TiTa`, `GaDi`, `GaNa`) and *Layakari* subdivisions (`1x Barabar`, `2x Dugun`, `3x Tigun`, `4x Chaugun`).
- **Live 22-Shruti Vocal Pitch Graph & Riyaaz Recorder**: Sub-cent NSDF/McLeod vocal fundamental tracking against *Adhara Shadja*, *Kharaj / Aakar* breath pacer, and cross-platform MP4/WebM practice clip recording to share with Guruji.
- **Installable Mobile PWA (`docs/`)**: Add directly to iPhone (Safari) or Android (Chrome) Home Screen with offline Service Worker support.

## Branding

Styled directly from **Mukund Dev's website** (`mukunddev.music.blog` / `dhrupadmusicfoundation.com`) and the official **Dhrupad Music Foundation** emblem:
- **Peacock Teal** (`#071D26` / `#004A59`) • **Surya Triangle Gold** (`#FCB900`) • **Sacred Sa Vermilion** (`#CF2E2E`) • **Warm Ivory** (`#FAF8F2`).

## Quick Start

```bash
# Verify TypeScript & 22-Shruti / Pakhawaj / NSDF Pitch DSP
npm run verify

# Launch Expo development server (iOS / Android / Web)
npm run start
```

## Building for Apple App Store (TestFlight) & Google Play

```bash
npx expo install react-native-audio-api @shopify/react-native-skia expo-keep-awake
npx eas-cli build --platform all
```
