import { describe,it,expect } from 'vitest';
import { assembled,validateWord } from '../services/phonics';
import { verifiedPhonics } from '../data/verifiedPhonics';
import { createDraft } from '../features/words/WordEditor';
import { scheduleReview,isDue } from './reviewScheduler';
import { parseBackup,loadData,saveWords,deleteWord,importBackup,saveReview } from '../db';
import { extractCandidates } from '../services/ocr';
describe('음가와 후보 검증',()=>{
  it.each(['cat','ship','cake'])('%s의 철자 묶음을 복원한다',word=>{expect(assembled(verifiedPhonics[word].segments)).toBe(word);expect(()=>validateWord(createDraft(word))).not.toThrow();});
  it('모르는 단어는 분해를 추측하지 않는다',()=>{for(const english of ['phone','constructor','tostring']) expect(createDraft(english)).toMatchObject({phonicsStatus:'needs-review',segments:[]});});
  it('확인된 음가의 철자 불일치를 막는다',()=>{const word=createDraft('cat');word.segments.pop();expect(()=>validateWord(word)).toThrow('철자');});
  it('줄바꿈과 중복을 정리한다',()=>{expect(extractCandidates('Cat, CAT! dog 123 sun\nfi-\nsh')).toEqual(['cat','dog','sun','fish']);});
});
describe('로컬 날짜 복습',()=>{
  it('자정 경계에서 로컬 다음 날로 예약한다',()=>{const now=new Date(2026,11,4,23,59);const review=scheduleReview(undefined,'cat','known',now);const due=new Date(review.dueAt!);expect(due.getDate()).toBe(5);expect(due.getHours()).toBe(0);expect(isDue(review,now)).toBe(false);expect(isDue(review,due)).toBe(true);});
  it('1, 3, 7, 14일 간격 후 실패하면 초기화한다',()=>{const now=new Date(2026,2,1,12);let review;for(const days of [1,3,7,14,14]){review=scheduleReview(review,'cat','known',now);expect(new Date(review.dueAt!).getDate()).toBe(1+days);}expect(scheduleReview(review,'cat','again',now)).toMatchObject({stage:0,dueAt:null});});
});
describe('백업과 IndexedDB',()=>{
  it('형식과 중복을 검증한다',()=>{const word=createDraft('cat');expect(parseBackup(JSON.stringify({version:1,words:[word],reviews:[]})).words).toHaveLength(1);expect(()=>parseBackup(JSON.stringify({version:1,words:[word,word],reviews:[]}))).toThrow('중복');expect(()=>parseBackup(JSON.stringify({version:1,words:[word],reviews:[{wordId:word.id,stage:5,dueAt:null}]}))).toThrow('복습');});
  it('초기화는 한 번만 하고 중복 등록은 원자적으로 취소한다',async()=>{const initial=await loadData();expect(initial.words).toHaveLength(10);const ship=createDraft('ship');await expect(saveWords([ship,createDraft('cat')])).rejects.toThrow('이미 등록');expect((await loadData()).words).toHaveLength(10);await deleteWord(initial.words[0].id);expect((await loadData()).words).toHaveLength(9);await saveWords([ship]);await saveReview(scheduleReview(undefined,ship.id,'known'));const backup=await loadData();await deleteWord(ship.id);await importBackup(backup);expect((await loadData()).reviews.find(review=>review.wordId===ship.id)?.stage).toBe(1);});
});
