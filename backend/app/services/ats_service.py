import re
from typing import Dict, Any, List
from app.schemas.resume import ResumeDataSchema, ATSCheckResponse
from app.services.suggestion_service import POWER_ACTION_VERBS

def analyze_resume_ats(data: ResumeDataSchema, job_description: str = "") -> ATSCheckResponse:
    score = 0
    strengths: List[str] = []
    improvements: List[str] = []
    missing_keywords: List[str] = []
    
    # 1. Contact Information Check (Max 20 points)
    contact = data.contact
    contact_pts = 0
    if contact.full_name.strip():
        contact_pts += 5
    else:
        improvements.append("Missing full name in header (Crucial for recruiter identification).")
        
    if contact.email.strip() and "@" in contact.email:
        contact_pts += 5
    else:
        improvements.append("Missing valid professional email address.")
        
    if contact.phone.strip():
        contact_pts += 5
    else:
        improvements.append("Missing phone number for recruiters.")
        
    if contact.city.strip() or contact.country.strip():
        contact_pts += 5
    else:
        improvements.append("Add city/country location (ATS filters candidates by geographic radius).")
        
    score += contact_pts
    if contact_pts == 20:
        strengths.append("Complete contact and personal details header (Name, Email, Phone, Location).")

    # Check for professional links (LinkedIn / Portfolio)
    if contact.linkedin or contact.github or contact.website:
        strengths.append("Includes verified professional profiles (LinkedIn/GitHub/Portfolio).")
    else:
        improvements.append("Consider adding a LinkedIn profile or portfolio link to boost credibility.")

    # 2. Professional Summary Check (Max 15 points)
    summary_words = len(data.summary.strip().split()) if data.summary else 0
    if 30 <= summary_words <= 90:
        score += 15
        strengths.append(f"Optimal professional summary length ({summary_words} words).")
    elif summary_words > 90:
        score += 10
        improvements.append(f"Summary is slightly long ({summary_words} words). Keep between 30–75 words for quick ATS scanning.")
    elif summary_words > 0:
        score += 8
        improvements.append(f"Summary is too short ({summary_words} words). Expand to at least 30–50 words highlighting career achievements.")
    else:
        improvements.append("Missing professional summary or objective statement.")

    # 3. Work Experience Check & Metrics (Max 35 points)
    exp_list = data.experience
    total_bullets = 0
    metric_count = 0
    power_verb_count = 0
    total_words = summary_words

    # Regex for metrics (percentages, money, numbers with plus/k/m, e.g. 25%, $1.8M, 200k, 15+)
    metric_regex = re.compile(r'(\d+[\.,]?\d*\s*%|\$\s*\d+[\.,]?\d*[kmbKMB]?|\d+[\.,]?\d*\s*[kmbKMB]|\b\d{2,}\b|\b\d+\+\b)')

    if len(exp_list) >= 1:
        score += 15
        strengths.append(f"Documented {len(exp_list)} professional role(s) with clear chronological timeline.")
        
        for item in exp_list:
            desc = item.description or ""
            words = desc.split()
            total_words += len(words)
            
            # Count metrics
            matches = metric_regex.findall(desc)
            metric_count += len(matches)
            
            # Count power action verbs
            for verb in POWER_ACTION_VERBS:
                if re.search(rf'\b{verb}\b', desc, re.IGNORECASE):
                    power_verb_count += 1
            
            lines = [line.strip() for line in desc.splitlines() if line.strip()]
            total_bullets += len(lines)
            
        # Metric bonus (up to 10 pts)
        if metric_count >= 3:
            score += 10
            strengths.append(f"High metric density ({metric_count} measurable KPIs/numbers detected).")
        elif metric_count >= 1:
            score += 5
            improvements.append("Add more quantifiable numbers, percentages, or dollar amounts to quantify your impact.")
        else:
            improvements.append("Zero measurable metrics detected! ATS algorithms heavily favor quantified impact (e.g., 'boosted conversion by 24%').")

        # Power verbs bonus (up to 10 pts)
        if power_verb_count >= 3:
            score += 10
            strengths.append(f"Strong action verb presence ({power_verb_count} power verbs identified).")
        else:
            score += 4
            improvements.append("Elevate bullet points by starting with high-impact power verbs (e.g. Spearheaded, Engineered, Accelerated).")
    else:
        improvements.append("No work experience entries added yet.")

    # 4. Skills & Education (Max 30 points)
    skills_count = len(data.skills)
    if skills_count >= 6:
        score += 15
        strengths.append(f"Strong skill diversity with {skills_count} verified competencies.")
    elif skills_count >= 3:
        score += 10
        improvements.append(f"Expand skills section to at least 6–10 industry competencies (currently {skills_count}).")
    else:
        improvements.append("Add at least 5–8 relevant technical and core skills.")

    if len(data.education) >= 1:
        score += 15
        strengths.append("Education history properly structured with institution and degree.")
    else:
        improvements.append("Missing education section. Add your degree, diploma, or highest qualification.")

    # 5. Target Job Description Keyword Gap (Job Matcher)
    if job_description.strip():
        jd_words = set(re.findall(r'\b[a-zA-Z]{3,}\b', job_description.lower()))
        resume_text = f"{contact.job_title} {data.summary} {' '.join([s.name for s in data.skills])} {' '.join([e.description for e in exp_list])}".lower()
        
        stopwords = {
            "and", "the", "for", "with", "that", "this", "from", "will", "have", "are", 
            "you", "your", "our", "work", "team", "about", "their", "must", "able", "skills"
        }
        keywords = [w for w in jd_words if w not in stopwords and len(w) > 3]
        
        missing = [kw for kw in keywords[:20] if kw not in resume_text]
        if missing:
            missing_keywords = missing[:8]
            improvements.append(f"Keyword Gap: Job posting mentions '{', '.join(missing_keywords[:4])}'. Consider adding them to your resume.")
        else:
            strengths.append("High keyword alignment with target job requirements.")

    # Cap score between 0 and 100
    score = min(max(score, 0), 100)
    
    if score >= 80:
        status = "Excellent"
    elif score >= 55:
        status = "Good"
    else:
        status = "Needs Work"

    return ATSCheckResponse(
        score=score,
        status=status,
        strengths=strengths,
        improvements=improvements,
        missing_keywords=missing_keywords,
        word_count=total_words,
        metrics_count=metric_count
    )
