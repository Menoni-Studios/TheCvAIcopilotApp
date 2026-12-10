# How to run — simple version

## 1. Get a Gemini API key
Get one from Google AI Studio, then in the project root copy
`.env.example` to `.env` and put your key in `.env` only:

```
GEMINI_API_KEY=your-key-here
```

Do not put your real key in `.env.example` — that file is
meant to be shared. `.env` is ignored by git.

Without a key the server still starts, but optimising a CV
will return a clear 503 message instead of crashing.

## 2. Run it — on Marcelo's PC, with Conda (no `.venv`)

Plain `python` is not on the PATH in PowerShell on this
PC — it only opens the Microsoft Store shortcut. So do
**not** run `python -m venv .venv`. Use the Conda
environment Marcelo already uses in VS Code instead:
`Marcelo31`, at
`C:\Users\Dell-3420\anaconda3\envs\Marcelo31`.

In the VS Code terminal, from the project root
(`C:\Users\Dell-3420\Desktop\MUSE-TheCvAIcopilotApp-fixed`):

```powershell
conda activate Marcelo31
python --version
pip install -r requirements.txt
cd app
uvicorn main:app --reload --port 8000
```

Your prompt should start with `(Marcelo31)` after the
first command. If `python --version` works there, you
are in the right environment.

### If `conda` is not recognised in that terminal

That means Anaconda was not initialised for PowerShell.
Do not reinstall anything. Easiest fix: use the
Anaconda Prompt terminal in VS Code instead — press
`Ctrl+Shift+P`, choose `Terminal: Select Default Profile`,
pick `Anaconda Prompt`, open a new terminal, then run
`conda activate Marcelo31` again. Or open Anaconda
Prompt from the Windows Start menu and `cd` to the
project folder there.

Fallback, without switching terminals:

```powershell
& "C:\Users\Dell-3420\anaconda3\envs\Marcelo31\python.exe" --version
```

## 3. Open it
http://127.0.0.1:8000

Upload a PDF or DOCX CV, paste a job description, and submit.
The form posts to `/optimize`.

API docs are at http://127.0.0.1:8000/docs

## Notes after Change 12

- Run `pip install -r requirements.txt` again after
  updating, so ReportLab is installed for the PDF
  download. Use the full-path Python if the VS Code
  terminal does not recognise `python`:
  `& "C:\Users\Dell-3420\anaconda3\envs\Marcelo31\python.exe" -m pip install -r requirements.txt`
- If the page still looks like the old theme after a CSS change,
  press `Ctrl+F5` in the browser to force a reload
  of the CSS.
- If Gemini says 503 / high demand, wait a minute and
  try again. The app now tries a full cascade of five
  models (Change 14): `gemini-3.6-flash` first, then
  `gemini-3.5-flash-lite`, `gemini-4-hydrogen`,
  `gemini-3.8-flash`, `gemini-3.1-flash-lite`, twice each
  with a 5-second wait. A request can take up to about
  a minute when several models are busy — do not submit
  the form twice while it is working. Make sure `.env`
  says `GEMINI_MODEL=gemini-3.6-flash` and restart the
  server completely after changing `.env`.
