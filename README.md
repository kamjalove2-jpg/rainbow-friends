# 무지개 친구들

무지개 캐릭터를 알에서 깨워 키우면서 숫자, 색깔, 글자를 배우는 어린이용 웹앱입니다.
아이패드 Safari에서 열어 "홈 화면에 추가"하면 앱처럼 씁니다. 빌드 과정이 없는 정적 파일입니다.

## GitHub Pages에 올리기
1. GitHub에서 새 Public 저장소 `rainbow-friends`를 만듭니다.
2. 이 폴더 **안의** 파일과 폴더를 모두 저장소 맨 위에 올립니다(Add file → Upload files에 끌어다 놓기).
3. Settings → Pages → Branch를 `main` / `/ (root)`로 고르고 Save를 누릅니다.
4. 1~2분 뒤 `https://<아이디>.github.io/rainbow-friends/`를 아이패드 Safari로 엽니다.
5. 공유 버튼 → "홈 화면에 추가"를 누릅니다.

## 파일을 고친 뒤
`sw.js`의 `VERSION`을 올려야 아이패드에 새 버전이 보입니다. 새 파일을 추가했다면 `ASSETS`에도 넣습니다.

## 구성
- `js/rig.js` 2D 그림을 3차원 위치로 계산해 돌리는 엔진
- `js/pets.js`, `js/pets2.js` 캐릭터 그림과 정보(새 캐릭터는 `pets2.js`의 `MORE`에 추가, `view.js`의 `effects`에 필살기 추가)
- `js/view.js` 배경, 동작, 효과
- `js/home.js` 알, 부화, 돌보기, 성장, 도감 / `js/games.js` 학습 놀이 / `js/parent.js` 부모 모드
- `js/ice.js` 아이스크림 가게 / `js/draw.js` 그림 그리기(글자 그림, 친구 색칠, 마음대로, 전시회)
- 캐릭터의 `talent.count`가 있으면 장기 뒤에 그 수만큼 함께 센다(문어 다리 8개)
- 오늘의 글자와 요일별 놀이: `store.js`의 `daily()`, `todayPlay()`. 잘하는 글자는 `weigh()`가 2~4일에 한 번만 낸다
- 나중에 더한 대사는 `voice/<캐릭터>-x-*.bin`(`index.json`의 `<캐릭터>+1`)에 따로 둔다
- 공부 비중: 화면마다 `view.study`(0~1)를 정하고 `store.js`가 시간을 센다. 목표(기본 30%)보다 적으면 `home.js`가 놀이 뒤에 글자 문제를 낸다
- `voice/` 캐릭터 목소리. `index.json`에 파일 이름과 대사별 위치가 있고(설치 뒤 `rainbow-voice` 캐시에 천천히 받는다), 없는 대사는 기기 목소리로 읽습니다. Qwen3-TTS(Apache 2.0)로 만들었습니다.
- `js/trace.js`, `js/data.js`는 한글 친구들 앱에서 가져온 따라 쓰기와 글자 자료

기록은 그 기기의 브라우저에만 저장되고 저장소에는 올라가지 않습니다.
글꼴 Jua는 SIL Open Font License입니다(`fonts/OFL.txt`).
