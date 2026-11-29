from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form
)

from fastapi.templating import Jinja2Templates
from fastapi.requests import Request
from fastapi.responses import HTMLResponse

from services.ai_optimizer import optimize_cv
from services.cv_parser import extract_text
from services.job_analyzer import analyze_match

app=FastAPI()

@app.post("/optimize")
async def optimize(

    job_description: str = Form(...),
    cv_file: UploadFile = File(...)

):

    cv_text = await extract_text(cv_file)

    optimized_cv = optimize_cv(
        cv_text,
        job_description
    )

    return {
        "optimized_cv": optimized_cv
    }