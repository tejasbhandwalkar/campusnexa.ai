import type { StudyMaterial } from '@/types/campus';

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function timeAgo(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  if (Number.isNaN(diffMs)) return 'recently';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function computeGrade(totalOutOf100: number): string {
  if (totalOutOf100 >= 90) return 'O';
  if (totalOutOf100 >= 80) return 'A+';
  if (totalOutOf100 >= 70) return 'A';
  if (totalOutOf100 >= 60) return 'B+';
  if (totalOutOf100 >= 50) return 'B';
  if (totalOutOf100 >= 40) return 'C';
  return 'F';
}

export function compressImageFileToDataUrl(file: File, maxDimension = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Could not decode selected image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function readTextOrPdfFile(file: File): Promise<{ text: string; dataUrl?: string }> {
  return new Promise((resolve, reject) => {
    const isTextLike =
      file.type.startsWith('text/') ||
      /\.(txt|md|csv|json|ts|py|java|c|cpp)$/i.test(file.name);

    const reader = new FileReader();
    if (isTextLike) {
      reader.onload = () => resolve({ text: String(reader.result || '') });
      reader.onerror = () => reject(new Error('Failed to read text document.'));
      reader.readAsText(file);
    } else {
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        resolve({
          text: `Document Title: ${file.name}\nFile Type: ${file.type || 'PDF / Binary'}\nSize: ${(file.size / 1024).toFixed(1)} KB\n\n[Extracted Study Metadata Ready for Review & Download]`,
          dataUrl,
        });
      };
      reader.onerror = () => reject(new Error('Failed to read attachment.'));
      reader.readAsDataURL(file);
    }
  });
}

// Content Moderation Helper for Faculty Ratings & Public Campus Submissions
const ABUSIVE_PATTERNS: RegExp[] = [
  /\b(idiot|moron|stupid|dumb|loser|trash|pathetic|useless|scum|fraud|cheater|corrupt)\b/i,
  /\b(hate\s+you|shut\s+up|kill|die|harass|abuse|bribe|incompetent\s+fool)\b/i,
  /\b(fuck|shit|bitch|asshole|bastard|dick)\b/i,
];

export interface ModerationCheck {
  allowed: boolean;
  flagged: boolean;
  reason?: string;
}

export function checkFeedbackModeration(text: string): ModerationCheck {
  const cleaned = text.trim();
  if (cleaned.length < 12) {
    return {
      allowed: false,
      flagged: false,
      reason: 'Please provide constructive feedback of at least 12 characters.',
    };
  }

  for (const pattern of ABUSIVE_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        allowed: false,
        flagged: true,
        reason:
          'Feedback blocked by moderation policy: abusive, harassing, or defamatory language is not permitted. Please share respectful, constructive academic observations.',
      };
    }
  }

  const uppercaseRatio =
    cleaned.replace(/[^A-Za-z]/g, '').length > 10
      ? cleaned.replace(/[^A-Z]/g, '').length / cleaned.replace(/[^A-Za-z]/g, '').length
      : 0;

  if (uppercaseRatio > 0.75) {
    return {
      allowed: true,
      flagged: true,
      reason: 'Excessive capitalization flagged for moderator review.',
    };
  }

  return { allowed: true, flagged: false };
}

function sanitizePdfText(value: string): string {
  return value
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars = 84): string[] {
  const rawParagraphs = text.split(/\r?\n/);
  const lines: string[] = [];
  for (const para of rawParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxChars) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

/** Generates a downloadable & previewable PDF Blob in browser memory. */
export function buildStudyMaterialPdfBlob(material: StudyMaterial): Blob {
  if (material.fileDataUrl && material.fileDataUrl.startsWith('data:application/pdf')) {
    const base64 = material.fileDataUrl.split(',')[1] || '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: 'application/pdf' });
  }

  const headerLines = [
    'CAMPUSNEXA.AI - DIGITAL LIBRARY',
    `Title: ${material.title}`,
    `Subject: ${material.subjectName} | Semester ${material.semester} | ${material.unitLabel}`,
    `Category: ${material.category} | Type: ${material.materialType}`,
    `Uploaded by: ${material.uploaderName}`,
    '------------------------------------------------------------------------------------',
  ];

  const bodyLines = wrapLines(`${material.description}\n\n${material.contentText}`, 82);
  const allLines = [...headerLines, ...bodyLines].slice(0, 46);

  const textOps = allLines
    .map((line, index) => {
      const y = 760 - index * 15;
      const safe = sanitizePdfText(line);
      const fontSize = index === 0 ? 13 : index === 1 ? 11 : 9.5;
      return `BT /F1 ${fontSize} Tf 46 ${y} Td (${safe}) Tj ET`;
    })
    .join('\n');

  const streamContent = `${textOps}\n`;
  const encoder = new TextEncoder();
  const streamByteLen = encoder.encode(streamContent).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${streamContent}endstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefStart = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}
