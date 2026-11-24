// dev-event.vercel.app 은 X-Frame-Options: SAMEORIGIN 을 응답하므로
// 사이드바 페이지(chrome-extension://)의 iframe 에서 그대로 열면 ERR_BLOCKED_BY_RESPONSE 로 차단된다.
// 이 확장앱 페이지가 띄우는 iframe 응답에서만 해당 헤더를 제거한다.
const ALLOW_FRAME_RULE_ID = 1;

chrome.runtime.onInstalled.addListener(() => {
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [ALLOW_FRAME_RULE_ID],
    addRules: [
      {
        id: ALLOW_FRAME_RULE_ID,
        priority: 1,
        action: {
          type: 'modifyHeaders',
          responseHeaders: [{ header: 'x-frame-options', operation: 'remove' }],
        },
        condition: {
          requestDomains: ['dev-event.vercel.app'],
          // 다른 웹사이트가 dev-event.vercel.app 을 iframe 으로 넣는 경우에는 적용되지 않도록 제한
          initiatorDomains: [chrome.runtime.id],
          resourceTypes: ['sub_frame'],
        },
      },
    ],
  });
});
