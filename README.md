# YATHI VANA — Beyond the Ordinary

The pre-launch website for YATHI VANA, a nature-inspired retreat near NH48, Karnataka.

It opens with a real-time 3D forest. A leaf lets go of a branch, falls to a river, drifts downstream, and the forest opens onto the resort before the logo appears. The rest of the site follows as nine "chapters": Story, People, Stay, Dining, Experiences, Gatherings, Location and Enquiry.

---

## Editing the website (works from an iPad)

All wording lives in two files. You can edit them in the GitHub website: open the file, tap the pencil icon, make the change and tap **Commit changes**.

| What you want to change | File |
| --- | --- |
| Leadership names, titles, messages, portraits | `src/content/leadership.js` |
| Every other piece of text (story, cottages, dining, experiences, events, location, enquiry, footer) | `src/content/site.js` |

Tips:

- Keep the `'single quotes'` around each piece of text. If the text itself contains an apostrophe, write it as `\'` (for example `'YATHI VANA\'s gardens'`) or use the curly ’ character.
- In `leadership.js`, each line inside `message: [ … ]` becomes its own paragraph. The **last** line is shown as the highlighted closing quote.
- The first person in `leaders` is always shown as the senior (larger) profile.

### Replacing photographs

1. Upload the new image to the matching folder under `public/images/` (for example `public/images/leadership/`).
2. Update the file name in `src/content/…`.

JPG, PNG and WebP all work. For speed, keep photos under about 2,000 pixels wide.

### Connecting the enquiry form

The form is designed but **not yet connected**; its button reads "Enquiries opening soon". When you choose a free form service (for example Web3Forms or Formspree), paste its endpoint URL into `contact.endpoint` in `src/content/site.js`. The form will then start sending.

---

## House rules (from the brand brief)

- There is **no bar or lounge** at YATHI VANA. Never add one.
- No prices, amenities, phone numbers, addresses or availability until they are confirmed.
- The commercial stalls and EV charging hub are a **future phase**. Do not advertise them.
- No booking, payment or account features yet. The site is informational plus enquiries.
- The approved logo must not be redrawn or recoloured.

---

## Publishing on Netlify (free)

Build settings are already stored in `netlify.toml`, so Netlify fills them in automatically.

1. Go to app.netlify.com and sign up with **GitHub**.
2. **Add new project** → **Import an existing project** → **GitHub** → choose this repository.
3. Check that the branch is the one holding the site, the build command is `npm run build` and the publish directory is `dist`, then **Deploy**.
4. Every push to that branch redeploys the site automatically.

The caching rules in `public/_headers` work on Netlify too.

## Publishing on Cloudflare Pages (free)

1. Sign in at dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Choose this repository.
3. Use these build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION` = `22`
4. Save. Every push to a branch then gets its own preview link, which you can open in Safari on the iPad.

Caching headers for Cloudflare are in `public/_headers`.

---

## For developers

```bash
npm install
npm run dev       # local development server
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

Add `?quality=high|medium|low|static` to the URL to force a 3D quality level while testing.

### Technology

React 19 · Vite 8 · Three.js · React Three Fiber · Drei · GSAP + ScrollTrigger + SplitText · Lenis · Tailwind CSS 4 · Lucide icons. Everything used is free and open source.

### Project structure

```
public/
  fonts/        Self-hosted Cormorant Garamond + Manrope (SIL Open Font Licence, licences included)
  images/       brand/, leadership/, resort/ and the social share image
  models/       (empty: the 3D is generated in code)
  videos/       (reserved for future footage)
src/
  content/      ★ All editable text: site.js, leadership.js
  sections/     One file per page section (Hero, OurStory, Leadership, Stay, …)
  components/   Shared pieces: Nav, Loader, Cursor, Magnetic buttons, ornaments
  animations/   GSAP setup, Lenis smooth scrolling, the scroll-reveal system
  three/        The 3D forest: world maths, trees, river shader, leaf, camera, quality tiers
  styles/       Brand colours, typography and global styles
```

### How the 3D adapts to each device

| Level | Who gets it | What it includes |
| --- | --- | --- |
| high | Desktops and laptops | Full forest density and the full journey |
| medium | Tablets (iPad) | About half the detail |
| low | Phones | A lighter forest |
| static | No WebGL, "Reduce Motion" turned on, or very low-power devices | A photographic hero with no 3D |

The 3D engine downloads separately, after the page text, and stops drawing once it has scrolled out of view. If the 3D ever fails, the site quietly switches to the photographic hero.

### Asset notes

- **Logo:** `public/images/brand/yathi-vana-logo.*` was produced from the supplied approved PNG by removing only its cream background. The artwork itself is unchanged. If an original vector (SVG) or transparent master exists, replace these files with it.
- **Resort imagery:** the cottage exterior and interior images are labelled "Artistic impression" on the site.
- **3D textures:** all are painted in code at load time, so no third-party texture licences are involved.
