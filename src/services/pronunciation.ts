export const phonemeAudio: Record<string,string> = Object.create(null);
export function speakWord(word:string,onError:(message:string)=>void) {
  if(!('speechSynthesis' in window)) { onError('이 브라우저는 단어 읽기를 지원하지 않아요.'); return; }
  speechSynthesis.cancel(); const utterance=new SpeechSynthesisUtterance(word); utterance.lang='en-US'; utterance.rate=0.8;
  const voice=speechSynthesis.getVoices().find(item=>item.lang==='en-US'); if(voice) utterance.voice=voice;
  utterance.onerror=()=>onError('음성을 재생하지 못했어요. 기기의 영어 음성 설치와 소리를 확인해 주세요.'); speechSynthesis.speak(utterance);
}
