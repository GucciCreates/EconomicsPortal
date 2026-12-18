/**
 * EconomicsPortal — Seed Mock Data (v3)
 * Used for instant preview, offline demo, and tests.
 */

export const MOCK_USERS = [
  { name: "Dr. Numan", role: "instructor", team: "-", pin: "100200" },
  { name: "Shehroz", role: "group_leader", team: "Shehroz", pin: "111222" },
  { name: "Sajal", role: "assistant", team: "Shehroz", pin: "111333" },
  { name: "Amina", role: "team_leader", team: "Amina", pin: "2101" },
  { name: "Bilal", role: "member", team: "Amina", pin: "2002" },
  { name: "Danish", role: "member", team: "Amina", pin: "2003" },
  { name: "Fatima", role: "member", team: "Amina", pin: "2004" },
  { name: "Ayesha (Quetta)", role: "team_leader", team: "Ayesha", pin: "3101" },
  { name: "Hira", role: "member", team: "Ayesha", pin: "3002" },
  { name: "Iqra", role: "member", team: "Ayesha", pin: "3003" },
  { name: "Junaid Akhtar", role: "member", team: "Ayesha", pin: "3004" },
  { name: "Lareb", role: "team_leader", team: "Lareb", pin: "4101" },
  { name: "Kamran", role: "member", team: "Lareb", pin: "4002" },
  { name: "Laiba Noor", role: "member", team: "Lareb", pin: "4003" },
  { name: "Moiz", role: "member", team: "Lareb", pin: "4004" },
  { name: "Nabeel", role: "member", team: "Shehroz", pin: "1113" },
  { name: "Omar", role: "member", team: "Shehroz", pin: "1114" },
];

/** yyyy-mm-dd, `n` days from today. */
const inDays = (n) => {
  const d = new Date(Date.now() + n * 24 * 60 * 60 * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Economics is built in (a blank subjectId); these are the other subjects.
export const MOCK_SUBJECTS = [
  { id: "sbj-stats", name: "Statistics", teacher: "Sample Teacher A", color: "teal", archived: false, createdBy: "Shehroz", timestamp: "2026-10-12T09:00:00.000Z" },
  { id: "sbj-comm", name: "Business Communication", teacher: "Sample Teacher B", color: "violet", archived: false, createdBy: "Shehroz", timestamp: "2026-10-12T09:05:00.000Z" },
  { id: "sbj-acc", name: "Accounting", teacher: "", color: "amber", archived: false, createdBy: "Shehroz", timestamp: "2026-10-12T09:10:00.000Z" }
];

export const MOCK_TASKS = [
  {
    id: "tsk-201",
    title: "Group presentation: handling a difficult customer",
    description: "Ten slides and a five-minute role play. Every team member speaks.",
    team: "ALL",
    dueDate: inDays(6),
    fileUrl: "",
    createdBy: "Shehroz",
    status: "open",
    subjectId: "sbj-comm",
    mode: "team",
    timestamp: "2026-10-23T10:00:00.000Z"
  },
  {
    id: "tsk-202",
    title: "Probability worksheet",
    description: "Questions 1 to 12. Show your working.",
    team: "Amina",
    dueDate: inDays(3),
    fileUrl: "",
    createdBy: "Amina",
    status: "open",
    subjectId: "sbj-stats",
    mode: "individual",
    timestamp: "2026-10-23T12:00:00.000Z"
  },
  {
    id: "tsk-101",
    title: "Macroeconomics Cycle 1: IS-LM Equilibrium Notes",
    description: "Read Chapter 4 and summarize the monetary and fiscal policy shifts on interest rates and output.",
    team: "ALL",
    dueDate: "2026-11-01",
    fileUrl: "https://drive.google.com/drive/folders/economics-portal-demo",
    createdBy: "Shehroz",
    status: "open",
    timestamp: "2026-10-20T10:00:00.000Z"
  },
  {
    id: "tsk-102",
    title: "Inflation & Phillips Curve Case Analysis",
    description: "Analyze the 2020-2023 stagflation data across developing economies.",
    team: "Ayesha",
    dueDate: "2026-11-05",
    fileUrl: "https://drive.google.com/drive/folders/economics-portal-demo",
    createdBy: "Dr. Numan",
    status: "open",
    timestamp: "2026-10-21T14:30:00.000Z"
  },
  {
    id: "tsk-103",
    title: "Econometrics Problem Set 2",
    description: "Run OLS regressions on the provided GDP dataset and explain R-squared.",
    team: "Amina",
    dueDate: "2026-10-28",
    fileUrl: "",
    createdBy: "Amina",
    status: "done",
    timestamp: "2026-10-18T09:00:00.000Z"
  },
  {
    id: "tsk-104",
    title: "Monetary Policy Transmission Mechanism Presentation",
    description: "Prepare 5 slides on how interest rate hikes transmit to aggregate demand.",
    team: "Shehroz",
    dueDate: "2026-11-04",
    fileUrl: "https://drive.google.com/drive/folders/economics-portal-demo",
    createdBy: "Shehroz",
    status: "open",
    timestamp: "2026-10-22T11:15:00.000Z"
  }
];

export const MOCK_MARKS = [
  // Unit 1: IS-LM Macro
  { id: "mk-1", member: "Bilal", team: "Amina", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 88, submission: "Yes", attendance: "95%", previewDone: "Yes", peerRating: "4.5", punctual: "Yes", notes: "Great grasp of Keynesian cross", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-2", member: "Danish", team: "Amina", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 48, submission: "No", attendance: "80%", previewDone: "No", peerRating: "3.0", punctual: "No", notes: "Missed submission deadline", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-3", member: "Fatima", team: "Amina", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 92, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "5.0", punctual: "Yes", notes: "Outstanding analytical work", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-4", member: "Hira", team: "Ayesha", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 82, submission: "Yes", attendance: "90%", previewDone: "Yes", peerRating: "4.0", punctual: "Yes", notes: "Well structured argument", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-5", member: "Iqra", team: "Ayesha", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 45, submission: "No", attendance: "75%", previewDone: "No", peerRating: "3.2", punctual: "No", notes: "Needs focus on balance of payments", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-6", member: "Junaid Akhtar", team: "Ayesha", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 78, submission: "Yes", attendance: "88%", previewDone: "Yes", peerRating: "4.0", punctual: "Yes", notes: "Solid overall effort", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-7", member: "Kamran", team: "Lareb", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 85, submission: "Yes", attendance: "95%", previewDone: "Yes", peerRating: "4.5", punctual: "Yes", notes: "Clear diagrams and math", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-8", member: "Laiba Noor", team: "Lareb", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 91, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "5.0", punctual: "Yes", notes: "Top paper in cohort", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-9", member: "Moiz", team: "Lareb", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 72, submission: "Yes", attendance: "80%", previewDone: "Yes", peerRating: "3.8", punctual: "Yes", notes: "Revise liquidity preference", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-10", member: "Nabeel", team: "Shehroz", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 89, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "4.8", punctual: "Yes", notes: "Excellent consistency", editedBy: "", timestamp: "2026-10-10" },
  { id: "mk-11", member: "Omar", team: "Shehroz", cycle: "Unit 1: IS-LM Macro", mockNumber: "", quizScore: 86, submission: "Yes", attendance: "95%", previewDone: "Yes", peerRating: "4.5", punctual: "Yes", notes: "Strong quantitative presentation", editedBy: "", timestamp: "2026-10-10" },

  // Unit 2: Monetary Policy (Recent - gives historical trend and delta)
  { id: "mk-12", member: "Bilal", team: "Amina", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 92, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "4.8", punctual: "Yes", notes: "+4 delta, mastered IS-LM shifts", editedBy: "Dr. Numan", timestamp: "2026-10-18" },
  { id: "mk-13", member: "Danish", team: "Amina", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 46, submission: "No", attendance: "70%", previewDone: "No", peerRating: "2.8", punctual: "No", notes: "Support plan needed, second low assessment", editedBy: "Dr. Numan", timestamp: "2026-10-18" },
  { id: "mk-14", member: "Fatima", team: "Amina", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 95, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "5.0", punctual: "Yes", notes: "Consistent excellence", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-15", member: "Hira", team: "Ayesha", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 88, submission: "Yes", attendance: "95%", previewDone: "Yes", peerRating: "4.5", punctual: "Yes", notes: "Strong improvement (+6)", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-16", member: "Iqra", team: "Ayesha", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 44, submission: "No", attendance: "65%", previewDone: "No", peerRating: "3.0", punctual: "No", notes: "At-risk; consult group leader", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-17", member: "Junaid Akhtar", team: "Ayesha", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 82, submission: "Yes", attendance: "90%", previewDone: "Yes", peerRating: "4.2", punctual: "Yes", notes: "Solid advance (+4)", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-18", member: "Kamran", team: "Lareb", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 88, submission: "Yes", attendance: "95%", previewDone: "Yes", peerRating: "4.5", punctual: "Yes", notes: "High accuracy", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-19", member: "Laiba Noor", team: "Lareb", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 94, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "5.0", punctual: "Yes", notes: "Highest quiz score in cohort", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-20", member: "Moiz", team: "Lareb", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 76, submission: "Yes", attendance: "85%", previewDone: "Yes", peerRating: "4.0", punctual: "Yes", notes: "Good upward trend (+4)", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-21", member: "Nabeel", team: "Shehroz", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 91, submission: "Yes", attendance: "100%", previewDone: "Yes", peerRating: "4.9", punctual: "Yes", notes: "Steady performance", editedBy: "", timestamp: "2026-10-18" },
  { id: "mk-22", member: "Omar", team: "Shehroz", cycle: "Unit 2: Monetary Policy", mockNumber: "1", quizScore: 89, submission: "Yes", attendance: "95%", previewDone: "Yes", peerRating: "4.6", punctual: "Yes", notes: "Very thorough analysis", editedBy: "", timestamp: "2026-10-18" }
];

export const MOCK_SUBMISSIONS = [
  { id: "sub-1", taskId: "tsk-101", member: "Bilal", team: "Amina", content: "Submitted summary notes on IS-LM model.", fileUrl: "https://drive.google.com", gradingRequested: true, requestedBy: "Amina", reviewNotes: "All questions complete and checked.", timestamp: "2026-10-21T18:00:00.000Z" },
  { id: "sub-2", taskId: "tsk-101", member: "Hira", team: "Ayesha", content: "IS-LM shifts analyzed with 4 scenarios.", fileUrl: "", gradingRequested: false, requestedBy: "", reviewNotes: "", timestamp: "2026-10-22T08:30:00.000Z" },
  { id: "sub-3", taskId: "tsk-101", member: "Nabeel", team: "Shehroz", content: "Completed and checked by team leader.", fileUrl: "https://drive.google.com", gradingRequested: true, requestedBy: "Shehroz", reviewNotes: "Ready for assistant audit.", timestamp: "2026-10-22T19:45:00.000Z" }
];

export const MOCK_TEAM_MESSAGES = [
  {
    id: "tm-1",
    team: "Amina",
    author: "Amina",
    message: "Welcome Team Amina! Please turn in your IS-LM problem sets by tonight. I will review submissions and forward them to Sajal for official grading.",
    timestamp: "2026-10-23T11:00:00.000Z"
  },
  {
    id: "tm-2",
    team: "Ayesha",
    author: "Ayesha (Quetta)",
    message: "Great effort on Cycle 2 everyone! Hira and Junaid, please coordinate with Iqra for our Friday practice session.",
    timestamp: "2026-10-24T15:30:00.000Z"
  }
];

export const MOCK_MENTORSHIP = [
  {
    id: "mnt-1",
    student: "Danish",
    mentor: "Fatima",
    team: "Amina",
    status: "active",
    milestones: [
      "Weekly 30-min concept review on IS-LM model",
      "Pre-check problem set with Fatima before submission",
      "Achieve score >= 65 in Cycle 3 mock"
    ],
    assignedBy: "Shehroz",
    timestamp: "2026-10-22T10:00:00.000Z"
  }
];

export const MOCK_ESCALATIONS = [
  {
    id: "esc-1",
    raisedBy: "Iqra",
    team: "Ayesha",
    topic: "Clarification on Quiz 2 Equation derivation",
    details: "Looking for guidance on whether the open economy exchange rate variable is exogenous or endogenous in Question 3.",
    severity: "normal",
    status: "open",
    timestamp: "2026-10-22T16:00:00.000Z"
  },
  {
    id: "esc-2",
    raisedBy: "Danish",
    team: "Amina",
    topic: "Midterm date conflict with lab session",
    details: "The announced presentation slot overlaps with the department econometrics software lab. Requesting team rescheduling.",
    severity: "severe",
    status: "open",
    timestamp: "2026-10-23T09:15:00.000Z"
  },
  {
    id: "esc-3",
    raisedBy: "Moiz",
    team: "Lareb",
    topic: "Solved: Assignment 1 PDF permission",
    details: "Google Drive folder was set to restricted; now accessible.",
    severity: "normal",
    status: "closed",
    timestamp: "2026-10-19T11:20:00.000Z"
  }
];

export const MOCK_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    title: "Midterm Assessment Schedule & Coverage",
    body: "The Economics Midterm will cover IS-LM, Aggregate Supply/Demand, and Inflation dynamics. Review session scheduled for Thursday.",
    pinned: true,
    postedBy: "Dr. Numan",
    timestamp: "2026-10-24T10:00:00.000Z"
  },
  {
    id: "ann-2",
    title: "Cycle 2 Scorecard Audit Complete",
    body: "All cycle 2 marks and mock scores have been verified. Team leaders please check that all peer ratings have been logged.",
    pinned: false,
    postedBy: "Shehroz",
    timestamp: "2026-10-22T14:00:00.000Z"
  }
];

export const MOCK_QUIZZES = [
  {
    id: "qz-1",
    title: "Mock 3: Monetary Policy & Open Economy Macro",
    scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    scope: "ALL",
    notes: "Duration: 45 mins. 20 MCQs and 1 structured problem.",
    timestamp: "2026-10-25T09:00:00.000Z"
  },
  {
    id: "qz-2",
    title: "Cycle 3 Flash Quiz: Exchange Rate Regimes",
    scheduledAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    scope: "Amina",
    notes: "Covers Mundell-Fleming model equations.",
    timestamp: "2026-10-25T11:00:00.000Z"
  }
];

export const MOCK_GOALS = [
  {
    name: "Bilal",
    team: "Amina",
    target: 95,
    description: "Maintain score above 90 and achieve 95 in Mock 3",
    setAt: "2026-10-20T12:00:00.000Z"
  },
  {
    name: "Danish",
    team: "Amina",
    target: 70,
    description: "Recover from at-risk status and hit 70+ in Cycle 3",
    setAt: "2026-10-21T15:00:00.000Z"
  }
];

// Helper to compute team averages
export function computeMockTeamAverages(marks) {
  const byTeam = {};
  marks.forEach(m => {
    const score = Number(m.quizScore);
    if (isNaN(score)) return;
    if (!byTeam[m.team]) byTeam[m.team] = [];
    byTeam[m.team].push(score);
  });
  const result = {};
  Object.keys(byTeam).forEach(team => {
    const arr = byTeam[team];
    result[team] = Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;
  });
  return result;
}

function isYes(v) {
  const s = String(v).trim().toLowerCase();
  return s === "yes" || s === "true" || s === "done" || s === "1" || s === "on time" || s === "100%";
}

function rateOfYes(rows, field) {
  const relevant = rows.filter(r => r[field] !== "" && r[field] !== undefined && r[field] !== null);
  if (!relevant.length) return null;
  const yesCount = relevant.filter(r => isYes(r[field])).length;
  return Math.round((yesCount / relevant.length) * 100);
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

export function computeMockMemberMetrics(marks, escalations) {
  const byMember = {};
  marks.forEach(m => {
    if (!byMember[m.member]) byMember[m.member] = [];
    byMember[m.member].push(m);
  });

  const result = {};
  Object.keys(byMember).forEach(member => {
    const rows = byMember[member].slice().sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const team = rows[rows.length - 1].team;

    let streak = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
      const passed = Number(rows[i].quizScore) >= 50 && isYes(rows[i].submission);
      if (passed) streak++; else break;
    }

    const scored = rows.filter(r => r.quizScore !== "" && !isNaN(Number(r.quizScore)));
    const avgScore = scored.length ? round1(scored.reduce((sum, r) => sum + Number(r.quizScore), 0) / scored.length) : 0;
    const lastCycleScore = scored.length ? Number(scored[scored.length - 1].quizScore) : 0;

    let improvementDelta = null;
    if (scored.length >= 2) {
      improvementDelta = round1(Number(scored[scored.length - 1].quizScore) - Number(scored[scored.length - 2].quizScore));
    }

    let mockDelta = null;
    const mocks = rows.filter(r => r.mockNumber !== "" && r.mockNumber !== undefined && r.mockNumber !== null)
      .sort((a, b) => Number(a.mockNumber) - Number(b.mockNumber));
    if (mocks.length >= 2) {
      mockDelta = round1(Number(mocks[mocks.length - 1].quizScore) - Number(mocks[mocks.length - 2].quizScore));
    }

    const ratings = rows.map(r => Number(r.peerRating)).filter(v => !isNaN(v) && v > 0);
    const avgPeerRating = ratings.length ? round1(ratings.reduce((a, b) => a + b, 0) / ratings.length) : null;

    const previewRate = rateOfYes(rows, "previewDone");
    const punctualityRate = rateOfYes(rows, "punctual");

    const doubtCount = escalations.filter(es => es.raisedBy === member).length;

    const lastTwo = rows.slice(-2);
    const atRisk = lastTwo.length === 2 && lastTwo.every(r =>
      !isYes(r.submission) || (r.quizScore !== "" && Number(r.quizScore) < 50)
    );

    result[member] = {
      member,
      team,
      streak,
      avgScore,
      lastCycleScore,
      delta: improvementDelta !== null ? improvementDelta : 0,
      improvementDelta,
      mockDelta,
      avgPeerRating,
      previewRate,
      punctualityRate,
      doubtCount,
      atRisk,
      cycles: rows.length
    };
  });
  return result;
}

export const MOCK_TASK_PARTS = [
  { id: "prt-1", taskId: "tsk-201", team: "Amina", title: "Opening and problem", owner: "Bilal", dueDate: inDays(2), status: "doing", createdBy: "Amina", timestamp: "2026-10-23T13:00:00.000Z", updatedAt: "2026-10-24T09:00:00.000Z" },
  { id: "prt-2", taskId: "tsk-201", team: "Amina", title: "Slides and design", owner: "Fatima", dueDate: inDays(4), status: "done", createdBy: "Amina", timestamp: "2026-10-23T13:01:00.000Z", updatedAt: "2026-10-24T10:00:00.000Z" },
  { id: "prt-3", taskId: "tsk-201", team: "Amina", title: "Role play script", owner: "Danish", dueDate: inDays(4), status: "todo", createdBy: "Amina", timestamp: "2026-10-23T13:02:00.000Z", updatedAt: "2026-10-23T13:02:00.000Z" }
];

export const MOCK_TASK_COMMENTS = [
  { id: "cmt-1", taskId: "tsk-201", team: "Amina", author: "Amina", role: "team_leader", message: "Let's rehearse once before we submit. Is Thursday okay for everyone?", timestamp: "2026-10-23T14:00:00.000Z" },
  { id: "cmt-2", taskId: "tsk-201", team: "Amina", author: "Fatima", role: "member", message: "Thursday works. The slides are ready for your lines.", timestamp: "2026-10-24T10:05:00.000Z" }
];

export const MOCK_RESOURCES = [
  { id: "res-1", subjectId: "", team: "ALL", title: "IS-LM revision notes", kind: "notes", url: "https://drive.google.com/drive/folders/economics-portal-demo", addedBy: "Shehroz", timestamp: "2026-10-21T10:00:00.000Z" },
  { id: "res-2", subjectId: "sbj-stats", team: "ALL", title: "Statistics past paper", kind: "past_paper", url: "https://drive.google.com/drive/folders/statistics-demo", addedBy: "Sajal", timestamp: "2026-10-22T10:00:00.000Z" },
  { id: "res-3", subjectId: "sbj-comm", team: "Amina", title: "Our presentation slides", kind: "slides", url: "https://docs.google.com/presentation/d/demo", addedBy: "Fatima", timestamp: "2026-10-24T10:00:00.000Z" }
];
