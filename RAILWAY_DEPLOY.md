# Deploy TheCvAIcopilotApp to Railway

This guide puts the app on the internet with
[Railway](https://railway.com), so anyone with
the link can use it — no PC, no `uvicorn` on
your machine, no keeping your laptop on.

Time needed: about 10 minutes, plus the time
to push the code to GitHub first (step 1).

## What you need before you start

- A [Railway](https://railway.com) account.
  Sign in with GitHub — it is the simplest way,
  and Railway deploys straight from your GitHub
  repo.
- Your Gemini API key (the same one in your
  local `.env`). You will paste it into
  Railway, never into any file.
- The latest code pushed to GitHub, on branch
  `main`, in `Menoni-Studios/TheCvAIcopilotApp`.
  Railway deploys whatever is on GitHub, so if
  you push a fix later, Railway redeploys it
  automatically.

## Step 1 — Push the code to GitHub

From the project folder on your PC:

```powershell
git add -A
git commit -m "TheCvAIcopilotApp Change 29"
git push origin main
```

Check on GitHub that the latest commit is
there, and that `.env` and `README2.md` are
**not** in the repo. If `.env` ever shows up
in `git status`, stop — do not push it.

## Step 2 — Create the Railway project

1. Go to [railway.com](https://railway.com)
   and sign in with GitHub.
2. Click **New Project**.
3. Click **Deploy from GitHub repo**.
4. Pick `Menoni-Studios/TheCvAIcopilotApp`.
   If the repo is not listed, click
   **Configure GitHub App** and give Railway
   access to that repo only.
5. Railway detects a Python project from
   `requirements.txt` and starts building.
   The first build takes 2–3 minutes.

## Step 3 — Set the Gemini key (Variables)

The app cannot call Gemini without its key,
and on Railway there is no `.env` file — the
key lives in Railway's Variables instead.

1. In Railway, click your service (it will be
   named after the repo).
2. Go to the **Variables** tab.
3. Click **New Variable** and add:

   | Name | Value |
   | --- | --- |
   | `GEMINI_API_KEY` | your key from Google AI Studio |
   | `GEMINI_MODEL` | `gemini-3.6-flash` |

   `GEMINI_MODEL` is optional — the code
   already defaults to `gemini-3.6-flash` — but
   setting it makes it explicit, and it is the
   same place you would change it later.
4. Railway redeploys automatically after you
   save a variable.

Never put the real key in `.env.example`,
in the code, or in a chat message. Variables
in Railway are the only place it should live
outside your PC.

## Step 4 — Check the start command

This app needs one thing that Railway does
**not** guess right on its own: the server
code lives in the `app/` folder, not at the
repo root, so the start command has to go
into that folder first.

This repo already contains `railway.json`
at the root, which tells Railway exactly
that:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "deploy": {
    "startCommand": "cd app && uvicorn main:app --host 0.0.0.0 --port $PORT",
    "healthcheckPath": "/"
  }
}
```

After the first deploy, check it picked it up:
service → **Settings** → **Deploy** → the
start command should read
`cd app && uvicorn main:app --host 0.0.0.0 --port $PORT`.

If it is empty or different, paste that exact
line into **Custom Start Command** and save —
Railway will redeploy.

Two details in that command matter:
- `--host 0.0.0.0` — the server must listen
  on all addresses, not just your PC, or
  Railway cannot reach it.
- `--port $PORT` — Railway chooses the port
  and puts it in the `PORT` variable. Never
  hard-code `8000` here; the app would fail
  to start.

## Step 5 — Get the public link

1. In Railway, click your service →
   **Settings** → **Networking** →
   **Generate Domain**.
2. You get a link like
   `https://thecvaicopilotapp-production.up.railway.app`.
3. Open it. You should see the same dark
   space home page as on your PC.

## Step 6 — Test it live

1. Upload a CV (PDF or DOCX) and paste a job
   description, same as on your PC.
2. Wait for the result — the first request
   can take a few seconds while Gemini wakes
   up, and up to about a minute if the free
   models are busy (same cascade as local:
   `gemini-3.6-flash` first, then the others).
3. Check the Match analysis and Your optimised
   CV sections appear, and try **Download as
   PDF** and **Download as .docx**.
4. Open `/about` on the same link and check
   the About page loads.

## Updating the live app later

Push to GitHub and Railway redeploys by
itself — nothing else to do:

```powershell
git add -A
git commit -m "Describe the change"
git push origin main
```

Watch the deploy in Railway → **Deployments**.
When it says Active, the new version is live.
To change the Gemini model on the live app,
edit the `GEMINI_MODEL` variable instead of
any file, and Railway redeploys.

## What you do NOT need

- **No database.** The original README
  mentions PostgreSQL, but this version of
  the code does not use a database at all —
  it does not save CVs, results, or users.
  Do not add a Postgres service for it.
- **No Dockerfile.** Railway's Railpack
  builder installs `requirements.txt` and
  runs the start command from `railway.json`.
- **No `.env` file on Railway.** Variables
  replace it.

## Costs

Railway is a paid, usage-based service —
there is no free tier you can rely on, and
new accounts are asked to pick a plan
(Hobby or Pro) before deploying. Check the
current prices at
[railway.com/pricing](https://railway.com/pricing)
before you deploy. For this app the cost is
small: one small web service, only running
while people use it, plus the Gemini calls
themselves (free tier of Google AI Studio,
same as on your PC). If the bill ever looks
wrong, the first place to look is Railway →
your service → **Usage**, and the Deployments
tab for a service that is crash-looping and
restarting over and over.

## If something goes wrong

**"Application failed to respond" or the
deploy never becomes Active.**
Open the service → **Deployments** → click
the failed deploy → **View Logs**. Look for
the last lines before it stopped:
- `Invalid value for '--port'` — the start
  command is not using `$PORT`. Fix it as in
  step 4.
- `ModuleNotFoundError: No module named
  'services'` — the start command is running
  from the repo root instead of `app/`. It
  must start with `cd app &&`.
- `No module named 'reportlab'` (or
  `python_docx`, `google.genai`) — the build
  did not install `requirements.txt`. Check
  the build logs for a pip error, and that
  `requirements.txt` is at the repo root on
  GitHub.

**The page loads but optimising fails with
"AI service failed" or a 503.**
That is the Gemini side, not Railway — same
as on your PC. First check **Variables**:
is `GEMINI_API_KEY` set, with no extra space
at the start or end? Then wait a minute and
try again; the cascade retries the other
models when one is busy.

**The page loads but looks like the old
version.**
Railway may still be deploying the previous
push. Wait for the Deployments tab to say
Active on the newest deploy, then hard-refresh
with `Ctrl+F5`. The language file is loaded
as `i18n.js?v=2`, so a new version of it is
fetched, not cached.

**Uploads fail or the server restarts on a
big CV.**
Railway's default request limits are generous
for CV-sized files. If it ever happens, check
the deploy logs for an out-of-memory error
and tell Muse — the fix would be a bigger
service size, not a code change.

## Can Muse deploy it for you?

Not directly. There is no "give Muse access"
button on Railway, and Muse has no Railway
account you can invite. The three real
options, easiest first:

1. **You deploy it with this guide** (above).
   About 10 minutes, and you keep full
   control of the account and the key.
2. **You deploy it while Muse watches.**
   Open Railway in Chrome with Muse for
   Chrome, share the screen, and Muse can
   read the pages and talk you through each
   click live.
3. **A Railway API token.** In Railway →
   your account → **Tokens**, you can create
   an API token and give it to Muse through
   the secure vault. That token is full
   access to your Railway account — it can
   create, delete, and spend on services —
   so only do this if you are comfortable
   with that, and delete the token afterwards.
   Muse would then use the Railway CLI with
   that token to deploy from your repo.

Option 1 is the recommended one for now.
