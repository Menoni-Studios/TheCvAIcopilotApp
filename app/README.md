<h1 align="center">🤖The CV AI Copilot App📝</h1><br>

AI-powered CV optimization and job matching app built with Python, FastAPI, PostgreSQL, and gemini.

<div align="center"><img src="images/copApp.png" alt="description" width="100%"></div>

## ☑️Overview

CareerCopilot AI helps job seekers optimize their CVs for specific job opportunities while maintaining accuracy and authenticity.

Users upload a master CV, paste a job description, and receive:

*   ATS compatibility analysis
*   Keyword gap analysis
*   Match score
*   AI-optimized CV version
*   PDF export

The goal is to reduce the time spent tailoring CVs and improve interview conversion rates.

---

## ☑️Features (MVP)

### User Authentication

*   Secure registration
*   Secure login
*   JWT authentication

### CV Management

*   Upload PDF CV
*   Upload DOCX CV
*   Store master CV
*   Save multiple optimized versions

### Job Analysis

*   Paste job descriptions
*   Extract important keywords
*   Identify keyword gaps
*   Generate realistic match score

### AI Optimization

*   Improve professional summary
*   Improve skills section
*   Improve work experience descriptions
*   Preserve factual accuracy

### Export

*   Download optimized CV as PDF

---

## ☑️Technology Stack

### Backend

*   Python 3.12
*   FastAPI
*   SQLAlchemy
*   Alembic

### Database

*   PostgreSQL

### AI

*   GEMINI

### Authentication

*   JWT
*   bcrypt

### Deployment

*   Railway

---

## ☑️Project Structure

TheCvAIcopilotApp/

backend/ app/ api/ auth/ database/ models/ services/ main.py

frontend/

README.md

---

## ☑️MVP Workflow

1.  User uploads master CV.
2.  User pastes job description.
3.  System identifies required keywords.
4.  System compares CV with job requirements.
5.  System calculates match score.
6.  System generates optimized CV.
7.  User reviews changes.
8.  User exports final PDF.

---

## ☑️Future Roadmap

### Phase 2

*   Application tracker
*   Interview tracking
*   Rejection tracking
*   Dashboard metrics

### Phase 3

*   Career recommendations
*   Skills gap analysis
*   Industry trend analysis

### Phase 4

*   AI Career Coach
*   Automatic application insights
*   Premium subscriptions

---

## ☑️Core Principles

TheCvAIcopilotApp follows three principles:

1.  Never invent qualifications.
2.  Never fabricate experience.
3.  Always optimize truthfully.

The platform helps users present their experience effectively without creating misleading information.

## ☑️Structure

```html
TheCvAIcopilotApp/
app/
├── main.py
├── config.py
├── services/
│   ├── ai_provider.py
│   ├── ai_optimizer.py
│   ├── cv_parser.py
│   └── job_analyzer.py
├── static/
│   ├── style.css
│   └── script.js
├── templates/
│   └── index.html
├── uploads/
.env
.gitignore
requirements.txt
```

## ☑️Author

### Menoni-Studios

Personal project focus on improve, handle job application, accuracy, efficiently and effectiveness in the process using AI in a fast pace reality. It's a working progress project, stay tune.    
