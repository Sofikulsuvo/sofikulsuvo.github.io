# Updating portfolio projects

Project entries live in `src/data/projects.json`. The site reads this file directly, so the visual design and React components do not need to be rewritten when a project changes.

## Edit in Pages CMS

1. Open [Pages CMS](https://pagescms.org/) and sign in with GitHub.
2. Connect the `Sofikulsuvo/sofikulsuvo.github.io` repository after its site source has been published to GitHub.
3. Pages CMS reads `.pages.yml` from the repository root. Open **Portfolio projects** to add, edit, reorder, or remove project entries.
4. Save the entry. Pages CMS commits the JSON change to GitHub, and the repository's Pages workflow builds and deploys the site.

For each entry, provide a unique lowercase hyphenated **Project ID**, title, category, card description, overview, key work bullets, highlights, and skills. The icon key should be one already supported by the site (`shield`, `cpu`, `target`, `network`, `activity`, or another existing icon). Demo and source URLs are optional; the case study shows buttons when either URL is filled in.

The CMS config and JSON data are prepared locally. Pages CMS still needs GitHub authorization for this repository, and the repository needs the site source pushed before the hosted editor can use it.
