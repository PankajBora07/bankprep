import { ExamScheduleConfig } from '../types';

/**
 * Target dates below are user-configurable placeholders (never asserted as official
 * exam calendar announcements). Always verify active dates on official portals
 * (ibps.in / sbi.co.in/web/careers) and adjust directly in the Countdown or Admin panel.
 */
export const INITIAL_EXAM_SCHEDULES: ExamScheduleConfig[] = [
  {
    examId: 'ibps-po',
    examName: 'IBPS PO',
    stageLabel: 'Prelims (Tentative Target)',
    targetDate: '2027-08-23',
    applicationStatus: 'Check Official Portal',
    admitCardStatus: 'Released ~10 days before exam',
    notificationUrl: 'https://www.ibps.in/',
    sourceNote: 'Configurable target • Verify official calendar on ibps.in',
    lastUpdated: '2026-12-24',
  },
  {
    examId: 'ibps-clerk',
    examName: 'IBPS Clerk',
    stageLabel: 'Prelims (Tentative Target)',
    targetDate: '2027-08-30',
    applicationStatus: 'Check Official Portal',
    admitCardStatus: 'Released ~10 days before exam',
    notificationUrl: 'https://www.ibps.in/',
    sourceNote: 'Configurable target • Verify official calendar on ibps.in',
    lastUpdated: '2026-12-24',
  },
  {
    examId: 'ibps-rrb-po',
    examName: 'IBPS RRB PO',
    stageLabel: 'Prelims (Tentative Target)',
    targetDate: '2027-08-02',
    applicationStatus: 'Check Official Portal',
    admitCardStatus: 'Released ~10 days before exam',
    notificationUrl: 'https://www.ibps.in/',
    sourceNote: 'Configurable target • Verify official calendar on ibps.in',
    lastUpdated: '2026-12-24',
  },
  {
    examId: 'ibps-rrb-clerk',
    examName: 'IBPS RRB Clerk',
    stageLabel: 'Prelims (Tentative Target)',
    targetDate: '2027-08-09',
    applicationStatus: 'Check Official Portal',
    admitCardStatus: 'Released ~10 days before exam',
    notificationUrl: 'https://www.ibps.in/',
    sourceNote: 'Configurable target • Verify official calendar on ibps.in',
    lastUpdated: '2026-12-24',
  },
  {
    examId: 'sbi-po',
    examName: 'SBI PO',
    stageLabel: 'Prelims (Tentative Target)',
    targetDate: '2027-03-08',
    applicationStatus: 'Check Official Portal',
    admitCardStatus: 'Verify on sbi.co.in/web/careers',
    notificationUrl: 'https://sbi.co.in/web/careers',
    sourceNote: 'Configurable target • Verify official notice on sbi.co.in',
    lastUpdated: '2026-12-24',
  },
  {
    examId: 'sbi-clerk',
    examName: 'SBI Clerk',
    stageLabel: 'Prelims (Tentative Target)',
    targetDate: '2027-02-22',
    applicationStatus: 'Check Official Portal',
    admitCardStatus: 'Verify on sbi.co.in/web/careers',
    notificationUrl: 'https://sbi.co.in/web/careers',
    sourceNote: 'Configurable target • Verify official notice on sbi.co.in',
    lastUpdated: '2026-12-24',
  },
];
