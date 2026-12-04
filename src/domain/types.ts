export type PhonicsSegment = { grapheme: string; ipa: string; koreanHint: string; audioKey?: string };
export type WordCard = { id: string; english: string; meaningKo: string; segments: PhonicsSegment[]; phonicsStatus: 'verified' | 'needs-review'; pronunciationIpa?: string; createdAt: string; updatedAt: string; source?: 'sample' | 'parent' };
export type ReviewProgress = { wordId: string; stage: number; dueAt: string | null; lastRating?: 'again' | 'known'; lastReviewedAt?: string };
export type Backup = { version: 1; words: WordCard[]; reviews: ReviewProgress[] };
