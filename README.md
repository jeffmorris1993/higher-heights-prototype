# Higher Heights Counseling Services, website prototype

Interactive concept by Sirrom Studios for the Higher Heights website modernization proposal.

## Pages

| Page | File |
| --- | --- |
| Homepage | `index.html` |
| Find a Therapist | `find-a-therapist.html` |
| Digital Workspace (staff admin concept) | `workspace.html` |

The homepage footer has a Staff sign in link that opens the Digital Workspace. Pages and links that are not part of this concept open an "Outside this prototype's scope" notice.

## Notes

- Static site with no build step and no backend. Vercel serves the folder as is (`vercel.json` turns on clean URLs and asks search engines not to index the prototype).
- `runtime.js` renders each page's template and logic using [Preact](https://preactjs.com/) (MIT, vendored in `vendor/`).
- All figures, registrations, and workspace activity are fictional demo data. Nothing is saved or sent. Demo hand-offs between pages use `sessionStorage` for the current browser tab only.
- To run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
