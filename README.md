# Private Nook Command Center

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://private-nook-command-center.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7003d31a-94a0-45ad-979f-c678504ff633).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## External hosting

Workspace actions use authenticated browser requests to Lovable Cloud, not private Lovable API keys or server-function transport. The assistant is off. Login and stored records still depend on Lovable Cloud and its owner-scoped access policies.

For Vercel, use the Other framework preset and the repository's `vercel.json` commands. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with this project's public Cloud connection values before building; never use a private key in either variable. The `VERCEL` environment selects the Vercel server output without changing Lovable publishing.
