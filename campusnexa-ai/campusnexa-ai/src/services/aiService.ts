import type {
  CampusEvent,
  ComplaintCategory,
  ComplaintPriority,
  Facility,
  FacultyProfile,
  NotesSummaryResult,
  StudyMaterial,
  UserProfile,
} from '@/types/campus';

const PRIVATE_QUERY_REGEX =
  /\b(other student|another student|someone else['’]?s|priya['’]?s|aarav['’]?s|friend['’]?s|all students['’]?|roll\s*no|password|marks of|attendance of|grievance of)\b|\b(priya|aarav)\b.*\b(marks|attendance|grievance|grades)\b/i;

export interface AiChatResponse {
  reply: string;
  mode: 'live' | 'demo' | 'guard';
  providerLabel: string;
}

export async function askCampusAssistant(
  prompt: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  context: {
    user: UserProfile | null;
    facilities: Facility[];
    faculty: FacultyProfile[];
    events: CampusEvent[];
    materials: StudyMaterial[];
  }
): Promise<AiChatResponse> {
  const cleaned = prompt.trim();
  if (!cleaned) {
    throw new Error('Please enter a question for CampusNexa.ai.');
  }

  if (PRIVATE_QUERY_REGEX.test(cleaned)) {
    return {
      mode: 'guard',
      providerLabel: 'Privacy Guard',
      reply:
        'Privacy Protection Notice: CampusNexa.ai strictly isolates private academic data. I cannot look up or disclose another student’s marks, attendance, complaints, or confidential grievances. Please open your own Student Dashboard to view your personal records.',
    };
  }

  // Try secure server-side Vercel endpoint first (reads GEMINI_API_KEY / OPENAI_API_KEY server-side)
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6500);
    const response = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        prompt: cleaned,
        history,
        campusContext: {
          userRole: context.user?.role || 'guest',
          department: context.user?.department || 'General',
          facilitiesSummary: context.facilities
            .slice(0, 12)
            .map((f) => `${f.name} (${f.category}): ${f.location}, Hours: ${f.operatingHours}, Contact: ${f.contactPhone}`)
            .join('\n'),
          facultySummary: context.faculty
            .slice(0, 6)
            .map((f) => `${f.name} (${f.department}, ${f.designation}) - Subjects: ${f.subjectsTaught.join(', ')} - Office Hours: ${f.officeHours}`)
            .join('\n'),
          eventsSummary: context.events
            .slice(0, 4)
            .map((e) => `${e.title} (${e.category}) on ${e.date.slice(0, 10)} at ${e.venue}`)
            .join('\n'),
        },
      }),
    });
    window.clearTimeout(timer);

    if (response.ok) {
      const data = await response.json();
      if (data?.mode === 'live' && data?.reply) {
        return {
          reply: data.reply,
          mode: 'live',
          providerLabel: `Live AI (${String(data.provider || 'Cloud LLM').toUpperCase()})`,
        };
      }
      if (data?.mode === 'live-guard' && data?.reply) {
        return {
          reply: data.reply,
          mode: 'guard',
          providerLabel: 'Server Privacy Guard',
        };
      }
    }
  } catch {
    // Expected when running static Vite dev server or when serverless route is offline -> cleanly fall back to labeled Demo Mode
  }

  return buildDemoAssistantResponse(cleaned, context);
}

function buildDemoAssistantResponse(
  query: string,
  context: {
    user: UserProfile | null;
    facilities: Facility[];
    faculty: FacultyProfile[];
    events: CampusEvent[];
    materials: StudyMaterial[];
  }
): AiChatResponse {
  const q = query.toLowerCase();

  // Check Campus Facility match
  const matchedFacility = context.facilities.find(
    (f) =>
      q.includes(f.category.toLowerCase()) ||
      q.includes(f.name.toLowerCase()) ||
      (q.includes('canteen') && f.category === 'Canteen') ||
      (q.includes('food') && f.category === 'Canteen') ||
      (q.includes('medical') && f.category === 'Medical assistance') ||
      (q.includes('doctor') && f.category === 'Medical assistance') ||
      (q.includes('library') && f.category === 'Library') ||
      (q.includes('shuttle') && f.category === 'Transportation') ||
      (q.includes('bus') && f.category === 'Transportation') ||
      (q.includes('emergency') && f.category === 'Emergency contacts')
  );

  if (matchedFacility) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply: `**${matchedFacility.name}** (${matchedFacility.category})\n\n- **Location:** ${matchedFacility.location} — *${matchedFacility.building}*\n- **Hours:** ${matchedFacility.operatingHours}\n- **Status:** ${matchedFacility.status}\n- **Contact:** ${matchedFacility.contactPhone} | ${matchedFacility.contactEmail}\n- **Highlights:** ${matchedFacility.highlights.join(' • ')}`,
    };
  }

  // Check Faculty match
  const matchedFaculty = context.faculty.find(
    (f) =>
      q.includes(f.name.toLowerCase()) ||
      f.subjectsTaught.some((s) => q.includes(s.toLowerCase())) ||
      (q.includes('faculty') && q.includes(f.department.split(' ')[0].toLowerCase()))
  );

  if (matchedFaculty || /\b(faculty|professor|office hours|consultation|teacher)\b/i.test(q)) {
    const target = matchedFaculty || context.faculty[0];
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply: matchedFaculty
        ? `**${target.name}** — ${target.designation}\n- **Department:** ${target.department}\n- **Subjects:** ${target.subjectsTaught.join(', ')}\n- **Office Hours:** ${target.officeHours} (${target.consultationAvailable ? 'Consultation Open' : 'By Appointment'})\n- **Cabin:** ${target.cabinLocation}\n- **Email:** ${target.officialEmail}`
        : `Here are key faculty contacts from the directory:\n${context.faculty
            .slice(0, 4)
            .map((f) => `- **${f.name}** (${f.department}) — *${f.officeHours}* • ${f.cabinLocation}`)
            .join('\n')}\n\nVisit the **Faculty Directory** page to filter by subject or submit verified student ratings.`,
    };
  }

  // Complaint guidance
  if (/\b(complaint|report|broken|fan|wifi|wi-fi|leak|electricity|washroom|maintenance)\b/i.test(q)) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply:
        `**How Campus Issue Reporting Works:**\n1. Go to **Student Dashboard → Report Issue** (or click *Report Campus Issue*).\n2. Enter the title, select a category (e.g., *Broken fans*, *Wi-Fi problems*, *Water leakage*), building, floor, and room number.\n3. Upload an optional photo and submit.\n4. Track live progress through **Submitted → Under Review → Assigned → In Progress → Resolved** with instant notifications at each step.`,
    };
  }

  // Exam & Events guidance
  if (/\b(exam|examination|hackathon|workshop|event|schedule|timetable)\b/i.test(q)) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply: `**Upcoming Campus Highlights & Exam Info:**\n- End-Semester Exams begin **December 22, 2026** (carry your smart ID card 20 minutes early).\n${context.events
        .slice(0, 3)
        .map((e) => `- **${e.title}** (${e.category}) — ${e.date.slice(0, 10)} at *${e.venue}*`)
        .join('\n')}\n\nOpen **Events & Notices** or **Academics** for full timetables and RSVP registration.`,
    };
  }

  // Academic Concept Explanations (CS, AI, Math, Programming)
  if (/\b(raft|consensus|paxos|distributed)\b/i.test(q)) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply:
        `**Raft Consensus Explained:**\nRaft breaks distributed consensus into three clean sub-problems:\n1. **Leader Election:** Nodes start as Followers; if a randomized timeout expires without a Leader heartbeat, a node becomes Candidate and requests votes. A strict majority ($N/2 + 1$) guarantees at most one leader per term.\n2. **Log Replication:** Clients write only to the Leader, which replicates entries via \`AppendEntries\` RPCs and commits once a majority acknowledges.\n3. **Safety:** Candidates without all committed entries cannot win elections.`,
    };
  }

  if (/\b(transformer|attention|self-attention|deep learning|layernorm|rag)\b/i.test(q)) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply:
        `**Transformer Self-Attention Breakdown:**\n- Each token projects into **Query (Q)**, **Key (K)**, and **Value (V)** vectors.\n- Attention weights compute $\\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$. Dividing by $\\sqrt{d_k}$ keeps dot-product variance stable so softmax gradients don't vanish.\n- **Multi-Head Attention** runs multiple projections in parallel so the model captures syntax, coreference, and semantics simultaneously.\n- Check **Digital Library → AI & ML** for Prof. Vikram Sethi's unit notes!`,
    };
  }

  if (/\b(sql|database|index|rls|b\+\s*tree|acid|normalization)\b/i.test(q)) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply:
        `**Database Internals Quick Guide:**\n- **B+ Trees** keep all row pointers in sorted leaf nodes linked sequentially, enabling fast $O(\\log N)$ lookups and range scans.\n- **ACID** ensures Atomicity, Consistency, Isolation, and Durability across concurrent transactions.\n- **Row Level Security (RLS)** enforces per-user filters right inside PostgreSQL so students can never query another student's marks or grievances.`,
    };
  }

  if (/\b(note|notes|library|pdf|pyq|summarizer|study)\b/i.test(q)) {
    return {
      mode: 'demo',
      providerLabel: 'Demo AI Mode (Local Engine)',
      reply: `**Digital Library & AI Summarizer:**\nWe currently host **${context.materials.length} curated study packages** spanning First Year Engineering, CSE, AI & ML, Electronics, Physics, Mathematics, and Programming:\n${context.materials
        .slice(0, 3)
        .map((m) => `- **${m.title}** (*${m.materialType}*, Sem ${m.semester})`)
        .join('\n')}\n\nYou can preview PDFs, download materials, or open **AI Notes Summarizer** to generate bullet summaries and practice questions.`,
    };
  }

  // General structured answer
  return {
    mode: 'demo',
    providerLabel: 'Demo AI Mode (Local Engine)',
    reply: `I am running in **Demo AI Mode** (no server LLM key configured). Here is how I can help you right now:\n\n- **Campus Facilities & Contacts:** Ask about *Library hours*, *Canteen*, *Medical Clinic*, *EV Shuttle*, or *Emergency contacts*.\n- **Faculty & Office Hours:** Ask for *Dr. Ananya Verma*, *Dr. Vikram Sethi*, or any department.\n- **Academic Concepts:** Ask about *Raft consensus*, *Transformer self-attention*, *PostgreSQL RLS & B+ Trees*, or *Digital Library notes*.\n- **Campus Workflows:** Ask how to *submit maintenance complaints*, *check exam dates*, or *summarize study notes*.`,
  };
}

export async function summarizeStudyNotes(title: string, content: string): Promise<NotesSummaryResult> {
  const cleaned = content.trim();
  if (cleaned.length < 40) {
    throw new Error('Please paste or upload at least 40 characters of study material to summarize.');
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch('/api/ai/summarize-notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ title, content: cleaned }),
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data?.mode === 'live' && data?.summary) {
        return {
          title,
          mode: 'live',
          providerLabel: `Live AI (${String(data.provider || 'Cloud LLM').toUpperCase()})`,
          executiveSummary: data.summary.executiveSummary || '',
          keyConcepts: Array.isArray(data.summary.keyConcepts) ? data.summary.keyConcepts : [],
          bulletPoints: Array.isArray(data.summary.bulletPoints) ? data.summary.bulletPoints : [],
          practiceQuestions: Array.isArray(data.summary.practiceQuestions) ? data.summary.practiceQuestions : [],
          examTip: data.summary.examTip || '',
        };
      }
    }
  } catch {
    // Fall back gracefully to deterministic Demo Mode summarizer
  }

  // Deterministic extractive & structural Demo Mode summarizer
  const sentences = cleaned
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  const bulletPoints = (sentences.length > 0 ? sentences : [cleaned]).slice(0, 5);
  const words = cleaned
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 5 && !/^(should|because|through|between|during|within|which|where|about|these|those|their)$/i.test(w));

  const freq = new Map<string, number>();
  for (const w of words) {
    const key = w.toLowerCase();
    freq.set(key, (freq.get(key) || 0) + 1);
  }
  const keyConcepts = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));

  return {
    title,
    mode: 'demo',
    providerLabel: 'Demo AI Mode (Extractive Summarizer)',
    executiveSummary:
      bulletPoints.slice(0, 2).join(' ') ||
      `Structured summary extracted from "${title}" covering ${keyConcepts.slice(0, 3).join(', ')}.`,
    keyConcepts: keyConcepts.length > 0 ? keyConcepts : ['Core Definitions', 'System Architecture', 'Exam Formulas'],
    bulletPoints,
    practiceQuestions: [
      `Explain the core mechanism of ${keyConcepts[0] || title} with a clear diagram or example.`,
      `Compare trade-offs and edge cases discussed in "${title}".`,
      `Write short notes on ${keyConcepts[1] || 'key properties'} and where it applies in real-world systems.`,
    ],
    examTip:
      'Focus on definitions, boundary conditions, and step-by-step derivations; rewrite the 3 practice answers from memory before the exam.',
  };
}

export async function generateDoubtExplanation(
  subjectName: string,
  title: string,
  question: string,
  user: UserProfile | null
): Promise<{ explanation: string; mode: 'live' | 'demo' }> {
  const prompt = `Explain this university student academic doubt clearly in 4-6 concise steps.\nSubject: ${subjectName}\nTopic: ${title}\nQuestion: ${question}`;
  const res = await askCampusAssistant(prompt, [], {
    user,
    facilities: [],
    faculty: [],
    events: [],
    materials: [],
  });

  if (res.mode === 'live') {
    return { explanation: res.reply, mode: 'live' };
  }

  return {
    mode: 'demo',
    explanation: `**Demo AI Step-by-Step Guide (${subjectName}):**\n1. **Identify Core Principle:** Your question focuses on *"${title}"*.\n2. **Break Down Variables & Constraints:** Separate input assumptions from expected invariants in ${subjectName}.\n3. **Mechanism:** Verify base cases first, trace state transitions or mathematical steps carefully, and check complexity/boundary limits.\n4. **Next Step:** If you want faculty verification on an edge case or exam rubric, click **"Send to Faculty"** to route this doubt directly to your professor.`,
  };
}

export function suggestComplaintClassification(
  title: string,
  description: string
): { category: ComplaintCategory; priority: ComplaintPriority; reason: string } {
  const text = `${title} ${description}`.toLowerCase();

  if (/\b(spark|shock|short circuit|fire|live wire|power out|blackout|electric)\b/.test(text)) {
    return {
      category: /\bfan\b/.test(text) ? 'Broken fans' : 'Electricity problems',
      priority: 'Critical',
      reason: 'Electrical hazard keywords detected — elevated to Critical priority.',
    };
  }
  if (/\b(leak|flood|burst pipe|seepage|water)\b/.test(text)) {
    return {
      category: 'Water leakage',
      priority: 'High',
      reason: 'Active water leakage risks structural or slip hazards.',
    };
  }
  if (/\b(wifi|wi-fi|internet|router|network|packet|ethernet)\b/.test(text)) {
    return {
      category: 'Wi-Fi problems',
      priority: 'High',
      reason: 'Network connectivity issue mapped to Campus IT services.',
    };
  }
  if (/\b(fan|ac|ventilation|cooling)\b/.test(text)) {
    return {
      category: 'Broken fans',
      priority: 'Medium',
      reason: 'Classroom/hostel cooling hardware issue.',
    };
  }
  if (/\b(washroom|toilet|restroom|sink|flush)\b/.test(text)) {
    return {
      category: 'Washroom maintenance',
      priority: 'High',
      reason: 'Sanitation and plumbing maintenance required.',
    };
  }
  if (/\b(oscilloscope|lab|microscope|instrument|workstation|equipment|gpu)\b/.test(text)) {
    return {
      category: 'Laboratory equipment issues',
      priority: 'Medium',
      reason: 'Academic laboratory hardware calibration or repair needed.',
    };
  }
  if (/\b(library|reading pod|book|study hall)\b/.test(text)) {
    return {
      category: 'Library issues',
      priority: 'Medium',
      reason: 'Central Digital Library facility support required.',
    };
  }
  if (/\b(clean|trash|garbage|dust|sweeping|hygiene)\b/.test(text)) {
    return {
      category: 'Cleanliness problems',
      priority: 'Medium',
      reason: 'Housekeeping & campus sanitation service.',
    };
  }
  if (/\b(projector|bench|desk|board|chair|classroom)\b/.test(text)) {
    return {
      category: 'Classroom problems',
      priority: 'Medium',
      reason: 'Smart classroom infrastructure maintenance.',
    };
  }

  return {
    category: 'Other campus-related issues',
    priority: 'Low',
    reason: 'General campus maintenance request.',
  };
}
