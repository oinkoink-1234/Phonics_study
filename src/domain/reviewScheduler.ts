import type { ReviewProgress } from './types';
export function scheduleReview(previous: ReviewProgress | undefined, wordId: string, rating: 'again' | 'known', now = new Date()): ReviewProgress {
  if(rating==='again') return {wordId,stage:0,dueAt:null,lastRating:rating,lastReviewedAt:now.toISOString()};
  const stage = Math.min((previous?.stage ?? 0)+1,4);
  const due = new Date(now); due.setHours(0,0,0,0); due.setDate(due.getDate()+[1,3,7,14][stage-1]);
  return {wordId,stage,dueAt:due.toISOString(),lastRating:rating,lastReviewedAt:now.toISOString()};
}
export const isDue = (review?: ReviewProgress, now = new Date()) => !review?.dueAt || new Date(review.dueAt).getTime() <= now.getTime();
export const reviewLabel = (review?: ReviewProgress) => !review ? '새 단어' : review.lastRating==='again' ? '다시 연습' : review.stage===4 ? '잘 기억함' : '복습 예정';
