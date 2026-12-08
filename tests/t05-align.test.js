// T05 고정 검사 10개 · 작업 시작 전에 고정. 삭제·조건 완화·기대값 변경 금지.
// 실행: node --test tests/t05-align.test.js
// 호출 형식: alignElement(요소, 모드, { ratio: '1:1'|'4:5'|'9:16', measure })
//   모드: left | hcenter | right | top | vmiddle | bottom
//   좌표는 0(왼쪽·위 끝) ~ 1(오른쪽·아래 끝) 비율값, 회전은 요소 중심 기준(도).
//   "화면에 보이는 영역"은 회전한 뒤 실제 카드 픽셀(1080 x 1080/1350/1920) 기준으로 계산한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT, RATIOS, validateDocument, planElementText, graphemes } from '../core.js';
import { alignElement } from '../elements.js';

const EPS = 1e-6;
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < EPS, `${msg ?? ''} ${a} != ${b}`);
const shape = (o = {}) => ({ id: 'shape-1', type: 'shape', shape: 'rect', x: .2, y: .3, width: .3, height: .2, color: '#f18a53', opacity: .8, rotation: 0, ...o });
const text = (o = {}) => ({ id: 'text-1', type: 'text', text: '정렬 테스트', font: 'sans', size: 64, color: '#28251f', align: 'left', x: .1, y: .1, width: .5, height: .2, opacity: 1, preferredWidth: .5, autoHeight: true, ...o });
const PNG = 'data:image/png;base64,iVBORw0KGgoAAA==';
const image = (o = {}) => ({ id: 'image-1', type: 'image', x: .1, y: .2, width: .6, height: .6 * 1080 / 1350 / 3, opacity: 1, aspectLocked: true, image: { dataUrl: PNG, width: 3, height: 1, credit: { kind: 'own', url: '', license: '' } }, ...o });
const measure = (s, size) => graphemes(s).length * size;
const doc = el => ({ ...DEFAULT, elements: [el] });

// 회전한 요소가 카드 위에서 실제로 차지하는 영역(픽셀 → 비율)
function visual(el, ratio) {
  const [W, H] = RATIOS[ratio], a = (el.rotation ?? 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const cx = (el.x + el.width / 2) * W, cy = (el.y + el.height / 2) * H, hw = el.width * W / 2, hh = el.height * H / 2;
  const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([dx, dy]) => [cx + dx * c - dy * s, cy + dx * s + dy * c]);
  const xs = pts.map(p => p[0] / W), ys = pts.map(p => p[1] / H);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}

test('T05-K01 45° 기울인 정사각형을 네 방향으로 맞추면 기울어진 모서리 끝이 카드 끝에 닿고 잘리는 부분이 없다 (상자 기준으로 맞추면 모서리가 카드 밖으로 나감)', () => {
  const o = shape({ width: .2, height: .2, rotation: 45, x: .4, y: .4 });
  const edge = { left: 'left', right: 'right', top: 'top', bottom: 'bottom' };
  for (const mode of Object.keys(edge)) {
    const v = visual(alignElement(o, mode, { ratio: '1:1' }), '1:1');
    near(v[edge[mode]], mode === 'left' || mode === 'top' ? 0 : 1, mode);
    assert.ok(v.left >= -EPS && v.top >= -EPS && v.right <= 1 + EPS && v.bottom <= 1 + EPS, `${mode} 잘림`);
  }
});

test('T05-K02 세로로 긴 9:16 카드에서 30° 기울인 직사각형도 네 방향 끝에 정확히 닿고 가로·세로 가운데는 카드 중앙에 온다 (카드 가로세로 픽셀 비율 차이 반영)', () => {
  const o = shape({ width: .5, height: .1, rotation: 30, x: .25, y: .45 });
  const at = (mode) => visual(alignElement(o, mode, { ratio: '9:16' }), '9:16');
  near(at('left').left, 0); near(at('right').right, 1); near(at('top').top, 0); near(at('bottom').bottom, 1);
  const h = at('hcenter'), v = at('vmiddle');
  near((h.left + h.right) / 2, .5); near((v.top + v.bottom) / 2, .5);
});

test('T05-K03 90° 세운 긴 막대(폭 60%)를 [왼쪽 정렬]해도 카드 밖으로 잘리지 않고, 정렬 결과가 저장 검증(validateDocument)과 JSON 백업·복원을 통과한다 (복원 불가 데이터가 생기면 새로고침 때 작업 손실)', () => {
  const o = shape({ width: .6, height: .1, rotation: 90, x: .2, y: .4 });
  const r = alignElement(o, 'left', { ratio: '1:1' }), v = visual(r, '1:1');
  assert.ok(v.left >= -EPS && v.right <= 1 + EPS && v.top >= -EPS && v.bottom <= 1 + EPS, '잘림');
  const saved = validateDocument(doc(r));
  assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(saved))).elements[0], saved.elements[0]);
});

test('T05-K04 줄바꿈으로 길어진 문구(높이 자동)를 [아래 정렬]하면 실제 글자 영역 아래가 카드 아래 끝에 닿고 글자 크기가 줄거나 넘치지 않는다 (저장된 height 값만 쓰면 아래로 넘침)', () => {
  const o = text({ text: '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허', y: .1, size: 64 });
  const before = planElementText(o, '4:5', measure);
  const r = alignElement(o, 'bottom', { ratio: '4:5', measure });
  const after = planElementText(r, '4:5', measure), H = RATIOS['4:5'][1];
  assert.equal(after.size, before.size); assert.equal(after.overflow, false);
  near(r.y + after.height / H, 1);
});

test('T05-K05 높이를 직접 정해 둔 문구(수동 높이 30%)를 가로·세로 어느 쪽으로 맞춰도 수동 높이·글자 크기·기준 폭이 그대로다 (이동 시 자동 높이로 바뀌는 문제)', () => {
  const o = text({ autoHeight: false, height: .3, size: 48, preferredWidth: .5, width: .5, text: '짧은 문구' });
  for (const mode of ['left', 'hcenter', 'right', 'top', 'vmiddle', 'bottom']) {
    const r = alignElement(o, mode, { ratio: '4:5', measure });
    assert.equal(r.autoHeight, false, mode); near(r.height, .3, mode); assert.equal(r.size, 48); near(r.preferredWidth, .5, mode);
  }
});

test('T05-K06 30° 기울인 요소를 왼쪽→오른쪽→왼쪽으로 번갈아 눌러도 위치가 조금씩 틀어지지 않고, 같은 정렬을 두 번 눌러도 결과가 같다 (9:16 카드)', () => {
  const o = shape({ width: .4, height: .15, rotation: 30, x: .3, y: .4 }), ctx = { ratio: '9:16' };
  const once = alignElement(o, 'left', ctx), twice = alignElement(once, 'left', ctx);
  const back = alignElement(alignElement(once, 'right', ctx), 'left', ctx);
  for (const r of [twice, back]) { near(r.x, once.x); near(r.y, once.y); }
});

test('T05-K07 비율 잠금된 가로 3:1 이미지를 25° 기울인 채 4:5 카드에서 [아래 정렬]하면 크기·비율 잠금·이미지 데이터는 그대로이고 아래 끝만 카드에 닿는다', () => {
  const o = image({ rotation: 25 }), r = alignElement(o, 'bottom', { ratio: '4:5' });
  near(r.width, o.width); near(r.height, o.height); assert.equal(r.aspectLocked, true); assert.deepEqual(r.image, o.image); near(r.x, o.x);
  near(visual(r, '4:5').bottom, 1);
});

test('T05-K08 정렬해도 원본 요소 객체는 바뀌지 않고(되돌리기용) ID·크기·기울기·투명도·색·모양은 그대로이며, 지원하지 않는 모드나 빈 모드는 엉뚱하게 옮기지 않고 오류로 거절한다', () => {
  const o = shape({ rotation: 15 }), copy = structuredClone(o), r = alignElement(o, 'right', { ratio: '4:5' });
  assert.deepEqual(o, copy);
  for (const k of ['id', 'type', 'width', 'height', 'rotation', 'opacity', 'color', 'shape']) assert.equal(r[k], o[k], k);
  for (const bad of ['diagonal', '', undefined, null, 'LEFT']) { assert.throws(() => alignElement(o, bad, { ratio: '4:5' })); assert.deepEqual(o, copy); }
});

test('T05-K09 가로 방향 정렬은 세로 위치를, 세로 방향 정렬은 가로 위치를 바꾸지 않는다 (기울어진 요소에서도, 카드 안쪽으로 보정하다 반대 축이 움직이는 문제)', () => {
  const o = shape({ width: .5, height: .1, rotation: 60, x: .25, y: .45 }), ctx = { ratio: '9:16' };
  for (const m of ['left', 'hcenter', 'right']) near(alignElement(o, m, ctx).y, o.y, m);
  for (const m of ['top', 'vmiddle', 'bottom']) near(alignElement(o, m, ctx).x, o.x, m);
});

test('T05-K10 카드보다 커서 맞출 수 없는 경우(카드를 꽉 채운 45° 정사각형)와 카드를 꽉 채운 0° 배경은 오류·NaN 없이 처리되고 저장 검증을 통과하며, 0° 배경은 세 화면비 모두 움직이지 않는다', () => {
  for (const ratio of ['1:1', '4:5', '9:16']) for (const mode of ['left', 'hcenter', 'right', 'top', 'vmiddle', 'bottom']) {
    const flat = alignElement(shape({ x: 0, y: 0, width: 1, height: 1 }), mode, { ratio });
    near(flat.x, 0); near(flat.y, 0); assert.doesNotThrow(() => validateDocument(doc(flat)));
    const big = alignElement(shape({ x: 0, y: 0, width: 1, height: 1, rotation: 45 }), mode, { ratio });
    assert.ok(Number.isFinite(big.x) && Number.isFinite(big.y)); assert.doesNotThrow(() => validateDocument(doc(big)));
  }
});
