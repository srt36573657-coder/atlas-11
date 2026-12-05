import {getStore} from '@netlify/blobs';
import {handleSuView, SU_VIEW_STORE, VIEW_PIN_SHA256} from '../../lib/atlas11/su-view.mjs';
import {OWNER_KEY_SHA256} from '../../lib/atlas11/invite.mjs';

export const config = {path: ['/api/su-view', '/api/su-view/*']};

// 손자병법 오후 단추 셋(주문 1205-2005 · 사장님 2026-12-05(서울) 20:05 「내가 오후 3시에 매수 버튼을 클릭하개 만들어 …」 · 20:09 「응」) — 셈은 lib/atlas11/su-view.mjs 한 곳
// 쓰기 = 단추 비번 네 자리(주문 1206-0359 · 지문만 · ATLAS_VIEW_PIN_SHA256 은 시험 서버만) 또는 사장님 열쇠(편지 여는 밤과 같은 해시 · ATLAS_INVITE_OWNER_SHA256 은 시험 서버만)
// 읽기 = 날마다 고른 것만 · 깃허브 열쇠 없음
export default async function suview(req) {
  return handleSuView(req, {store: getStore({name: SU_VIEW_STORE, consistency: 'strong'}),
    ownerHash: process.env.ATLAS_INVITE_OWNER_SHA256 || OWNER_KEY_SHA256, pinHash: process.env.ATLAS_VIEW_PIN_SHA256 || VIEW_PIN_SHA256});
}
