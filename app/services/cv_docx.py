"""Change 29 — Build a .docx version of the optimised CV.

Same idea as the PDF builder in cv_pdf.py, but as a Word
document: several competitors (Rezi, Zety, Resume.io) export
DOCX as well as PDF, and DOCX is the format some ATS systems
parse most reliably — so the user gets the same CV in the
format their application form asks for.

It reuses the PDF module's splitter — extract_cv_only() and
_parse_sections() — so the DOCX never contains the analysis
and never starts at a different place than the PDF. The
header (name, title, contact) comes from the shared
parse_cv_header() helper in cv_pdf.py, so both exports agree
on those too. Only the rendering is new here, using
python-docx (already a dependency — it parses uploaded
DOCX CVs, so no new package was needed).
"""

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt

from services.cv_pdf import (
    extract_cv_only,
    _parse_sections,
    _extract_date,
    parse_cv_header,
)

_FONT = "Times New Roman"


def _set_font(run, size, bold=False, italic=False):
    run.font.name = _FONT
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    # python-docx sets the Latin font only; set the East Asian /
    # complex-script font too, so the name sticks everywhere.
    rPr = run._r.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), _FONT)
    rFonts.set(qn("w:hAnsi"), _FONT)


def _add_text(doc, text, size=10.5, bold=False, italic=False,
              align=None, space_after=4, style=None, space_before=0):
    para = doc.add_paragraph(style=style)
    if align is not None:
        para.alignment = align
    para.paragraph_format.space_after = Pt(space_after)
    para.paragraph_format.space_before = Pt(space_before)
    run = para.add_run(text)
    _set_font(run, size, bold=bold, italic=italic)
    return para


def _add_heading(doc, heading):
    """A capitalised bold section heading with a rule underneath,
    like the PDF's heading + horizontal rule."""
    para = doc.add_paragraph()
    para.paragraph_format.space_before = Pt(10)
    para.paragraph_format.space_after = Pt(2)
    run = para.add_run(heading)
    _set_font(run, 12, bold=True)
    pPr = para._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "000000")
    pBdr.append(bottom)
    pPr.append(pBdr)
    return para


def _add_entry_with_date(doc, left, date, text_width_cm):
    """A bold entry line with the date on the right, like the
    PDF's two-column entry header — done with a right-aligned
    tab stop, so the date sits at the right margin."""
    para = doc.add_paragraph()
    para.paragraph_format.space_after = Pt(2)
    para.paragraph_format.tab_stops.add_tab_stop(
        Cm(text_width_cm), WD_ALIGN_PARAGRAPH.RIGHT
    )
    run = para.add_run(left)
    _set_font(run, 10.5, bold=True)
    para.add_run("\t")
    run = para.add_run(date)
    _set_font(run, 10.5)
    return para


def build_cv_docx(cv_text, output_path):
    """Write the optimised CV as a .docx to output_path.
    Returns output_path."""
    cv_only = extract_cv_only(cv_text)
    header_lines, sections = _parse_sections(cv_only)
    name, title, contact = parse_cv_header(header_lines)

    doc = Document()
    # A4 with the same margins as the PDF (18 mm).
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(1.8)
    section.bottom_margin = Cm(1.8)
    section.left_margin = Cm(1.8)
    section.right_margin = Cm(1.8)
    text_width_cm = 21.0 - 1.8 - 1.8

    normal = doc.styles["Normal"]
    normal.font.name = _FONT
    normal.font.size = Pt(10.5)

    # --- Header: name, title, contact -------------------------------
    if name:
        _add_text(doc, name, size=26, bold=True,
                  align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
    if title:
        _add_text(doc, title, size=14, italic=True,
                  align=WD_ALIGN_PARAGRAPH.CENTER, space_after=6)
    if contact:
        _add_text(doc, contact, size=10,
                  align=WD_ALIGN_PARAGRAPH.CENTER, space_after=10)

    for heading, sec_lines in sections:
        _add_heading(doc, heading)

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
                _add_text(doc, text, size=10.5, space_after=3,
                          style="List Bullet")
                continue
            # A line that is only a date, in *...* or on its own.
            rest, date = _extract_date(line.replace("*", ""))
            if date and not rest:
                _add_text(doc, date, size=10.5,
                          align=WD_ALIGN_PARAGRAPH.RIGHT, space_after=4)
                continue
            # Entry header: a line with a date in it — bold title
            # on the left, date on the right.
            if date:
                left = rest
                if " | " in left:
                    left = left.replace(" | ", "  —  ")
                _add_entry_with_date(doc, left, date, text_width_cm)
                continue
            # "Job Title | Company" — bold the title, italic the company.
            if " | " in line and len(line) < 120:
                left, right = line.split(" | ", 1)
                para = doc.add_paragraph()
                para.paragraph_format.space_after = Pt(4)
                run = para.add_run(left.strip())
                _set_font(run, 10.5, bold=True)
                run = para.add_run("  " + right.strip().strip("*"))
                _set_font(run, 10.5, italic=True)
                continue
            # A short line that looks like a job / degree title,
            # followed by more detail — make it bold.
            if len(line) < 90 and i < len(sec_lines) and sec_lines[i].strip():
                _add_text(doc, line.strip("*"), size=10.5, bold=True,
                          space_after=4)
                continue
            # Plain paragraph, or a long line.
            # Lines wrapped in *...* are italic.
            if line.startswith("*") and line.endswith("*") and len(line) > 2:
                _add_text(doc, line.strip("*"), size=10.5, italic=True,
                          space_after=4)
            else:
                _add_text(doc, line.replace("**", "").strip("*"),
                          size=10.5, space_after=4)

    # If we could not parse any sections at all, fall back to
    # plain paragraphs so nothing is lost — same as the PDF.
    if not sections and not header_lines:
        for line in cv_only.splitlines():
            if line.strip():
                _add_text(doc, line.strip(), size=10.5, space_after=4)

    doc.save(output_path)
    return output_path
