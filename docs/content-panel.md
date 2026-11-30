# ALC content panel

The panel is at `/panel.html`. It manages event drafts, published events, event photos, opportunities, team access and a recent activity log. The public Events and Mentorship pages read published records from `/api/cms/events` and `/api/cms/opportunities`.

## Production setup

1. Connect a PostgreSQL database to the Vercel project so it provides `DATABASE_URL`. The free Prisma Postgres integration is suitable for the current scale. The CLI may require the Vercel account owner to accept its marketplace terms in a browser before installation.
2. Connect a **public** Vercel Blob store to the same project. Event photos are uploaded through the authenticated API. The `@vercel/blob` SDK uses the Vercel project's OIDC credentials.
3. Add these Vercel environment variables for Production:
   - `ALC_CMS_OWNER_EMAIL`: the initial owner's real email address.
   - `ALC_CMS_OWNER_PASSWORD_HASH`: a `salt:hash` value generated with Node's `scryptSync`. Do not store the password itself in the environment.
4. Deploy the website. The CMS creates its database tables on first request and seeds the initial owner only when no CMS users exist. Sign in at `/panel.html` and change the initial password in **Security**.

To generate a password hash locally, run:

```bash
node -e "const c=require('node:crypto');const p=process.argv[1];const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync(p,s,64).toString('hex'))" "YOUR_LONG_PASSWORD"
```

Use a unique password of at least 14 characters. Enter the resulting hash in Vercel, not in Git. Owner accounts can create editor accounts in **Team access**. Editors can create, edit, publish and delete events and opportunities. Only owners can manage accounts and view the audit log.

## Publishing

- **Events:** Fill in a title and date, optionally add time, location, description and official registration link. Upload up to 12 photos. Select Draft or Published and save.
- **Opportunities:** Fill in title, organisation and an HTTPS official link. Select a category, including **Legal Vacancy**, and add a deadline if available. Use the formatting toolbar for headings, subheadings, emphasis, lists, quotes and links. Check the live preview, optionally upload one image, then select Draft or Published and save. Existing plain summaries remain visible and can be edited in the new formatted description field.
- The public pages show published records. Drafts are visible only in the panel. Deleting an item removes its listing from the public page.
- Panel edits are stored in the database and appear on the website immediately. As requested, they are not automatically committed to GitHub. Website code changes continue to be committed and deployed through Git.
- Photos are compressed in the browser to WebP before upload. The API accepts at most 4 MB per image and checks the file signature. Removing an image from an event removes its listing reference; it does not erase the stored Blob file.

The legacy `/api/admin/*` file-backed endpoints do not power this panel. Do not use them for production content: Vercel's function filesystem is temporary. Database and Blob credentials must never be committed to the repository.
