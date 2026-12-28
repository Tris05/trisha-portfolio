# Trisha Nadar — Portfolio

This is my portfolio website. I’m Trisha Nadar, a Computer Engineer interested in artificial intelligence, AI security, research, and building practical technology. The site brings together my experience, projects, publications, achievements, certificates, leadership work, and LinkedIn posts.

## Run locally

1. Install Node.js 20 or later.
2. Install the project packages with `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the Firebase web app values. Set `NEXT_PUBLIC_ADMIN_UID` to the UID of the admin account.
4. Start the site with `npm run dev` and open [http://localhost:3000](http://localhost:3000).

The public portfolio can run without Firebase. Firestore content, sign in, and hosted media uploads need the matching Firebase configuration. For local media uploads, use the development server. Images and videos are written into `public/media/photos` and `public/media/videos`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. In Vercel, import the repository as a Next.js project. The default install and build commands are `npm install` and `npm run build`.
3. Add the Firebase values from `.env.example` under the Vercel project’s Environment Variables. Add them for Production and Preview when both environments need Firebase. Never commit `.env.local`.
4. Deploy the project. Vercel creates a deployment URL you can open on desktop or mobile.
5. In Firebase Authentication, add the Vercel domain to the authorized domains. Set the admin UID and publish Firestore rules configured for that UID before using the admin editor.

Vercel uses Firebase Storage for media uploaded after deployment. Media already stored in `public/media` ships with the repository. Local development uploads should be committed and redeployed to appear on the hosted site.

## Scripts

- `npm run dev` starts the local development server.
- `npm run build` creates the production build.
- `npm run start` serves the production build locally.

## Content

The admin editor stores published portfolio entries in the Firestore `content` collection. Add a LinkedIn post title, preview text, and link in the Leadership & Beyond editor. Keep Firebase credentials in local environment files or Vercel settings.
