# Registration QR Scanner App

A web-based QR scanning interface designed for a specific set of members to scan participant QR codes and log them directly into a Supabase database.
Built with Vite, React, vanilla CSS, and `html5-qrcode`.

## Setup Instructions

1. **Supabase Setup**:
   - Create a project on [Supabase](https://supabase.com).
   - Go to the SQL Editor and copy-paste the contents of `supabase_schema.sql` to generate your database tables and default member PINs.
   - Go to Project Settings -> API and copy your URL and Anon Key.

2. **Environment Variables**:
   - Create a `.env.local` file in the root of this directory.
   - Add the following variables:
     ```
     VITE_SUPABASE_URL=your_supabase_url_here
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
     ```

3. **Running Locally**:
   - Run `npm install` (if not already done).
   - Run `npm run dev -- --host` to start the app.
   - You can access it on your local network from your mobile device via the IP provided in the terminal to test the camera functionality!

## Usage
- Access the app.
- Login using one of the 5 default PIN codes (e.g. `1111`, `2222`, etc...).
- Allow camera permissions and scan a QR code!
- View the scanned logs by clicking "History".

## Deploying
- You can deploy this easily to Vercel or Netlify by linking this repository and setting the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Environment Variables in their respective deployment dashboards.
