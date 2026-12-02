import io
import html as html_lib
from typing import Tuple, List
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

from reportlab.lib.pagesizes import A4, LETTER
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as pdf_canvas
from reportlab.platypus import (
    Frame,
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.schemas.resume import ResumeDataSchema
from app.services.template_styles import get_template_style


# =====================================================================
# COLOR & FORMATTING HELPERS
# =====================================================================
def _parse_hex_rgb(hex_color: str) -> Tuple[int, int, int]:
    """Convert #RRGGBB or #RGB hex string to (r, g, b) integers."""
    cleaned = (hex_color or "#2563eb").strip().lstrip("#")
    if len(cleaned) == 3:
        cleaned = "".join(c * 2 for c in cleaned)
    if len(cleaned) != 6:
        return (37, 99, 235)
    try:
        return (int(cleaned[0:2], 16), int(cleaned[2:4], 16), int(cleaned[4:6], 16))
    except ValueError:
        return (37, 99, 235)


def _normalize_hex(hex_color: str) -> str:
    r, g, b = _parse_hex_rgb(hex_color)
    return f"#{r:02x}{g:02x}{b:02x}"


def _lighten_rgb(r: int, g: int, b: int, amount: float = 0.90) -> Tuple[int, int, int]:
    factor = max(0.0, min(1.0, amount))
    return (
        int(round(r + (255 - r) * factor)),
        int(round(g + (255 - g) * factor)),
        int(round(b + (255 - b) * factor)),
    )


def _darken_rgb(r: int, g: int, b: int, amount: float = 0.25) -> Tuple[int, int, int]:
    factor = max(0.0, min(1.0, 1.0 - amount))
    return (int(round(r * factor)), int(round(g * factor)), int(round(b * factor)))


def _rgb_to_hex(r: int, g: int, b: int, with_hash: bool = True) -> str:
    code = f"{r:02x}{g:02x}{b:02x}"
    return f"#{code}" if with_hash else code.upper()


def _is_light_color(r: int, g: int, b: int) -> bool:
    luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    return luminance > 0.64


def _dark_banner_accent_rgb(r: int, g: int, b: int) -> Tuple[int, int, int]:
    luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    if luminance < 0.42:
        return _lighten_rgb(r, g, b, 0.58)
    return (r, g, b)


def _readable_accent_on_white_rgb(r: int, g: int, b: int) -> Tuple[int, int, int]:
    """Ensure accent text drawn on white/tinted paper meets readable contrast."""
    luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    if luminance <= 0.58:
        return (r, g, b)
    factor = max(0.25, min(0.85, 0.42 / luminance))
    return (
        int(round(r * factor)),
        int(round(g * factor)),
        int(round(b * factor)),
    )


def _set_paragraph_shading(paragraph, fill_hex_no_hash: str):
    pPr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill_hex_no_hash.lstrip("#").upper())
    pPr.append(shd)


def _set_cell_shading(cell, fill_hex_no_hash: str):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill_hex_no_hash.lstrip("#").upper())
    tcPr.append(shd)


def _set_cell_margins(cell, top: int = 120, bottom: int = 120, left: int = 160, right: int = 160):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def _set_cell_borders(cell, **sides):
    """Set individual borders on a Word table cell. E.g. left=('single', '24', '2563EB')."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        b = OxmlElement(f"w:{side}")
        if side in sides and sides[side]:
            val, sz, color_hex = sides[side]
            b.set(qn("w:val"), val)
            b.set(qn("w:sz"), sz)
            b.set(qn("w:space"), "0")
            b.set(qn("w:color"), color_hex.lstrip("#").upper())
        else:
            b.set(qn("w:val"), "none")
        tcBorders.append(b)
    tcPr.append(tcBorders)


def _add_docx_paragraph_borders(
    paragraph,
    bottom_color: str = None,
    top_color: str = None,
    left_color: str = None,
    sz: str = "8",
    left_sz: str = "24",
):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    if top_color:
        top = OxmlElement("w:top")
        top.set(qn("w:val"), "single")
        top.set(qn("w:sz"), sz)
        top.set(qn("w:space"), "3")
        top.set(qn("w:color"), top_color.lstrip("#").upper())
        pBdr.append(top)
    if bottom_color:
        bottom = OxmlElement("w:bottom")
        bottom.set(qn("w:val"), "single")
        bottom.set(qn("w:sz"), sz)
        bottom.set(qn("w:space"), "3")
        bottom.set(qn("w:color"), bottom_color.lstrip("#").upper())
        pBdr.append(bottom)
    if left_color:
        left = OxmlElement("w:left")
        left.set(qn("w:val"), "single")
        left.set(qn("w:sz"), left_sz)
        left.set(qn("w:space"), "8")
        left.set(qn("w:color"), left_color.lstrip("#").upper())
        pBdr.append(left)
    pPr.append(pBdr)


def _add_docx_bottom_border(paragraph, color_hex: str = "2563EB", sz: str = "8"):
    """Add a clean bottom border to a Word paragraph using OpenXML."""
    _add_docx_paragraph_borders(paragraph, bottom_color=color_hex, sz=sz)


def _remove_table_borders(table):
    """Remove all visible borders from a Word table for clean alignment."""
    tblPr = table._tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for border_name in ("top", "left", "bottom", "right", "insideH", "insideV"):
        border = OxmlElement(f"w:{border_name}")
        border.set(qn("w:val"), "none")
        borders.append(border)
    tblPr.append(borders)


def _split_bullets(description: str) -> List[str]:
    if not description:
        return []
    lines = []
    for raw in description.splitlines():
        cleaned = raw.strip().lstrip("•-*–— ").strip()
        if cleaned:
            lines.append(cleaned)
    return lines


def _format_date_range(start_date: str, end_date: str, is_current: bool) -> str:
    start = (start_date or "").strip()
    end = "Present" if is_current else (end_date or "").strip()
    if start and end:
        return f"{start} – {end}"
    return start or end


def _safe_xml(text: str) -> str:
    """Escape text for ReportLab Paragraph XML."""
    return html_lib.escape(text or "")


def _contact_items(contact) -> List[str]:
    location = ", ".join(filter(None, [contact.city, contact.country]))
    raw = [
        contact.email,
        contact.phone,
        location,
        contact.linkedin,
        contact.github,
        contact.website,
    ]
    return [p.strip() for p in raw if p and p.strip()]


# =====================================================================
# 1. MICROSOFT WORD (.DOCX) GENERATOR — Supports all 54 templates
# =====================================================================
def generate_docx(
    data: ResumeDataSchema,
    template_id: str = "modern",
    accent_color: str = "#2563eb",
    font_family: str = "Calibri",
    paper_size: str = "A4",
) -> bytes:
    style = get_template_style(template_id)
    doc = Document()

    norm_hex = _normalize_hex(accent_color)
    r, g, b = _parse_hex_rgb(norm_hex)
    rr, rg, rb = _readable_accent_on_white_rgb(r, g, b)
    tr, tg, tb = _lighten_rgb(rr, rg, rb, 0.90)
    br, bg_c, bb = _lighten_rgb(rr, rg, rb, 0.72)
    dbr, dbg, dbb = _dark_banner_accent_rgb(r, g, b)

    accent_hex_upper = _rgb_to_hex(r, g, b, with_hash=False)
    readable_hex_upper = _rgb_to_hex(rr, rg, rb, with_hash=False)
    tint_hex_upper = _rgb_to_hex(tr, tg, tb, with_hash=False)
    border_hex_upper = _rgb_to_hex(br, bg_c, bb, with_hash=False)
    light_contrast = not _is_light_color(r, g, b)

    accent_rgb = RGBColor(rr, rg, rb)
    dark_banner_accent_rgb = RGBColor(dbr, dbg, dbb)
    contrast_rgb = RGBColor(255, 255, 255) if light_contrast else RGBColor(15, 23, 42)
    contrast_muted_rgb = RGBColor(226, 232, 240) if light_contrast else RGBColor(51, 65, 85)
    dark_rgb = RGBColor(15, 23, 42)
    text_rgb = RGBColor(51, 65, 85)
    muted_rgb = RGBColor(100, 116, 139)

    section = doc.sections[0]
    if paper_size.upper() == "LETTER":
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
        content_width_in = 7.3
    else:
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)
        content_width_in = 7.07

    section.top_margin = Inches(0.55)
    section.bottom_margin = Inches(0.55)
    section.left_margin = Inches(0.6)
    section.right_margin = Inches(0.6)

    font_group = style["font_group"]
    if font_group == "serif":
        word_font = "Georgia"
    elif font_group == "mono":
        word_font = "Consolas"
    else:
        word_font = (
            font_family
            if font_family in ("Arial", "Calibri", "Georgia", "Verdana", "Times New Roman")
            else "Calibri"
        )

    normal_style = doc.styles["Normal"]
    normal_style.font.name = word_font
    normal_style.font.size = Pt(9.8)
    normal_style.font.color.rgb = dark_rgb

    contact = data.contact
    contact_list = _contact_items(contact)
    contact_line = "  |  ".join(contact_list)

    header_style = style["header_style"]
    heading_style = style["heading_style"]
    layout = style["layout"]
    sidebar_dark = bool(style.get("sidebar_dark", False))

    def add_heading(container, title: str, on_dark: bool = False):
        p = container.add_paragraph()
        p.paragraph_format.space_before = Pt(9)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True

        label = f"// {title.upper().replace(' ', '_')}" if (heading_style == "mono" and not on_dark) else title.upper()
        run = p.add_run(label)
        run.bold = True
        run.font.size = Pt(10)
        run.font.name = word_font

        if on_dark:
            run.font.color.rgb = contrast_rgb
            _add_docx_paragraph_borders(p, bottom_color="CBD5E1" if light_contrast else "64748B", sz="4")
            return

        if heading_style == "badge":
            run.font.color.rgb = contrast_rgb
            _set_paragraph_shading(p, accent_hex_upper)
        elif heading_style == "shaded":
            run.font.color.rgb = accent_rgb
            _set_paragraph_shading(p, tint_hex_upper)
            _add_docx_paragraph_borders(p, left_color=readable_hex_upper, left_sz="18")
        elif heading_style == "double_rule":
            run.font.color.rgb = accent_rgb
            _add_docx_paragraph_borders(p, top_color=border_hex_upper, bottom_color=border_hex_upper, sz="6")
        elif heading_style == "minimal":
            run.font.color.rgb = accent_rgb
        elif heading_style == "mono":
            run.font.color.rgb = accent_rgb
            _add_docx_paragraph_borders(p, bottom_color="CBD5E1", sz="4")
        else:  # underline
            run.font.color.rgb = accent_rgb
            _add_docx_paragraph_borders(p, bottom_color=readable_hex_upper, sz="6")

    def add_header_block(container, hide_contact: bool = False, width_in: float = content_width_in):
        is_centered = header_style == "centered"

        if header_style in ("banner_solid", "banner_dark", "boxed"):
            tbl = container.add_table(rows=1, cols=1)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            _remove_table_borders(tbl)
            tbl.autofit = False
            cell = tbl.cell(0, 0)
            cell.width = Inches(width_in)
            _set_cell_margins(cell, top=160, bottom=160, left=200, right=200)

            if header_style == "banner_dark":
                _set_cell_shading(cell, "0F172A")
                _set_cell_borders(cell, bottom=("single", "24", accent_hex_upper))
                name_col = RGBColor(255, 255, 255)
                title_col = dark_banner_accent_rgb
                meta_col = RGBColor(203, 213, 225)
            elif header_style == "banner_solid":
                _set_cell_shading(cell, accent_hex_upper)
                name_col = contrast_rgb
                title_col = contrast_muted_rgb
                meta_col = contrast_muted_rgb
            else:  # boxed
                _set_cell_shading(cell, tint_hex_upper)
                _set_cell_borders(
                    cell,
                    top=("single", "8", border_hex_upper),
                    bottom=("single", "8", border_hex_upper),
                    left=("single", "8", border_hex_upper),
                    right=("single", "8", border_hex_upper),
                )
                name_col = dark_rgb
                title_col = accent_rgb
                meta_col = muted_rgb

            p1 = cell.paragraphs[0]
            p1.paragraph_format.space_before = Pt(0)
            p1.paragraph_format.space_after = Pt(2)
            r_name = p1.add_run(contact.full_name or "Your Full Name")
            r_name.bold = True
            r_name.font.size = Pt(20)
            r_name.font.name = word_font
            r_name.font.color.rgb = name_col

            if contact.job_title:
                p2 = cell.add_paragraph()
                p2.paragraph_format.space_before = Pt(0)
                p2.paragraph_format.space_after = Pt(3 if not hide_contact else 0)
                r_title = p2.add_run(contact.job_title)
                r_title.bold = True
                r_title.font.size = Pt(11.5)
                r_title.font.name = word_font
                r_title.font.color.rgb = title_col

            if not hide_contact and contact_line:
                p3 = cell.add_paragraph()
                p3.paragraph_format.space_before = Pt(2)
                p3.paragraph_format.space_after = Pt(0)
                r_c = p3.add_run(contact_line)
                r_c.font.size = Pt(8.8)
                r_c.font.name = word_font
                r_c.font.color.rgb = meta_col
            return

        # Standard, Centered, or Left-Bar header
        name_p = container.add_paragraph()
        name_p.paragraph_format.space_before = Pt(0)
        name_p.paragraph_format.space_after = Pt(2)
        if is_centered:
            name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if header_style == "left_bar":
            _add_docx_paragraph_borders(name_p, left_color=accent_hex_upper, left_sz="24")
        name_run = name_p.add_run(contact.full_name or "Your Full Name")
        name_run.bold = True
        name_run.font.size = Pt(21)
        name_run.font.name = word_font
        name_run.font.color.rgb = dark_rgb

        if contact.job_title:
            title_p = container.add_paragraph()
            title_p.paragraph_format.space_before = Pt(0)
            title_p.paragraph_format.space_after = Pt(4)
            if is_centered:
                title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            if header_style == "left_bar":
                _add_docx_paragraph_borders(title_p, left_color=accent_hex_upper, left_sz="24")
            title_run = title_p.add_run(contact.job_title)
            title_run.bold = True
            title_run.font.size = Pt(11.5)
            title_run.font.name = word_font
            title_run.font.color.rgb = accent_rgb

        if not hide_contact and contact_line:
            c_p = container.add_paragraph()
            c_p.paragraph_format.space_before = Pt(0)
            c_p.paragraph_format.space_after = Pt(8)
            if is_centered:
                c_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            if header_style == "left_bar":
                _add_docx_paragraph_borders(c_p, left_color=accent_hex_upper, left_sz="24")
            else:
                _add_docx_bottom_border(c_p, accent_hex_upper, sz="12")
            c_run = c_p.add_run(contact_line)
            c_run.font.size = Pt(8.8)
            c_run.font.name = word_font
            c_run.font.color.rgb = muted_rgb
        elif hide_contact and header_style != "left_bar":
            _add_docx_bottom_border(name_p if not contact.job_title else title_p, accent_hex_upper, sz="10")

    def add_experience_items(container, col_width_in: float):
        for exp in data.experience:
            tbl = container.add_table(rows=1, cols=2)
            _remove_table_borders(tbl)
            tbl.autofit = False
            left_w = col_width_in * 0.72
            right_w = col_width_in * 0.28
            tbl.columns[0].width = Inches(left_w)
            tbl.columns[1].width = Inches(right_w)

            lp = tbl.cell(0, 0).paragraphs[0]
            lp.paragraph_format.space_before = Pt(4)
            lp.paragraph_format.space_after = Pt(1)
            r_pos = lp.add_run(exp.position or "Role")
            r_pos.bold = True
            r_pos.font.size = Pt(10.2)
            r_pos.font.name = word_font
            r_pos.font.color.rgb = dark_rgb
            if exp.company:
                r_comp = lp.add_run(f"  —  {exp.company}")
                r_comp.italic = True
                r_comp.font.size = Pt(9.6)
                r_comp.font.name = word_font
                r_comp.font.color.rgb = muted_rgb

            rp = tbl.cell(0, 1).paragraphs[0]
            rp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            rp.paragraph_format.space_before = Pt(4)
            rp.paragraph_format.space_after = Pt(1)
            date_str = _format_date_range(exp.start_date, exp.end_date, exp.is_current)
            r_date = rp.add_run(date_str)
            r_date.font.size = Pt(8.8)
            r_date.font.name = word_font
            r_date.font.color.rgb = muted_rgb

            if exp.city:
                loc_p = container.add_paragraph()
                loc_p.paragraph_format.space_before = Pt(0)
                loc_p.paragraph_format.space_after = Pt(2)
                r_loc = loc_p.add_run(exp.city)
                r_loc.font.size = Pt(8.5)
                r_loc.font.name = word_font
                r_loc.font.color.rgb = muted_rgb

            for b_text in _split_bullets(exp.description):
                bp = container.add_paragraph()
                bp.paragraph_format.left_indent = Inches(0.18)
                bp.paragraph_format.first_line_indent = Inches(-0.12)
                bp.paragraph_format.space_before = Pt(1)
                bp.paragraph_format.space_after = Pt(2)
                bp.paragraph_format.line_spacing = 1.15
                br = bp.add_run(f"•  {b_text}")
                br.font.size = Pt(9.3)
                br.font.name = word_font
                br.font.color.rgb = text_rgb

    def add_projects_items(container):
        for proj in data.projects:
            p = container.add_paragraph()
            p.paragraph_format.space_before = Pt(3)
            p.paragraph_format.space_after = Pt(2)
            r_title = p.add_run(proj.title or "Project")
            r_title.bold = True
            r_title.font.size = Pt(9.8)
            r_title.font.name = word_font
            r_title.font.color.rgb = dark_rgb
            if proj.link:
                r_link = p.add_run(f"  ({proj.link})")
                r_link.font.size = Pt(8.5)
                r_link.font.name = word_font
                r_link.font.color.rgb = accent_rgb
            if proj.description:
                r_desc = p.add_run(f"\n{proj.description}")
                r_desc.font.size = Pt(9.2)
                r_desc.font.name = word_font
                r_desc.font.color.rgb = text_rgb

    if layout in ("sidebar_left", "sidebar_right"):
        # Authentic 2-column editable Word layout
        sidebar_w = content_width_in * 0.33
        main_w = content_width_in * 0.67
        outer = doc.add_table(rows=1, cols=2)
        outer.alignment = WD_TABLE_ALIGNMENT.CENTER
        _remove_table_borders(outer)
        outer.autofit = False

        is_right = layout == "sidebar_right"
        sidebar_idx = 1 if is_right else 0
        main_idx = 0 if is_right else 1

        outer.columns[sidebar_idx].width = Inches(sidebar_w)
        outer.columns[main_idx].width = Inches(main_w)

        s_cell = outer.cell(0, sidebar_idx)
        m_cell = outer.cell(0, main_idx)
        s_cell.width = Inches(sidebar_w)
        m_cell.width = Inches(main_w)

        _set_cell_margins(s_cell, top=180, bottom=180, left=160, right=160)
        _set_cell_margins(m_cell, top=140, bottom=140, left=200 if not is_right else 120, right=120 if not is_right else 200)

        if sidebar_dark:
            _set_cell_shading(s_cell, accent_hex_upper)
        else:
            _set_cell_shading(s_cell, tint_hex_upper)
            if is_right:
                _set_cell_borders(s_cell, left=("single", "6", border_hex_upper))
            else:
                _set_cell_borders(s_cell, right=("single", "6", border_hex_upper))

        s_primary = contrast_rgb if sidebar_dark else dark_rgb
        s_secondary = contrast_muted_rgb if sidebar_dark else text_rgb

        # Remove initial empty default paragraph inside sidebar cell after adding content
        s_initial_p = s_cell.paragraphs[0]._element

        # Sidebar: Contact
        add_heading(s_cell, "Contact", on_dark=sidebar_dark)
        for item in contact_list:
            cp = s_cell.add_paragraph()
            cp.paragraph_format.space_before = Pt(1)
            cp.paragraph_format.space_after = Pt(2)
            cr = cp.add_run(item)
            cr.font.size = Pt(8.6)
            cr.font.name = word_font
            cr.font.color.rgb = s_secondary

        # Sidebar: Skills
        if data.skills:
            add_heading(s_cell, "Skills", on_dark=sidebar_dark)
            for s in data.skills:
                if not s.name:
                    continue
                sp = s_cell.add_paragraph()
                sp.paragraph_format.space_before = Pt(1)
                sp.paragraph_format.space_after = Pt(2)
                sr = sp.add_run(f"• {s.name}")
                sr.font.size = Pt(8.8)
                sr.font.name = word_font
                sr.font.color.rgb = s_primary
                if s.level:
                    sl = sp.add_run(f" ({s.level})")
                    sl.font.size = Pt(8)
                    sl.font.name = word_font
                    sl.font.color.rgb = s_secondary

        # Sidebar: Education
        if data.education:
            add_heading(s_cell, "Education", on_dark=sidebar_dark)
            for edu in data.education:
                ep = s_cell.add_paragraph()
                ep.paragraph_format.space_before = Pt(2)
                ep.paragraph_format.space_after = Pt(4)
                deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
                er1 = ep.add_run(deg or "Degree")
                er1.bold = True
                er1.font.size = Pt(9)
                er1.font.name = word_font
                er1.font.color.rgb = s_primary
                if edu.institution:
                    er2 = ep.add_run(f"\n{edu.institution}")
                    er2.font.size = Pt(8.5)
                    er2.font.name = word_font
                    er2.font.color.rgb = s_secondary
                meta = " | ".join([x for x in [edu.graduation_date, f"GPA: {edu.gpa}" if edu.gpa else ""] if x])
                if meta:
                    er3 = ep.add_run(f"\n{meta}")
                    er3.font.size = Pt(8.2)
                    er3.font.name = word_font
                    er3.font.color.rgb = s_secondary

        # Sidebar: Certifications & Languages
        if data.certifications:
            add_heading(s_cell, "Certifications", on_dark=sidebar_dark)
            for cert in data.certifications:
                cp = s_cell.add_paragraph()
                cp.paragraph_format.space_before = Pt(1)
                cp.paragraph_format.space_after = Pt(2)
                cr = cp.add_run(f"• {cert}")
                cr.font.size = Pt(8.5)
                cr.font.name = word_font
                cr.font.color.rgb = s_secondary

        if data.languages:
            add_heading(s_cell, "Languages", on_dark=sidebar_dark)
            lp = s_cell.add_paragraph()
            lp.paragraph_format.space_before = Pt(1)
            lp.paragraph_format.space_after = Pt(2)
            lr = lp.add_run(" • ".join(data.languages))
            lr.font.size = Pt(8.6)
            lr.font.name = word_font
            lr.font.color.rgb = s_secondary

        if len(s_cell.paragraphs) > 1 and s_initial_p.getparent() is not None:
            s_initial_p.getparent().remove(s_initial_p)

        # Main Column
        m_initial_p = m_cell.paragraphs[0]._element
        add_header_block(m_cell, hide_contact=True, width_in=main_w - 0.35)

        if data.summary and data.summary.strip():
            add_heading(m_cell, "Professional Summary")
            p = m_cell.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.line_spacing = 1.15
            run = p.add_run(data.summary.strip())
            run.font.size = Pt(9.5)
            run.font.name = word_font
            run.font.color.rgb = text_rgb

        if data.experience:
            add_heading(m_cell, "Work Experience")
            add_experience_items(m_cell, main_w - 0.35)

        if data.projects:
            add_heading(m_cell, "Key Projects")
            add_projects_items(m_cell)

        # Remove leading empty paragraph in main cell only when another paragraph exists (Word requires >=1 <w:p> per cell)
        if len(m_cell.paragraphs) > 1 and m_initial_p.getparent() is not None:
            m_initial_p.getparent().remove(m_initial_p)

    else:
        # Single-column & Split-header Word layouts
        add_header_block(doc, hide_contact=False, width_in=content_width_in)

        if data.summary and data.summary.strip():
            add_heading(doc, "Professional Summary")
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.line_spacing = 1.15
            run = p.add_run(data.summary.strip())
            run.font.size = Pt(9.6)
            run.font.name = word_font
            run.font.color.rgb = text_rgb

        if data.experience:
            add_heading(doc, "Work Experience")
            add_experience_items(doc, content_width_in)

        if data.skills:
            add_heading(doc, "Skills & Expertise")
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(4)
            skills_text = "  •  ".join([s.name for s in data.skills if s.name])
            run = p.add_run(skills_text)
            run.font.size = Pt(9.6)
            run.font.name = word_font
            run.font.color.rgb = text_rgb

        if data.education:
            add_heading(doc, "Education")
            for edu in data.education:
                tbl = doc.add_table(rows=1, cols=2)
                _remove_table_borders(tbl)
                tbl.autofit = False
                tbl.columns[0].width = Inches(content_width_in * 0.72)
                tbl.columns[1].width = Inches(content_width_in * 0.28)

                lp = tbl.cell(0, 0).paragraphs[0]
                lp.paragraph_format.space_before = Pt(3)
                lp.paragraph_format.space_after = Pt(1)
                deg_str = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
                r1 = lp.add_run(deg_str or "Degree")
                r1.bold = True
                r1.font.size = Pt(9.8)
                r1.font.name = word_font
                if edu.institution:
                    r2 = lp.add_run(f"\n{edu.institution}")
                    r2.font.size = Pt(9.2)
                    r2.font.name = word_font
                    r2.font.color.rgb = muted_rgb

                rp = tbl.cell(0, 1).paragraphs[0]
                rp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
                rp.paragraph_format.space_before = Pt(3)
                rp.paragraph_format.space_after = Pt(1)
                right_text = edu.graduation_date or ""
                if edu.gpa:
                    right_text = f"{right_text}\nGPA: {edu.gpa}".strip()
                r3 = rp.add_run(right_text)
                r3.font.size = Pt(8.8)
                r3.font.name = word_font
                r3.font.color.rgb = muted_rgb

        if data.projects:
            add_heading(doc, "Key Projects")
            add_projects_items(doc)

        if data.certifications:
            add_heading(doc, "Certifications")
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(3)
            run = p.add_run("  •  ".join(data.certifications))
            run.font.size = Pt(9.4)
            run.font.name = word_font

        if data.languages:
            add_heading(doc, "Languages")
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(3)
            run = p.add_run("  •  ".join(data.languages))
            run.font.size = Pt(9.4)
            run.font.name = word_font

    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.getvalue()


# =====================================================================
# 2. DIRECT VECTOR PDF (.PDF) GENERATOR (ReportLab) — Supports all 54 templates
# =====================================================================
def generate_pdf(
    data: ResumeDataSchema,
    template_id: str = "modern",
    accent_color: str = "#2563eb",
    font_family: str = "Helvetica",
    paper_size: str = "A4",
) -> bytes:
    style = get_template_style(template_id)
    buf = io.BytesIO()
    page_dims = LETTER if paper_size.upper() == "LETTER" else A4
    page_w, page_h = page_dims

    norm_hex = _normalize_hex(accent_color)
    r, g, b = _parse_hex_rgb(norm_hex)
    rr, rg, rb = _readable_accent_on_white_rgb(r, g, b)
    tr, tg, tb = _lighten_rgb(rr, rg, rb, 0.91)
    br, bg_c, bb = _lighten_rgb(rr, rg, rb, 0.70)
    dbr, dbg, dbb = _dark_banner_accent_rgb(r, g, b)

    readable_hex = _rgb_to_hex(rr, rg, rb)
    accent_rl = colors.Color(r / 255.0, g / 255.0, b / 255.0)
    readable_rl = colors.Color(rr / 255.0, rg / 255.0, rb / 255.0)
    tint_rl = colors.Color(tr / 255.0, tg / 255.0, tb / 255.0)
    border_rl = colors.Color(br / 255.0, bg_c / 255.0, bb / 255.0)
    dark_banner_accent_rl = colors.Color(dbr / 255.0, dbg / 255.0, dbb / 255.0)
    light_contrast = not _is_light_color(r, g, b)
    contrast_rl = colors.white if light_contrast else colors.HexColor("#0f172a")
    contrast_muted_rl = colors.HexColor("#e2e8f0") if light_contrast else colors.HexColor("#334155")

    dark_rl = colors.HexColor("#0f172a")
    text_rl = colors.HexColor("#334155")
    muted_rl = colors.HexColor("#64748b")

    font_group = style["font_group"]
    if font_group == "serif":
        base_font, bold_font, italic_font = "Times-Roman", "Times-Bold", "Times-Italic"
    elif font_group == "mono":
        base_font, bold_font, italic_font = "Courier", "Courier-Bold", "Courier-Oblique"
    else:
        base_font, bold_font, italic_font = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"

    header_style = style["header_style"]
    heading_style = style["heading_style"]
    layout = style["layout"]
    sidebar_dark = bool(style.get("sidebar_dark", False))

    styles = getSampleStyleSheet()
    align_header = 1 if header_style == "centered" else 0

    body_style = ParagraphStyle(
        "CVBody",
        parent=styles["Normal"],
        fontName=base_font,
        fontSize=9.1,
        leading=13.2,
        textColor=text_rl,
        spaceAfter=3,
    )
    bullet_style = ParagraphStyle(
        "CVBullet",
        parent=body_style,
        leftIndent=11,
        firstLineIndent=-7,
        spaceAfter=2,
    )
    role_style = ParagraphStyle(
        "CVRole",
        parent=styles["Normal"],
        fontName=bold_font,
        fontSize=9.8,
        leading=12.8,
        textColor=dark_rl,
    )
    meta_style = ParagraphStyle(
        "CVMeta",
        parent=styles["Normal"],
        fontName=italic_font,
        fontSize=8.7,
        leading=11.5,
        textColor=muted_rl,
    )
    date_style = ParagraphStyle(
        "CVDate",
        parent=styles["Normal"],
        fontName=base_font,
        fontSize=8.5,
        leading=11.5,
        textColor=muted_rl,
        alignment=2,
    )

    contact = data.contact
    contact_list = _contact_items(contact)
    contact_str = "  |  ".join([_safe_xml(p) for p in contact_list])

    def build_heading_flowables(label: str, width: float, on_dark: bool = False) -> List:
        out = []
        txt = f"// {label.upper().replace(' ', '_')}" if (heading_style == "mono" and not on_dark) else label.upper()

        if on_dark:
            st = ParagraphStyle(
                "CVHeadDark",
                parent=styles["Normal"],
                fontName=bold_font,
                fontSize=9.2,
                leading=12.5,
                textColor=contrast_rl,
                spaceBefore=8,
                spaceAfter=2,
            )
            out.append(Paragraph(_safe_xml(txt), st))
            out.append(HRFlowable(width="100%", thickness=0.6, color=contrast_muted_rl, spaceAfter=4))
            return out

        if heading_style == "badge":
            st = ParagraphStyle(
                "CVHeadBadge",
                parent=styles["Normal"],
                fontName=bold_font,
                fontSize=9.2,
                leading=12,
                textColor=contrast_rl,
            )
            tbl = Table([[Paragraph(_safe_xml(txt), st)]], colWidths=[width])
            tbl.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), accent_rl),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]))
            out.append(Spacer(1, 8))
            out.append(tbl)
            out.append(Spacer(1, 4))
            return out

        if heading_style == "shaded":
            st = ParagraphStyle(
                "CVHeadShaded",
                parent=styles["Normal"],
                fontName=bold_font,
                fontSize=9.3,
                leading=12,
                textColor=readable_rl,
            )
            tbl = Table([[Paragraph(_safe_xml(txt), st)]], colWidths=[width])
            tbl.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), tint_rl),
                ("LINEBEFORE", (0, 0), (0, -1), 2.5, readable_rl),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]))
            out.append(Spacer(1, 8))
            out.append(tbl)
            out.append(Spacer(1, 4))
            return out

        st = ParagraphStyle(
            "CVHeadStd",
            parent=styles["Normal"],
            fontName=bold_font,
            fontSize=9.5,
            leading=13,
            textColor=readable_rl,
            spaceBefore=9,
            spaceAfter=2,
        )
        if heading_style == "double_rule":
            out.append(Spacer(1, 8))
            out.append(HRFlowable(width="100%", thickness=0.6, color=border_rl, spaceAfter=2))
            st_dr = ParagraphStyle("CVHeadDR", parent=st, spaceBefore=0, spaceAfter=2)
            out.append(Paragraph(_safe_xml(txt), st_dr))
            out.append(HRFlowable(width="100%", thickness=0.6, color=border_rl, spaceAfter=5))
            return out

        out.append(Paragraph(_safe_xml(txt), st))
        if heading_style == "minimal":
            out.append(Spacer(1, 2))
        else:
            rule_color = colors.HexColor("#cbd5e1") if heading_style == "mono" else border_rl
            out.append(HRFlowable(width="100%", thickness=0.7, color=rule_color, spaceAfter=5))
        return out

    def build_header_flowables(width: float, hide_contact: bool = False) -> List:
        out = []
        name_text = _safe_xml(contact.full_name or "Your Full Name")
        title_text = _safe_xml(contact.job_title or "")

        if header_style in ("banner_solid", "banner_dark", "boxed"):
            if header_style == "banner_dark":
                bg_col = dark_rl
                name_col = colors.white
                title_col = dark_banner_accent_rl
                meta_col = colors.HexColor("#cbd5e1")
                t_style = [
                    ("BACKGROUND", (0, 0), (-1, -1), bg_col),
                    ("LINEBELOW", (0, -1), (-1, -1), 3, accent_rl),
                ]
            elif header_style == "banner_solid":
                bg_col = accent_rl
                name_col = contrast_rl
                title_col = contrast_muted_rl
                meta_col = contrast_muted_rl
                t_style = [("BACKGROUND", (0, 0), (-1, -1), bg_col)]
            else:  # boxed
                bg_col = tint_rl
                name_col = dark_rl
                title_col = readable_rl
                meta_col = muted_rl
                t_style = [
                    ("BACKGROUND", (0, 0), (-1, -1), bg_col),
                    ("BOX", (0, 0), (-1, -1), 1.0, border_rl),
                ]

            n_st = ParagraphStyle("HdrName", parent=styles["Normal"], fontName=bold_font, fontSize=18 if hide_contact else 20, leading=22, textColor=name_col, spaceAfter=2)
            t_st = ParagraphStyle("HdrTitle", parent=styles["Normal"], fontName=bold_font, fontSize=10.8, leading=14, textColor=title_col, spaceAfter=3)
            c_st = ParagraphStyle("HdrContact", parent=styles["Normal"], fontName=base_font, fontSize=8.4, leading=11.5, textColor=meta_col)

            rows = [[Paragraph(name_text, n_st)]]
            if title_text:
                rows.append([Paragraph(title_text, t_st)])
            if not hide_contact and contact_str:
                rows.append([Paragraph(contact_str, c_st)])

            banner = Table(rows, colWidths=[width])
            banner.setStyle(TableStyle(t_style + [
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                ("TOPPADDING", (0, 0), (0, 0), 11),
                ("TOPPADDING", (0, 1), (-1, -1), 1),
                ("BOTTOMPADDING", (0, 0), (-1, -2), 1),
                ("BOTTOMPADDING", (0, -1), (-1, -1), 10),
            ]))
            out.append(banner)
            out.append(Spacer(1, 6))
            return out

        if header_style == "left_bar":
            n_st = ParagraphStyle("HdrLBName", parent=styles["Normal"], fontName=bold_font, fontSize=18 if hide_contact else 20, leading=22, textColor=dark_rl, spaceAfter=2)
            t_st = ParagraphStyle("HdrLBTitle", parent=styles["Normal"], fontName=bold_font, fontSize=11, leading=14, textColor=readable_rl, spaceAfter=2)
            c_st = ParagraphStyle("HdrLBContact", parent=styles["Normal"], fontName=base_font, fontSize=8.5, leading=11.5, textColor=muted_rl)

            rows = [[Paragraph(name_text, n_st)]]
            if title_text:
                rows.append([Paragraph(title_text, t_st)])
            if not hide_contact and contact_str:
                rows.append([Paragraph(contact_str, c_st)])
            tbl = Table(rows, colWidths=[width])
            tbl.setStyle(TableStyle([
                ("LINEBEFORE", (0, 0), (0, -1), 3.5, accent_rl),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 1),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
            ]))
            out.append(tbl)
            out.append(Spacer(1, 6))
            return out

        # Standard / Centered
        n_st = ParagraphStyle("HdrStdName", parent=styles["Normal"], fontName=bold_font, fontSize=18 if hide_contact else 20, leading=23, textColor=dark_rl, alignment=align_header, spaceAfter=2)
        t_st = ParagraphStyle("HdrStdTitle", parent=styles["Normal"], fontName=bold_font, fontSize=11, leading=14, textColor=readable_rl, alignment=align_header, spaceAfter=3)
        c_st = ParagraphStyle("HdrStdContact", parent=styles["Normal"], fontName=base_font, fontSize=8.6, leading=12, textColor=muted_rl, alignment=align_header, spaceAfter=4)

        out.append(Paragraph(name_text, n_st))
        if title_text:
            out.append(Paragraph(title_text, t_st))
        if not hide_contact and contact_str:
            out.append(Paragraph(contact_str, c_st))
        out.append(Spacer(1, 2))
        out.append(HRFlowable(width="100%", thickness=1.4, color=accent_rl, spaceAfter=5))
        return out

    def build_experience_flowables(width: float) -> List:
        out = []
        for exp in data.experience:
            date_str = _format_date_range(exp.start_date, exp.end_date, exp.is_current)
            left_html = f"<b>{_safe_xml(exp.position or 'Role')}</b>"
            if exp.company:
                left_html += f"  <font color='#64748b'>|  {_safe_xml(exp.company)}</font>"
            row = Table(
                [[Paragraph(left_html, role_style), Paragraph(_safe_xml(date_str), date_style)]],
                colWidths=[width * 0.72, width * 0.28],
            )
            row.setStyle(TableStyle([
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]))
            out.append(row)
            if exp.city:
                out.append(Paragraph(_safe_xml(exp.city), meta_style))
            for b_text in _split_bullets(exp.description):
                out.append(Paragraph(f"•  {_safe_xml(b_text)}", bullet_style))
            out.append(Spacer(1, 4))
        return out

    def build_projects_flowables() -> List:
        out = []
        for proj in data.projects:
            p_html = f"<b>{_safe_xml(proj.title or 'Project')}</b>"
            if proj.link:
                p_html += f"  <font color='{readable_hex}' size='8.3'>({_safe_xml(proj.link)})</font>"
            if proj.description:
                p_html += f"<br/>{_safe_xml(proj.description)}"
            out.append(Paragraph(p_html, body_style))
            out.append(Spacer(1, 2))
        return out

    if layout in ("sidebar_left", "sidebar_right"):
        # Multi-page-safe independent two-column PDF: sidebar_story and main_story
        # render into dedicated frames on every page, so sidebar overflow NEVER spills
        # into the main column or pushes the header/experience onto page 2.
        is_right = layout == "sidebar_right"
        sidebar_w = page_w * 0.31
        margin_v = 13 * mm
        margin_h = 12 * mm
        gap = 7 * mm

        if is_right:
            sidebar_x = page_w - sidebar_w
            main_x = margin_h
            main_w = page_w - sidebar_w - margin_h - gap
        else:
            sidebar_x = 0
            main_x = sidebar_w + gap
            main_w = page_w - sidebar_w - margin_h - gap

        sidebar_inner_pad = 9 * mm
        sidebar_content_w = sidebar_w - 2 * sidebar_inner_pad

        def draw_sidebar_bg(canv):
            canv.saveState()
            if sidebar_dark:
                canv.setFillColor(accent_rl)
                canv.rect(sidebar_x, 0, sidebar_w, page_h, stroke=0, fill=1)
            else:
                canv.setFillColor(tint_rl)
                canv.rect(sidebar_x, 0, sidebar_w, page_h, stroke=0, fill=1)
                canv.setStrokeColor(border_rl)
                canv.setLineWidth(0.75)
                edge_x = sidebar_x if is_right else sidebar_w
                canv.line(edge_x, 0, edge_x, page_h)
            canv.restoreState()

        s_text_col = contrast_rl if sidebar_dark else dark_rl
        s_muted_col = contrast_muted_rl if sidebar_dark else text_rl

        s_item_st = ParagraphStyle(
            "SideItem",
            parent=styles["Normal"],
            fontName=base_font,
            fontSize=8.3,
            leading=11.5,
            textColor=s_muted_col,
            spaceAfter=2,
        )
        s_bold_st = ParagraphStyle(
            "SideBold",
            parent=s_item_st,
            fontName=bold_font,
            textColor=s_text_col,
            spaceAfter=1,
        )

        sidebar_story = []
        sidebar_story.extend(build_heading_flowables("Contact", sidebar_content_w, on_dark=sidebar_dark))
        for item in contact_list:
            sidebar_story.append(Paragraph(_safe_xml(item), s_item_st))

        if data.skills:
            sidebar_story.extend(build_heading_flowables("Skills", sidebar_content_w, on_dark=sidebar_dark))
            for s in data.skills:
                if not s.name:
                    continue
                lvl = f" ({_safe_xml(s.level)})" if s.level else ""
                sidebar_story.append(Paragraph(f"• {_safe_xml(s.name)}{lvl}", s_item_st))

        if data.education:
            sidebar_story.extend(build_heading_flowables("Education", sidebar_content_w, on_dark=sidebar_dark))
            for edu in data.education:
                deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
                sidebar_story.append(Paragraph(_safe_xml(deg or "Degree"), s_bold_st))
                if edu.institution:
                    sidebar_story.append(Paragraph(_safe_xml(edu.institution), s_item_st))
                meta = " | ".join([x for x in [edu.graduation_date, f"GPA: {edu.gpa}" if edu.gpa else ""] if x])
                if meta:
                    sidebar_story.append(Paragraph(_safe_xml(meta), s_item_st))
                sidebar_story.append(Spacer(1, 3))

        if data.certifications:
            sidebar_story.extend(build_heading_flowables("Certifications", sidebar_content_w, on_dark=sidebar_dark))
            for cert in data.certifications:
                sidebar_story.append(Paragraph(f"• {_safe_xml(cert)}", s_item_st))

        if data.languages:
            sidebar_story.extend(build_heading_flowables("Languages", sidebar_content_w, on_dark=sidebar_dark))
            sidebar_story.append(Paragraph(_safe_xml(" • ".join(data.languages)), s_item_st))

        main_story = []
        main_story.extend(build_header_flowables(main_w, hide_contact=True))

        if data.summary and data.summary.strip():
            main_story.extend(build_heading_flowables("Professional Summary", main_w))
            main_story.append(Paragraph(_safe_xml(data.summary.strip()), body_style))

        if data.experience:
            main_story.extend(build_heading_flowables("Work Experience", main_w))
            main_story.extend(build_experience_flowables(main_w))

        if data.projects:
            main_story.extend(build_heading_flowables("Key Projects", main_w))
            main_story.extend(build_projects_flowables())

        canv = pdf_canvas.Canvas(buf, pagesize=page_dims)
        canv.setTitle(f"{data.contact.full_name or 'Resume'} - CV")
        canv.setAuthor(data.contact.full_name or "LiveCV Pro")

        frame_h = page_h - 2 * margin_v
        page_num = 0
        max_pages = 25
        while (sidebar_story or main_story) and page_num < max_pages:
            if page_num > 0:
                canv.showPage()
            page_num += 1
            draw_sidebar_bg(canv)

            prev_side = len(sidebar_story)
            prev_main = len(main_story)

            if sidebar_story:
                s_frame = Frame(
                    sidebar_x + sidebar_inner_pad,
                    margin_v,
                    sidebar_content_w,
                    frame_h,
                    leftPadding=0,
                    rightPadding=0,
                    topPadding=0,
                    bottomPadding=0,
                )
                s_frame.addFromList(sidebar_story, canv)

            if main_story:
                m_frame = Frame(
                    main_x,
                    margin_v,
                    main_w,
                    frame_h,
                    leftPadding=0,
                    rightPadding=0,
                    topPadding=0,
                    bottomPadding=0,
                )
                m_frame.addFromList(main_story, canv)

            # Guard against an oversized unbreakable flowable stalling pagination
            if len(sidebar_story) == prev_side and len(main_story) == prev_main:
                if sidebar_story:
                    sidebar_story.pop(0)
                if main_story:
                    main_story.pop(0)

        canv.save()
        buf.seek(0)
        return buf.getvalue()

    # Single-column and Split-header PDFs
    doc = SimpleDocTemplate(
        buf,
        pagesize=page_dims,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title=f"{data.contact.full_name or 'Resume'} - CV",
        author=data.contact.full_name or "LiveCV Pro",
    )

    story = []
    story.extend(build_header_flowables(doc.width, hide_contact=False))

    if data.summary and data.summary.strip():
        story.extend(build_heading_flowables("Professional Summary", doc.width))
        story.append(Paragraph(_safe_xml(data.summary.strip()), body_style))

    if data.experience:
        story.extend(build_heading_flowables("Work Experience", doc.width))
        story.extend(build_experience_flowables(doc.width))

    if data.skills:
        story.extend(build_heading_flowables("Skills & Expertise", doc.width))
        skills_text = "  •  ".join([_safe_xml(s.name) for s in data.skills if s.name])
        story.append(Paragraph(skills_text, body_style))

    if data.education:
        story.extend(build_heading_flowables("Education", doc.width))
        for edu in data.education:
            deg_str = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
            left_html = f"<b>{_safe_xml(deg_str or 'Degree')}</b>"
            if edu.institution:
                left_html += f"<br/><font color='#64748b' size='8.6'>{_safe_xml(edu.institution)}</font>"
            right_html = _safe_xml(edu.graduation_date or "")
            if edu.gpa:
                right_html += f"<br/>GPA: {_safe_xml(edu.gpa)}"
            row = Table(
                [[Paragraph(left_html, role_style), Paragraph(right_html, date_style)]],
                colWidths=[doc.width * 0.74, doc.width * 0.26],
            )
            row.setStyle(TableStyle([
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 2),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]))
            story.append(row)

    if data.projects:
        story.extend(build_heading_flowables("Key Projects", doc.width))
        story.extend(build_projects_flowables())

    if data.certifications:
        story.extend(build_heading_flowables("Certifications", doc.width))
        story.append(Paragraph("  •  ".join([_safe_xml(c) for c in data.certifications]), body_style))

    if data.languages:
        story.extend(build_heading_flowables("Languages", doc.width))
        story.append(Paragraph("  •  ".join([_safe_xml(l) for l in data.languages]), body_style))

    doc.build(story)
    buf.seek(0)
    return buf.getvalue()


# =====================================================================
# 3. RICH TEXT FORMAT (.RTF) GENERATOR — Supports all 54 templates
# =====================================================================
def _rtf_escape(text: str) -> str:
    if not text:
        return ""
    out = []
    for ch in text:
        if ch in ("\\", "{", "}"):
            out.append("\\" + ch)
        elif ch == "\n":
            out.append("\\line ")
        elif ord(ch) < 128:
            out.append(ch)
        else:
            out.append(f"\\u{ord(ch)}?")
    return "".join(out)


def generate_rtf(
    data: ResumeDataSchema,
    accent_color: str = "#2563eb",
    template_id: str = "modern",
) -> bytes:
    style = get_template_style(template_id)
    raw_r, raw_g, raw_b = _parse_hex_rgb(accent_color)
    r, g, b = _readable_accent_on_white_rgb(raw_r, raw_g, raw_b)
    contact = data.contact

    font_group = style["font_group"]
    if font_group == "serif":
        rtf_font = r"{\fonttbl{\f0\froman\fcharset0 Georgia;}}"
    elif font_group == "mono":
        rtf_font = r"{\fonttbl{\f0\fmodern\fcharset0 Consolas;}}"
    else:
        rtf_font = r"{\fonttbl{\f0\fswiss\fcharset0 Calibri;}}"

    align_cmd = r"\qc " if style["header_style"] == "centered" else r"\ql "
    is_mono_head = style["heading_style"] == "mono"

    parts = [
        r"{\rtf1\ansi\deff0",
        rtf_font,
        f"{{\\colortbl;\\red15\\green23\\blue42;\\red{r}\\green{g}\\blue{b};\\red100\\green116\\blue139;}}",
        r"\margl900\margr900\margt800\margb800\f0\fs20\cf1 ",
        f"\\pard{align_cmd}{{\\b\\fs38 {_rtf_escape(contact.full_name or 'Your Full Name')}}}\\par",
    ]
    if contact.job_title:
        parts.append(f"\\pard{align_cmd}{{\\b\\fs24\\cf2 {_rtf_escape(contact.job_title)}}}\\par")

    contact_line = "  |  ".join(_contact_items(contact))
    if contact_line:
        parts.append(f"\\pard{align_cmd}{{\\fs18\\cf3 {_rtf_escape(contact_line)}}}\\par\\par")

    def add_rtf_heading(title: str):
        label = f"// {title.upper().replace(' ', '_')}" if is_mono_head else title.upper()
        parts.append(f"\\pard\\ql\\sa80\\sb160{{\\b\\fs22\\cf2 {_rtf_escape(label)}}}\\par")

    if data.summary:
        add_rtf_heading("Professional Summary")
        parts.append(f"\\pard\\ql\\sa100\\fs20\\cf1 {_rtf_escape(data.summary)}\\par")

    if data.experience:
        add_rtf_heading("Work Experience")
        for exp in data.experience:
            date_str = _format_date_range(exp.start_date, exp.end_date, exp.is_current)
            parts.append(
                f"\\pard\\ql\\sa40\\sb80{{\\b\\fs21 {_rtf_escape(exp.position)}}} — {{\\i {_rtf_escape(exp.company)}}}  {{\\cf3 ({_rtf_escape(date_str)})}}\\par"
            )
            for b_text in _split_bullets(exp.description):
                parts.append(f"\\pard\\ql\\li320\\sa40\\fs19 \\bullet  {_rtf_escape(b_text)}\\par")

    if data.skills:
        add_rtf_heading("Skills & Expertise")
        parts.append(f"\\pard\\ql\\sa100\\fs20 {_rtf_escape('  •  '.join([s.name for s in data.skills if s.name]))}\\par")

    if data.education:
        add_rtf_heading("Education")
        for edu in data.education:
            deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
            parts.append(
                f"\\pard\\ql\\sa60{{\\b\\fs20 {_rtf_escape(deg)}}} — {_rtf_escape(edu.institution)} {{\\cf3 ({_rtf_escape(edu.graduation_date)})}}\\par"
            )

    if data.projects:
        add_rtf_heading("Key Projects")
        for proj in data.projects:
            parts.append(
                f"\\pard\\ql\\sa60{{\\b\\fs20 {_rtf_escape(proj.title)}}} {_rtf_escape('(' + proj.link + ')' if proj.link else '')}\\line {_rtf_escape(proj.description)}\\par"
            )

    if data.certifications:
        add_rtf_heading("Certifications")
        parts.append(f"\\pard\\ql\\sa60\\fs19 {_rtf_escape('  •  '.join(data.certifications))}\\par")

    if data.languages:
        add_rtf_heading("Languages")
        parts.append(f"\\pard\\ql\\sa60\\fs19 {_rtf_escape('  •  '.join(data.languages))}\\par")

    parts.append("}")
    return "\n".join(parts).encode("utf-8")


# =====================================================================
# 4. PLAIN TEXT (.TXT) GENERATOR (ATS Fallback)
# =====================================================================
def generate_txt(data: ResumeDataSchema) -> bytes:
    contact = data.contact
    lines = [
        "=" * 70,
        (contact.full_name or "YOUR FULL NAME").upper(),
        contact.job_title or "",
        " | ".join([p for p in [contact.email, contact.phone, ", ".join(filter(None, [contact.city, contact.country]))] if p]),
    ]
    links = " | ".join([p for p in [contact.linkedin, contact.github, contact.website] if p])
    if links:
        lines.append(links)
    lines.append("=" * 70)
    lines.append("")

    if data.summary:
        lines.extend(["PROFESSIONAL SUMMARY", "-" * 24, data.summary.strip(), ""])

    if data.experience:
        lines.extend(["WORK EXPERIENCE", "-" * 24])
        for exp in data.experience:
            date_str = _format_date_range(exp.start_date, exp.end_date, exp.is_current)
            lines.append(f"{exp.position} | {exp.company} ({date_str})")
            if exp.city:
                lines.append(f"Location: {exp.city}")
            for b_text in _split_bullets(exp.description):
                lines.append(f"  * {b_text}")
            lines.append("")

    if data.skills:
        lines.extend(["SKILLS & EXPERTISE", "-" * 24, ", ".join([s.name for s in data.skills if s.name]), ""])

    if data.education:
        lines.extend(["EDUCATION", "-" * 24])
        for edu in data.education:
            deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
            gpa_str = f" | GPA: {edu.gpa}" if edu.gpa else ""
            lines.append(f"{deg} - {edu.institution} ({edu.graduation_date}){gpa_str}")
        lines.append("")

    if data.projects:
        lines.extend(["KEY PROJECTS", "-" * 24])
        for proj in data.projects:
            lines.append(f"{proj.title} {f'({proj.link})' if proj.link else ''}".strip())
            if proj.description:
                lines.append(f"  {proj.description}")
        lines.append("")

    if data.certifications:
        lines.extend(["CERTIFICATIONS", "-" * 24, " | ".join(data.certifications), ""])

    if data.languages:
        lines.extend(["LANGUAGES", "-" * 24, " | ".join(data.languages), ""])

    return "\n".join(lines).encode("utf-8")


# =====================================================================
# 5. STANDALONE WEB RESUME (.HTML) GENERATOR — Supports all 54 templates
# =====================================================================
def generate_html(
    data: ResumeDataSchema,
    template_id: str = "modern",
    accent_color: str = "#2563eb",
    font_family: str = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
) -> bytes:
    style = get_template_style(template_id)
    c = data.contact
    esc = html_lib.escape

    norm_hex = _normalize_hex(accent_color)
    r, g, b = _parse_hex_rgb(norm_hex)
    rr, rg, rb = _readable_accent_on_white_rgb(r, g, b)
    tr, tg, tb = _lighten_rgb(rr, rg, rb, 0.91)
    br, bg_c, bb = _lighten_rgb(rr, rg, rb, 0.72)
    dr, dg, db = _darken_rgb(r, g, b, 0.22)
    dbr, dbg, dbb = _dark_banner_accent_rgb(r, g, b)

    readable_hex = _rgb_to_hex(rr, rg, rb)
    tint_hex = _rgb_to_hex(tr, tg, tb)
    border_hex = _rgb_to_hex(br, bg_c, bb)
    dark_hex = _rgb_to_hex(dr, dg, db)
    dark_banner_accent = _rgb_to_hex(dbr, dbg, dbb)
    is_light_accent = _is_light_color(r, g, b)
    contrast_txt = "#0f172a" if is_light_accent else "#ffffff"
    sidebar_dark_pill_bg = "rgba(15,23,42,0.10)" if is_light_accent else "rgba(255,255,255,0.16)"
    sidebar_dark_pill_border = "rgba(15,23,42,0.22)" if is_light_accent else "rgba(255,255,255,0.28)"

    font_group = style["font_group"]
    if font_group == "serif":
        body_font = "Georgia, 'Times New Roman', serif"
    elif font_group == "mono":
        body_font = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    else:
        body_font = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

    header_style = style["header_style"]
    heading_style = style["heading_style"]
    layout = style["layout"]
    sidebar_dark = bool(style.get("sidebar_dark", False))

    contact_bits = _contact_items(c)

    def heading_tag(title: str) -> str:
        label = f"// {title.upper().replace(' ', '_')}" if heading_style == "mono" else title
        return f'<h2 class="sec-h sec-{heading_style}">{esc(label)}</h2>'

    exp_html = ""
    for exp in data.experience:
        date_str = _format_date_range(exp.start_date, exp.end_date, exp.is_current)
        bullets_li = "".join([f"<li>{esc(b_line)}</li>" for b_line in _split_bullets(exp.description)])
        exp_html += f"""
        <div class="item">
          <div class="item-head">
            <strong>{esc(exp.position or 'Role')}</strong>
            <span class="muted">{esc(date_str)}</span>
          </div>
          <div class="sub">{esc(exp.company)} {f'&bull; {esc(exp.city)}' if exp.city else ''}</div>
          {f'<ul>{bullets_li}</ul>' if bullets_li else ''}
        </div>"""

    edu_html = ""
    for edu in data.education:
        deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
        edu_html += f"""
        <div class="item-head edu-item">
          <div><strong>{esc(deg or 'Degree')}</strong><div class="sub">{esc(edu.institution)}</div></div>
          <div class="muted" style="text-align:right">{esc(edu.graduation_date)}{f'<br/>GPA: {esc(edu.gpa)}' if edu.gpa else ''}</div>
        </div>"""

    edu_compact_html = ""
    for edu in data.education:
        deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
        edu_compact_html += f"""
        <div class="side-edu">
          <strong>{esc(deg or 'Degree')}</strong>
          <div class="side-sub">{esc(edu.institution)}</div>
          <div class="side-muted">{esc(edu.graduation_date)}{f' &bull; GPA: {esc(edu.gpa)}' if edu.gpa else ''}</div>
        </div>"""

    skills_html = "".join([f'<span class="pill">{esc(s.name)}</span>' for s in data.skills if s.name])
    proj_html = "".join([
        f'<div class="item"><strong>{esc(p.title)}</strong> {f"<span class=\'link\'>({esc(p.link)})</span>" if p.link else ""}<p>{esc(p.description)}</p></div>'
        for p in data.projects
    ])

    def build_header_html(hide_contact: bool = False) -> str:
        contact_div = (
            ""
            if hide_contact or not contact_bits
            else f'<div class="contact">{"  &bull;  ".join([esc(b_item) for b_item in contact_bits])}</div>'
        )
        return f"""
        <header class="hdr hdr-{header_style}">
          <h1>{esc(c.full_name or 'Your Full Name')}</h1>
          {f'<div class="role">{esc(c.job_title)}</div>' if c.job_title else ''}
          {contact_div}
        </header>"""

    if layout in ("sidebar_left", "sidebar_right"):
        side_class = "sidebar sidebar-dark" if sidebar_dark else "sidebar sidebar-tint"
        sidebar_contact_html = "".join([f'<div class="side-contact">{esc(b_item)}</div>' for b_item in contact_bits])
        sidebar_html = f"""
        <aside class="{side_class}">
          <section><h2 class="side-h">Contact</h2>{sidebar_contact_html}</section>
          {f'<section><h2 class="side-h">Skills</h2><div class="pills">{skills_html}</div></section>' if skills_html else ''}
          {f'<section><h2 class="side-h">Education</h2>{edu_compact_html}</section>' if edu_compact_html else ''}
          {f'<section><h2 class="side-h">Certifications</h2><p class="side-txt">{esc(" • ".join(data.certifications))}</p></section>' if data.certifications else ''}
          {f'<section><h2 class="side-h">Languages</h2><p class="side-txt">{esc(" • ".join(data.languages))}</p></section>' if data.languages else ''}
        </aside>"""
        main_html = f"""
        <main class="main-col">
          {build_header_html(hide_contact=True)}
          {f'<section>{heading_tag("Professional Summary")}<p>{esc(data.summary)}</p></section>' if data.summary else ''}
          {f'<section>{heading_tag("Work Experience")}{exp_html}</section>' if exp_html else ''}
          {f'<section>{heading_tag("Key Projects")}{proj_html}</section>' if proj_html else ''}
        </main>"""
        body_inner = (
            f'<div class="two-col two-col-right">{main_html}{sidebar_html}</div>'
            if layout == "sidebar_right"
            else f'<div class="two-col">{sidebar_html}{main_html}</div>'
        )
        page_class = "page page-flush"
    elif layout == "split":
        body_inner = f"""
        {build_header_html(hide_contact=False)}
        <div class="split-grid">
          <div class="split-main">
            {f'<section>{heading_tag("Professional Summary")}<p>{esc(data.summary)}</p></section>' if data.summary else ''}
            {f'<section>{heading_tag("Work Experience")}{exp_html}</section>' if exp_html else ''}
          </div>
          <div class="split-side">
            {f'<section>{heading_tag("Skills & Expertise")}<div class="pills">{skills_html}</div></section>' if skills_html else ''}
            {f'<section>{heading_tag("Education")}{edu_compact_html}</section>' if edu_compact_html else ''}
            {f'<section>{heading_tag("Key Projects")}{proj_html}</section>' if proj_html else ''}
            {f'<section>{heading_tag("Certifications")}<p>{esc(" • ".join(data.certifications))}</p></section>' if data.certifications else ''}
            {f'<section>{heading_tag("Languages")}<p>{esc(" • ".join(data.languages))}</p></section>' if data.languages else ''}
          </div>
        </div>"""
        page_class = "page page-banner" if header_style in ("banner_solid", "banner_dark") else "page"
    else:
        body_inner = f"""
        {build_header_html(hide_contact=False)}
        <div class="single-body">
          {f'<section>{heading_tag("Professional Summary")}<p>{esc(data.summary)}</p></section>' if data.summary else ''}
          {f'<section>{heading_tag("Work Experience")}{exp_html}</section>' if exp_html else ''}
          {f'<section>{heading_tag("Skills & Expertise")}<div class="pills">{skills_html}</div></section>' if skills_html else ''}
          {f'<section>{heading_tag("Education")}{edu_html}</section>' if edu_html else ''}
          {f'<section>{heading_tag("Key Projects")}{proj_html}</section>' if proj_html else ''}
          {f'<section>{heading_tag("Certifications")}<p>{esc(" • ".join(data.certifications))}</p></section>' if data.certifications else ''}
          {f'<section>{heading_tag("Languages")}<p>{esc(" • ".join(data.languages))}</p></section>' if data.languages else ''}
        </div>"""
        page_class = "page page-banner" if header_style in ("banner_solid", "banner_dark") else "page"

    doc_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{esc(c.full_name or 'Resume')} - CV</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: {body_font}; background: #f1f5f9; color: #1e293b; margin: 0; padding: 32px 16px; line-height: 1.5; }}
  .page {{ max-width: 840px; margin: 0 auto; background: #fff; padding: 44px 48px; border-radius: 6px; box-shadow: 0 10px 30px rgba(0,0,0,.08); overflow: hidden; }}
  .page-flush {{ padding: 0; }}
  .page-banner {{ padding: 0; }}
  .page-banner .single-body {{ padding: 28px 48px 44px; }}
  .page-banner .split-grid {{ padding: 28px 48px 44px; }}

  /* Header Styles */
  .hdr {{ padding-bottom: 16px; margin-bottom: 20px; border-bottom: 2px solid {norm_hex}; }}
  .hdr h1 {{ margin: 0; font-size: 28px; color: #0f172a; line-height: 1.15; }}
  .hdr .role {{ color: {readable_hex}; font-size: 15px; font-weight: 700; margin: 4px 0 8px; }}
  .hdr .contact {{ font-size: 12.5px; color: #475569; }}
  .hdr-centered {{ text-align: center; }}
  .hdr-left_bar {{ border-bottom: none; border-left: 5px solid {norm_hex}; padding: 4px 0 4px 16px; }}
  .hdr-boxed {{ border: 1.5px solid {border_hex}; background: {tint_hex}; padding: 20px 24px; border-radius: 6px; }}
  .hdr-banner_solid {{ background: linear-gradient(135deg, {norm_hex}, {dark_hex}); color: {contrast_txt}; border-bottom: none; padding: 32px 48px; margin-bottom: 0; }}
  .hdr-banner_solid h1 {{ color: {contrast_txt}; }}
  .hdr-banner_solid .role {{ color: {contrast_txt}; opacity: 0.92; }}
  .hdr-banner_solid .contact {{ color: {contrast_txt}; opacity: 0.88; }}
  .hdr-banner_dark {{ background: #0f172a; color: #ffffff; border-bottom: 4px solid {norm_hex}; padding: 32px 48px; margin-bottom: 0; }}
  .hdr-banner_dark h1 {{ color: #ffffff; }}
  .hdr-banner_dark .role {{ color: {dark_banner_accent}; text-transform: uppercase; letter-spacing: 1px; }}
  .hdr-banner_dark .contact {{ color: #cbd5e1; }}
  .main-col .hdr-banner_solid, .main-col .hdr-banner_dark {{ padding: 20px 24px; border-radius: 8px; margin-bottom: 18px; }}

  /* Section Headings */
  .sec-h {{ color: {readable_hex}; font-size: 12.5px; text-transform: uppercase; letter-spacing: 1.2px; margin: 20px 0 10px; padding-bottom: 4px; }}
  .sec-underline {{ border-bottom: 1.5px solid {border_hex}; }}
  .sec-double_rule {{ border-top: 1px solid {border_hex}; border-bottom: 1px solid {border_hex}; padding: 5px 0; }}
  .sec-shaded {{ background: {tint_hex}; border-left: 3.5px solid {readable_hex}; padding: 5px 10px; border-radius: 2px; }}
  .sec-badge {{ display: inline-block; background: {norm_hex}; color: {contrast_txt}; padding: 3px 10px; border-radius: 3px; }}
  .sec-mono {{ font-family: 'JetBrains Mono', ui-monospace, monospace; border-bottom: 1px dashed #cbd5e1; }}
  .sec-minimal {{ letter-spacing: 2px; font-size: 11.5px; }}

  /* Two-Column Sidebar Layout */
  .two-col {{ display: grid; grid-template-columns: 32% 68%; min-height: 980px; }}
  .two-col-right {{ grid-template-columns: 68% 32%; }}
  .sidebar {{ padding: 36px 26px; display: flex; flex-direction: column; gap: 18px; }}
  .sidebar-dark {{ background: {norm_hex}; color: {contrast_txt}; }}
  .sidebar-tint {{ background: {tint_hex}; color: #1e293b; border-right: 1px solid {border_hex}; }}
  .two-col-right .sidebar-tint {{ border-right: none; border-left: 1px solid {border_hex}; }}
  .side-h {{ font-size: 11.5px; text-transform: uppercase; letter-spacing: 1.4px; margin: 0 0 8px; padding-bottom: 4px; border-bottom: 1px solid rgba(148,163,184,0.35); }}
  .sidebar-tint .side-h {{ color: {readable_hex}; border-bottom-color: {border_hex}; }}
  .side-contact {{ font-size: 12px; margin-bottom: 5px; word-break: break-word; opacity: 0.92; }}
  .side-edu {{ margin-bottom: 10px; font-size: 12px; }}
  .side-sub {{ opacity: 0.85; }}
  .side-muted {{ font-size: 11px; opacity: 0.75; }}
  .side-txt {{ font-size: 12px; opacity: 0.9; margin: 0; }}
  .sidebar-dark .pill {{ background: {sidebar_dark_pill_bg}; border-color: {sidebar_dark_pill_border}; color: {contrast_txt}; }}
  .main-col {{ padding: 36px 40px; }}

  /* Split Grid Layout */
  .split-grid {{ display: grid; grid-template-columns: 60% 36%; gap: 4%; margin-top: 12px; }}

  /* Content Items */
  .item {{ margin-bottom: 14px; }}
  .item-head {{ display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }}
  .edu-item {{ margin-bottom: 8px; }}
  .sub {{ font-size: 12.5px; color: #475569; font-weight: 600; }}
  .muted {{ font-size: 12px; color: #64748b; white-space: nowrap; }}
  ul {{ margin: 6px 0 0 18px; padding: 0; font-size: 13px; }}
  li {{ margin-bottom: 4px; }}
  p {{ margin: 4px 0; font-size: 13px; }}
  .pills {{ display: flex; flex-wrap: wrap; gap: 6px; }}
  .pill {{ background: {tint_hex}; border: 1px solid {border_hex}; color: #1e293b; padding: 3px 9px; border-radius: 4px; font-size: 12px; font-weight: 600; }}
  .link {{ color: {readable_hex}; font-size: 12px; word-break: break-all; }}
  @media (max-width: 720px) {{
    .two-col, .split-grid {{ grid-template-columns: 1fr; }}
    .page {{ padding: 24px; }}
  }}
  @media print {{
    body {{ background: #fff; padding: 0; }}
    .page {{ box-shadow: none; max-width: 100%; border-radius: 0; }}
  }}
</style>
</head>
<body>
  <div class="{page_class}">
    {body_inner}
  </div>
</body>
</html>"""
    return doc_html.encode("utf-8")


# =====================================================================
# 6. MARKDOWN (.MD) GENERATOR
# =====================================================================
def generate_markdown(data: ResumeDataSchema) -> bytes:
    c = data.contact
    md = [
        f"# {c.full_name or 'Your Full Name'}",
        f"**{c.job_title}**" if c.job_title else "",
        "",
        " | ".join(_contact_items(c)),
        "",
        "---",
        "",
    ]
    if data.summary:
        md.extend(["## Professional Summary", "", data.summary.strip(), ""])

    if data.experience:
        md.extend(["## Work Experience", ""])
        for exp in data.experience:
            date_str = _format_date_range(exp.start_date, exp.end_date, exp.is_current)
            md.append(f"### {exp.position} — *{exp.company}* (`{date_str}`)")
            for b_text in _split_bullets(exp.description):
                md.append(f"- {b_text}")
            md.append("")

    if data.skills:
        md.extend(["## Skills", "", ", ".join([f"`{s.name}`" for s in data.skills if s.name]), ""])

    if data.education:
        md.extend(["## Education", ""])
        for edu in data.education:
            deg = f"{edu.degree} in {edu.field_of_study}".strip() if edu.field_of_study else edu.degree
            md.append(f"- **{deg}**, {edu.institution} ({edu.graduation_date}){f' — GPA: {edu.gpa}' if edu.gpa else ''}")
        md.append("")

    if data.projects:
        md.extend(["## Key Projects", ""])
        for p in data.projects:
            link_part = f" ([Link]({p.link}))" if p.link else ""
            md.append(f"- **{p.title}**{link_part}: {p.description}")
        md.append("")

    if data.certifications:
        md.extend(["## Certifications", "", "\n".join([f"- {cert}" for cert in data.certifications]), ""])

    if data.languages:
        md.extend(["## Languages", "", ", ".join(data.languages), ""])

    return "\n".join(md).encode("utf-8")


# =====================================================================
# 7. COVER LETTER EXPORTERS (DOCX, PDF, TXT)
# =====================================================================
def generate_cover_letter_docx(cover_letter: dict, contact: dict, accent_color: str = "#2563eb", paper_size: str = "A4") -> bytes:
    doc = Document()
    norm_hex = _normalize_hex(accent_color)
    r, g, b = _parse_hex_rgb(norm_hex)
    rr, rg, rb = _readable_accent_on_white_rgb(r, g, b)
    accent_rgb = RGBColor(rr, rg, rb)
    border_hex_upper = _rgb_to_hex(rr, rg, rb, with_hash=False)
    dark_rgb = RGBColor(15, 23, 42)
    muted_rgb = RGBColor(100, 116, 139)

    section = doc.sections[0]
    if paper_size.upper() == "LETTER":
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
    else:
        section.page_width = Inches(8.27)
        section.page_height = Inches(11.69)
    section.top_margin = Inches(0.8)
    section.bottom_margin = Inches(0.8)
    section.left_margin = Inches(0.85)
    section.right_margin = Inches(0.85)

    p_name = doc.add_paragraph()
    p_name.paragraph_format.space_after = Pt(2)
    rn = p_name.add_run(contact.get("full_name", "Applicant"))
    rn.bold = True
    rn.font.size = Pt(20)
    rn.font.color.rgb = dark_rgb

    if contact.get("job_title"):
        p_t = doc.add_paragraph()
        p_t.paragraph_format.space_after = Pt(3)
        rt = p_t.add_run(contact["job_title"])
        rt.bold = True
        rt.font.size = Pt(11)
        rt.font.color.rgb = accent_rgb

    c_line = "  |  ".join([p for p in [contact.get("email"), contact.get("phone"), contact.get("city")] if p])
    if c_line:
        p_c = doc.add_paragraph()
        p_c.paragraph_format.space_after = Pt(14)
        rc = p_c.add_run(c_line)
        rc.font.size = Pt(9.5)
        rc.font.color.rgb = muted_rgb
        _add_docx_bottom_border(p_c, border_hex_upper, sz="10")

    for line in [
        cover_letter.get("letter_date", ""),
        "",
        cover_letter.get("recipient_name", ""),
        cover_letter.get("recipient_title", ""),
        cover_letter.get("company_name", ""),
        cover_letter.get("company_address", ""),
    ]:
        if line is not None:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(2)
            run = p.add_run(line)
            run.font.size = Pt(10)

    if cover_letter.get("subject"):
        ps = doc.add_paragraph()
        ps.paragraph_format.space_before = Pt(10)
        ps.paragraph_format.space_after = Pt(10)
        rs = ps.add_run(f"RE: {cover_letter['subject']}")
        rs.bold = True
        rs.font.size = Pt(10.5)

    for para_key in ("salutation", "opening_paragraph", "body_paragraph", "closing_paragraph"):
        val = cover_letter.get(para_key, "")
        if val:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(10)
            p.paragraph_format.line_spacing = 1.2
            run = p.add_run(val)
            run.font.size = Pt(10.5)

    p_sig = doc.add_paragraph()
    p_sig.paragraph_format.space_before = Pt(8)
    p_sig.add_run(f"{cover_letter.get('signoff', 'Sincerely,')}\n\n").font.size = Pt(10.5)
    r_sig = p_sig.add_run(contact.get("full_name", ""))
    r_sig.bold = True
    r_sig.font.size = Pt(11)

    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.getvalue()


def generate_cover_letter_pdf(cover_letter: dict, contact: dict, accent_color: str = "#2563eb", paper_size: str = "A4") -> bytes:
    buf = io.BytesIO()
    page_dims = LETTER if paper_size.upper() == "LETTER" else A4
    doc = SimpleDocTemplate(buf, pagesize=page_dims, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=18 * mm)
    r, g, b = _parse_hex_rgb(accent_color)
    rr, rg, rb = _readable_accent_on_white_rgb(r, g, b)
    accent_rl = colors.Color(rr / 255.0, rg / 255.0, rb / 255.0)
    styles = getSampleStyleSheet()

    name_st = ParagraphStyle("CLName", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=18, leading=22, textColor=colors.HexColor("#0f172a"))
    title_st = ParagraphStyle("CLTitle", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=accent_rl, spaceAfter=4)
    muted_st = ParagraphStyle("CLMuted", parent=styles["Normal"], fontName="Helvetica", fontSize=9.2, leading=13, textColor=colors.HexColor("#64748b"))
    body_st = ParagraphStyle("CLBody", parent=styles["Normal"], fontName="Helvetica", fontSize=10, leading=15, textColor=colors.HexColor("#1e293b"), spaceAfter=10)

    story = [Paragraph(_safe_xml(contact.get("full_name", "Applicant")), name_st)]
    if contact.get("job_title"):
        story.append(Paragraph(_safe_xml(contact["job_title"]), title_st))
    c_line = "  |  ".join([_safe_xml(p) for p in [contact.get("email"), contact.get("phone"), contact.get("city")] if p])
    if c_line:
        story.append(Paragraph(c_line, muted_st))
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=1.5, color=accent_rl, spaceAfter=14))

    recipient_lines = [
        cover_letter.get("letter_date", ""),
        "",
        f"<b>{_safe_xml(cover_letter.get('recipient_name', ''))}</b>",
        _safe_xml(cover_letter.get("recipient_title", "")),
        _safe_xml(cover_letter.get("company_name", "")),
        _safe_xml(cover_letter.get("company_address", "")),
    ]
    story.append(Paragraph("<br/>".join([l for l in recipient_lines if l is not None]), muted_st))
    story.append(Spacer(1, 14))

    if cover_letter.get("subject"):
        story.append(Paragraph(f"<b>RE: {_safe_xml(cover_letter['subject'])}</b>", body_st))

    for key in ("salutation", "opening_paragraph", "body_paragraph", "closing_paragraph"):
        val = cover_letter.get(key, "")
        if val:
            story.append(Paragraph(_safe_xml(val), body_st))

    story.append(Spacer(1, 8))
    story.append(Paragraph(f"{_safe_xml(cover_letter.get('signoff', 'Sincerely,'))}<br/><br/><b>{_safe_xml(contact.get('full_name', ''))}</b>", body_st))

    doc.build(story)
    buf.seek(0)
    return buf.getvalue()


def generate_cover_letter_txt(cover_letter: dict, contact: dict) -> bytes:
    lines = [
        contact.get("full_name", ""),
        contact.get("job_title", ""),
        " | ".join([p for p in [contact.get("email"), contact.get("phone"), contact.get("city")] if p]),
        "-" * 60,
        "",
        cover_letter.get("letter_date", ""),
        "",
        cover_letter.get("recipient_name", ""),
        cover_letter.get("recipient_title", ""),
        cover_letter.get("company_name", ""),
        cover_letter.get("company_address", ""),
        "",
        f"RE: {cover_letter.get('subject', '')}" if cover_letter.get("subject") else "",
        "",
        cover_letter.get("salutation", ""),
        "",
        cover_letter.get("opening_paragraph", ""),
        "",
        cover_letter.get("body_paragraph", ""),
        "",
        cover_letter.get("closing_paragraph", ""),
        "",
        cover_letter.get("signoff", "Sincerely,"),
        "",
        contact.get("full_name", ""),
    ]
    return "\n".join(lines).encode("utf-8")
