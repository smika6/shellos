# Deploying ShellOS for Public Community Use

ShellOS works 100% client-side out of the box (local persistence, shareable links for Builds/Routes/Briefs, local multi-tab Squad Rooms, and portable `.json` Intel Packs). Follow the steps below whenever you're ready to put it live on a public URL with Discord login and cross-PC Cloud Realtime Squad Rooms.

## 1. Set Up Free Supabase Cloud Backend (5 Minutes)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates `profiles`, `community_entries`, `entry_votes`, Row-Level Security policies, and automatic vote counters (entries with `>= 5` Outdated votes automatically move into the `flagged` review queue).
3. Enable **Discord OAuth** under **Authentication → Providers → Discord**:
   - Create an app at [discord.com/developers](https://discord.com/developers/applications) and paste your Supabase callback URL (`https://<your-project>.supabase.co/auth/v1/callback`).
4. Copy your Project URL and Anon Key into `.env` (or Vercel/Cloudflare environment variables):
   ```bash
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```

Once configured:
- **Live Squad Rooms (`?room=TC4X`)** automatically upgrade from local `BroadcastChannel` to Supabase Realtime WebSocket broadcast across PCs.
- **Community Hub (`7`)** activates **Sign in with Discord**, **Pull Cloud Intel**, and **Publish to Cloud**.

## 2. Deploy the Web App (Vercel / Cloudflare Pages / Netlify)

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Env vars:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (optional)

## 3. Install as a Standalone PC Second-Screen Window (PWA)

Open your local or deployed ShellOS URL in Chrome or Edge and click the **Install App** icon in the address bar. ShellOS launches as a borderless dark-mode desktop app window without browser tabs—press **`F9`** to toggle Compact HUD Mode.

## 4. Optional Native PC Hotkey Overlay (Tauri)

If you later want a global Windows/macOS hotkey to pop ShellOS over Marathon:
```bash
npm install -D @tauri-apps/cli
npx tauri init
# Point frontendDist to ../dist and devUrl to http://localhost:5173
```
