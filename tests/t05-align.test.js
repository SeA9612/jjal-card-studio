// T05 고정 검사 10개 · 작업 시작 전에 고정. 삭제·조건 완화·기대값 변경 금지.
// 실행: node --test tests/t05-align.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT, validateDocument } from '../core.js';
import { alignElement } from '../elements.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
const shape = () => ({ id: 'shape-1', type: 'shape', shape: 'rect', x: .2, y: .3, width: .3, height: .2, color: '#f18a53', opacity: .8, rotation: 15 });
const text = () => ({ id: 'text-1', type: 'text', text: '정렬 테스트', font: 'sans', size: 72, color: '#28251f', align: 'center', x: .1, y: .1, width: .8, height: .2, opacity: 1, preferredWidth: .8, autoHeight: true });

test('T05-K01 left: 입력 도형 x=.2,w=.3 → x=0, y는 .3 유지', () => { const r = alignElement(shape(), 'left'); near(r.x, 0); near(r.y, .3); });
test('T05-K02 right: 입력 도형 x=.2,w=.3 → x=.7', () => { near(alignElement(shape(), 'right').x, .7); });
test('T05-K03 hcenter: 입력 도형 x=.2,w=.3 → x=.35', () => { near(alignElement(shape(), 'hcenter').x, .35); });
test('T05-K04 top: 입력 도형 y=.3,h=.2 → y=0, x는 .2 유지', () => { const r = alignElement(shape(), 'top'); near(r.y, 0); near(r.x, .2); });
test('T05-K05 bottom: 입력 도형 y=.3,h=.2 → y=.8', () => { near(alignElement(shape(), 'bottom').y, .8); });
test('T05-K06 vmiddle: 입력 도형 y=.3,h=.2 → y=.4', () => { near(alignElement(shape(), 'vmiddle').y, .4); });
test('T05-K07 정렬 후 원본 객체 불변, 크기·회전·불투명도·ID 유지', () => {
  const o = shape(); const r = alignElement(o, 'right');
  assert.deepEqual(o, shape());
  for (const k of ['id', 'width', 'height', 'rotation', 'opacity', 'color', 'shape']) assert.equal(r[k], o[k]);
});
test('T05-K08 경계값: 텍스트 x=.1,w=.8 right → x=.2, 폭 .8 유지(줄어들지 않음)', () => {
  const r = alignElement(text(), 'right'); near(r.x, .2); near(r.width, .8); near(r.preferredWidth, .8);
});
test('T05-K09 잘못된 모드 "diagonal" → 오류 발생', () => { assert.throws(() => alignElement(shape(), 'diagonal')); });
test('T05-K10 경계값: 폭·높이 1인 도형은 6개 모드 모두 x=0,y=0이고 문서 검증 통과', () => {
  const full = { ...shape(), x: 0, y: 0, width: 1, height: 1, rotation: 0 };
  for (const m of ['left', 'hcenter', 'right', 'top', 'vmiddle', 'bottom']) {
    const r = alignElement(full, m); near(r.x, 0); near(r.y, 0);
    assert.doesNotThrow(() => validateDocument({ ...DEFAULT, elements: [r] }));
  }
});
