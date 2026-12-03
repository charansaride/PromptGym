export interface PromptChallenge {
  id: string;
  order: number;
  title: string;
  skillPillar: 'Clarity' | 'Role & Context' | 'Format & Constraints' | 'Reasoning & Examples';
  difficulty: 'Beginner' | 'Intermediate' | 'Challenge';
  xpReward: number;
  scenario: string;
  goal: string;
  weakPrompt: string;
  rubricFocus: string[];
  hint: string;
  starterChips: { label: string; snippet: string }[];
}

export interface PromptTemplate {
  id: string;
  title: string;
  category:
    | 'Exams & Study'
    | 'Coding & DSA'
    | 'Internships & Resume'
    | 'Projects & Hackathons'
    | 'Writing & Emails';
  level: 'Beginner' | 'Intermediate';
  description: string;
  template: string;
}

export const CHALLENGES: PromptChallenge[] = [
  {
    id: 'c1-clear-explainer',
    order: 1,
    title: 'Explain Recursion for Semester Prep',
    skillPillar: 'Clarity',
    difficulty: 'Beginner',
    xpReward: 60,
    scenario:
      'Your Algorithms exam is tomorrow morning and Recursion with base cases still feels foggy. Ask AI for an intuitive explanation instead of textbook jargon.',
    goal: 'Write a prompt that specifies your college level, asks for a real-life analogy, and requests one short dry-run example.',
    weakPrompt: 'Explain recursion.',
    rubricFocus: ['Specify audience level', 'Ask for an everyday analogy', 'Request a step-by-step dry run'],
    hint: 'Mention that you are a 1st-year/2nd-year B.Tech or BCA student, ask for an everyday Indian analogy (like nested tiffin boxes or Russian dolls), and ask for a 4-line code trace.',
    starterChips: [
      { label: '+ Audience', snippet: 'Explain to a 1st-year engineering student ' },
      { label: '+ Analogy', snippet: 'using a relatable everyday analogy. ' },
      { label: '+ Dry Run', snippet: 'Include a 5-line Python example with a step-by-step trace.' },
    ],
  },
  {
    id: 'c2-role-interviewer',
    order: 2,
    title: 'DSA Mock Interview Coach',
    skillPillar: 'Role & Context',
    difficulty: 'Beginner',
    xpReward: 75,
    scenario:
      'You have an upcoming campus placement round in 3 days and want AI to grill you on Arrays and HashMaps one question at a time—not dump a huge list of solutions.',
    goal: 'Assign AI a clear interviewer persona and instruct it to wait for your answer before revealing hints or the optimal solution.',
    weakPrompt: 'Give me DSA interview questions on arrays.',
    rubricFocus: ['Assign a specific role', 'Set interactive turn-taking rules', 'Scope topic & difficulty'],
    hint: 'Start with "Act as a friendly technical interviewer at an Indian product startup..." and explicitly tell it NOT to show the answer until you reply.',
    starterChips: [
      { label: '+ Role', snippet: 'Act as a technical interviewer for campus placements. ' },
      { label: '+ Rule', snippet: 'Ask me one medium Array/HashMap problem and wait for my approach before giving hints. ' },
      { label: '+ Feedback', snippet: 'Rate my time and space complexity after I answer.' },
    ],
  },
  {
    id: 'c3-structured-notes',
    order: 3,
    title: 'Turn Lecture Notes into a Revision Sheet',
    skillPillar: 'Format & Constraints',
    difficulty: 'Beginner',
    xpReward: 80,
    scenario:
      'You copied messy bullet points from a 50-minute DBMS lecture on Normalization (1NF, 2NF, 3NF). You need a clean 1-page cheat sheet you can revise in 5 minutes.',
    goal: 'Control the exact output structure using sections, a comparison table, and a strict length limit.',
    weakPrompt: 'Summarize DBMS normalization.',
    rubricFocus: ['Define exact output sections', 'Request a comparison table', 'Set word/bullet limits'],
    hint: 'Ask for 3 sections: a 1-line summary per normal form, a Markdown table comparing 1NF/2NF/3NF with a student-database example, and 3 viva questions.',
    starterChips: [
      { label: '+ Format', snippet: 'Create a 5-minute revision sheet on DBMS 1NF, 2NF, and 3NF formatted as: ' },
      { label: '+ Table', snippet: '1) A comparison table with one small college database example, ' },
      { label: '+ Constraint', snippet: '2) Under 200 words total, and 3) Two likely viva questions.' },
    ],
  },
  {
    id: 'c4-internship-email',
    order: 4,
    title: 'Cold Email for a Startup Internship',
    skillPillar: 'Format & Constraints',
    difficulty: 'Intermediate',
    xpReward: 90,
    scenario:
      'You want a summer Web Dev internship at a small Bengaluru fintech startup. Generic ChatGPT emails sound fake and get ignored by founders.',
    goal: 'Give AI your real context (projects/skills), set a natural human tone, and cap the email at 120 words with a single clear call-to-action.',
    weakPrompt: 'Write an email asking for an internship.',
    rubricFocus: ['Include student details/placeholders', 'Ban cliché buzzwords', 'Enforce <= 120 words'],
    hint: 'Tell AI: "Avoid buzzwords like passionate, synergy, or esteemed organization. Keep it under 120 words, mention [Project Name], and end with one low-pressure question."',
    starterChips: [
      { label: '+ Context', snippet: 'Write a cold email from a 3rd-year student to a Bengaluru startup engineering lead for a summer React/Node internship. ' },
      { label: '+ Tone Guard', snippet: 'Sound direct and polite—no clichés like "passionate" or "esteemed". ' },
      { label: '+ Length', snippet: 'Keep it under 120 words with placeholders for [My Project] and [GitHub Link].' },
    ],
  },
  {
    id: 'c5-few-shot-club',
    order: 5,
    title: 'Clean Up Messy Club Announcements',
    skillPillar: 'Reasoning & Examples',
    difficulty: 'Intermediate',
    xpReward: 95,
    scenario:
      'Your college coding club receives chaotic WhatsApp forwards ("hey guys workshop tmrw 5pm lab 3 bring laptop!!"). You want AI to rewrite any message into a uniform format.',
    goal: 'Use the Few-Shot pattern: provide 1–2 before/after examples inside your prompt so AI copies your exact style.',
    weakPrompt: 'Format this college event message nicely.',
    rubricFocus: ['Provide 1-2 concrete examples', 'Show input -> output mapping', 'Keep output template consistent'],
    hint: 'Show AI one messy WhatsApp input and your ideal clean output (Title, When, Where, What to bring), then ask it to convert a new message the exact same way.',
    starterChips: [
      { label: '+ Example 1', snippet: 'Convert messy club messages into clean notices following this example:\nInput: "git session today 4pm audi2"\nOutput: "Event: Git Workshop | Time: Today, 4:00 PM | Venue: Audi 2"\n' },
      { label: '+ Task', snippet: 'Now format: "ml study jam sat 10am cs lab 1 bring charged laptop"' },
    ],
  },
  {
    id: 'c6-debug-tle',
    order: 6,
    title: 'Diagnose Time Limit Exceeded (TLE)',
    skillPillar: 'Reasoning & Examples',
    difficulty: 'Intermediate',
    xpReward: 100,
    scenario:
      'Your Python Two-Sum / Pair-Sum solution passed sample cases on LeetCode/CodeChef, but threw TLE on hidden test cases where N = 100,000.',
    goal: 'Ask AI to diagnose the bottleneck step-by-step first before jumping straight to the optimized code.',
    weakPrompt: 'Fix my slow Python loop.',
    rubricFocus: ['State constraints (N = 10^5)', 'Ask for step-by-step complexity analysis', 'Request dry run on bottleneck'],
    hint: 'Ask AI to: 1) calculate the current Big-O operations for N=10^5, 2) explain why Python exceeds ~10^7 ops/sec, and 3) show the O(N) dictionary/set rewrite.',
    starterChips: [
      { label: '+ Constraints', snippet: 'My nested loop Python code gets Time Limit Exceeded for N = 100,000. ' },
      { label: '+ Step-by-Step', snippet: 'First explain step-by-step why the current time complexity fails at N = 10^5, ' },
      { label: '+ Fix', snippet: 'then show the O(N) approach using a dictionary with brief inline comments.' },
    ],
  },
  {
    id: 'c7-hinglish-bridge',
    order: 7,
    title: 'Explain APIs Without Technical Jargon',
    skillPillar: 'Role & Context',
    difficulty: 'Intermediate',
    xpReward: 100,
    scenario:
      'Your non-CS friend from Commerce wants to understand what an "API" is and why Zomato/UPI apps use them, explained warmly in simple everyday terms.',
    goal: 'Set an empathetic explainer role, ban technical acronyms unless explained, and ask for a familiar Indian everyday example (like a restaurant or UPI).',
    weakPrompt: 'What is an API?',
    rubricFocus: ['Target non-technical reader', 'Use a relatable everyday metaphor', 'Avoid unexplained jargon'],
    hint: 'Tell AI to explain it in 3 short paragraphs using a restaurant waiter or UPI payment example, avoiding words like "endpoint", "JSON", or "HTTP protocol".',
    starterChips: [
      { label: '+ Audience', snippet: 'Explain what an API is to a college Commerce student with zero coding background. ' },
      { label: '+ Metaphor', snippet: 'Use an Indian restaurant or UPI app example. ' },
      { label: '+ Guardrail', snippet: 'Avoid technical jargon like JSON or endpoints and keep it under 150 words.' },
    ],
  },
  {
    id: 'c8-sih-pitch',
    order: 8,
    title: 'Stress-Test a Hackathon Idea',
    skillPillar: 'Reasoning & Examples',
    difficulty: 'Challenge',
    xpReward: 120,
    scenario:
      'Your team is building a "Smart Campus Canteen Queue & Pre-Order App" for a 36-hour hackathon. Before coding, you want a realistic jury critique.',
    goal: 'Combine Role + Multi-Perspective Critique + Actionable Next Steps so AI challenges weak assumptions instead of just praising your idea.',
    weakPrompt: 'Is a canteen queue app a good hackathon idea?',
    rubricFocus: ['Ask for critical jury lens', 'Request specific failure risks', 'Ask for 36-hour MVP scope'],
    hint: 'Instruct AI: "Act as a strict Smart India Hackathon judge. Do not flatter the idea. List the top 3 operational or adoption risks on a real Indian campus, and suggest a realistic 36-hour MVP."',
    starterChips: [
      { label: '+ Critic Role', snippet: 'Act as a strict hackathon judge. Do not give generic praise. ' },
      { label: '+ Idea', snippet: 'Critique our idea: a campus canteen queue & pre-order app. ' },
      { label: '+ Output', snippet: 'List 3 real-world campus adoption risks and propose a scoped 36-hour MVP checklist.' },
    ],
  },
];

export const LIBRARY_TEMPLATES: PromptTemplate[] = [
  {
    id: 'lib-exam-breakdown',
    title: 'Tough Concept in 3 Layers',
    category: 'Exams & Study',
    level: 'Beginner',
    description: 'Understand any syllabus topic from scratch before diving into exam definitions.',
    template:
      'I am a [Year/Branch, e.g. 2nd-year CSE] student preparing for my semester exam. Explain [Topic Name] in 3 layers:\n1. A 2-sentence everyday analogy.\n2. The formal exam definition with key terms.\n3. One solved numerical or short example.\nKeep it concise and easy to revise.',
  },
  {
    id: 'lib-viva-prep',
    title: 'Lab Viva Rapid-Fire Simulator',
    category: 'Exams & Study',
    level: 'Beginner',
    description: 'Practice realistic external examiner viva questions one at a time.',
    template:
      'Act as an external college lab examiner testing me on [Subject / Experiment Name]. Ask me one short viva question at a time, wait for my reply, grade my answer out of 5, and tell me the crisp 1-line ideal answer before asking the next question.',
  },
  {
    id: 'lib-notes-flashcards',
    title: 'Lecture Notes to Active Recall Quiz',
    category: 'Exams & Study',
    level: 'Intermediate',
    description: 'Convert messy class notes into 6 high-yield MCQs and short-answer checks.',
    template:
      'Convert the lecture notes below into:\n1. 4 conceptual multiple-choice questions (hide answers at the bottom).\n2. 2 common exam traps students fall into on this topic.\n\nNotes:\n[Paste your notes here]',
  },
  {
    id: 'lib-dsa-hint',
    title: 'DSA Hint Without Spoiling the Answer',
    category: 'Coding & DSA',
    level: 'Beginner',
    description: 'Get unstuck on LeetCode or CodeChef problems while still doing the thinking yourself.',
    template:
      'I am trying to solve [Problem Name / Description] in [Python/C++/Java]. Do NOT give me the full code yet.\n1. Point out the flaw or bottleneck in my current idea: [Your Idea].\n2. Give me just ONE small hint about which data structure or pattern to consider.',
  },
  {
    id: 'lib-code-review',
    title: 'Clean Code & Edge-Case Checker',
    category: 'Coding & DSA',
    level: 'Intermediate',
    description: 'Catch edge cases (empty inputs, duplicates, overflow) before submitting.',
    template:
      'Review this [Language] function like a senior software engineer.\nList:\n1. Time and space complexity.\n2. Up to 3 edge cases where this code could break.\n3. One clean refactoring tip for readability.\n\nCode:\n[Paste code]',
  },
  {
    id: 'lib-git-readme',
    title: 'Student Project GitHub README Writer',
    category: 'Projects & Hackathons',
    level: 'Beginner',
    description: 'Turn rough project bullet points into a recruiter-friendly GitHub README.',
    template:
      'Write a crisp GitHub README.md for my college project.\nProject Name: [Name]\nTech Stack: [React, Express, etc.]\nWhat it does: [2-3 bullet points]\n\nInclude sections: Overview, Key Features, Tech Stack, Local Setup steps, and Future Scope. Avoid hype words and keep it clean.',
  },
  {
    id: 'lib-hackathon-mvp',
    title: '36-Hour Hackathon Scope Cutter',
    category: 'Projects & Hackathons',
    level: 'Intermediate',
    description: 'Avoid overbuilding by splitting your hackathon idea into Demo-Must-Haves vs Skip-For-Now.',
    template:
      'My team of [Number] students has 36 hours to build [Hackathon Idea] for [Theme/Track].\nSplit features into:\n- Core MVP (must work live in the 3-minute demo)\n- Cut/Mock for later (things that waste time during a hackathon)\n- A realistic hour-by-hour milestone plan.',
  },
  {
    id: 'lib-resume-bullets',
    title: 'Project Bullet Points (Impact Format)',
    category: 'Internships & Resume',
    level: 'Beginner',
    description: 'Upgrade weak resume lines into sharp, action-oriented engineering bullets.',
    template:
      'Rewrite my 3 rough project notes below into crisp 1-line resume bullets using the "Action Verb + What You Built + Measurable Outcome/Scale" pattern. Never invent fake metrics—leave [X%] placeholders where I should add real numbers.\n\nNotes:\n[Paste rough project description]',
  },
  {
    id: 'lib-cold-email',
    title: 'Internship Cold Email (No Clichés)',
    category: 'Internships & Resume',
    level: 'Intermediate',
    description: 'Write a respectful, 100-word outreach message that founders actually read.',
    template:
      'Draft a cold email (strictly under 110 words) to [Founder/Engineer Name] at [Company] applying for a [Role] internship.\nHighlight: [1 relevant project + link] and why I noticed their product [specific feature].\nRules: Natural conversational English, zero corporate buzzwords, end with one easy-to-answer question.',
  },
  {
    id: 'lib-prof-email',
    title: 'Professor / LOR Request Email',
    category: 'Writing & Emails',
    level: 'Beginner',
    description: 'Send a clear, respectful email to faculty for project guidance or recommendation letters.',
    template:
      'Write a polite, concise email to Prof. [Last Name] requesting [a Letter of Recommendation / meeting for B.Tech project guidance].\nContext: I took [Course Name] in [Semester] and worked on [Project/Assignment].\nKeep it under 130 words, respectful, and include bullet points so it is easy to scan.',
  },
];

export function getRankForXp(xp: number): {
  title: string;
  minXp: number;
  nextXp: number | null;
  nextTitle: string | null;
} {
  if (xp < 150) {
    return { title: 'Rookie', minXp: 0, nextXp: 150, nextTitle: 'Builder' };
  }
  if (xp < 400) {
    return { title: 'Builder', minXp: 150, nextXp: 400, nextTitle: 'Prompt Crafter' };
  }
  if (xp < 750) {
    return { title: 'Prompt Crafter', minXp: 400, nextXp: 750, nextTitle: 'Prompt Pro' };
  }
  return { title: 'Prompt Pro', minXp: 750, nextXp: null, nextTitle: null };
}
