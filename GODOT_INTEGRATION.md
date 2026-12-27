# Godot 4 & Blender Integration Guide

This document explains how the **React Web Application** and **Godot 4 3D Cricket Game** work together seamlessly while sharing the exact same teams, players, squads, and match data.

---

## 1. Clear Separation of Responsibilities

| System | Responsible For |
|---|---|
| **React Web App (`frontend/`)** | Login, lobby, 10-team selection, live auction, player database, squad/Playing XI management, tournament tables, match launcher |
| **Node.js Backend (`backend/`)** | Single source of truth for squads, ratings, rules, AI decisions, and **official match score** |
| **Godot 4 Game (`godot-game/`)** | 3D stadium visuals, crowd, lighting, camera angles, player animations, batting/bowling/fielding physics, replays, audio |
| **Blender (`assets-src/`)** | Original 3D assets exported cleanly as `.glb` / `.gltf` into `godot-game/assets/` |

---

## 2. How Data Flows Into a 3D Match

```mermaid
flowchart LR
    Web["Web App: Click 'Play 3D Match'"] --> API["Backend: GET /api/matches/:id/godot-bundle"]
    API --> Token["Short-lived Match Session Token"]
    Token --> Godot["Godot 4 Loads Stadium + Playing XIs + Colors"]
    Godot <-->|"WebSocket (JSON Messages)"| Backend["Backend Match Referee"]
    Backend --> DB[("PostgreSQL Deliveries & Scorecard")]
```

### Example `godot-bundle` JSON Contract (Planned for Phase 11)
```json
{
  "matchId": "uuid",
  "mode": "manual_3d",
  "oversPerInnings": 1,
  "venue": { "name": "Original Floodlit Stadium", "pitchType": "balanced" },
  "teams": {
    "home": { "code": "CSK", "primaryColor": "#F9CD05", "playingXI": [] },
    "away": { "code": "MI", "primaryColor": "#004BA0", "playingXI": [] }
  }
}
```

---

## 3. Phased 3D Build Strategy (Do NOT Build Everything at Once)

| Stage | Phase | Playable Deliverable |
|---|---|---|
| **Stage 1** | Phase 11 | **1-Over Prototype:** Simple original stadium, pitch, 1 bowler, 1 batter, basic fielders, working delivery -> shot -> run/wicket -> scoreboard. |
| **Stage 2** | Phase 12a | **2-Innings Match:** Full toss, target chase, innings switch, wickets, extras, match result screen. |
| **Stage 3** | Phase 12b | **5-Over Match:** Deeper shot direction/timing/power, fast vs spin vs swing/seam, diving/catching/run-outs, cameras & replays. |
| **Stage 4** | Phase 12c | **Full T20 Match:** Stamina, bowling quotas, death-overs AI tactics, player intros, celebrations, highlights, commentary hooks. |
| **Stage 5** | Phase 13 | **Multiplayer 3D:** Two connected managers playing live with server-authoritative scoring & reconnection. |

---

## 4. Blender Asset Guidelines

- Create **original** stadium geometry, bats, stumps, balls, helmets, and jersey templates — **no** copyrighted stadium names/logos or ripped commercial assets.
- Export using **glTF 2.0 (`.glb`)** with applied scale/rotation (`Ctrl+A` in Blender).
- Keep polygon counts mobile-friendly (use LODs for stadium crowd/stands so Android phones stay smooth).
- Keep all raw `.blend` files inside `assets-src/` (backup `.blend1`/`.blend2` files are already gitignored).

---

## 5. Android Export & Web Integration Plan

- **Desktop Web:** Godot 4 can export a Web/HTML5 build served from a dedicated route or launched alongside the web app.
- **Native Android (Recommended for Best 3D Performance):** Export Godot 4 as a native Android APK/AAB with touch controls (virtual joystick + shot/loft/timing buttons) and deep-link launching (`iplultimate://match?id=...&token=...`) or direct login inside the Godot Android app.
- **Do not assume identical performance:** Desktop web, mobile browser, and native Android each get tested separately in Phase 14.
