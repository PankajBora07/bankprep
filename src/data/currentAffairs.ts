import { CurrentAffairsItem } from '../types';

/**
 * Updateable Editorial & Concept Briefings (NOT fabricated live breaking news).
 * Admins can add/edit live daily news entries right from the Admin Panel.
 */
export const INITIAL_CURRENT_AFFAIRS: CurrentAffairsItem[] = [
  {
    id: 'ca-1',
    title: 'RBI Monetary Policy Framework — Bi-Monthly Revision Checklist',
    category: 'RBI Updates',
    editionLabel: 'Evergreen Study Brief',
    updatedAt: 'Editable via Admin Panel',
    summary:
      'Every two months, the 6-member Monetary Policy Committee (MPC) reviews India’s policy Repo Rate, liquidity stance, and GDP/CPI projections. Before entering any Mains exam hall, verify the active policy rates directly from rbi.org.in and update this briefing in Admin.',
    keyTakeaways: [
      'Inflation Mandate: 4% CPI ± 2% (2%–6% tolerance band).',
      'Core Liquidity Corridor: SDF (floor), Repo (policy anchor), MSF / Bank Rate (ceiling).',
      'Also note Cash Reserve Ratio (CRR) and Statutory Liquidity Ratio (SLR) percentages.',
      'Track GDP forecast upgrades/downgrades across Q1–Q4 quarters.',
    ],
    examRelevance: 'High — IBPS PO, SBI PO, IBPS Clerk, SBI Clerk & RRB PO Mains',
    sourceNote: 'Updateable Study Briefing • Verify live numbers on rbi.org.in',
  },
  {
    id: 'ca-2',
    title: 'Digital Payments Ecosystem — UPI, NEFT, RTGS & IMPS Essentials',
    category: 'Banking News',
    editionLabel: 'Core Banking Digest',
    updatedAt: 'Editable via Admin Panel',
    summary:
      'Digital payment infrastructure operated by NPCI and RBI continues to generate frequent multi-statement Mains questions covering transaction limits, settlement timings, offline UPI innovations, and cross-border linkages.',
    keyTakeaways: [
      'NEFT & RTGS both operate 24×7×365 in India.',
      'IMPS offers instant 24×7 interbank fund transfers via mobile/account details.',
      'NPCI oversees UPI, RuPay, FASTag, AePS, BHIM, and CTS.',
      'Check latest UPI Lite / UPI123Pay / per-transaction cap updates on npci.org.in before your exam.',
    ],
    examRelevance: 'High — All 6 Banking Exams (Mains + PO Interviews)',
    sourceNote: 'Updateable Study Briefing • Verify live limits on npci.org.in',
  },
  {
    id: 'ca-3',
    title: 'Flagship Financial Inclusion & Social Security Schemes Matrix',
    category: 'Government Schemes',
    editionLabel: 'Revision Sheet',
    updatedAt: 'Editable via Admin Panel',
    summary:
      'Financial inclusion schemes remain perennial favorites in RRB PO/Clerk and SBI PO Mains. Focus on launch years, target beneficiary groups, insurance/pension caps, and latest Budget revisions.',
    keyTakeaways: [
      'PMJDY (2014): Zero-balance basic savings account, RuPay card & overdraft access.',
      'PMJJBY (Life Cover) & PMSBY (Accidental Cover): Verify active annual premium rates on jansuraksha.gov.in.',
      'APY (Atal Pension Yojana): Guaranteed pension tiers managed by PFRDA for unorganized workers.',
      'PM Mudra Yojana: Micro-enterprise loans grouped into Shishu, Kishore, and Tarun categories.',
    ],
    examRelevance: 'Very High — RRB PO/Clerk & Public Sector Bank Mains',
    sourceNote: 'Updateable Study Briefing • Verify latest caps on pib.gov.in',
  },
  {
    id: 'ca-4',
    title: 'Union Budget & Economic Survey — What Banking Examiners Ask',
    category: 'Budget & Economy',
    editionLabel: 'Annual Framework',
    updatedAt: 'Editable via Admin Panel',
    summary:
      'Rather than memorizing every speech line, extract the exact Fiscal Deficit % of GDP, Capital Expenditure outlay, major Ministry allocations, revised Income Tax slabs, and Sectoral growth estimates from the active financial year’s official Budget PDF.',
    keyTakeaways: [
      'Constitutional Term: "Annual Financial Statement" under Article 112.',
      'Always compare FY Revised Estimate (RE) vs next FY Budget Estimate (BE).',
      'Track Banking, MSME, Agriculture, Renewable Energy & Digital Infrastructure announcements.',
      'Download official Budget-at-a-Glance from indiabudget.gov.in.',
    ],
    examRelevance: 'High — SBI PO & IBPS PO Mains',
    sourceNote: 'Updateable Framework • Paste live FY figures via Admin Panel',
  },
  {
    id: 'ca-5',
    title: 'Daily Current Affairs — 30-Minute Smart Reading Template',
    category: 'Daily Digest',
    editionLabel: 'Daily Routine',
    updatedAt: 'Editable via Admin Panel',
    summary:
      'Avoid passive scrolling through 200 random headlines. Split your daily 30-minute GA session into 4 crisp buckets: (1) Banking/RBI/Finance, (2) Govt Schemes & Cabinet Approvals, (3) Reports/Indices/Ranks, and (4) Appointments, Awards & Summits.',
    keyTakeaways: [
      'Note WHO launched, exact ₹/USD outlay, TARGET year, and HQ/venue.',
      'Skip trivial state-level political news unrelated to economy or policy.',
      'Add today’s verified headlines directly inside BANKPREP Admin Panel to build your personal daily feed.',
    ],
    examRelevance: 'All 6 Banking Exams — Daily Habit',
    sourceNote: 'Updateable Daily Feed Template • Add real headlines in Admin',
  },
  {
    id: 'ca-6',
    title: 'Monthly Current Affairs Capsule — 4-Month Consolidation Strategy',
    category: 'Monthly Capsule',
    editionLabel: 'Monthly Workflow',
    updatedAt: 'Editable via Admin Panel',
    summary:
      'For any Mains exam, 65–75% of Current Affairs questions typically cluster in the last 3 to 4 months prior to the exam date. Use monthly capsules to compress daily notes into crisp 15-page recall sheets.',
    keyTakeaways: [
      'Week 1–3: Learn daily updates + tag banking-specific items.',
      'Month-End Weekend: Revise all numerical targets & take the 30-question CA quiz.',
      'Pre-Mains Week: Re-read starred figures only — zero brand-new bulky PDFs.',
    ],
    examRelevance: 'Mains Selection Booster across IBPS, RRB & SBI',
    sourceNote: 'Updateable Monthly Planner • Verified by Admin edits',
  },
];
