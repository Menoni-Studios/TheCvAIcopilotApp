from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.requests import Request
from fastapi.responses import HTMLResponse, FileResponse
import io
import tempfile
import os

from services.ai_optimizer import optimize_cv, write_cover_letter
from services.cv_parser import extract_text
from services.job_analyzer import analyze_match

app = FastAPI(title="CV AI Copilot")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(request, "index.html")


# Change 23: About page — how the app works, how the AI
# works, that the AI can make mistakes, and the need to
# check the CV before sending it.
@app.get("/about", response_class=HTMLResponse)
async def about(request: Request):
    return templates.TemplateResponse(request, "about.html")


# Change 42 — SEO basics so search engines can find
# and index the app: robots.txt and sitemap.xml served
# from the site root, where crawlers look for them.
@app.get("/robots.txt")
async def robots():
    return FileResponse("static/robots.txt", media_type="text/plain")


@app.get("/sitemap.xml")
async def sitemap():
    return FileResponse("static/sitemap.xml", media_type="application/xml")


# Change 44 — Google Search Console ownership check:
# Google looks for this exact file at the site root.
@app.get("/google43a27b58da8116f5.html")
async def google_verification():
    return FileResponse(
        "static/google43a27b58da8116f5.html", media_type="text/html"
    )


@app.get("/favicon.ico")
async def favicon():
    # Change 18: browsers ask for /favicon.ico automatically.
    # Serve the same 📝 SVG, so the tab icon shows and the
    # server log no longer shows a 404 for it.
    return FileResponse(
        "static/favicon.svg",
        media_type="image/svg+xml",
    )


@app.post("/optimize")
async def optimize(
    job_description: str = Form(...),
    cv_file: UploadFile = File(...),
):
    try:
        cv_text = await extract_text(cv_file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=400, detail=f"Could not read that CV file: {exc}"
        )

    if not cv_text or not cv_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Could not read any text from that CV file.",
        )

    try:
        optimized_cv = optimize_cv(cv_text, job_description)
    except RuntimeError as exc:
        # Missing GEMINI_API_KEY, and other setup errors
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=502, detail=f"AI service failed: {exc}"
        )

    return {"optimized_cv": optimized_cv}


# Change 38 — cover letter for the same job, written from
# the optimised CV on the page (including the user's edits)
# and the job description they pasted. One extra AI call,
# only when the user clicks the button.
@app.post("/cover-letter")
async def cover_letter(
    optimized_cv: str = Form(""),
    job_description: str = Form(""),
):
    if not optimized_cv.strip() or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="A CV and a job description are both needed for a cover letter.",
        )

    try:
        letter = write_cover_letter(optimized_cv, job_description)
    except RuntimeError as exc:
        # Missing GEMINI_API_KEY, and other setup errors
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=502, detail=f"AI service failed: {exc}"
        )

    return {"cover_letter": letter}


# The form in index.html used to post here, keep it as an alias
# so old pages / bookmarks still work.
@app.post("/analyze")
async def analyze(
    job_description: str = Form(...),
    cv_file: UploadFile = File(...),
):
    return await optimize(job_description=job_description, cv_file=cv_file)


@app.post("/download-pdf")
async def download_pdf(optimized_cv: str = Form("")):
    """Change 12 + 15: turn the optimised CV text into a real PDF file.

    Change 15: the PDF now contains only the CV, never the match
    analysis, and it is formatted like the CV_format example —
    centred name, italic title, centred contact, section headings
    in capitals with a rule underneath, bold job titles with dates
    on the right, and bullet points. See services/cv_pdf.py.
    """
    if not optimized_cv or not optimized_cv.strip():
        raise HTTPException(status_code=400, detail="No CV text to download.")

    try:
        from services.cv_pdf import build_cv_pdf
    except ImportError as exc:
        raise HTTPException(
            status_code=500,
            detail=f"PDF library is not installed: {exc}",
        )

    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    tmp.close()
    try:
        build_cv_pdf(optimized_cv, tmp.name)
        return FileResponse(
            tmp.name,
            media_type="application/pdf",
            filename="optimized-cv.pdf",
        )
    except Exception as exc:
        try:
            os.unlink(tmp.name)
        except OSError:
            pass
        raise HTTPException(status_code=500, detail=f"Could not make the PDF: {exc}")


@app.post("/download-docx")
async def download_docx(optimized_cv: str = Form("")):
    """Change 29: turn the optimised CV text into a .docx file.

    Same CV text, same split as the PDF — the DOCX builder in
    services/cv_docx.py reuses extract_cv_only() and
    _parse_sections() from cv_pdf.py, so the DOCX contains only
    the CV, never the match analysis, and starts in the same
    place as the PDF. See services/cv_docx.py.
    """
    if not optimized_cv or not optimized_cv.strip():
        raise HTTPException(status_code=400, detail="No CV text to download.")

    try:
        from services.cv_docx import build_cv_docx
    except ImportError as exc:
        raise HTTPException(
            status_code=500,
            detail=f"DOCX library is not installed: {exc}",
        )

    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".docx")
    tmp.close()
    try:
        build_cv_docx(optimized_cv, tmp.name)
        return FileResponse(
            tmp.name,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            filename="optimized-cv.docx",
        )
    except Exception as exc:
        try:
            os.unlink(tmp.name)
        except OSError:
            pass
        raise HTTPException(status_code=500, detail=f"Could not make the DOCX: {exc}")
