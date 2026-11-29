from services.ai_provider import ask_ai


def analyze_match(cv_text, job_text):

    prompt = f"""
Analyze this CV against the job.

Provide:

1. Match Score (0-100)
2. Missing Keywords
3. Strong Keywords
4. Recommendations

CV:

{cv_text}

JOB:

{job_text}
"""

    return {
        "analysis": ask_ai(prompt)
    }