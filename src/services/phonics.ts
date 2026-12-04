import type { WordCard, PhonicsSegment } from '../domain/types';
export const normalizeWord = (word: string) => word.trim().toLowerCase();
export function assembled(segments: PhonicsSegment[]): string {
  let ending = '';
  return segments.map(segment => { const parts = segment.grapheme.split('_'); if(parts.length === 2) { ending = parts[1] + ending; return parts[0]; } return segment.grapheme; }).join('') + ending;
}
export function validateWord(word: WordCard): void {
  if(!/^[a-z]+$/.test(word.english)) throw new Error('영단어는 영어 알파벳만 입력해 주세요.');
  if(!word.meaningKo.trim()) throw new Error('단어의 뜻을 입력해 주세요.');
  if(word.phonicsStatus === 'verified' && (!word.segments.length || word.segments.some(segment=>!segment.ipa.trim()) || assembled(word.segments)!==word.english)) throw new Error('음가의 철자 묶음과 IPA를 확인해 주세요. 합친 철자가 단어와 일치해야 합니다.');
}
