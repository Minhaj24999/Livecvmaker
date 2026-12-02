import io
import re
from typing import Optional
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.schemas.resume import ResumeDataSchema
from app.services.export_service import (
    generate_docx,
    generate_pdf,
    generate_rtf,
    generate_txt,
    generate_html,
    generate_markdown,
    generate_cover_letter_docx,
    generate_cover_letter_pdf,
    generate_cover_letter_txt,
)

router = APIRouter(prefix="/export", tags=["Export"])


class ResumeExportRequest(BaseModel):
    resume_data: ResumeDataSchema
    template_id: str = "modern"
    accent_color: str = "#2563eb"
    font_family: str = "Calibri"
    paper_size: str = "A4"  # A4 or LETTER
    filename: Optional[str] = None


class CoverLetterExportRequest(BaseModel):
    cover_letter: dict
    contact: dict
    accent_color: str = "#2563eb"
    paper_size: str = "A4"
    filename: Optional[str] = None


def _sanitize_filename(name: str, fallback: str = "Resume") -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_\-]+", "_", (name or "").strip()).strip("_")
    return cleaned or fallback


MIME_TYPES = {
    "pdf": "application/pdf",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "rtf": "application/rtf",
    "txt": "text/plain; charset=utf-8",
    "html": "text/html; charset=utf-8",
    "md": "text/markdown; charset=utf-8",
}


@router.post("/resume/{fmt}")
def export_resume(fmt: str, payload: ResumeExportRequest):
    fmt_lower = fmt.lower().strip()
    if fmt_lower not in MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported export format '{fmt}'. Supported: {', '.join(MIME_TYPES.keys())}",
        )

    base_name = _sanitize_filename(
        payload.filename or f"{payload.resume_data.contact.full_name or 'My'}_Resume"
    )

    if fmt_lower == "pdf":
        file_bytes = generate_pdf(
            payload.resume_data,
            template_id=payload.template_id,
            accent_color=payload.accent_color,
            font_family=payload.font_family,
            paper_size=payload.paper_size,
        )
    elif fmt_lower == "docx":
        file_bytes = generate_docx(
            payload.resume_data,
            template_id=payload.template_id,
            accent_color=payload.accent_color,
            font_family=payload.font_family,
            paper_size=payload.paper_size,
        )
    elif fmt_lower == "rtf":
        file_bytes = generate_rtf(
            payload.resume_data,
            accent_color=payload.accent_color,
            template_id=payload.template_id,
        )
    elif fmt_lower == "txt":
        file_bytes = generate_txt(payload.resume_data)
    elif fmt_lower == "html":
        file_bytes = generate_html(
            payload.resume_data,
            template_id=payload.template_id,
            accent_color=payload.accent_color,
            font_family=payload.font_family,
        )
    else:  # md
        file_bytes = generate_markdown(payload.resume_data)

    return StreamingResponse(
        io.BytesIO(file_bytes),
        media_type=MIME_TYPES[fmt_lower],
        headers={
            "Content-Disposition": f'attachment; filename="{base_name}.{fmt_lower}"',
            "Access-Control-Expose-Headers": "Content-Disposition",
        },
    )


@router.post("/cover-letter/{fmt}")
def export_cover_letter(fmt: str, payload: CoverLetterExportRequest):
    fmt_lower = fmt.lower().strip()
    if fmt_lower not in ("pdf", "docx", "txt"):
        raise HTTPException(status_code=400, detail="Supported cover letter formats: pdf, docx, txt")

    base_name = _sanitize_filename(
        payload.filename or f"{payload.contact.get('full_name', 'My')}_Cover_Letter",
        fallback="Cover_Letter",
    )

    if fmt_lower == "pdf":
        file_bytes = generate_cover_letter_pdf(
            payload.cover_letter, payload.contact, payload.accent_color, payload.paper_size
        )
    elif fmt_lower == "docx":
        file_bytes = generate_cover_letter_docx(
            payload.cover_letter, payload.contact, payload.accent_color, payload.paper_size
        )
    else:
        file_bytes = generate_cover_letter_txt(payload.cover_letter, payload.contact)

    return StreamingResponse(
        io.BytesIO(file_bytes),
        media_type=MIME_TYPES[fmt_lower],
        headers={
            "Content-Disposition": f'attachment; filename="{base_name}.{fmt_lower}"',
            "Access-Control-Expose-Headers": "Content-Disposition",
        },
    )
