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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Kitchens are private without sign-in.** The browser keeps a random owner key (`src/lib/owner-key.ts`); the `kitchens` table is closed to anon and authenticated, and only the POST server functions in `src/lib/kitchen.functions.ts` reach it with that key. Why: there is no login, and an open table would expose every cook.
- **Dishes are one JSON column, keyed by city.** Why: a save replaces the whole form in one atomic write, and amounts in one currency never move to another.
- **Every visible string comes from `src/lib/i18n.ts`**, whose type makes a missing translation a build error. The language lives in a cookie so the server renders the right text and direction.
- **Use logical CSS (`ps-`, `me-`, `text-start`)**, and flip directional icons with `rtl:`. Why: Arabic is right to left.

- **Advice uses direct Gemini REST, never the Gateway.** Read GEMINI_API_KEY inside the server handler; keep advice locked to the browser owner key and fee data public/read-only, because there is no sign-in. No paid-model fallback.

- Country setup and paperwork use read-only catalog tables and owner-key-scoped POST functions for private device choices and ticks; validate country/city/language relationships server-side so future catalog rows do not require a new setup screen.
- Filter contact-bearing AI sentences before saving, displaying or speaking them; only help_contacts supplies contact actions, including historical advice.

- All detailed payout, fair-price, break-even and monthly figures use the shared client-safe money calculator. Guided answers stay in city-keyed private choices and immutable report snapshots in advice history; generated prose never supplies numeric table values. Why: rates and currencies cannot leak between cities or be changed by AI.

- Experts use email/password accounts under the authenticated layout; all review/admin handlers revalidate the session and approved expert or protected admin role. Cooks remain owner-key private; experts receive no owner keys or contact details. Group reviews commit atomically with language-specific answers.
- Topic metadata uses direct Gemini; video phrases and LinkedIn keywords come from read-only catalogs, never raw questions. YouTube runs server-side with persistent phrase/country caching and relevance filtering.

- Responsible AI uses private consent/preferences, owner-scoped feedback/evidence/deletion and protected expert audit. Redact question contacts before storage or model calls; expert edits and recommendations fail closed on the Gemini safety check.
