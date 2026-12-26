const SESSION_PREFIX = 'bankprep_mock_session_v1_';

export interface SavedMockSession {
  mockId: string;
  started: boolean;
  currentIndex: number;
  visited: number[];
  answers: Record<string, number | null>;
  marked: string[];
  questionTimes: Record<string, number>;
  timeLeft: number;
  sectionTimesLeft: Record<string, number>;
  sectionTimerMode: boolean;
  updatedAt: string;
}

export function clampSeconds(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.floor(val));
}

export function getMockSessionKey(mockId: string): string {
  return `${SESSION_PREFIX}${mockId}`;
}

export function saveMockSession(session: SavedMockSession): boolean {
  try {
    const safe: SavedMockSession = {
      ...session,
      timeLeft: clampSeconds(session.timeLeft),
      currentIndex: Math.max(0, Math.floor(session.currentIndex)),
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(getMockSessionKey(session.mockId), JSON.stringify(safe));
    return true;
  } catch {
    return false;
  }
}

export function loadMockSession(mockId: string): SavedMockSession | null {
  try {
    const raw = localStorage.getItem(getMockSessionKey(mockId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedMockSession>;
    if (!parsed || parsed.mockId !== mockId || !parsed.started) return null;
    return {
      mockId,
      started: true,
      currentIndex: Math.max(0, Number(parsed.currentIndex ?? 0)),
      visited: Array.isArray(parsed.visited) ? parsed.visited : [0],
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      marked: Array.isArray(parsed.marked) ? parsed.marked : [],
      questionTimes: parsed.questionTimes && typeof parsed.questionTimes === 'object' ? parsed.questionTimes : {},
      timeLeft: clampSeconds(Number(parsed.timeLeft ?? 0)),
      sectionTimesLeft:
        parsed.sectionTimesLeft && typeof parsed.sectionTimesLeft === 'object' ? parsed.sectionTimesLeft : {},
      sectionTimerMode: Boolean(parsed.sectionTimerMode),
      updatedAt: String(parsed.updatedAt ?? new Date().toISOString()),
    };
  } catch {
    return null;
  }
}

export function clearMockSession(mockId: string): void {
  try {
    localStorage.removeItem(getMockSessionKey(mockId));
  } catch {
    // ignore
  }
}
