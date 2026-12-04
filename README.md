# 소리쏙 단어패드

초등학생이 소리를 읽고 뜻을 확인하고 손으로 쓰는 iPad 우선 영어 학습 PWA입니다. React + TypeScript + Vite, IndexedDB, Tesseract.js를 사용합니다. 로그인, 서버 저장, 분석 SDK는 없습니다.

## 실행

Node.js 22.12 이상 또는 24 이상을 사용하세요.

```sh
npm install
npm run dev
```

접속 주소: http://localhost:5173. Windows PowerShell 실행 정책으로 npm.ps1이 차단되면 `npm.cmd install`, `npm.cmd run dev`를 사용하세요. 실행 정책 변경은 필요하지 않습니다.

```sh
npm run test
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run preview
```

E2E는 먼저 빌드된 앱을 preview 서버로 실행합니다. preview 주소는 http://localhost:4173 입니다.

## 구현 기능

- 홈: 오늘 학습, 복습, 기억 단계별 카드 수와 학습 진입.
- 카드: 10개 초기 샘플, 음가 묶음·IPA·한글 힌트, 뜻 뒤집기, 전체 단어 TTS, 순차 강조, 이전/다음, 자기 평가.
- 쓰기: 따라쓰기/뜻/발음 모드, Pointer Events, 압력 기반 선, 손가락 허용 설정, 지우개, 획 취소, 전체 지우기. 비율 좌표로 리사이즈 후 다시 그리며 고해상도 화면을 보정합니다. 필기는 메모리에만 있고 카드 이동·새로고침 때 초기화됩니다. 이동 시 확인합니다.
- 부모 단어장: 추가/수정/삭제, 중복 차단, 음가 편집과 검증, 미검증 단어 학습 제외. `a_e`는 뒤에 나오는 자음 뒤로 마지막 e를 미루는 규칙으로 비교합니다.
- 사진: 카메라/앨범 선택, 원본 미리보기, 영어 OCR 진행률, 후보 중복 정리, 선택/삭제/철자·뜻·음가 수정, 선택 항목 일괄 저장. 사진은 외부로 전송하거나 영구 저장하지 않습니다.
- 복습: 사용자의 로컬 날짜 기준 1→3→7→14일, 실패 시 즉시 복습으로 초기화. 카드당 현재 학습 회차에 한 번 평가합니다. 다음 회차에서는 다시 평가할 수 있습니다.
- 저장: IndexedDB 원자적 저장, 샘플 최초 1회만 추가, JSON 백업/복구 검증 및 확인. 가져올 때 기존 영단어나 ID가 있으면 기존 단어와 진도를 유지합니다.
- PWA: 빌드에서 manifest.webmanifest와 서비스 워커 생성, 앱 자원 오프라인 캐시, 홈 화면 설치 아이콘.

## 파일 안내

- `src/app/App.tsx`: 화면 탐색과 학습 상태 연결.
- `src/features/`: 카드, 필기장, 단어 편집, 사진 등록.
- `src/data/verifiedPhonics.ts`: 명세 기반 단어별 소리 데이터. dog의 /ɑ/는 미국식 지역 발음의 한 형태입니다. 한글 힌트는 근사치입니다.
- `src/domain/reviewScheduler.ts`: 로컬 날짜 복습 계산.
- `src/db/index.ts`: IndexedDB, 중복 방지, 백업 검증/병합.
- `src/services/`: OCR, 음가 검증, 단어 발음 및 음소 오디오 매핑.
- `src/**/*.test.*`, `tests/app.spec.ts`: 도메인·컴포넌트·브라우저 테스트.

## 음소 녹음과 영어 음성

**음소 녹음은 포함하지 않습니다.** 검증된 음원이 없으므로 타일 소리 버튼은 비활성화됩니다. 알파벳 이름을 음소로 읽는 대체 기능은 없습니다. 전체 단어 듣기와 소리 합치기의 마지막 단어는 브라우저 영어 TTS입니다. 소리 합치기의 타일 강조는 시각 안내이며 개별 음소를 재생하지 않습니다.

사용 권한과 발음을 검토한 파일을 `public/audio/phonemes/`에 넣고 `src/services/pronunciation.ts`의 `phonemeAudio`에 등록하세요. 자세한 절차는 해당 폴더 README에 있습니다. 기기에 영어 음성이 없거나 음성 재생이 차단되면 iPad 설정에서 영어 음성을 준비하고 단어 듣기 버튼을 눌러 주세요. 기기별 TTS 품질·오프라인 지원은 다릅니다.

## OCR 모델과 오프라인

첫 사진 인식은 Tesseract worker, WASM, 영어 모델을 내려받으므로 인터넷 연결이 필요합니다. 사진은 브라우저에서 처리됩니다. 언어 모델은 Tesseract의 IndexedDB 캐시를 사용하고, 서비스 워커는 관련 CDN 자원을 캐시합니다. 브라우저 캐시 삭제·저장 공간 부족·CDN 접근 제한에 따라 OCR은 오프라인에서 불가능할 수 있습니다. 실패해도 직접 등록과 기존 학습은 가능합니다.

앱 오프라인 동작은 `npm run build` 후 `npm run preview` 또는 HTTPS 배포에서 확인하세요. 최초 온라인 방문 후 서비스 워커 설치가 끝나고 다시 연 앱을 기준으로 합니다. 개발 서버에는 오프라인 서비스를 등록하지 않습니다.

## 배포 및 iPad

`dist/`를 HTTPS 정적 호스팅에 배포하세요. 기본은 도메인 루트 배포입니다. Safari에서 공유 → 홈 화면에 추가로 설치합니다. `file://` 실행은 지원하지 않습니다. 같은 Wi-Fi의 iPad로 개발 서버에 접근할 수 있지만 HTTP LAN 주소에서는 PWA와 일부 카메라 기능이 제한되므로 최종 점검은 HTTPS 주소에서 하세요.

자동 테스트는 실제 Apple Pencil 하드웨어를 검증하지 않습니다. 실기기에서 다음을 확인하세요.

- Safari 카메라/앨범 파일 선택과 실제 교재 사진 OCR 품질.
- Apple Pencil 압력, 손바닥 접촉, 손가락 허용 설정, 가로/세로 회전 시 획 유지.
- 영어 TTS 음성, 사용자 제스처 재생 제한, 소리 합치기 후 재생.
- 홈 화면 설치, 앱을 다시 연 후 비행기 모드에서 기존 카드/쓰기.

단위 테스트의 IndexedDB는 fake-indexeddb, OCR 컴포넌트 테스트는 인식 결과 모킹을 사용합니다. E2E는 Chromium 및 iPad 크기 WebKit을 사용하지만 실제 Safari/Pencil과 동일하지 않습니다.

## 이번 구현의 검증 결과

GitHub Pages 배포 설정은 `.github/workflows/pages.yml`에 있습니다. 저장소 Settings → Pages에서 Source를 GitHub Actions로 설정하면 main에 push할 때 테스트·빌드·배포합니다. 배포 예정 주소는 `https://oinkoink-1234.github.io/Phonics_study/`입니다. `GITHUB_PAGES=true` 환경 변수로 빌드할 때 앱·아이콘·PWA 경로를 `/Phonics_study/`로 지정합니다. 현재 계정에서는 비공개 저장소 Pages가 지원되지 않으므로, 소유자 승인 후 공개 전환하거나 지원 요금제를 사용해야 합니다.

- `npm run build`: TypeScript 검사 및 PWA 프로덕션 빌드 성공.
- `npm run test`: 도메인·저장소·컴포넌트 13개 테스트 통과.
- PowerShell에서 `$env:REAL_OCR='1'; npm run test:e2e`: 6개 통과, 2개 의도적 제외. Chromium에서 실제 영어 OCR 모델로 생성 이미지의 cat/dog/sun 인식과 오프라인 재시작을 검사했습니다. Chromium 및 WebKit에서 등록·학습·복습 저장·재시작·백업 다운로드·필기와 크기 변경을 검사했습니다. WebKit의 실제 OCR 및 서비스 워커 네트워크 전환은 제외했습니다.
- 패키지 설치 후 감사 결과: 알려진 취약점 0개. Workbox의 파일 탐색 의존성을 수정 버전으로 지정했으며 해당 조합으로 빌드를 검증했습니다.

## 범위와 데이터 주의

자동 손글씨 채점, 모든 단어의 자동 음가 추정, 계정/클라우드 동기화는 구현 범위에 포함하지 않습니다. 선택적 그림·예문 필드도 포함하지 않았습니다. 기기 간 이동은 JSON 백업을 사용하세요. 개인정보 보호 모드, 사이트 데이터 삭제, 브라우저 저장소 정리로 기록이 삭제될 수 있으므로 정기 백업을 권장합니다. 알 수 없는 단어는 부모가 발음 자료를 확인하고 음가를 직접 입력해야 학습할 수 있습니다.
