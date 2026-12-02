import io
import re
from typing import Dict, Any, List
from pypdf import PdfReader
from docx import Document

from app.schemas.resume import (
    ResumeDataSchema, 
    ContactSchema, 
    ExperienceItemSchema, 
    EducationItemSchema, 
    SkillItemSchema
)
from app.services.suggestion_service import SUGGESTIONS_DB

def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    text_content = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_content.append(page_text)
    return "\n".join(text_content)

def extract_text_from_docx(file_bytes: bytes) -> str:
    doc = Document(io.BytesIO(file_bytes))
    return "\n".join([p.text for p in doc.paragraphs if p.text])

def parse_resume_content(raw_text: str) -> ResumeDataSchema:
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    full_text = " ".join(lines)
    
    # 1. Email extraction
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', raw_text)
    email = email_match.group(0) if email_match else ""

    # 2. Phone extraction
    phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', raw_text)
    phone = phone_match.group(0) if phone_match else ""

    # 3. LinkedIn / GitHub extraction
    linkedin_match = re.search(r'(linkedin\.com/in/[\w\-]+)', raw_text, re.IGNORECASE)
    linkedin = linkedin_match.group(0) if linkedin_match else ""

    github_match = re.search(r'(github\.com/[\w\-]+)', raw_text, re.IGNORECASE)
    github = github_match.group(0) if github_match else ""

    # 4. Full Name extraction (heuristic: first clean line that doesn't contain email/phone/url)
    full_name = "Professional Candidate"
    for line in lines[:5]:
        if not re.search(r'(@|http|www|\d{5,})', line) and len(line.split()) <= 4:
            full_name = line
            break

    # 5. Extract Skills by matching known skill vocabulary
    detected_skills: List[SkillItemSchema] = []
    seen_skills = set()
    
    # Pool all skills from our suggestions DB
    all_known_skills = set()
    for role_data in SUGGESTIONS_DB.values():
        for s in role_data["skills"]:
            all_known_skills.add(s)
            
    for skill_name in all_known_skills:
        pattern = rf'\b{re.escape(skill_name)}\b'
        if re.search(pattern, raw_text, re.IGNORECASE) and skill_name.lower() not in seen_skills:
            seen_skills.add(skill_name.lower())
            detected_skills.append(
                SkillItemSchema(
                    id=f"skill-parsed-{len(detected_skills)}",
                    name=skill_name,
                    level="Advanced"
                )
            )

    # 6. Extract Summary (look for Summary / Profile / Objective header)
    summary = ""
    summary_match = re.search(
        r'(?:summary|profile|about me|objective)[\s:]*\n?(.*?)(?:\n\s*(?:experience|education|skills|work history|projects)|\Z)',
        raw_text,
        re.IGNORECASE | re.DOTALL
    )
    if summary_match:
        summary_raw = summary_match.group(1).strip()
        summary = " ".join(summary_raw.split()[:80]) # First 80 words
    else:
        # Fallback to lines 2-4 if they look like descriptive prose
        potential = [l for l in lines[1:4] if len(l.split()) > 7]
        if potential:
            summary = " ".join(potential)

    # 7. Extract Experience items (basic heuristic)
    experience_items: List[ExperienceItemSchema] = []
    exp_sections = re.split(r'\n(?=[A-Z][A-Za-z0-9\s]+(?:–|-)\s*(?:Present|\d{4}))', raw_text)
    
    if len(exp_sections) > 1:
        for idx, sec in enumerate(exp_sections[1:4]):
            sec_lines = [l.strip() for l in sec.splitlines() if l.strip()]
            if sec_lines:
                header = sec_lines[0]
                desc = "\n".join(sec_lines[1:5])
                experience_items.append(
                    ExperienceItemSchema(
                        id=f"exp-parsed-{idx}",
                        company=header.split("-")[0].strip() if "-" in header else header[:30],
                        position="Professional Role",
                        city="",
                        country="",
                        start_date="2021",
                        end_date="Present",
                        is_current=True,
                        description=desc or "• Spearheaded core operational initiatives.\n• Improved key performance metrics."
                    )
                )
    
    # If no experience items were segmented, provide a clean starter item with extracted text
    if not experience_items:
        experience_items.append(
            ExperienceItemSchema(
                id="exp-parsed-0",
                company="Previous Organization",
                position="Key Contributor",
                city="",
                country="",
                start_date="2022",
                end_date="Present",
                is_current=True,
                description="• Spearheaded product and technical initiatives.\n• Delivered measurable results across cross-functional sprints."
            )
        )

    # 8. Extract Education items
    education_items: List[EducationItemSchema] = []
    edu_match = re.search(r'(?:bachelor|master|bsc|msc|bba|mba|phd|diploma|degree)[^\n]*', raw_text, re.IGNORECASE)
    if edu_match:
        education_items.append(
            EducationItemSchema(
                id="edu-parsed-0",
                institution="University / Academic Institution",
                degree=edu_match.group(0)[:50],
                field_of_study="Higher Education",
                graduationDate="2022",
                gpa=""
            )
        )
    else:
        education_items.append(
            EducationItemSchema(
                id="edu-parsed-0",
                institution="University Graduate",
                degree="Bachelor of Science",
                field_of_study="General Studies",
                graduationDate="2022",
                gpa=""
            )
        )

    return ResumeDataSchema(
        contact=ContactSchema(
            full_name=full_name,
            job_title="Software & Technology Professional",
            email=email or "candidate@example.com",
            phone=phone or "+1 (555) 019-2834",
            address="",
            city="New York",
            country="United States",
            postal_code="",
            linkedin=linkedin,
            website="",
            github=github
        ),
        summary=summary or "Experienced professional with a strong track record of delivering impactful results and driving operational excellence in collaborative team environments.",
        experience=experience_items,
        education=education_items,
        skills=detected_skills[:12] if detected_skills else [
            SkillItemSchema(id="s1", name="Project Management", level="Advanced"),
            SkillItemSchema(id="s2", name="Problem Solving", level="Expert"),
            SkillItemSchema(id="s3", name="Team Leadership", level="Advanced")
        ],
        projects=[],
        languages=["English (Professional)"],
        certifications=[]
    )
