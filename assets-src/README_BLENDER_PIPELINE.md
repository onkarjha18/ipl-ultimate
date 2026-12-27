# Blender Asset Pipeline (Original 3D Assets Only)

Store all raw Blender `.blend` source files in this folder (`assets-src/`). Backup files (`.blend1`, `.blend2`) are automatically ignored by `.gitignore`.

## Required Original Assets
1. **Cricket Stadium Bowl** (`stadium_bowl.blend`) — Tiered stands, canopy roof, boundary rope, sightscreen, original scoreboard frame.
2. **Floodlight Towers** (`floodlights.blend`) — 4 corner towers with low-poly emissive lamp grids.
3. **Cricket Pitch & Stumps** (`pitch_stumps.blend`) — 22-yard pitch mesh, 3 stumps + 2 bails per end.
4. **Cricket Equipment** (`bat_ball_helmet.blend`) — Willow bat, leather ball, batting pads, gloves, helmet.
5. **Stylized Player Rig** (`player_rig.blend`) — Shared humanoid armature with swappable team jersey colors (tintable in Godot via `StandardMaterial3D`!) and animations:
   - `idle_batter`, `shot_defend`, `shot_drive`, `shot_loft`, `run_sprint`
   - `bowler_runup`, `bowler_fast_release`, `bowler_spin_release`
   - `fielder_dive`, `fielder_catch`, `fielder_throw`

## Export Settings (Blender -> Godot 4)
1. Apply all transforms first: `Ctrl + A` -> **All Transforms**.
2. Export as **glTF 2.0 (`.glb`)** into `godot-game/assets/`.
3. Check **+Y Up** and **Selected Objects**.
4. Keep textures `<= 1024x1024` for mobile/Android smoothness and create LODs for crowd/stands.

> **Legal Rule:** Do NOT model trademarked stadium logos, broadcast scorebugs, or ripped commercial assets. Keep everything 100% original.
