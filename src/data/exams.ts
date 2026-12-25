import { ExamInfo } from '../types';

export const EXAMS: ExamInfo[] = [
  {
    id: 'ibps-po',
    shortName: 'IBPS PO',
    fullName: 'IBPS Probationary Officer / Management Trainee',
    conductingBody: 'Institute of Banking Personnel Selection (IBPS)',
    level: 'Officer (PO)',
    tagline: 'Officer-level entry into 11 Public Sector Banks across India.',
    gradient: 'from-violet-600 via-purple-600 to-indigo-600',
    accentColor: 'text-violet-600 dark:text-violet-400',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
    introduction:
      'IBPS PO recruits Probationary Officers / Management Trainees for 11 participating Public Sector Banks (such as PNB, Bank of Baroda, Canara Bank, Union Bank of India, etc.). Compared to clerical exams, IBPS PO tests deeper analytical reasoning, multi-variable puzzles, complex Data Interpretation, and includes a mandatory Descriptive Paper and Personal Interview.',
    keyDifferences: [
      'Includes a 3-stage process: Prelims → Mains (Objective + Descriptive) → Personal Interview (80:20 Mains-to-Interview final ratio).',
      'Sectional cut-offs AND overall cut-offs apply in both Prelims and Mains.',
      'Prelims Reasoning & Quant carry sectional timing of 20 minutes each.',
      'Mains features variable marks per question (1-mark and 2-mark questions in Reasoning & DI).',
    ],
    eligibility: {
      ageLimit: '20 to 30 years (age relaxation applies as per government norms for SC/ST/OBC/PwBD).',
      education: 'Graduation degree in any discipline from a recognized university.',
      nationality: 'Citizen of India or eligible subject of Nepal/Bhutan/Tibetan refugee/PIO.',
      languageRequirement: 'Proficiency in English is tested; computer literacy is desirable/expected.',
    },
    selectionProcess: [
      {
        stage: 'Phase 1: Prelims Exam',
        description: '100-mark online objective screening test. Marks are not counted in final merit.',
        isQualifying: true,
      },
      {
        stage: 'Phase 2: Mains + Descriptive',
        description: '200 marks objective + 25 marks descriptive English letter/essay writing.',
      },
      {
        stage: 'Phase 3: Personal Interview',
        description: '100-mark interview conducted by participating banks (minimum 40% qualifying for General, 35% reserved).',
      },
    ],
    prelimsPattern: {
      totalQuestions: 100,
      totalMarks: 100,
      totalDuration: '60 Minutes',
      sectionalTiming: true,
      negativeMarking: '0.25 mark (1/4th of question mark) per wrong answer',
      rows: [
        { section: 'English Language', questions: 30, marks: 30, duration: '20 Minutes' },
        { section: 'Quantitative Aptitude', questions: 35, marks: 35, duration: '20 Minutes' },
        { section: 'Reasoning Ability', questions: 35, marks: 35, duration: '20 Minutes' },
      ],
    },
    mainsPattern: {
      totalQuestions: 155,
      totalMarks: 225,
      totalDuration: '3 Hours 30 Minutes',
      sectionalTiming: true,
      negativeMarking: '1/4th of marks allotted to that question per wrong answer',
      descriptiveNote: 'Descriptive English (Letter Writing & Essay): 2 questions, 25 marks, 30 minutes (conducted right after objective test).',
      rows: [
        { section: 'Reasoning & Computer Aptitude', questions: 45, marks: 60, duration: '60 Minutes' },
        { section: 'General / Economy / Banking Awareness', questions: 40, marks: 40, duration: '35 Minutes' },
        { section: 'English Language', questions: 35, marks: 40, duration: '40 Minutes' },
        { section: 'Data Analysis & Interpretation', questions: 35, marks: 60, duration: '45 Minutes' },
        { section: 'Descriptive Test (Letter & Essay)', questions: 2, marks: 25, duration: '30 Minutes' },
      ],
    },
    subjectSyllabus: {
      quant: {
        focus: 'Arithmetic word problems, high-level DI sets (Caselet, Missing DI, Radar), Quadratic Equations, and Variable-based Number Series.',
        highWeightage: ['Data Interpretation', 'Number Series', 'Quadratic Equations', 'Percentage', 'Profit and Loss', 'SI and CI', 'Time and Work'],
      },
      reasoning: {
        focus: 'Multi-variable puzzles, uncertain-person seating arrangements, Critical Reasoning (Mains), Input-Output, and Data Sufficiency.',
        highWeightage: ['Puzzles', 'Seating Arrangement', 'Syllogism', 'Inequality', 'Input Output', 'Logical Reasoning'],
      },
      english: {
        focus: 'Inference-based Reading Comprehension, Para Jumbles, Connectors, Error Detection, and Descriptive Writing.',
        highWeightage: ['Reading Comprehension', 'Error Detection', 'Para Jumbles', 'Cloze Test', 'Vocabulary'],
      },
      ga: {
        focus: 'Last 5–6 months Current Affairs, RBI Circulars, Banking Terms, Union Budget, and Economic Survey.',
        highWeightage: ['Banking Awareness', 'RBI and Monetary Policy', 'Current Affairs', 'Government Schemes', 'Union Budget'],
      },
      computer: {
        focus: 'Merged with Reasoning in Mains as Computer Aptitude (flowcharts, coding-logic, binary concepts, networking basics).',
        highWeightage: ['Computer Fundamentals', 'Networking', 'Cyber Security', 'MS Office'],
      },
    },
    importantTopics: [
      'Puzzles & Multi-Variable Seating',
      'Data Interpretation & Caselets',
      'Reading Comprehension & Inference',
      'RBI Monetary Policy & Circulars',
      'SI/CI & Arithmetic Word Problems',
      'Critical / Logical Reasoning',
    ],
    typicalSalaryBand: '₹52,000 – ₹57,000/month in-hand (varies by posting city & DA)',
    examCycle: 'Annual (Notification typically mid-year; Prelims Aug–Oct)',
  },
  {
    id: 'ibps-clerk',
    shortName: 'IBPS Clerk',
    fullName: 'IBPS Customer Service Associate (Clerk)',
    conductingBody: 'Institute of Banking Personnel Selection (IBPS)',
    level: 'Clerical',
    tagline: 'Speed-and-accuracy focused clerical cadre across 11 PSBs — no interview.',
    gradient: 'from-blue-600 via-indigo-600 to-cyan-500',
    accentColor: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
    introduction:
      'IBPS Clerk selects Customer Service Associates (clerical cadre) for 11 Public Sector Banks state-wise. There is NO Personal Interview — final merit depends solely on Mains marks! Success hinges on ultra-fast calculation speed (Simplification/Approximation), clean accuracy, and strong local language proficiency.',
    keyDifferences: [
      'NO Personal Interview — 100% merit from Mains examination.',
      'State-wise vacancies and state-wise cut-offs (you apply for one specific state/UT).',
      'Simplification dominates Prelims Quant (10–15 questions typical).',
      'Mandatory proficiency in the official language of the applied state/UT.',
    ],
    eligibility: {
      ageLimit: '20 to 28 years (relaxations apply for reserved categories).',
      education: 'Graduation in any discipline from a recognized university.',
      nationality: 'Citizen of India or eligible category per IBPS notification.',
      languageRequirement: 'Must be able to read, write, and speak the official language of the State/UT applied for.',
    },
    selectionProcess: [
      {
        stage: 'Phase 1: Prelims Exam',
        description: '100-mark speed-intensive online objective test.',
        isQualifying: true,
      },
      {
        stage: 'Phase 2: Mains Exam',
        description: '190 questions / 200 marks objective exam. Sole basis for final merit list.',
      },
      {
        stage: 'Language Proficiency Check',
        description: 'Document verification & local language proficiency confirmation before joining.',
        isQualifying: true,
      },
    ],
    prelimsPattern: {
      totalQuestions: 100,
      totalMarks: 100,
      totalDuration: '60 Minutes',
      sectionalTiming: true,
      negativeMarking: '0.25 mark per wrong answer',
      rows: [
        { section: 'English Language', questions: 30, marks: 30, duration: '20 Minutes' },
        { section: 'Numerical Ability', questions: 35, marks: 35, duration: '20 Minutes' },
        { section: 'Reasoning Ability', questions: 35, marks: 35, duration: '20 Minutes' },
      ],
    },
    mainsPattern: {
      totalQuestions: 190,
      totalMarks: 200,
      totalDuration: '160 Minutes',
      sectionalTiming: true,
      negativeMarking: '1/4th of question mark per wrong answer',
      rows: [
        { section: 'General / Financial Awareness', questions: 50, marks: 50, duration: '35 Minutes' },
        { section: 'General English', questions: 40, marks: 40, duration: '35 Minutes' },
        { section: 'Reasoning Ability & Computer Aptitude', questions: 50, marks: 60, duration: '45 Minutes' },
        { section: 'Quantitative Aptitude', questions: 50, marks: 50, duration: '45 Minutes' },
      ],
    },
    subjectSyllabus: {
      quant: {
        focus: 'Speed math! Simplification, Missing/Wrong Number Series, Table/Bar DI, and crisp one-liner Arithmetic.',
        highWeightage: ['Simplification', 'Number Series', 'Data Interpretation', 'Percentage', 'Average', 'Ratio and Proportion'],
      },
      reasoning: {
        focus: 'Fast Prelims puzzles, Alphanumeric Series, Syllogism, Inequality, Direction, and Blood Relations.',
        highWeightage: ['Seating Arrangement', 'Alphanumeric Series', 'Syllogism', 'Inequality', 'Coding Decoding'],
      },
      english: {
        focus: 'Story-based RC, Error Spotting, Fill in the Blanks, Phrase Replacement, and Spelling/Vocab.',
        highWeightage: ['Reading Comprehension', 'Error Detection', 'Fill in the Blanks', 'Sentence Improvement', 'Vocabulary'],
      },
      ga: {
        focus: '50 marks in Mains! Heavy weightage on Current Affairs, Banking News, Static GK, and Schemes.',
        highWeightage: ['Current Affairs', 'Banking Awareness', 'Government Schemes', 'Static GK', 'Financial Awareness'],
      },
      computer: {
        focus: 'Basic concepts tested alongside Reasoning in Mains (typically moderate weightage).',
        highWeightage: ['Computer Fundamentals', 'MS Office', 'Internet', 'Hardware'],
      },
    },
    importantTopics: [
      'Simplification & Approximation (Speed Drills)',
      'Alphanumeric Series & Syllogism',
      'Missing Number Series',
      'Static GK & Monthly Current Affairs (50 Marks)',
      'Single/Double-row Seating Arrangement',
      'Error Detection & Cloze Test',
    ],
    typicalSalaryBand: '₹36,000 – ₹41,000/month in-hand',
    examCycle: 'Annual (Notification typically mid-year; Prelims Aug–Sep)',
  },
  {
    id: 'ibps-rrb-po',
    shortName: 'IBPS RRB PO',
    fullName: 'IBPS RRB Officer Scale-I',
    conductingBody: 'IBPS (for Regional Rural Banks)',
    level: 'Officer (Scale I)',
    tagline: 'Composite timer, NO English in Prelims, and Hindi/English option in Mains!',
    gradient: 'from-cyan-500 via-teal-500 to-emerald-500',
    accentColor: 'text-cyan-600 dark:text-cyan-400',
    iconBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300',
    introduction:
      'IBPS RRB PO (Officer Scale-I) recruits officers for Regional Rural Banks across Indian states. It is uniquely popular among Hindi-medium and regional-language aspirants because Prelims has ONLY Quantitative Aptitude & Reasoning (no English!), uses a composite 45-minute timer, and Mains lets you pick either English OR Hindi Language.',
    keyDifferences: [
      'NO English Language section in Prelims — only Reasoning (40) and Quantitative Aptitude (40).',
      'Composite timer (45 min Prelims, 2 hrs Mains) — you manage time across sections yourself!',
      'In Mains, choose between English Language OR Hindi Language (40 questions).',
      'Includes a dedicated standalone Computer Knowledge section (40 Qs, 20 marks) in Mains.',
    ],
    eligibility: {
      ageLimit: '18 to 30 years (relaxations per norms).',
      education: 'Bachelor’s degree in any discipline (preference given to Agriculture, Horticulture, Forestry, Banking, etc.).',
      nationality: 'Citizen of India or eligible category.',
      languageRequirement: 'Proficiency in local language of the state/RRB applied for + working knowledge of Computer.',
    },
    selectionProcess: [
      {
        stage: 'Phase 1: Prelims Exam',
        description: '80 questions, 80 marks, 45 minutes composite timer (Reasoning + Quant only).',
        isQualifying: true,
      },
      {
        stage: 'Phase 2: Mains Exam',
        description: '200 questions, 200 marks, 120 minutes composite timer (includes Computer & English/Hindi choice).',
      },
      {
        stage: 'Phase 3: Personal Interview',
        description: '100-mark interview (80:20 weightage between Mains and Interview).',
      },
    ],
    prelimsPattern: {
      totalQuestions: 80,
      totalMarks: 80,
      totalDuration: '45 Minutes (Composite)',
      sectionalTiming: false,
      negativeMarking: '0.25 mark per wrong answer',
      rows: [
        { section: 'Reasoning Ability', questions: 40, marks: 40, duration: 'Composite 45 Min', language: 'Regional / Eng / Hindi' },
        { section: 'Quantitative Aptitude', questions: 40, marks: 40, duration: 'Composite 45 Min', language: 'Regional / Eng / Hindi' },
      ],
    },
    mainsPattern: {
      totalQuestions: 200,
      totalMarks: 200,
      totalDuration: '120 Minutes (Composite)',
      sectionalTiming: false,
      negativeMarking: '1/4th of question mark per wrong answer',
      rows: [
        { section: 'Reasoning', questions: 40, marks: 50, duration: 'Composite 2 Hrs' },
        { section: 'Computer Knowledge', questions: 40, marks: 20, duration: 'Composite 2 Hrs' },
        { section: 'General Awareness', questions: 40, marks: 40, duration: 'Composite 2 Hrs' },
        { section: 'English Language OR Hindi Language', questions: 40, marks: 40, duration: 'Composite 2 Hrs' },
        { section: 'Quantitative Aptitude', questions: 40, marks: 50, duration: 'Composite 2 Hrs' },
      ],
    },
    subjectSyllabus: {
      quant: {
        focus: 'Strong emphasis on Arithmetic, Quadratic Equations, Approximation, Number Series, and Bar/Line/Pie DI.',
        highWeightage: ['Approximation', 'Data Interpretation', 'Quadratic Equations', 'Number Series', 'Profit and Loss', 'Time Speed Distance'],
      },
      reasoning: {
        focus: 'Carries 50% of Prelims and 50 marks in Mains! Heavy puzzles, seating, coding, and syllogism.',
        highWeightage: ['Puzzles', 'Seating Arrangement', 'Syllogism', 'Inequality', 'Blood Relation', 'Direction Sense'],
      },
      english: {
        focus: 'Optional against Hindi in Mains. Standard RC, Cloze Test, Para Jumbles, and Error Detection.',
        highWeightage: ['Reading Comprehension', 'Cloze Test', 'Error Detection', 'Para Jumbles'],
      },
      ga: {
        focus: 'Rural/Agri schemes, NABARD, Financial Inclusion, RBI updates, and State/National Current Affairs.',
        highWeightage: ['Government Schemes', 'Banking Awareness', 'RBI and Monetary Policy', 'Current Affairs'],
      },
      computer: {
        focus: 'Dedicated 40-question section in Mains (0.5 mark per question). Very high-scoring!',
        highWeightage: ['Computer Fundamentals', 'MS Office', 'Networking', 'Operating Systems', 'Cyber Security', 'Database'],
      },
    },
    importantTopics: [
      'Time Management in Composite Timer',
      'Puzzles & Circular/Linear Seating (40 Qs in Prelims)',
      'Computer Knowledge (Dedicated 40 Qs in Mains)',
      'NABARD, RRBs & Rural Banking Schemes',
      'Approximation & Quadratic Equations',
      'English/Hindi Language Choice Strategy',
    ],
    typicalSalaryBand: '₹50,000 – ₹56,000/month in-hand',
    examCycle: 'Annual (Notification typically June; Prelims Aug)',
  },
  {
    id: 'ibps-rrb-clerk',
    shortName: 'IBPS RRB Clerk',
    fullName: 'IBPS RRB Office Assistant (Multipurpose)',
    conductingBody: 'IBPS (for Regional Rural Banks)',
    level: 'Clerical',
    tagline: 'High-speed 80-in-45 Prelims, NO English in Prelims, NO Interview!',
    gradient: 'from-orange-500 via-amber-500 to-yellow-500',
    accentColor: 'text-orange-600 dark:text-orange-400',
    iconBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-300',
    introduction:
      'IBPS RRB Clerk (Office Assistant - Multipurpose) is widely regarded as the most approachable banking exam in terms of question difficulty, though cut-offs can be very high (often 70+ out of 80 in Prelims). There is NO English in Prelims, NO Personal Interview, and a dedicated Computer Knowledge section in Mains.',
    keyDifferences: [
      'Lowest question difficulty level among the 6 exams — therefore demands near-100% accuracy & extreme speed.',
      'NO English in Prelims and NO Interview stage.',
      'Composite timer (45 min Prelims, 120 min Mains) — switch freely between sections.',
      'Mains includes English OR Hindi choice plus a 40-question Computer Knowledge section.',
    ],
    eligibility: {
      ageLimit: '18 to 28 years (relaxations per norms).',
      education: 'Bachelor’s degree in any discipline from a recognized university.',
      nationality: 'Citizen of India or eligible category.',
      languageRequirement: 'Proficiency in local language of the state/UT + working knowledge of Computer.',
    },
    selectionProcess: [
      {
        stage: 'Phase 1: Prelims Exam',
        description: '80 questions, 80 marks in 45 minutes composite time (Reasoning + Numerical Ability).',
        isQualifying: true,
      },
      {
        stage: 'Phase 2: Mains Exam',
        description: '200 questions, 200 marks in 120 minutes. Final selection is strictly based on Mains merit.',
      },
    ],
    prelimsPattern: {
      totalQuestions: 80,
      totalMarks: 80,
      totalDuration: '45 Minutes (Composite)',
      sectionalTiming: false,
      negativeMarking: '0.25 mark per wrong answer',
      rows: [
        { section: 'Reasoning Ability', questions: 40, marks: 40, duration: 'Composite 45 Min', language: 'Regional / Eng / Hindi' },
        { section: 'Numerical Ability', questions: 40, marks: 40, duration: 'Composite 45 Min', language: 'Regional / Eng / Hindi' },
      ],
    },
    mainsPattern: {
      totalQuestions: 200,
      totalMarks: 200,
      totalDuration: '120 Minutes (Composite)',
      sectionalTiming: false,
      negativeMarking: '1/4th of question mark per wrong answer',
      rows: [
        { section: 'Reasoning', questions: 40, marks: 50, duration: 'Composite 2 Hrs' },
        { section: 'Computer Knowledge', questions: 40, marks: 20, duration: 'Composite 2 Hrs' },
        { section: 'General Awareness', questions: 40, marks: 40, duration: 'Composite 2 Hrs' },
        { section: 'English Language OR Hindi Language', questions: 40, marks: 40, duration: 'Composite 2 Hrs' },
        { section: 'Numerical Ability', questions: 40, marks: 50, duration: 'Composite 2 Hrs' },
      ],
    },
    subjectSyllabus: {
      quant: {
        focus: 'Speed-intensive Simplification (12–15 Qs), Missing Number Series, simple DI, and foundational Arithmetic.',
        highWeightage: ['Simplification', 'Number Series', 'Data Interpretation', 'Percentage', 'Ratio and Proportion', 'Average'],
      },
      reasoning: {
        focus: 'Quick puzzles, Alphanumeric series, Inequality, Syllogism, Direction, and Ranking.',
        highWeightage: ['Alphanumeric Series', 'Inequality', 'Syllogism', 'Seating Arrangement', 'Ranking and Order'],
      },
      english: {
        focus: 'Only in Mains (optional vs Hindi). Direct grammar, RC, vocab, and fill-in-the-blanks.',
        highWeightage: ['Reading Comprehension', 'Fill in the Blanks', 'Error Detection', 'Synonyms', 'Antonyms'],
      },
      ga: {
        focus: 'Last 4–6 months Current Affairs, Rural Schemes, Banking HQ/Taglines, and Static GK.',
        highWeightage: ['Current Affairs', 'Static GK', 'Government Schemes', 'Banking Awareness'],
      },
      computer: {
        focus: 'Dedicated 40 Qs in Mains (20 marks). Often the game-changing score booster!',
        highWeightage: ['Computer Fundamentals', 'Hardware', 'Software', 'MS Office', 'Internet', 'Cyber Security'],
      },
    },
    importantTopics: [
      'Mental Math & Simplification Under 15 Seconds',
      'Alphanumeric Series & Number Puzzles',
      'MS Office Shortcuts & Computer Fundamentals',
      'High-Accuracy Drills (Target 95%+)',
      'Banking Static GK & Schemes',
      'Ratio, Percentage & Average Word Problems',
    ],
    typicalSalaryBand: '₹35,000 – ₹40,000/month in-hand',
    examCycle: 'Annual (Notification typically June; Prelims Aug)',
  },
  {
    id: 'sbi-po',
    shortName: 'SBI PO',
    fullName: 'State Bank of India Probationary Officer',
    conductingBody: 'State Bank of India (SBI)',
    level: 'Officer (PO)',
    tagline: 'India’s flagship banking exam — highest prestige, toughest analytical paper, Psychometric + GD + Interview.',
    gradient: 'from-indigo-600 via-violet-600 to-fuchsia-600',
    accentColor: 'text-indigo-600 dark:text-indigo-400',
    iconBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
    introduction:
      'SBI PO is the premier Probationary Officer exam in India conducted by the country’s largest bank. It sets the benchmark for difficulty across banking exams with innovative question formats, NO sectional cut-offs in Prelims (overall merit only!), a Psychometric Test, Group Exercises, and Personal Interview.',
    keyDifferences: [
      'NO sectional cut-offs in Prelims — only overall merit matters (check latest notification annually for updates).',
      'Hardest Mains among all 6 exams (new-pattern DI, Critical Reasoning, Probability/P&C applications).',
      'Phase 3 combines Psychometric Test + Group Exercises (20 marks) + Personal Interview (30 marks).',
      'Strict attempt limit (General: 4 attempts; OBC: 7; SC/ST: no limit) — counted from Mains appearance.',
    ],
    eligibility: {
      ageLimit: '21 to 30 years (relaxations per government guidelines).',
      education: 'Graduation in any discipline (final-year students can apply provisionally).',
      nationality: 'Citizen of India.',
      languageRequirement: 'Strong English & analytical communication for GD/Interview.',
    },
    selectionProcess: [
      {
        stage: 'Phase 1: Prelims Exam',
        description: '100-mark objective test with sectional timing. Approx 10× vacancies shortlisted for Mains.',
        isQualifying: true,
      },
      {
        stage: 'Phase 2: Mains + Descriptive',
        description: '200 marks objective + 50 marks descriptive English (Letter/Essay/Report/Email as per latest pattern).',
      },
      {
        stage: 'Phase 3: Psychometric + GE + Interview',
        description: 'Personality profiling, Group Exercises (20 marks) & Interview (30 marks). Final ratio: 75:25.',
      },
    ],
    prelimsPattern: {
      totalQuestions: 100,
      totalMarks: 100,
      totalDuration: '60 Minutes',
      sectionalTiming: true,
      negativeMarking: '0.25 mark per wrong answer',
      rows: [
        { section: 'English Language', questions: 40, marks: 40, duration: '20 Minutes' },
        { section: 'Quantitative Aptitude', questions: 30, marks: 30, duration: '20 Minutes' },
        { section: 'Reasoning Ability', questions: 30, marks: 30, duration: '20 Minutes' },
      ],
    },
    mainsPattern: {
      totalQuestions: 170,
      totalMarks: 250,
      totalDuration: '3 Hours 30 Minutes',
      sectionalTiming: true,
      negativeMarking: '1/4th of marks allotted to the question',
      descriptiveNote: 'Descriptive English (50 marks, 30 min) — always verify exact question count/distribution in the active year’s official SBI PO notification.',
      rows: [
        { section: 'Reasoning & Computer Aptitude', questions: 40, marks: 60, duration: '50 Minutes' },
        { section: 'Data Analysis & Interpretation', questions: 30, marks: 60, duration: '45 Minutes' },
        { section: 'General / Economy / Banking Awareness', questions: 60, marks: 60, duration: '45 Minutes' },
        { section: 'English Language', questions: 40, marks: 20, duration: '40 Minutes' },
        { section: 'Descriptive Test', questions: 3, marks: 50, duration: '30 Minutes' },
      ],
    },
    subjectSyllabus: {
      quant: {
        focus: 'Application-heavy DI (Funnel, Venn, Probability-based, Scatter), Data Sufficiency, Quantity I/II, and Variable Arithmetic.',
        highWeightage: ['Data Interpretation', 'Probability', 'Permutation and Combination', 'Mixture and Alligation', 'SI and CI', 'Quadratic Equations'],
      },
      reasoning: {
        focus: 'Tough multi-layer puzzles, reverse syllogism, coded blood relations/directions, machine input-output, and critical reasoning.',
        highWeightage: ['Puzzles', 'Seating Arrangement', 'Logical Reasoning', 'Input Output', 'Data Sufficiency'],
      },
      english: {
        focus: 'Editorial-level RC (tone, assumption, inference), complex para jumbles, grammarnuance, and crisp descriptive writing.',
        highWeightage: ['Reading Comprehension', 'Para Jumbles', 'Sentence Improvement', 'Error Detection', 'Vocabulary'],
      },
      ga: {
        focus: 'Deep Economy & Banking concepts (60 marks in Mains!), RBI reports, Monetary Policy Committee, Budget & Surveys.',
        highWeightage: ['RBI and Monetary Policy', 'Banking Awareness', 'Union Budget', 'Economic Survey', 'Current Affairs'],
      },
      computer: {
        focus: 'Logic-oriented computer aptitude inside Reasoning (no rote trivia-only section).',
        highWeightage: ['Computer Fundamentals', 'Networking', 'Database', 'Cyber Security'],
      },
    },
    importantTopics: [
      'Probability, P&C & Funnel/Caselet DI',
      'Critical Reasoning (Assumptions, Inference, Course of Action)',
      'RBI Reports, Union Budget & Economic Survey',
      'Multi-Variable & Vacant-Floor Puzzles',
      'Editorial Reading Comprehension & Descriptive Writing',
      'GD & Personal Interview Communication',
    ],
    typicalSalaryBand: '₹65,000 – ₹74,000/month in-hand (higher allowances & leased accommodation)',
    examCycle: 'Annual (Verify exact dates on sbi.co.in/careers)',
  },
  {
    id: 'sbi-clerk',
    shortName: 'SBI Clerk',
    fullName: 'SBI Junior Associate (Customer Support & Sales)',
    conductingBody: 'State Bank of India (SBI)',
    level: 'Clerical',
    tagline: 'Most popular graduate bank job — NO sectional cut-off in Prelims, NO Interview!',
    gradient: 'from-fuchsia-600 via-purple-600 to-blue-600',
    accentColor: 'text-fuchsia-600 dark:text-fuchsia-400',
    iconBg: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300',
    introduction:
      'SBI Clerk (Junior Associate) attracts the largest number of aspirants every year due to State Bank of India’s career growth, perks, NO attempt limit, NO Interview, and flexible Prelims scoring (no sectional cut-off — maximize your strong subjects!).',
    keyDifferences: [
      'NO sectional cut-off in Prelims (and historically no sectional cut-off in Mains — verify active notification).',
      'NO Personal Interview — final merit depends 100% on Mains exam marks.',
      'NO cap on number of attempts (unlike SBI PO).',
      'Mandatory Local Language Proficiency Test (LPT) if not studied as a subject in Class 10/12.',
    ],
    eligibility: {
      ageLimit: '20 to 28 years (relaxations per government norms).',
      education: 'Graduation in any discipline from a recognized university.',
      nationality: 'Citizen of India.',
      languageRequirement: 'Must read, write, speak & understand the opted local language of the state.',
    },
    selectionProcess: [
      {
        stage: 'Phase 1: Prelims Exam',
        description: '100 questions, 100 marks, 60 minutes (sectional timing, no sectional cut-off).',
        isQualifying: true,
      },
      {
        stage: 'Phase 2: Mains Exam',
        description: '190 questions, 200 marks, 2 Hours 40 Minutes. Final merit list basis.',
      },
      {
        stage: 'Phase 3: LPT',
        description: 'Local Language Proficiency Test (exempted if studied in 10th/12th mark sheet).',
        isQualifying: true,
      },
    ],
    prelimsPattern: {
      totalQuestions: 100,
      totalMarks: 100,
      totalDuration: '60 Minutes',
      sectionalTiming: true,
      negativeMarking: '0.25 mark per wrong answer',
      rows: [
        { section: 'English Language', questions: 30, marks: 30, duration: '20 Minutes' },
        { section: 'Numerical Ability', questions: 35, marks: 35, duration: '20 Minutes' },
        { section: 'Reasoning Ability', questions: 35, marks: 35, duration: '20 Minutes' },
      ],
    },
    mainsPattern: {
      totalQuestions: 190,
      totalMarks: 200,
      totalDuration: '2 Hours 40 Minutes',
      sectionalTiming: true,
      negativeMarking: '1/4th of marks allotted to the question',
      rows: [
        { section: 'General / Financial Awareness', questions: 50, marks: 50, duration: '35 Minutes' },
        { section: 'General English', questions: 40, marks: 40, duration: '35 Minutes' },
        { section: 'Quantitative Aptitude', questions: 50, marks: 50, duration: '45 Minutes' },
        { section: 'Reasoning Ability & Computer Aptitude', questions: 50, marks: 60, duration: '45 Minutes' },
      ],
    },
    subjectSyllabus: {
      quant: {
        focus: 'Simplification/Approximation, Missing Series, Quadratic, Arithmetic mix, and moderate-to-tricky Mains DI.',
        highWeightage: ['Simplification', 'Approximation', 'Data Interpretation', 'Number Series', 'Quadratic Equations', 'Time and Work'],
      },
      reasoning: {
        focus: 'Floor/Box/Month puzzles, Seating Arrangements, Syllogism, Inequality, and Mains coding/input-output.',
        highWeightage: ['Puzzles', 'Seating Arrangement', 'Syllogism', 'Inequality', 'Alphanumeric Series', 'Coding Decoding'],
      },
      english: {
        focus: 'RC, Error Spotting, Word Swap, Phrase Replacement, and Cloze Test.',
        highWeightage: ['Reading Comprehension', 'Error Detection', 'Cloze Test', 'Vocabulary', 'Sentence Improvement'],
      },
      ga: {
        focus: '50-mark powerhouse in Mains! Current Affairs, Banking/Financial Awareness, RBI, Schemes, Budget.',
        highWeightage: ['Current Affairs', 'Banking Awareness', 'Financial Awareness', 'Government Schemes', 'Union Budget'],
      },
      computer: {
        focus: 'Included inside Mains Reasoning & Computer Aptitude (60 marks total).',
        highWeightage: ['Computer Fundamentals', 'Operating Systems', 'Networking', 'MS Office'],
      },
    },
    importantTopics: [
      'High-Speed Simplification & Number Series',
      'Financial & Banking Awareness (50 Marks Mains)',
      'Floor, Month & Scheduling Puzzles',
      'Data Interpretation (Bar, Pie, Table & Caselet)',
      'Error Detection, Word Swap & Cloze Test',
      'Local Language Proficiency Prep',
    ],
    typicalSalaryBand: '₹39,000 – ₹44,000/month in-hand',
    examCycle: 'Annual (Verify exact notification dates on sbi.co.in/careers)',
  },
];

export const EXAM_MAP = Object.fromEntries(EXAMS.map((e) => [e.id, e])) as Record<
  ExamInfo['id'],
  ExamInfo
>;
