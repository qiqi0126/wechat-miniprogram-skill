# cloudbase — Cloud Development Template

Get a minimal "cloud function + database + openid" loop working — no server and no domain configuration required.

## Four Steps to Get It Running

1. WeChat DevTools → Import Project → select this directory.
2. In the top-left corner of DevTools, click "Cloud Development" → create an environment (the free quota is enough for development).
3. Set `CLOUD_ENV` in `app.js` to your environment ID (in the form `prod-1g2h3j4k`).
4. Right-click `cloudfunctions/login` → "Upload and deploy: install dependencies in the cloud".
5. Cloud Development console → Database → create a collection `todos` (select "Creator can read and write only" for permission).
6. Compile. The home page should display the openid and the record count.

## Structure

```
cloudbase/
├── app.js                       # wx.cloud.init + silent login
├── app.json
├── app.wxss
├── pages/index/                 # Demo: call cloud functions + read and write the database
└── cloudfunctions/
    └── login/                   # Get openid with getWXContext, auto-create users
```

## Key Points

| Point | Description |
|---|---|
| `cloud.getWXContext()` | openid is injected by WeChat and **cannot be forged by clients** — this is the biggest security benefit of Cloud Development |
| `cloud.DYNAMIC_CURRENT_ENV` | Automatically uses the current environment, avoiding hardcoding |
| Database permission | For sensitive collections, select "Admin can read and write only", so they can only be accessed through cloud functions |
| Collections must be created first | Calling `add` on a nonexistent collection in code throws an error |
| Cloud function timeout is 3s by default | Can be raised to 60s in the console |

## Before Release

- [ ] `CLOUD_ENV` is set to the correct production environment ID
- [ ] Database permissions confirmed for each collection (don't leave "Everyone can write")
- [ ] Add indexes to frequently queried fields (otherwise requests will time out as data grows)
- [ ] Estimate usage and costs
- [ ] Set `urlCheck` back to `true` (if external APIs are also used)
