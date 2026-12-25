# Flux Lab — Setup Guide (Step 2: Accounts + Login)

## What's in this folder

A working Next.js app with:
- Your homepage (same design as before, just rebuilt to run as a real app)
- A signup page for clients
- A login page that sends people to the right dashboard automatically (client / editor / admin)
- Three placeholder dashboards, one per role
- The security rules that physically stop a client from ever loading an editor or admin page

Nothing here needs your domain name yet.

## 1. Set up Supabase (the database)

1. Log into supabase.com, create a new project (any name, any nearby region).
2. Once it's ready, open the **SQL Editor** in the left sidebar.
3. Open `schema.sql` (from the previous step) and copy its entire contents into a new query. Click **Run**.
4. Go to **Settings -> API**. You'll need two values from here in a minute: the **Project URL** and the **anon / public key**.
5. Go to the **Authentication** section, and find **"Confirm email"** — it's either directly under Authentication -> Settings, or nested under Authentication -> Providers -> Email (Supabase has moved this around between versions). Turn it **off** for now. This lets people sign up and land straight in their dashboard instead of waiting on a confirmation email — we'll turn it back on once your real domain and Resend are connected.

## 2. Run it on your computer

1. Unzip this folder.
2. Open a terminal inside it and run:
   ```
   npm install
   ```
3. Copy `.env.local.example` to a new file named `.env.local`.
4. Paste in the Project URL and anon key from step 1.4 above.
5. Run:
   ```
   npm run dev
   ```
6. Open `http://localhost:3000` — that's your site, running for real.

## 3. Test the three roles

- Click **Upload Project -> Create an account**. You should land on a "Welcome" client dashboard.
- To see the editor or admin view: sign up normally (every public signup becomes a client), then in Supabase go to **Table Editor -> profiles**, find your row, change `role` to `editor` or `admin`, save. Log out and back in — you'll land on that dashboard instead.
- Try visiting `/admin/dashboard` while logged in as a client — you should get bounced back to your own dashboard, not let in. That's the access control working.

## 4. Put it online today (no domain required)

1. Push this folder to a new GitHub repository (or use Vercel's direct upload if you'd rather skip GitHub for now).
2. On vercel.com: **Add New Project**, import it.
3. In the project's settings, add the same two environment variables from your `.env.local`.
4. Deploy. Vercel hands you a free working address immediately, like `flux-lab.vercel.app` — that's a real, live URL, no domain purchase needed. Swapping in `getfluxlab.com` later is a settings change, not a rebuild.

## What's next

Once this is confirmed working, next up: wiring the real submission form to your account and to Cloudflare R2 for video storage, then Stripe.
