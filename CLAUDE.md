# tuimedia.nz

Monthly video content for Nelson and Tasman businesses. The site is `wireframe/`, with no build step. See `README.md` for the layout.

- Save with `./web save "what changed"`. Publish with `./web publish "what changed" --yes`, only when Arlo has said to publish. Don't push to `main` or deploy any other way.
- Run `./web check` after any edit and fix what it finds.
- Never mention or link to arloradford.nz on this site, including in schema, `llms.txt` and redirects. The two are kept separate.
- Copy: short plain sentences, relaxed, prices stated plainly. No em dashes, no corporate wording.
- No italics in any heading.
- Written as "we".
- Prices are in the pricing section, the FAQs, the schema, `llms.txt` and `tradies/`. Change them everywhere.
- Don't say anywhere that ad spend is extra. Arlo had that line removed.
- When someone books a First Shoot, raise `taken` at the top of `wireframe/js/offer.js`.
- This folder is a worktree of `../tui-media-rebrand-website`. Edit here, and never delete that one.
