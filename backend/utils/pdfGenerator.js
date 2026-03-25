const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

/**
 * Generate a professional resume PDF
 */
async function generateResumePDF(data, template = 'modern') {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const colors = getTemplateColors(template);
  let y = height - 40;

  // ─── HEADER ───────────────────────────────────────────────
  // Background strip
  page.drawRectangle({ x: 0, y: height - 110, width, height: 110, color: colors.primary });

  const name = data.personalInfo?.name || 'Your Name';
  const title = data.personalInfo?.title || 'Professional';
  const email = data.personalInfo?.email || '';
  const phone = data.personalInfo?.phone || '';
  const location = data.personalInfo?.location || '';
  const linkedin = data.personalInfo?.linkedin || '';

  // Name
  page.drawText(name, {
    x: 40, y: height - 52,
    size: 28, font: boldFont, color: rgb(1, 1, 1)
  });

  // Title
  page.drawText(title, {
    x: 40, y: height - 75,
    size: 12, font: regularFont, color: rgb(0.9, 0.9, 0.9)
  });

  // Contact info
  const contactParts = [email, phone, location, linkedin].filter(Boolean);
  const contactStr = contactParts.join('  |  ');
  page.drawText(contactStr, {
    x: 40, y: height - 98,
    size: 9, font: regularFont, color: rgb(0.85, 0.85, 0.85)
  });

  y = height - 130;

  // ─── SUMMARY ──────────────────────────────────────────────
  if (data.summary) {
    y = drawSection(page, 'PROFESSIONAL SUMMARY', y, boldFont, regularFont, colors, width);
    y = drawWrappedText(page, data.summary, 40, y - 5, width - 80, 10, regularFont, rgb(0.15, 0.15, 0.15));
    y -= 10;
  }

  // ─── EXPERIENCE ───────────────────────────────────────────
  if (data.experience?.length > 0) {
    y = drawSection(page, 'WORK EXPERIENCE', y, boldFont, regularFont, colors, width);
    for (const exp of data.experience) {
      if (y < 80) { break; }
      page.drawText(exp.company || '', { x: 40, y: y - 5, size: 11, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
      const dateStr = `${exp.startDate || ''} – ${exp.endDate || 'Present'}`;
      page.drawText(dateStr, { x: width - 150, y: y - 5, size: 9, font: regularFont, color: rgb(0.5, 0.5, 0.5) });
      y -= 18;
      page.drawText(exp.role || '', { x: 40, y, size: 10, font: italicFont, color: colors.accent });
      y -= 15;

      if (exp.bullets?.length > 0) {
        for (const bullet of exp.bullets.slice(0, 4)) {
          if (y < 80) break;
          page.drawText('•', { x: 42, y, size: 9, font: boldFont, color: colors.primary });
          y = drawWrappedText(page, bullet, 56, y, width - 100, 9, regularFont, rgb(0.2, 0.2, 0.2));
          y -= 3;
        }
      }
      y -= 8;
    }
  }

  // ─── EDUCATION ────────────────────────────────────────────
  if (data.education?.length > 0 && y > 100) {
    y = drawSection(page, 'EDUCATION', y, boldFont, regularFont, colors, width);
    for (const edu of data.education) {
      if (y < 80) break;
      page.drawText(edu.institution || '', { x: 40, y: y - 5, size: 11, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
      const dateStr = `${edu.startYear || ''} – ${edu.endYear || ''}`;
      page.drawText(dateStr, { x: width - 120, y: y - 5, size: 9, font: regularFont, color: rgb(0.5, 0.5, 0.5) });
      y -= 18;
      const eduDetails = [edu.degree, edu.field, edu.gpa ? `GPA: ${edu.gpa}` : null].filter(Boolean).join(' | ');
      page.drawText(eduDetails, { x: 40, y, size: 10, font: italicFont, color: colors.accent });
      y -= 18;
    }
  }

  // ─── SKILLS ───────────────────────────────────────────────
  if (data.skills && y > 100) {
    y = drawSection(page, 'SKILLS', y, boldFont, regularFont, colors, width);
    if (typeof data.skills === 'string') {
      y = drawWrappedText(page, data.skills, 40, y - 5, width - 80, 10, regularFont, rgb(0.15, 0.15, 0.15));
    } else if (Array.isArray(data.skills)) {
      const skillCategories = data.skills;
      for (const cat of skillCategories) {
        if (y < 80) break;
        page.drawText(`${cat.category || 'Skills'}: `, { x: 40, y: y - 5, size: 10, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
        const skillList = Array.isArray(cat.items) ? cat.items.join(', ') : cat.items;
        y = drawWrappedText(page, skillList, 40, y - 18, width - 80, 9, regularFont, rgb(0.2, 0.2, 0.2));
        y -= 5;
      }
    }
    y -= 10;
  }

  // ─── PROJECTS ─────────────────────────────────────────────
  if (data.projects?.length > 0 && y > 100) {
    y = drawSection(page, 'PROJECTS', y, boldFont, regularFont, colors, width);
    for (const proj of data.projects) {
      if (y < 80) break;
      page.drawText(proj.name || '', { x: 40, y: y - 5, size: 11, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
      if (proj.techStack) {
        page.drawText(proj.techStack, { x: width - 200, y: y - 5, size: 8, font: italicFont, color: colors.accent });
      }
      y -= 18;
      if (proj.description) {
        y = drawWrappedText(page, proj.description, 40, y, width - 80, 9, regularFont, rgb(0.2, 0.2, 0.2));
        y -= 8;
      }
    }
  }

  // Footer
  page.drawText('Career Guidance & Resume Builder — Final Year Project', {
    x: 40, y: 20, size: 8, font: regularFont, color: rgb(0.7, 0.7, 0.7)
  });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

function drawSection(page, title, y, boldFont, regularFont, colors, width) {
  const sectionY = y - 15;
  page.drawText(title, { x: 40, y: sectionY, size: 11, font: boldFont, color: colors.primary });
  page.drawLine({ start: { x: 40, y: sectionY - 4 }, end: { x: width - 40, y: sectionY - 4 }, thickness: 1.5, color: colors.primary });
  return sectionY - 12;
}

function drawWrappedText(page, text, x, y, maxWidth, fontSize, font, color) {
  if (!text) return y;
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (const word of words) {
    const testLine = line + (line ? ' ' : '') + word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    if (testWidth > maxWidth && line) {
      page.drawText(line, { x, y: currentY, size: fontSize, font, color });
      currentY -= fontSize + 3;
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) {
    page.drawText(line, { x, y: currentY, size: fontSize, font, color });
    currentY -= fontSize + 3;
  }
  return currentY;
}

function getTemplateColors(template) {
  const themes = {
    modern: { primary: rgb(0.16, 0.37, 0.73), accent: rgb(0.22, 0.55, 0.9) },
    classic: { primary: rgb(0.15, 0.15, 0.15), accent: rgb(0.4, 0.4, 0.4) },
    minimal: { primary: rgb(0.2, 0.2, 0.2), accent: rgb(0.5, 0.5, 0.5) },
    tech: { primary: rgb(0.05, 0.6, 0.5), accent: rgb(0.1, 0.75, 0.6) }
  };
  return themes[template] || themes.modern;
}

module.exports = { generateResumePDF };
