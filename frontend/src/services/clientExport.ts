import jsPDF from "jspdf";
import { toJpeg } from "html-to-image";
import type { ResumeData, CoverLetterData } from "../types/resume";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportClientPDF(
  filename: string,
  paperSize: "A4" | "LETTER" = "A4"
): Promise<boolean> {
  const canvasElement = (document.getElementById("resume-canvas") || document.querySelector(".print-area")) as HTMLElement;
  if (!canvasElement) {
    window.print();
    return true;
  }

  let targetElement = canvasElement;
  let cleanupClone: (() => void) | null = null;

  // If the canvas is hidden (e.g. mobile edit tab), clone into offscreen container with explicit 794px width
  if (canvasElement.offsetParent === null || canvasElement.offsetWidth === 0) {
    const clone = canvasElement.cloneNode(true) as HTMLElement;
    clone.style.position = "fixed";
    clone.style.left = "-9999px";
    clone.style.top = "0";
    clone.style.width = "794px";
    clone.style.minHeight = "1123px";
    clone.style.backgroundColor = "#ffffff";
    clone.style.zIndex = "-100";
    clone.style.display = "block";
    document.body.appendChild(clone);
    targetElement = clone;
    cleanupClone = () => {
      if (clone.parentNode) {
        clone.parentNode.removeChild(clone);
      }
    };
  }

  try {
    const imgData = await toJpeg(targetElement, {
      quality: 0.98,
      pixelRatio: 2,
      backgroundColor: "#ffffff",
      cacheBust: true,
      filter: (node: HTMLElement) => {
        if (node.classList && node.classList.contains("no-print")) return false;
        return true;
      }
    });

    const isA4 = paperSize === "A4";
    const pageWidth = isA4 ? 210 : 215.9; // mm
    const pageHeight = isA4 ? 297 : 279.4; // mm

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: isA4 ? "a4" : "letter"
    });

    const img = new Image();
    img.src = imgData;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load image"));
    });

    const imgWidth = pageWidth;
    const imgHeight = (img.naturalHeight * imgWidth) / img.naturalWidth;

    let heightLeft = imgHeight;
    let position = 0;

    // First page
    pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
    heightLeft -= pageHeight;

    // Remaining pages if long
    while (heightLeft > 18) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
      heightLeft -= pageHeight;
    }

    pdf.save(`${filename}.pdf`);
    return true;
  } catch (err) {
    console.warn("Client-side direct PDF failed, triggering browser print:", err);
    window.print();
    return true;
  } finally {
    if (cleanupClone) {
      cleanupClone();
    }
  }
}

export function exportClientTXT(resumeData: ResumeData, filename: string): boolean {
  let text = "";
  const contact = resumeData.contact;

  text += `${(contact.fullName || "Applicant").toUpperCase()}\n`;
  text += `${contact.jobTitle || ""}\n`;
  const contactLine = [
    contact.email,
    contact.phone,
    [contact.city, contact.country].filter(Boolean).join(", "),
    contact.linkedin,
    contact.website,
    contact.github
  ].filter(Boolean).join("  |  ");
  if (contactLine) text += `${contactLine}\n`;
  text += `\n${"=".repeat(60)}\n`;

  if (resumeData.summary) {
    text += `PROFESSIONAL SUMMARY\n${"-".repeat(30)}\n`;
    text += `${resumeData.summary.trim()}\n\n`;
  }

  if (resumeData.experience && resumeData.experience.length > 0) {
    text += `WORK EXPERIENCE\n${"-".repeat(30)}\n`;
    resumeData.experience.forEach((exp) => {
      text += `${exp.position || "Role"} | ${exp.company || "Company"}`;
      if (exp.city) text += ` (${exp.city})`;
      text += `\n${exp.startDate || ""} - ${exp.isCurrent ? "Present" : exp.endDate || ""}\n`;
      if (exp.description) {
        text += `${exp.description.trim()}\n`;
      }
      text += "\n";
    });
  }

  if (resumeData.education && resumeData.education.length > 0) {
    text += `EDUCATION\n${"-".repeat(30)}\n`;
    resumeData.education.forEach((edu) => {
      text += `${edu.degree || "Degree"} in ${edu.fieldOfStudy || "Field"}\n`;
      text += `${edu.institution || "Institution"}`;
      if (edu.graduationDate) text += ` | Graduated: ${edu.graduationDate}`;
      if (edu.gpa) text += ` | GPA: ${edu.gpa}`;
      text += "\n\n";
    });
  }

  if (resumeData.skills && resumeData.skills.length > 0) {
    text += `KEY SKILLS\n${"-".repeat(30)}\n`;
    const skillList = resumeData.skills.map((s) => s.name).filter(Boolean);
    text += `${skillList.join("  •  ")}\n\n`;
  }

  if (resumeData.projects && resumeData.projects.length > 0) {
    text += `PROJECTS & ACHIEVEMENTS\n${"-".repeat(30)}\n`;
    resumeData.projects.forEach((proj) => {
      text += `${proj.title || "Project"}`;
      if (proj.link) text += ` (${proj.link})`;
      text += "\n";
      if (proj.description) text += `${proj.description.trim()}\n`;
      text += "\n";
    });
  }

  if (resumeData.certifications && resumeData.certifications.length > 0) {
    text += `CERTIFICATIONS\n${"-".repeat(30)}\n`;
    resumeData.certifications.forEach((c) => (text += `• ${c}\n`));
    text += "\n";
  }

  if (resumeData.languages && resumeData.languages.length > 0) {
    text += `LANGUAGES\n${"-".repeat(30)}\n`;
    text += `${resumeData.languages.join(", ")}\n\n`;
  }

  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  triggerDownload(blob, `${filename}.txt`);
  return true;
}

export function exportClientDOCX(resumeData: ResumeData, filename: string): boolean {
  const contact = resumeData.contact;
  const fullName = contact.fullName || "Applicant";
  const jobTitle = contact.jobTitle || "";
  const contactDetails = [
    contact.email,
    contact.phone,
    [contact.city, contact.country].filter(Boolean).join(", "),
    contact.linkedin,
    contact.website
  ].filter(Boolean).join(" &nbsp;|&nbsp; ");

  let bodyHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.4; color: #1e293b; max-width: 800px; margin: auto;">
      <div style="border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px;">
        <h1 style="margin: 0; font-size: 26px; color: #0f172a; text-transform: uppercase;">${fullName}</h1>
        <div style="font-size: 15px; font-weight: bold; color: #2563eb; margin-top: 4px;">${jobTitle}</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 6px;">${contactDetails}</div>
      </div>
  `;

  if (resumeData.summary) {
    bodyHtml += `
      <div style="margin-bottom: 16px;">
        <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px;">Professional Summary</h2>
        <p style="font-size: 11px; color: #334155; margin: 0; text-align: justify;">${resumeData.summary.replace(/\n/g, "<br>")}</p>
      </div>
    `;
  }

  if (resumeData.experience && resumeData.experience.length > 0) {
    bodyHtml += `
      <div style="margin-bottom: 16px;">
        <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px;">Work Experience</h2>
    `;
    resumeData.experience.forEach((exp) => {
      bodyHtml += `
        <div style="margin-bottom: 12px;">
          <table style="width: 100%; font-size: 11px; margin-bottom: 2px;">
            <tr>
              <td style="font-weight: bold; color: #0f172a;">${exp.position || "Role"} &mdash; <span style="font-weight: normal; color: #2563eb;">${exp.company || "Company"}</span></td>
              <td style="text-align: right; color: #64748b;">${exp.startDate || ""} - ${exp.isCurrent ? "Present" : exp.endDate || ""}</td>
            </tr>
          </table>
          <div style="font-size: 11px; color: #475569; white-space: pre-wrap;">${(exp.description || "").replace(/\n/g, "<br>")}</div>
        </div>
      `;
    });
    bodyHtml += `</div>`;
  }

  if (resumeData.education && resumeData.education.length > 0) {
    bodyHtml += `
      <div style="margin-bottom: 16px;">
        <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px;">Education</h2>
    `;
    resumeData.education.forEach((edu) => {
      bodyHtml += `
        <div style="margin-bottom: 8px; font-size: 11px;">
          <table style="width: 100%;">
            <tr>
              <td style="font-weight: bold; color: #0f172a;">${edu.degree || "Degree"} in ${edu.fieldOfStudy || "Field"}</td>
              <td style="text-align: right; color: #64748b;">${edu.graduationDate || ""}</td>
            </tr>
          </table>
          <div style="color: #475569;">${edu.institution || ""}${edu.gpa ? " &bull; GPA: " + edu.gpa : ""}</div>
        </div>
      `;
    });
    bodyHtml += `</div>`;
  }

  if (resumeData.skills && resumeData.skills.length > 0) {
    bodyHtml += `
      <div style="margin-bottom: 16px;">
        <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px;">Core Competencies & Skills</h2>
        <p style="font-size: 11px; color: #334155; margin: 0;">${resumeData.skills.map((s) => s.name).join(" &nbsp;&bull;&nbsp; ")}</p>
      </div>
    `;
  }

  if (resumeData.projects && resumeData.projects.length > 0) {
    bodyHtml += `
      <div style="margin-bottom: 16px;">
        <h2 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px;">Projects & Achievements</h2>
    `;
    resumeData.projects.forEach((proj) => {
      bodyHtml += `
        <div style="margin-bottom: 8px; font-size: 11px;">
          <div style="font-weight: bold; color: #0f172a;">${proj.title} ${proj.link ? `<span style="font-weight: normal; color: #2563eb;">(${proj.link})</span>` : ""}</div>
          <div style="color: #475569;">${(proj.description || "").replace(/\n/g, "<br>")}</div>
        </div>
      `;
    });
    bodyHtml += `</div>`;
  }

  bodyHtml += `</div>`;

  const wordDocument = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${fullName} Resume</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page { size: 21cm 29.7cm; margin: 1.5cm 1.5cm 1.5cm 1.5cm; mso-page-orientation: portrait; }
          body { font-family: "Calibri", "Arial", sans-serif; font-size: 11pt; color: #1f2937; }
        </style>
      </head>
      <body>
        ${bodyHtml}
      </body>
    </html>
  `;

  const blob = new Blob([wordDocument], { type: "application/msword;charset=utf-8" });
  triggerDownload(blob, `${filename}.doc`);
  return true;
}

export function exportClientHTML(resumeData: ResumeData, filename: string): boolean {
  const canvasElement = document.getElementById("resume-canvas") || document.querySelector(".print-area");
  const content = canvasElement ? canvasElement.outerHTML : `<h1>${resumeData.contact.fullName}</h1><p>${resumeData.summary}</p>`;

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${resumeData.contact.fullName || "Resume"}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; padding: 24px; display: flex; justify-content: center; }
    .resume-box { max-width: 800px; width: 100%; background: #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border-radius: 4px; overflow: hidden; }
    @media print { body { padding: 0; background: white; } .resume-box { box-shadow: none; max-width: 100%; } }
  </style>
</head>
<body>
  <div class="resume-box">
    ${content}
  </div>
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: "text/html;charset=utf-8" });
  triggerDownload(blob, `${filename}.html`);
  return true;
}

export function exportClientMD(resumeData: ResumeData, filename: string): boolean {
  const c = resumeData.contact;
  let md = `# ${c.fullName || "Applicant"}\n\n`;
  md += `**${c.jobTitle || ""}**\n\n`;
  md += `${[c.email, c.phone, [c.city, c.country].filter(Boolean).join(", "), c.linkedin, c.website].filter(Boolean).join(" | ")}\n\n`;
  md += `---\n\n`;

  if (resumeData.summary) {
    md += `## Professional Summary\n\n${resumeData.summary}\n\n`;
  }

  if (resumeData.experience?.length) {
    md += `## Experience\n\n`;
    resumeData.experience.forEach((e) => {
      md += `### ${e.position} — ${e.company}\n`;
      md += `*${e.startDate} - ${e.isCurrent ? "Present" : e.endDate}*${e.city ? ` | ${e.city}` : ""}\n\n`;
      md += `${e.description}\n\n`;
    });
  }

  if (resumeData.education?.length) {
    md += `## Education\n\n`;
    resumeData.education.forEach((ed) => {
      md += `### ${ed.degree} in ${ed.fieldOfStudy}\n`;
      md += `**${ed.institution}** | *Graduated: ${ed.graduationDate}*${ed.gpa ? ` (GPA: ${ed.gpa})` : ""}\n\n`;
    });
  }

  if (resumeData.skills?.length) {
    md += `## Skills\n\n`;
    md += `${resumeData.skills.map((s) => `\`${s.name}\``).join(" ")}\n\n`;
  }

  if (resumeData.projects?.length) {
    md += `## Projects\n\n`;
    resumeData.projects.forEach((p) => {
      md += `### ${p.title} ${p.link ? `[Link](${p.link})` : ""}\n`;
      md += `${p.description}\n\n`;
    });
  }

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  triggerDownload(blob, `${filename}.md`);
  return true;
}

export async function exportClientCoverLetter(
  format: "pdf" | "docx" | "txt",
  coverLetterData: CoverLetterData,
  resumeData: ResumeData
): Promise<boolean> {
  const safeName = `${resumeData.contact.fullName || "My"}_Cover_Letter`.replace(/[^a-zA-Z0-9_\-]+/g, "_");
  const letterBody = [
    coverLetterData.openingParagraph,
    coverLetterData.bodyParagraph,
    coverLetterData.closingParagraph
  ].filter(Boolean).join("\n\n");

  if (format === "txt") {
    let t = `${coverLetterData.recipientName || "Hiring Manager"}\n${coverLetterData.recipientTitle || ""}\n${coverLetterData.companyName || ""}\n\n`;
    t += `Subject: ${coverLetterData.subject || "Application"}\n\n`;
    t += `${coverLetterData.salutation || "Dear Hiring Manager"},\n\n`;
    t += `${letterBody}\n\n`;
    t += `${coverLetterData.signoff || "Sincerely"},\n${resumeData.contact.fullName}\n${resumeData.contact.phone} | ${resumeData.contact.email}\n`;
    const blob = new Blob([t], { type: "text/plain;charset=utf-8" });
    triggerDownload(blob, `${safeName}.txt`);
    return true;
  }

  if (format === "pdf") {
    window.print();
    return true;
  }

  if (format === "docx") {
    const docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="utf-8"></head>
        <body style="font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.5; padding: 2cm;">
          <p><strong>${coverLetterData.recipientName || "Hiring Manager"}</strong><br>${coverLetterData.recipientTitle || ""}<br>${coverLetterData.companyName || ""}</p>
          <p><strong>Subject: ${coverLetterData.subject || "Job Application"}</strong></p>
          <p>${coverLetterData.salutation || "Dear Hiring Manager"},</p>
          <p>${letterBody.replace(/\n/g, "<br>")}</p>
          <p>${coverLetterData.signoff || "Sincerely"},<br><strong>${resumeData.contact.fullName}</strong><br>${resumeData.contact.email} | ${resumeData.contact.phone}</p>
        </body>
      </html>
    `;
    const blob = new Blob([docHtml], { type: "application/msword;charset=utf-8" });
    triggerDownload(blob, `${safeName}.doc`);
    return true;
  }

  return true;
}
