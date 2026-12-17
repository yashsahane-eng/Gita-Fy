# Gita-Fy

Gita-Fy is a frontend-only portfolio demo for exploring predefined Bhagavad Gita wisdom. It does not connect to a backend, AI service, or external authentication provider.

## Run locally

```sh
npm install
npm run dev
```

Build the static site with `npm run build`; preview it with `npm run preview`.

## Demo account

- Email: `demo@gitafy.app`
- Password: `GitaFy@123`

Visitors may also register a temporary demo profile. Profiles, the demo session, and wisdom history are stored in browser `localStorage` and are not sent to a server. This is demonstration-only authentication, not secure production authentication.

Wisdom selections use the predefined content in `src/gitaData.js` and local keyword matching; responses are not generated live.

## Netlify

This app is in the `gita-fy` repository subdirectory. Configure Netlify with:

- Base directory: `gita-fy`
- Build command: `npm run build`
- Publish directory: `dist`

`public/_redirects` provides the SPA fallback so direct routes load correctly. The root URL opens the login page for visitors without a local demo session.
