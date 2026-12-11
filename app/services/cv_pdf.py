"""Change 15 — Build a properly formatted CV PDF, in the style of
the CV_format example Marcelo shared (Andrew O'Sullivan template).

The old PDF just printed every line of the AI answer as plain text,
including the match analysis. This module does two things:

1. extract_cv_only(text) — cut off the analysis, even when the AI
   writes "OPTIMIZED CV" without a colon, or with ==== lines around it.
   If no marker is found, it still drops a leading analysis block
   that starts with ATS MATCH SCORE / STRONGLY MATCHING SKILLS.

2. build_cv_pdf(cv_text, output_path) — render only the CV, with:
   - name centred, large, bold serif
   - job title centred, italic serif (when the CV gives one)
   - contact line centred
   - section headings in capitals, bold, with a horizontal rule
   - job / education entries: title bold on the left, dates on the
     right; company / institution italic on the left
   - bullet points, indented
   Uses ReportLab's built-in Times fonts, so no font files are needed.
"""

import re

# Month names, for finding dates like "October 2021 - Present".
_MONTHS = (
    "January|February|March|April|May|June|July|August|September|"
    "October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|"
    "Oct|Nov|Dec"
)

_DATE_RE = re.compile(
    rf"(?:{_MONTHS})\s+\d{{4}}\s*[–—-]\s*(?:Present|(?:{_MONTHS})\s+\d{{4}}|\d{{4}})"
    rf"|\d{{4}}/\d{{2}}\s*[–—-]\s*(?:Present|\d{{4}}/\d{{2}})"
    rf"|\d{{4}}\s*[–—-]\s*(?:Present|\d{{4}})",
    re.IGNORECASE,
)

# "OPTIMIZED CV", "OPTIMISED CV", with or without a colon,
# with or without ==== / ---- lines around it.
# Change 28: also allow a "## " prefix and ** around it —
# the AI sometimes writes "**OPTIMIZED CV:**" or
# "## OPTIMIZED CV", and the old pattern missed those,
# so the fallback ran instead of the marker cut.
_MARKER_RE = re.compile(
    r"^\s*(?:#{1,3}\s*)?(?:\*\*)?\s*[=—-]*\s*OPTIMI[ZS]ED\s+CV\s*:?\s*(?:\*\*)?\s*[=—-]*\s*$",
    re.IGNORECASE | re.MULTILINE,
)

_ANALYSIS_HEADINGS = (
    "OVERALL MATCH SCORE",
    "ATS MATCH SCORE",
    "STRONGLY MATCHING SKILLS",
    "MISSING KEYWORDS",
    "RECOMMENDATIONS",
)

# Section headings we recognise, in the CV itself.
# The first value is the heading as written, the second is the
# display heading used in the PDF.
# Change 28: the AI does not always use our words — it also
# writes PROFILE, WORK HISTORY, KEY SKILLS or
# EDUCATION AND TRAINING. If a heading is not in this map,
# it is invisible to the splitter, and the first heading it
# does see can be EDUCATION — which is exactly how a PDF
# could still start at EDUCATION after Change 22.
# Change 39: printed headings are Marcelo's fixed order —
# PROFILE, EXPERIENCE, EDUCATION, CERTIFICATIONS, SKILLS,
# ADDITIONAL STRENGTHS, whatever words the AI used.
_SECTION_MAP = {
    "PROFESSIONAL SUMMARY": "PROFILE",
    "SUMMARY": "PROFILE",
    "PROFILE": "PROFILE",
    "CAREER SUMMARY": "PROFILE",
    "CAREER PROFILE": "PROFILE",
    "ABOUT ME": "PROFILE",
    "ABOUT": "PROFILE",
    "PROFESSIONAL EXPERIENCE": "EXPERIENCE",
    "WORK EXPERIENCE": "EXPERIENCE",
    "EXPERIENCE": "EXPERIENCE",
    "WORK HISTORY": "EXPERIENCE",
    "EMPLOYMENT HISTORY": "EXPERIENCE",
    "EMPLOYMENT": "EXPERIENCE",
    "CAREER HISTORY": "EXPERIENCE",
    "EDUCATION": "EDUCATION",
    "EDUCATION AND TRAINING": "EDUCATION",
    "EDUCATION & TRAINING": "EDUCATION",
    "SKILLS": "SKILLS",
    "TECHNICAL SKILLS": "SKILLS",
    "KEY SKILLS": "SKILLS",
    "CORE SKILLS": "SKILLS",
    "LANGUAGES": "LANGUAGES",
    "CERTIFICATES": "CERTIFICATIONS",
    "CERTIFICATIONS": "CERTIFICATIONS",
    "TECHNICAL CERTIFICATIONS": "CERTIFICATIONS",
    "ADDITIONAL STRENGTHS": "ADDITIONAL STRENGTHS",
    "KEY STRENGTHS": "ADDITIONAL STRENGTHS",
    "STRENGTHS": "ADDITIONAL STRENGTHS",
    "PROJECTS": "PROJECTS",
}

_SECTION_RE = re.compile(
    # Change 22: also allow a "## " prefix and a colon before the
    # closing **, e.g. "**SUMMARY:**" or "## EDUCATION" — the old
    # pattern missed those, so a fallback cut could skip SUMMARY
    # and PROFESSIONAL EXPERIENCE and start at EDUCATION.
    r"^\s*(?:#{1,3}\s*)?(?:\*\*)?(" + "|".join(re.escape(k) for k in _SECTION_MAP) + r")(?::)?(?:\*\*)?\s*:?\s*[=—-]*\s*$",
    re.IGNORECASE,
)


def extract_cv_only(text):
    """Return only the optimised CV part of an AI answer."""
    if not text:
        return ""
    match = _MARKER_RE.search(text)
    if match:
        return text[match.end():].strip()
    # No marker: if the text starts with the analysis, try to cut it
    # at the first CV section heading that follows the analysis.
    # Change 22: do not cut at the heading itself — walk back up
    # to 4 lines to keep the CV header (name, job title, contact
    # line) that sits just above it. Cutting at the heading is
    # what dropped the whole top of the CV, so a PDF could start
    # at EDUCATION with no name, SUMMARY or experience.
    lines = text.splitlines()
    for i, line in enumerate(lines):
        if _SECTION_RE.match(line.strip()) and i > 0:
            # Only cut here if an analysis heading appeared above it.
            head = "\n".join(lines[:i]).upper()
            if any(h in head for h in _ANALYSIS_HEADINGS):
                # Change 28: walk all the way back to keep the
                # CV header — do NOT stop at a blank line, and
                # do NOT stop after 4 lines. The header can be
                # separated from the first section by blank
                # lines, and the summary paragraph sits between
                # the header and the experience section; the
                # old stop rules cut the name and title off
                # when the AI left a blank line between every
                # header line. Only a bullet or numbered line
                # (a RECOMMENDATIONS item), an analysis
                # heading, or a separator line means we have
                # reached the analysis.
                start = i
                for j in range(i - 1, -1, -1):
                    stripped = lines[j].strip()
                    if not stripped:
                        continue
                    if re.match(r"^[-•*]\s", stripped):
                        break
                    if re.match(r"^\d+[.)]\s", stripped):
                        break
                    if any(h in stripped.upper() for h in _ANALYSIS_HEADINGS):
                        break
                    if set(stripped) <= set("=-—_ "):
                        break
                    start = j
                return "\n".join(lines[start:]).strip()
    return text.strip()


def _clean_line(line):
    line = line.strip()
    # Drop separator lines made only of = or -.
    if line and set(line) <= set("=-—_ "):
        return ""
    # Drop a stray "OPTIMIZED CV" line, with or without colon.
    if _MARKER_RE.match(line):
        return ""
    return line


def _escape(text):
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def _extract_date(line):
    """Split a date out of a line, e.g. 'Company | Jan 2024 - Jan 2026'."""
    match = _DATE_RE.search(line)
    if not match:
        return line.strip(), ""
    date = match.group(0).strip()
    rest = (line[: match.start()] + line[match.end():]).strip()
    # Clean up leftover separators around the removed date.
    rest = re.sub(r"\s*\|\s*$", "", rest).strip()
    rest = re.sub(r"^\s*\|\s*", "", rest).strip()
    rest = rest.strip("*").strip()
    return rest, date


def _is_contact_line(line):
    low = line.lower()
    return (
        "@" in line
        or "linkedin" in low
        or "github" in low
        or "http" in low
        or "|" in line
        or bool(re.search(r"\+\d", line))
        or "dublin" in low
        or "ireland" in low
        or "citizenship" in low
    )


def parse_cv_header(header_lines):
    """Split header lines into (name, title, contact).

    Change 29: factored out of build_cv_pdf so the DOCX
    builder can use the same header logic — name is the
    first line, the title is the first short line that is
    not a contact line, everything else joins into the
    contact line. Same rules in both exports, so a CV
    never gets a different name or title in the DOCX
    than in the PDF.
    """
    name = ""
    title = ""
    contact_parts = []
    if header_lines:
        name = header_lines[0].replace("**", "").strip()
        for line in header_lines[1:]:
            clean = line.replace("**", "").strip()
            if not clean:
                continue
            # Strip a trailing "|" — contact lines in AI output often
            # end with one, and we add our own separator when joining.
            clean = re.sub(r"\s*\|\s*$", "", clean).strip()
            if not title and not _is_contact_line(clean) and len(clean) < 80:
                title = clean
            else:
                contact_parts.append(clean)
    contact = "  |  ".join(contact_parts)
    return name, title, contact


def _parse_sections(cv_text):
    """Split the CV text into (header_lines, [(heading, [lines])])."""
    lines = [_clean_line(l) for l in cv_text.splitlines()]
    lines = [l for l in lines if l != "" or True]  # keep blanks as separators
    # Find the first section heading.
    first_section = None
    for i, line in enumerate(lines):
        if _SECTION_RE.match(line):
            first_section = i
            break
    if first_section is None:
        return lines, []
    header = [l for l in lines[:first_section] if l.strip()]
    sections = []
    current_heading = None
    current_lines = []
    for line in lines[first_section:]:
        m = _SECTION_RE.match(line)
        if m:
            if current_heading is not None:
                sections.append((current_heading, current_lines))
            key = m.group(1).strip().upper()
            current_heading = _SECTION_MAP.get(key, key)
            current_lines = []
        else:
            current_lines.append(line)
    if current_heading is not None:
        sections.append((current_heading, current_lines))
    return header, sections


def build_cv_pdf(cv_text, output_path):
    """Write a formatted CV PDF to output_path. Returns output_path."""
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
    from reportlab.platypus import (
        SimpleDocTemplate,
        Paragraph,
        Spacer,
        HRFlowable,
        Table,
        TableStyle,
    )
    from reportlab.lib.units import mm

    cv_only = extract_cv_only(cv_text)
    header_lines, sections = _parse_sections(cv_only)

    # --- Header: name, title, contact -------------------------------
    # Change 29: shared helper — the DOCX builder uses the same one.
    name, title, contact = parse_cv_header(header_lines)

    name_style = ParagraphStyle(
        "CvName", fontName="Times-Bold", fontSize=26, leading=30,
        alignment=TA_CENTER, spaceAfter=4,
    )
    title_style = ParagraphStyle(
        "CvTitle", fontName="Times-Italic", fontSize=14, leading=18,
        alignment=TA_CENTER, spaceAfter=6,
    )
    contact_style = ParagraphStyle(
        "CvContact", fontName="Times-Roman", fontSize=10, leading=14,
        alignment=TA_CENTER, spaceAfter=10,
    )
    heading_style = ParagraphStyle(
        "CvHeading", fontName="Times-Bold", fontSize=12, leading=15,
        alignment=TA_LEFT, spaceBefore=10, spaceAfter=2,
    )
    body_style = ParagraphStyle(
        "CvBody", fontName="Times-Roman", fontSize=10.5, leading=14,
        alignment=TA_LEFT, spaceAfter=4,
    )
    bullet_style = ParagraphStyle(
        "CvBullet", parent=body_style, leftIndent=14, firstLineIndent=0,
        bulletIndent=6, spaceAfter=3,
    )
    bold_style = ParagraphStyle(
        "CvBold", parent=body_style, fontName="Times-Bold",
    )
    italic_style = ParagraphStyle(
        "CvItalic", parent=body_style, fontName="Times-Italic",
    )
    date_style = ParagraphStyle(
        "CvDate", parent=body_style, alignment=TA_RIGHT,
    )

    story = []
    if name:
        story.append(Paragraph(_escape(name), name_style))
    if title:
        story.append(Paragraph(_escape(title), title_style))
    if contact:
        story.append(Paragraph(_escape(contact), contact_style))

    for heading, sec_lines in sections:
        story.append(Paragraph(_escape(heading), heading_style))
        story.append(HRFlowable(width="100%", thickness=1, color="black", spaceAfter=6))

        i = 0
        while i < len(sec_lines):
            raw = sec_lines[i]
            line = raw.strip()
            i += 1
            if not line:
                continue
            # Bullet lines.
            if line.startswith(("- ", "• ", "* ", "– ")):
                text = line[2:].strip().strip("*").strip()
                story.append(Paragraph(_escape(text), bullet_style, bulletText="•"))
                continue
            # A line that is only a date, in *...* or on its own.
            rest, date = _extract_date(line.replace("*", ""))
            if date and not rest:
                story.append(Paragraph(_escape(date), date_style))
                continue
            # Entry header: a short line with " | ", or a line followed
            # by a date line, or a short line followed by bullets.
            # Render it bold, with any date on the right.
            if date:
                left = rest
                # Split "Job Title | Company" — keep both, title bold.
                if " | " in left:
                    left = left.replace(" | ", "  —  ")
                table = Table(
                    [
                        [
                            Paragraph(f"<b>{_escape(left)}</b>", bold_style),
                            Paragraph(_escape(date), date_style),
                        ]
                    ],
                    colWidths=[115 * mm, 55 * mm],
                )
                table.setStyle(TableStyle([
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                ]))
                story.append(table)
                continue
            # "Job Title | Company" — bold the title, italic the company.
            if " | " in line and len(line) < 120:
                left, right = line.split(" | ", 1)
                story.append(Paragraph(
                    f"<b>{_escape(left.strip())}</b>  <i>{_escape(right.strip().strip('*'))}</i>",
                    body_style,
                ))
                continue
            # A short line that looks like a job / degree title,
            # followed by more detail — make it bold.
            if len(line) < 90 and i < len(sec_lines) and sec_lines[i].strip():
                story.append(Paragraph(f"<b>{_escape(line.strip('*'))}</b>", bold_style))
                continue
            # Plain paragraph, or a long line.
            # Lines wrapped in *...* are italic.
            if line.startswith("*") and line.endswith("*") and len(line) > 2:
                story.append(Paragraph(f"<i>{_escape(line.strip('*'))}</i>", italic_style))
            else:
                story.append(Paragraph(_escape(line.replace("**", "").strip("*")), body_style))

    # If we could not parse any sections at all, fall back to
    # plain paragraphs so nothing is lost.
    if not sections and not header_lines:
        story = [
            Paragraph(_escape(l), body_style)
            for l in cv_only.splitlines() if l.strip()
        ]

    doc = SimpleDocTemplate(
        output_path, pagesize=A4,
        topMargin=18 * mm, bottomMargin=18 * mm,
        leftMargin=18 * mm, rightMargin=18 * mm,
        title=name or "Optimised CV",
    )
    doc.build(story)
    return output_path
