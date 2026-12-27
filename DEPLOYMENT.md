# Deployment Guide (IPL Ultimate)

This guide explains how to put **IPL Ultimate** live online in 3 simple steps.

---

## 1. Database & Auth — Supabase *(ALREADY LIVE!)*
- **Project ID:** `xiykwrmrkbjwbcgrxqrs`
- **URL:** `https://xiykwrmrkbjwbcgrxqrs.supabase.co`
- **Status:** All **23 tables**, RLS policies (0 errors / 0 warnings), **10 franchises**, **5 AI strategies**, **3 isolated seasons**, **195 real players**, and **585 `season_players` rows** are already migrated and seeded!

---

## 2. Backend (Node.js + Socket.IO) — Render / Railway / Fly.io
Because live multiplayer auctions use persistent **WebSockets (Socket.IO)**, host `backend/` on a container/server host:

1. Create a new Web Service on **Render** (uses [render.yaml](./render.yaml) automatically!) or **Railway**.
2. Connect GitHub repo `onkarjha18/ipl-ultimate`.
3. Set these **environment variables** (never commit real secrets!):
   - `NODE_ENV=production`
   - `PORT=4000`
   - `SUPABASE_URL=https://xiykwrmrkbjwbcgrxqrs.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY=<copy from Supabase Dashboard -> Settings -> API>`
   - `CLIENT_ORIGIN=<your live Vercel URL>`
4. Verify `https://<your-backend-url>/api/health` returns `{"status":"ok","totalFranchises":10}`.

---

## 3. Frontend (React + Vite) — Vercel *(PROJECT CREATED!)*
- **Vercel Project:** `ipl-ultimate` (`prj_3YCer65bQBqiYrB9PlN1nah80kpu`, team `onkar-2bfd`)
- **Env Vars Already Set:** `VITE_APP_NAME`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (modern publishable key — safe for browsers).
- **One-time step to go live:**
  1. Go to **Vercel → Account Settings → Authentication / Login Connections → Connect GitHub**.
  2. Import/link `onkarjha18/ipl-ultimate` into project `ipl-ultimate` with **Root Directory: `frontend`**.
  3. After deploying the backend (Step 2), add `VITE_API_URL` and `VITE_SOCKET_URL` pointing to your live backend URL in **Vercel → Project Settings → Environment Variables**, then redeploy!
