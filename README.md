# AI Video Generator MVP

Modern AI video generator web app: enter a text prompt and generate a video using the Nano Banana Video API. Built with Next.js 14, Tailwind, Framer Motion, MongoDB, and AWS S3.

## Tech Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** + **Framer Motion**
- **MongoDB** (videos collection)
- **AWS S3** (video storage)
- **Nano Banana Video API** (text-to-video)

## Setup

1. Clone and install:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example .env.local
   ```

3. Set these in `.env.local`:

   - `NANO_BANANA_API_KEY` – from Nano Banana Video API
   - `MONGODB_URI` – MongoDB connection string
   - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_BUCKET_NAME` – for S3 uploads

4. Run dev server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Project Structure

- `app/` – App Router pages and API routes
- `components/` – Navbar, Hero, PromptBox, VideoResult, Features, Examples, Footer
- `lib/` – `db.ts` (MongoDB), `s3.ts` (AWS S3)
- `services/` – `nanobanana.ts` (Nano Banana API client)
- `app/api/generate-video` – POST: start generation, returns `video_id`
- `app/api/video-status` – GET: poll status, returns `videoUrl` when done (after S3 upload)

## Flow

1. User enters a prompt (landing or `/generate`).
2. Frontend calls `POST /api/generate-video` with `{ prompt }`.
3. Backend calls Nano Banana text-to-video API, inserts a “processing” record in MongoDB, returns `video_id`.
4. Frontend polls `GET /api/video-status?id=video_id` every 5 seconds.
5. When status is completed, backend downloads the video, uploads to S3 (`videos/{video_id}.mp4`), updates MongoDB, returns S3 URL.
6. Frontend shows the video and a download button.

No authentication is implemented in this MVP.
