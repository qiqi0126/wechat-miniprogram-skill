# snippets — Copy-ready code snippets

Each file is independently usable; copy it into your project and adjust paths/domains per the comments.

| File | Purpose | Where to put it |
|---|---|---|
| `request.js` | Request wrapper (401 re-login and replay, retries, unified errors) | `utils/request.js` |
| `login.js` | Silent login + token management + concurrent deduplication | `utils/auth.js` |
| `privacy-popup.md` | Privacy authorization popup (complete wxml+js+css) | In a page |
| `pagination.md` | Paginated list (pull-to-refresh + load more + three states) | In a page |
| `poster.md` | Canvas 2D share poster generation and save to album | In a page |
| `pay.md` | Complete WeChat Pay call (create order → pay → poll) | In a page |
| `subscribe.md` | Subscription message authorization and sending | Page + cloud function |
| `subpackage.md` | Subpackage + preload configuration | `app.json` |
| `skeleton.md` | Skeleton screen (CSS shimmer animation) | In a page |
| `avatar-nickname.md` | Avatar and nickname filling | In a page |

## Conventions

- All snippets assume `utils/request.js` and `config/env.js` already exist.
- Wherever `getToken` is used, it refers to the method exported by `utils/auth.js`.
- Domains, template IDs and ad unit IDs in the snippets are placeholders; replace them with your own.
