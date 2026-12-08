// T05 고정 검사 10개 · 작업 시작 전에 고정. 삭제·조건 완화·기대값 변경 금지.
// 실행: node --test tests/t05-align.test.js
// 카드 좌표는 0(왼쪽·위 끝) ~ 1(오른쪽·아래 끝) 비율값입니다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT, validateDocument } from '../core.js';
import { alignElement } from '../elements.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
const shape = () => ({ id: 'shape-1', type: 'shape', shape: 'rect', x: .2, y: .3, width: .3, height: .2, color: '#f18a53', opacity: .8, rotation: 15 });
const text = () => ({ id: 'text-1', type: 'text', text: '정렬 테스트', font: 'sans', size: 72, color: '#28251f', align: 'center', x: .1, y: .1, width: .8, height: .2, opacity: 1, preferredWidth: .8, autoHeight: true });

test('T05-K01 [왼쪽 정렬] 누르면 도형 왼쪽 변이 카드 왼쪽 끝에 붙고 위아래 위치는 그대로다', () => { const r = alignElement(shape(), 'left'); near(r.x, 0); near(r.y, .3); });
test('T05-K02 [오른쪽 정렬] 누르면 도형 오른쪽 변이 카드 오른쪽 끝에 붙는다', () => { const r = alignElement(shape(), 'right'); near(r.x, .7); near(r.x + r.width, 1); });
test('T05-K03 [가로 가운데] 누르면 도형 좌우 여백이 똑같아져 카드 가로 중앙에 온다', () => { const r = alignElement(shape(), 'hcenter'); near(r.x, .35); near(r.x, 1 - (r.x + r.width)); });
test('T05-K04 [위 정렬] 누르면 도형 위 변이 카드 위쪽 끝에 붙고 좌우 위치는 그대로다', () => { const r = alignElement(shape(), 'top'); near(r.y, 0); near(r.x, .2); });
test('T05-K05 [아래 정렬] 누르면 도형 아래 변이 카드 아래쪽 끝에 붙는다', () => { const r = alignElement(shape(), 'bottom'); near(r.y, .8); near(r.y + r.height, 1); });
test('T05-K06 [세로 가운데] 누르면 도형 위아래 여백이 똑같아져 카드 세로 중앙에 온다', () => { const r = alignElement(shape(), 'vmiddle'); near(r.y, .4); near(r.y, 1 - (r.y + r.height)); });
test('T05-K07 기울어지고 반투명한 도형을 정렬해도 위치만 바뀌고 크기·기울기·투명도·색·모양은 그대로이며 정렬 전 상태(되돌리기용)도 바뀌지 않는다', () => {
  const o = shape(); const r = alignElement(o, 'right');
  assert.deepEqual(o, shape());
  for (const k of ['id', 'width', 'height', 'rotation', 'opacity', 'color', 'shape']) assert.equal(r[k], o[k]);
});
test('T05-K08 경계값: 카드 폭 80%의 긴 문구를 [오른쪽 정렬]해도 상자 폭이 줄지 않아 줄바꿈이 바뀌지 않고 오른쪽 끝에 붙는다', () => {
  const r = alignElement(text(), 'right'); near(r.x, .2); near(r.width, .8); near(r.preferredWidth, .8);
});
test('T05-K09 지원하지 않는 정렬 요청은 요소를 엉뚱한 곳으로 옮기지 않고 오류로 거절하며 원래 요소는 그대로다', () => {
  const o = shape(); assert.throws(() => alignElement(o, 'diagonal')); assert.deepEqual(o, shape());
});
test('T05-K10 경계값: 카드를 꽉 채운 배경 도형은 어떤 정렬을 눌러도 움직이지 않고 카드 밖으로 나가지 않으며 저장 검증에서 오류가 나지 않는다', () => {
  const full = { ...shape(), x: 0, y: 0, width: 1, height: 1, rotation: 0 };
  for (const m of ['left', 'hcenter', 'right', 'top', 'vmiddle', 'bottom']) {
    const r = alignElement(full, m); near(r.x, 0); near(r.y, 0);
    assert.doesNotThrow(() => validateDocument({ ...DEFAULT, elements: [r] }));
  }
});
