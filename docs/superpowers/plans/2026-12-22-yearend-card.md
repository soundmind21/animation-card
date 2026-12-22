# 연말 인사 카드 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 이름을 바꿔 다시 보낼 수 있는 "눈 내리는 밤의 편지" 연말 카드를 만든다.

**Architecture:** 빌드 없는 정적 페이지 한 장. 이름 처리는 DOM 을 모르는 `card.js` 에 두어 Node 로 테스트하고, 화면 동작은 `app.js` 가 맡는다.

**Tech Stack:** HTML, CSS, JavaScript(ES module), `node --test`, GitHub Pages

**Spec:** docs/superpowers/specs/2026-12-22-yearend-card-design.md

## Global Constraints
- 외부 라이브러리, 서버, 방문 기록, 배경 음악 없음.
- 이름은 각 20자 이내, 링크의 `#` 뒤에만 담고 `textContent` 로만 표시한다.
- 문구는 설계서의 "화면 순서"를 글자 그대로 사용한다.
- 휴대폰 세로 화면 우선, `prefers-reduced-motion` 이면 눈과 전환 효과를 줄인다.
- 모든 자원 경로는 상대 경로 (Pages 가 `/animation-card/` 아래에서 제공).

## Review Focus
- 이모지 이름: 20자에서 잘라도 글자가 깨지지 않는다.
- 잘리거나 깨진 링크(`#to=%E0`): 오류 없이 카드가 열린다.
- 이름에 `& # = <b>`: 그대로 글자로 보인다.
- 공유창을 사용자가 닫음: 복사하지 않고 오류도 띄우지 않는다.
- 빠른 연속 터치: 장면을 건너뛰지 않는다.

### Task 1: 이름과 링크 처리
**Files:** Create `card.js`, `tests/card.test.mjs`

**Interfaces (Produces):**
- `cleanName(raw: string): string` 제어 문자 제거, 앞뒤 공백 제거, 코드 포인트 20개까지
- `parseNames(hash: string): {to: string, from: string}`
- `buildShareUrl(base: string, names: {to: string, from: string}): string` 기존 `#` 는 버림, 빈 이름은 생략

- [ ] **Step 1: 실패하는 테스트 작성**
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, parseNames, buildShareUrl } from '../card.js';

test('cleanName', () => {
  assert.equal(cleanName('  지민\n '), '지민');
  assert.equal(cleanName('😀'.repeat(25)), '😀'.repeat(20));
});
test('parseNames', () => {
  assert.deepEqual(parseNames(''), { to: '', from: '' });
  assert.doesNotThrow(() => parseNames('#to=%E0'));
});
test('round trip', () => {
  const names = { to: 'a&b=#', from: '<b>민</b>' };
  const url = buildShareUrl('https://x.test/c/#to=old', names);
  assert.deepEqual(parseNames(new URL(url).hash), names);
  assert.equal(buildShareUrl('https://x.test/c/', { to: '', from: '' }), 'https://x.test/c/');
});
```
- [ ] **Step 2:** `node --test` 실행, `card.js` 없음으로 FAIL 확인
- [ ] **Step 3:** `card.js` 구현 (`URLSearchParams` 사용)
- [ ] **Step 4:** `node --test` PASS 확인
- [ ] **Step 5:** 커밋 `feat: add name and share link handling`

### Task 2: 카드 화면
**Files:** Create `index.html`, `style.css`, `app.js`

**Interfaces:** Consumes `parseNames`. Produces `showScene(index: number): void` (0 봉투, 1 격려, 2 감사, 3 축복, 4 마무리)

- [ ] **Step 1:** 장면 5개 작성. 받는 이름이 있으면 `To. {이름}`, 없으면 `소중한 당신에게`. 보내는 이름이 없으면 From 줄 숨김
- [ ] **Step 2:** 터치/Enter 로 다음 장면, 전환 중 입력 무시, [처음부터 다시 보기], `hashchange` 시 처음부터
- [ ] **Step 3:** CSS 로 밤하늘, 눈, 봉투 열림, 움직임 줄이기 적용
- [ ] **Step 4:** 로컬 서버를 띄워 375x812 에서 확인. 5장면 순서, 빠른 연속 터치, `#to=%E0`, `<b>` 이름, 콘솔 오류 없음
- [ ] **Step 5:** 커밋 `feat: add year-end card scenes`

### Task 3: 나도 보내기
**Files:** Modify `index.html`, `style.css`, `app.js`

**Interfaces:** Consumes `cleanName`, `buildShareUrl`

- [ ] **Step 1:** 마지막 장면의 [나도 보내기] 가 받는 사람, 보내는 사람 입력창을 연다. 둘 다 필수, `maxlength=20`
- [ ] **Step 2:** `navigator.share` 호출, `AbortError` 는 무시, 지원하지 않거나 다른 오류면 클립보드 복사 후 "링크를 복사했어요". 복사도 안 되면 링크를 선택 가능한 글자로 표시
- [ ] **Step 3:** 브라우저에서 만든 링크를 열어 두 이름이 보이는지, 공유 취소 시 조용한지 확인
- [ ] **Step 4:** 커밋 `feat: add share-again flow`

### Task 4: 공개
- [ ] **Step 1:** 사용자 확인을 받는다 (공개 저장소에 올라감)
- [ ] **Step 2:** `main` 에 반영해 push, GitHub Pages(`main`, `/`) 설정
- [ ] **Step 3:** `https://soundmind21.github.io/animation-card/` 가 열리는지 확인
