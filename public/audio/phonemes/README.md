# 검증된 음소 녹음 연결

현재 녹음 파일은 포함하지 않습니다. 개별 알파벳 TTS를 음소로 재생하지 않습니다.

사용 권한과 실제 발음을 검토한 mp3 파일을 이 폴더에 넣고 `src/services/pronunciation.ts`의 `phonemeAudio`에 키와 경로를 등록하세요. 예: `k: '/audio/phonemes/k.mp3'`. 키는 `src/data/verifiedPhonics.ts`의 audioKey를 참고하세요. 파일만 추가하면 자동 활성화되지 않습니다. 출처, 라이선스, 검토자와 검토일을 함께 기록하세요. 빌드 시 음원은 오프라인 캐시에 포함됩니다.
