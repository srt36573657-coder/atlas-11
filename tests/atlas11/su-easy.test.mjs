// 쉬운 말 잣대(주문 1129-1340 · 사장님 2026-11-29(서울) 13:40 「… 정말 바보도 알수 있게 글들을 다시 작성하라 첫페이지부 마지막 페이지까지 전부다 정말 초등학생고 알수 있게해」)
//   근거: 국립장애인도서관 「발달장애인용 읽기 쉬운 책 개발 지침」(짧은 문장 · 한 문장에 한 가지 · 일상 어휘 · 비유를 섞지 않음) · 잣대와 사전: docs/design/easy-all-2026-11-29/words.md
//   꾀 서른여섯의 그림 뜻(PIC) · 고르는 법(SAY) · 한 줄 뜻(MEAN) · 이야기(STORY36) — 한 문장 띄어쓰기 빼고 30자 안 · 「~듯,」 빗대기 섞음 0 · 어려운 낱말 0
import test from 'node:test';
import assert from 'node:assert/strict';
import {PIC} from '../../site/su/su-sonja-mean.js';
import {SAY, MEAN, K36} from '../../site/su/su-sonja-36.js';
import {STORY36} from '../../site/su/su-sonja-story.js';

const sents = t => String(t ?? '').replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(s => /[가-힣]/.test(s));
const ns = s => s.replace(/\s/g, '').length;
const HARD = /종가|업종|종목|수익률|정산|격언|평균|시가총액|거래량|변동성|반등|급등|급락|순매수|순매도|투자|확신|위태/;
const flat = v => (Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : typeof v === 'string' ? [v] : []);

test('꾀 서른여섯 글 — 한 문장 30자 안 · 빗대기 섞음 없음 · 어려운 낱말 없음', () => {
  const bad = [];
  for (const k of K36) for (const [nm, v] of [['그림 뜻', PIC[k]], ['고르는 법', SAY[k]], ['한 줄 뜻', MEAN[k]], ['이야기', STORY36[k]]])
    for (const t of flat(v)) for (const s of sents(t)) {
      if (ns(s) > 30) bad.push(`${k} ${nm} 긴 문장 ${ns(s)}자: ${s}`);
      if (/듯[,이\s]/.test(s)) bad.push(`${k} ${nm} 빗대기 섞음: ${s}`);
      if (HARD.test(s)) bad.push(`${k} ${nm} 어려운 낱말: ${s}`);
    }
  assert.deepEqual(bad, []);
});
