<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## NEXUS architecture
- Keep the managed TanStack Start route structure; the workspace modules use validated URL search state so views remain shareable.
- Workspace operations use nexus-api.ts with verified owner sessions and owner-scoped RLS so external hosts need no private runtime key; never accept ownership from input.
- `nexus_records` is a typed module record store; validate payloads before every write, with common finance rules in `nexus-data.ts`.
- Vault encryption uses Web Crypto in the browser; derived keys live only in memory, hidden payloads never enter AI context, and locked exports must refuse hidden records.
- Never bundle sample records; authenticated sessions use only real owner records.
- The index route is the public login surface; mount the workspace only after Cloud Auth verifies the owner. Keep all records exclusively in authenticated owner-scoped operations, never bundle sample records.
- Password updates use Cloud Auth with the current password; never ship shared credentials or custom account-provisioning endpoints.

- Vercel builds pin the Nitro `vercel` preset only when `VERCEL` is set, so Lovable publishing keeps its default target.

- AI is explicitly off until an independent provider is configured; never send records or ship private AI keys to the browser.
- Record attachments use private Cloud Storage with verified owner folders and metadata inside record data; hidden files use binary AES-GCM and metadata stays in the encrypted record so filenames and content remain private.
- Installability uses a manifest and icons only, with no service worker or offline cache, to avoid persisting private workspace data and stale preview bundles.
