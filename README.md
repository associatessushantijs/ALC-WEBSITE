# ALC — Ambedkarite Lawyers Collective Website

**Public website for the Ambedkarite Lawyers Collective (ALC).**

The public pages are static HTML. The login-protected content panel uses a PostgreSQL database and Vercel Blob to publish events, photos and opportunities without redeploying the site.

See [Content panel setup](docs/content-panel.md) for the production configuration and editor workflow.

---

## 🚀 Quick Start (Local Preview)

No build step required — this is plain HTML/CSS/JS.

**Option 1 — Python (usually pre-installed on macOS/Linux):**
```bash
cd alc-website
python3 -m http.server 8080
# Open http://localhost:8080
```

**Option 2 — VS Code Live Server Extension:**
1. Install "Live Server" in VS Code
2. Open `index.html` → right-click → "Open with Live Server"

**Option 3 — Node.js (if installed):**
```bash
npx serve .
# or
npx http-server . -p 8080
```

---

## 📁 Project Structure

```
alc-website/
├── index.html                 # Home page
├── about.html                 # About ALC
├── access-to-justice.html     # Access to Justice
├── career.html                # Career & Opportunities
├── events.html                # Events
├── network.html               # Network & Chapters
├── representation-audit.html  # Representation Audit Dashboard
├── join-alc.html              # Join ALC
├── seek-legal-aid.html        # Seek Legal Aid
├── contact.html               # Contact
├── privacy.html               # Privacy Policy
├── accessibility.html         # Accessibility Statement
├── terms.html                 # Terms & Disclaimer
│
├── assets/
│   ├── css/
│   │   └── main.css           # All styles (design tokens, components)
│   ├── js/
│   │   └── main.js            # Progressive enhancement JS
│   └── img/                   # Images (add approved images here)
│
├── content/                   # Editable content files
│   ├── opportunities/
│   │   └── opportunities.yaml # Add verified opportunity listings here
│   ├── events/
│   │   └── events.yaml        # Add confirmed events here
│   └── resources/
│       └── resources.yaml     # Add approved legal resources here
│
├── src/pages/                 # Reference/partial files (not served)
├── sitemap.xml                # For search engines
├── robots.txt
├── manifest.json
├── _headers                   # Cloudflare Pages security headers
└── _redirects                 # Cloudflare Pages redirects
```

---

## ✏️ Updating Content

### Adding an Opportunity
1. Open `content/opportunities/opportunities.yaml`
2. Add an entry under `opportunities:` following the schema
3. Set `is_example: false` (only entries with false are published)
4. All entries must have: `title`, `organisation`, `category`, `type`, `source`, `apply_url`
5. For the opportunity to appear on the website, a developer also needs to add it as an `.opp-card` HTML element in `career.html` — or implement a JSON-to-HTML build script

> **Note for future:** A simple build script (`python build.py` or similar) can auto-generate opportunity cards from the YAML. Contact ALC's web team when needed.

### Adding an Event
Same process via `content/events/events.yaml` + adding an `.event-card` to `events.html`.

### Updating Text Content
Edit the relevant `.html` file directly. Text content is clearly readable in the HTML. Look for `<p>`, `<h2>`, `<h3>` tags.

### Adding Images
1. Place image files (optimised WebP or JPG, max 200KB each) in `assets/img/`
2. Use in HTML: `<img src="assets/img/your-image.webp" alt="Descriptive alt text">`
3. Never use stock photos without a confirmed free licence. Consider using the [Unsplash API](https://unsplash.com/license) (free, attribution required).

---

## 🎨 Design System

All design tokens (colours, typography, spacing) are defined as CSS custom properties at the top of `assets/css/main.css`.

**Primary palette:**
- `--color-navy: #0A1931` — Ambedkar-inspired dark navy
- `--color-blue: #1A4A8A` — Mid-blue
- `--color-blue-mid: #2563EB` — CTA blue
- `--color-red-cta: #B91C1C` — Legal Aid red

**Key components:** `.btn`, `.card`, `.opp-card`, `.event-card`, `.tier-card`, `.audit-metric`, `.callout`, `.badge`, `.section-label`, `.section-title`, `.page-hero`, `.empty-state`

---

## 🧪 Testing Checklist

| Test | Method | Status |
|------|--------|--------|
| All pages load without errors | Open each .html in browser | ✅ Manual |
| All nav links work | Click all header nav items | Manual |
| Mobile layout (360px) | Browser DevTools → iPhone SE | Manual |
| Keyboard navigation | Tab through entire page | Manual |
| Colour contrast | Chrome DevTools → Accessibility | Manual |
| No broken links | Link checker or manual review | Manual |
| No invented content | Content review against source doc | ✅ Design |
| No insecure form submission | Contact form redirects safely | ✅ Design |
| No lawyer-client implication | Legal Aid page reviewed | ✅ Design |

---

## 🚢 Deployment (Free Hosting)

### Cloudflare Pages (Recommended)
1. Push this folder to a GitHub repository (private is fine)
2. Go to [Cloudflare Pages](https://pages.cloudflare.com/) → Create a project
3. Connect your GitHub repo
4. Build command: *(leave blank — no build step)*
5. Build output directory: `/` (root)
6. Click Deploy
7. The `_headers` and `_redirects` files are automatically applied

### Netlify (Alternative)
1. Go to [Netlify](https://app.netlify.com/) → Add new site → Import from Git
2. Connect GitHub repo; leave build command blank, publish directory: `.`
3. Deploy

### GitHub Pages (Alternative)
1. Push to GitHub → Settings → Pages → Deploy from branch (`main`, `/ (root)`)
2. Note: `_headers` file is not automatically applied on GitHub Pages — security headers must be configured separately

### Custom Domain
When ALC provides a domain (e.g., `alc.org.in`):
1. Cloudflare Pages: Settings → Custom Domains → Add domain
2. Update DNS records as instructed
3. HTTPS is automatic on Cloudflare Pages

---

## ⚠️ Before Public Launch — Owner Checklist

ALC leadership must provide/approve the following before the site goes public:

- [ ] **Contact email address** — for the contact form and footer
- [ ] **Physical address** (if any) — for Contact and Privacy pages
- [ ] **Social media handles** — for footer links
- [ ] **Code of Conduct** — for about.html#governance
- [ ] **Governance structure** — for about.html#governance
- [ ] **Privacy Policy review** — by a legal professional familiar with DPDPA 2023
- [ ] **Terms & Disclaimer review** — by a legal professional
- [ ] **Who We Mean by "Ambedkarite"** — final wording from ALC
- [ ] **Constitutional Foundation section** — additional content if desired
- [ ] **Form provider configuration** — set up Formspree/EmailJS for contact form
- [ ] **Approved images** — replace any placeholder content in `assets/img/`
- [ ] **Domain** — provide domain for sitemap.xml URLs and deployment
- [ ] **Google Fonts decision** — keep CDN or self-host for privacy
- [ ] **Analytics** — if desired, choose a privacy-respecting option (Plausible, Fathom — both have free tiers)

---

## 🗺️ Phase Roadmap

### Phase 1 — Current (This Release)
✅ Complete responsive public website  
✅ All main pages built and styled  
✅ Functional filter/search UI for opportunities and events (ready for content)  
✅ Representation Audit dashboard scaffold (data: forthcoming)  
✅ Empty states instead of fabricated content  
✅ WCAG 2.2 AA target accessibility  
✅ Zero paid dependencies  
✅ Deployment-ready (Cloudflare Pages)  

### Phase 2 — After Organisational Review
- Formal membership portal (authenticated, privacy-reviewed)
- Private member profiles and directory
- Event registration system
- Mentorship matching
- Automated opportunity tracker (backend integration)
- Content management system or CMS-lite

### Phase 3 — Specialist Security/Legal Project
- Confidential, multilingual legal-aid intake system
- Encrypted, authenticated caseworker access
- District-to-Supreme Court advocate dispatch
- Evidence management (with appropriate security)
- Representation Audit data pipeline (verified, sourced)
- Audit trail and consent management

---

## 🔒 Security Notes

- No user data is stored by this static site
- Contact form submission requires backend configuration before launch (see `contact.html` TODO comment)
- Do not commit credentials, API keys, or private data to this repository
- Use `.env.example` for any configuration variables
- Security headers are configured in `_headers` (Cloudflare Pages) — verify they are applied after deployment
- Legal-aid intake (Phase 3) requires a full security threat model, legal review, and proper backend infrastructure

---

## 📞 Support

For web updates and technical questions, contact the ALC web team. For content updates, refer to the "Updating Content" section above.

---

*Built as Phase 1 of the ALC website. Content is accurate to the ALC founding document as of November 2025.*
