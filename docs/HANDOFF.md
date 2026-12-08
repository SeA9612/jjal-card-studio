# 인수인계: 짤·카드 스튜디오 정렬 기능 (T05, AI A -> 다음 작업자)

## 1. 목표
선택한 요소를 캔버스 기준으로 정렬하는 기능(왼쪽·가로 가운데·오른쪽·위·세로 가운데·아래)을 추가한다. `elements.js`의 `alignElement(element, mode, { ratio, measure })`(mode: left, hcenter, right, top, vmiddle, bottom)와 편집 패널의 정렬 버튼 6개가 필요하다. 기울어진 요소는 화면에 보이는 영역 기준으로 맞춘다. 앞 단계(계산 함수)는 끝났고, 이 문서를 받는 사람은 뒤 단계(패널 버튼 연결)를 맡는다.

## 2. 현재 상태
- 기준 버전 ID: 코드 commit `83efa611010aa8197dae02ca152c3aa2afa668ba` (브랜치 `t05-a`). 이 문서는 그 바로 다음 commit이다.
- 완료: `elements.js`에 `alignElement`, `ALIGN_MODES` 추가. 회전 반영 후 카드 픽셀 기준 보이는 영역으로 계산. 높이 자동 문구는 `core.js`의 `planElementText`로 실제 높이를 계산하고, 수동 높이 문구는 저장된 height를 쓴다. 원본은 변경하지 않고, 잘못된 모드·화면비는 오류로 거절한다.
- `validateElements` 변경: `rotation`이 0이 아닌 요소만 x·y 범위를 -1~1로 허용하고 캔버스 초과 검사를 건너뛴다. 회전 없는 요소의 검증은 그대로다. (기울인 요소를 끝에 붙이면 x·y가 음수 또는 x+width>1이 될 수 있어서)
- `elements.js`가 `core.js`를 import하고 `core.js`도 `elements.js`를 import하는 순환 구조가 생겼다.
- 미완료: `app.js`, `index.html`의 정렬 버튼 6개 연결은 하지 않았다.

## 3. 실행 명령
Node.js 18 이상 필요(Node 26.5.0에서 확인, 새 clone으로 실행해 결과 확인). 의존성 설치 없음.
```
git clone <저장소 주소> jjal-card-studio
cd jjal-card-studio
git checkout t05-a
node --version
node --test tests/t05-align.test.js     # 기대: tests 10, pass 10, fail 0
node --test tests/*.test.js             # 기대: tests 61, pass 61, fail 0
```
화면 확인용 로컬 서버: `python -m http.server 4173 --bind 127.0.0.1` (package.json의 start 스크립트). 이 서버 확인은 아직 하지 않았다.

## 4. 통과 검사
현재 결과: t05-align 10/10 통과, 전체 61/61 통과.
- K01 통과: 45° 정사각형을 4방향 정렬하면 보이는 모서리 끝이 카드 끝에 닿고 잘림 없음.
- K02 통과: 9:16 카드에서 30° 직사각형이 4방향 끝과 가로·세로 중앙에 정확히 맞음.
- K03 통과: 90° 긴 막대 왼쪽 정렬 후 잘림 없음, 저장 검증과 JSON 백업·복원 통과.
- K04 통과: 줄바꿈된 자동 높이 문구 아래 정렬 시 실제 글자 영역이 아래 끝에 닿고 글자 크기 유지, 넘침 없음.
- K05 통과: 수동 높이 문구는 6방향 모두 높이·글자 크기·기준 폭 유지.
- K06 통과: 30° 요소 왼쪽→오른쪽→왼쪽 및 같은 정렬 2회 모두 결과 동일.
- K07 통과: 비율 잠금 3:1 이미지 25°, 4:5 아래 정렬 시 크기·잠금·이미지 데이터 유지, 아래 끝만 닿음.
- K08 통과: 원본 불변, 속성 유지, 잘못된 모드("diagonal", 빈 값, undefined, null, "LEFT")는 오류.
- K09 통과: 가로 정렬은 y, 세로 정렬은 x를 바꾸지 않음.
- K10 통과: 카드보다 큰 45° 정사각형과 0° 배경은 오류·NaN 없이 저장 검증 통과, 0° 배경은 움직이지 않음.

## 5. 남은 문제
- 정렬 버튼 6개가 아직 UI에 없다.
- `fitElement`가 x·y를 0~1(문구는 0~.98)로 다시 잘라, 기울인 요소의 정렬 결과를 `fitElement`에 통과시키면 위치가 되돌려진다.
- 순환 import(`elements.js` <-> `core.js`)를 Node 테스트에서만 확인했고 브라우저에서는 확인하지 못했다.
- 음수 x·y 같은 회전 요소 저장·복원(새로고침, JSON 백업 가져오기)을 브라우저에서 확인하지 못했다.
- `QA.md`, `README.md`에 정렬 기능이 반영되어 있지 않다.
- git이 "LF will be replaced by CRLF" 경고를 낸다. 내용 영향은 없다.

## 6. 다음 작업
1. `index.html` 편집 패널에 정렬 버튼 6개(left, hcenter, right, top, vmiddle, bottom)를 추가하고 `app.js`에서 `alignElement`와 연결한다.
2. 버튼 동작 전에 `checkpoint()`를 호출해 되돌리기가 가능하게 한다.
3. 호출 시 현재 화면비(`ratio`)와 글자 폭 측정 함수(`measure`)를 함께 넘긴다.
4. 결과를 `fitElement`에 거치지 않고 요소에 적용한다(필요하면 해당 요소 id의 값만 교체). 적용 후 화면 갱신, 선택 박스 위치 갱신, 저장을 기존 이동 동작과 같게 처리한다.
5. 브라우저에서 확인한다: 순환 import로 앱이 정상 로드되는지, 기울인 요소 정렬 후 새로고침·JSON 백업 가져오기에서 복원되는지, 기울인 문구·이미지·도형, 3가지 화면비.
6. `QA.md`, `README.md`를 갱신한다.
7. 마지막에 3번의 두 명령을 다시 실행해 10/10, 전체 통과(기존 61개 + 새로 추가한 테스트가 있다면 그 수)를 확인한다.

## 7. 변경 금지 범위
- `tests/t05-align.test.js`, `docs/T05-plan.md`는 수정하지 않는다.
- 기존 테스트 파일(`tests/*.test.js`)도 수정하지 않는다.
- 검사 삭제, 조건 완화, 기대값 변경 금지. 실패하면 구현을 고친다.
- 새 의존성 추가 금지(로컬 정적 웹앱 유지). 네트워크 push 금지, commit까지만 로컬로.
