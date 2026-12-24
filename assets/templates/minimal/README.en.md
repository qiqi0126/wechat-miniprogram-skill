# minimal — Minimal Runnable Mini Program Template

Copy this directory into your workspace to get started. No dependencies and no backend are required (local mock data is used by default).

## What's Included

```
minimal/
├── app.js                    # Entry: silent login, system info, version updates
├── app.json                  # Pages, tabBar, global components, on-demand injection
├── app.wxss                  # Design tokens + utility classes
├── project.config.json       # DevTools config (appid set to touristappid for guest mode)
├── sitemap.json
├── config/env.js             # Development, trial, and production environments
├── utils/
│   ├── auth.js               # Silent login, token management, concurrent request deduplication
│   └── request.js            # Request wrapper: 401 re-login and replay, retries, unified errors
├── services/demo.js          # Demo data source (remove once real APIs are connected)
├── components/state-view/    # Three-state component: loading / empty / error
└── pages/
    ├── index/                # List page: three states + pull-to-refresh + load more
    └── mine/                 # Profile page: avatar and nickname input, phone number component, account cancellation entry
```

## How to Use

1. WeChat DevTools → Import Project → select this directory.
2. Enter your own AppID (or use a test account to preview the result first).
3. Compile. The home page should show 5 demo records, and switching tabs should take you to "Me".

## Connecting a Real Backend

1. Change the three `baseURL` values in `config/env.js`.
2. Replace `require('../../services/demo')` in `pages/index/index.js` with your `services/xxx.js`.
3. Delete `services/demo.js`.
4. Configure the server domains in the admin console (request / uploadFile / downloadFile / socket).

## Required Changes Before Release

- [ ] Replace `appid` in `project.config.json` with your real AppID
- [ ] Replace `navigationBarTitleText` in `app.json` with the real name
- [ ] Set the domain names for all three environments in `config/env.js`
- [ ] Set `setting.urlCheck` back to `true`
- [ ] Remove all `console.log` calls
- [ ] Configure the privacy protection guidelines in the admin console
- [ ] Deploy the backend and confirm `/api/auth/login` is available
