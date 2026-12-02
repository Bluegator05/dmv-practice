export interface ChecklistItem {
  id: string;
  phase: 'permit' | 'provisional';
  title: string;
  detail: string;
  required: boolean;
}

export const TEXAS_EXAM_FACTS = {
  totalQuestions: 30,
  passingScore: 21,
  passingPercent: 70,
  targetReadyPercent: 85,
  targetReadyStreak: 3,
  maxAttemptsIn90Days: 3,
};

export const TEXAS_PERMIT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk_age_de',
    phase: 'permit',
    title: 'Driver Education Course (DE-964 Certificate)',
    detail: 'At least age 15 and completed either the first 6 hours (concurrent) or all 24 hours (block) of an approved TDLR teen driver ed or parent-taught course.',
    required: true,
  },
  {
    id: 'chk_voe',
    phase: 'permit',
    title: 'Verification of Enrollment & Attendance (VOE)',
    detail: 'Signed by your high school showing 90%+ attendance. Valid for 30 days during the school year (valid until the first day of fall semester during summer).',
    required: true,
  },
  {
    id: 'chk_identity',
    phase: 'permit',
    title: 'Proof of Identity & U.S. Citizenship / Lawful Presence',
    detail: 'Original or certified U.S. birth certificate or unexpired U.S. passport.',
    required: true,
  },
  {
    id: 'chk_ssn',
    phase: 'permit',
    title: 'Social Security Number Verification',
    detail: 'Original Social Security card (laminated or photocopies may be rejected at DPS).',
    required: true,
  },
  {
    id: 'chk_residency',
    phase: 'permit',
    title: 'Two Proofs of Texas Residency (Parent / Guardian)',
    detail: 'Parent/guardian accompanies teen with valid TX DL/ID plus two residency documents (e.g., utility bill, bank statement, mortgage/lease) & completes DL-5 affidavit.',
    required: true,
  },
  {
    id: 'chk_knowledge',
    phase: 'permit',
    title: 'Pass the Texas DPS Class C Knowledge Exam',
    detail: '30 multiple-choice questions from the Texas Driver Handbook (DL-7). 70% (21/30) to pass—either online via Driver Ed or in person at DPS.',
    required: true,
  },
  {
    id: 'chk_vision',
    phase: 'permit',
    title: 'Vision Test & DPS Application (DL-14B)',
    detail: 'Completed at your scheduled Texas DPS appointment along with thumbprint, photo, and $16 learner license fee.',
    required: true,
  },
];

export const TEXAS_ROAD_TEST_PREVIEW = [
  {
    title: 'Hold Learner License 6 Months',
    detail: 'Must hold permit at least 6 months and be at least 16 years old. Always drive with a licensed adult 21+ (1+ yr experience) in the front seat.',
  },
  {
    title: '30 Hours Supervised Practice (10 Night)',
    detail: 'Log at least 30 behind-the-wheel practice hours (minimum 10 hours at night) plus 7 hrs driving / 7 hrs observation.',
  },
  {
    title: 'Impact Texas Teen Drivers (ITTD)',
    detail: 'Complete the free 2-hour ITTD video program within 90 days BEFORE your driving skills road test.',
  },
  {
    title: 'Texas DPS Road Test (Form DL-60)',
    detail: '100-point scale (70+ to pass). Includes parallel parking (within 18 in of curb, max 7 pts deducted, zero cone/curb hits), backing, turns, lane changes, and observation.',
  },
];
