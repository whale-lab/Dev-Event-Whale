<div align=center>

<img src="images/dev-event-128.png" width="96" alt="Dev Event 로고">

# dev-event

</div>

데브이벤트가 웨일속으로~

[Dev Event](https://devevent.app/)의 개발자 행사 정보를 웨일 브라우저 사이드바에서 바로 볼 수 있는 사이드바앱입니다.

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `manifest.json` | Manifest V3 매니페스트. 사이드바(`sidebar_action`), 권한, 아이콘을 정의합니다. |
| `background.js` | 서비스 워커. 설치·업데이트 시 iframe 허용 규칙을 등록합니다. |
| `static/index.html` | 사이드바 페이지. `https://devevent.app/events?utm_source=whale&utm_medium=sidebar`를 iframe으로 띄웁니다. 주소 뒤 표시는 웹 통계에서 사이드바로 들어온 방문을 가려내는 용도입니다. `/`는 `/events`로 넘어가면서 표시가 떨어지므로 `/events`를 바로 엽니다. |
| `_locales/` | 한국어(`ko`), 영어(`en`) 메시지 |
| `images/` | 아이콘. 사이드바용은 `sidebar-icon-16/32.png`, 확장앱용은 `dev-event-48/128.png`입니다. |
| `store/` | 웨일 스토어 등록용 스크린샷(1280×800)과 상세 설명·업데이트 문구(`description.md`). 확장앱 동작에는 쓰이지 않으므로 스토어에 올릴 ZIP에는 넣지 않습니다. |

## 동작 방식

1. 웨일의 `sidebar_action.default_page`에는 외부 URL을 넣을 수 없습니다. 그래서 확장앱 안의 `static/index.html`을 열고, 그 안에서 Dev Event 사이트를 iframe으로 띄웁니다.
2. `devevent.app`은 `X-Frame-Options: SAMEORIGIN` 헤더를 보냅니다. 그래서 그대로 두면 확장앱 페이지(`chrome-extension://...`) 안의 iframe이 `ERR_BLOCKED_BY_RESPONSE`로 차단됩니다.
3. `background.js`가 [declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) 동적 규칙을 등록해서 이 헤더를 지웁니다. 규칙은 아래 조건을 **모두** 만족하는 응답에만 적용되므로, 다른 웹사이트가 Dev Event를 iframe으로 넣는 경우에는 그대로 차단됩니다.
   - 요청 도메인: `devevent.app`
   - 요청을 보낸 쪽(initiator): 이 확장앱 자신(`chrome.runtime.id`)
   - 리소스 종류: `sub_frame`(iframe 문서)

### 권한

| 권한 | 이유 |
| --- | --- |
| `declarativeNetRequestWithHostAccess` | 응답 헤더 수정 규칙을 등록합니다. |
| `host_permissions`: `https://devevent.app/*` | 헤더를 수정할 대상 호스트입니다. 헤더 수정에는 대상 호스트 권한이 필요합니다. |

## 로컬에서 실행하기

1. 웨일에서 확장앱 관리자(`whale://extensions`)를 엽니다.
2. 페이지 하단에서 **개발자 모드**를 켜고 **압축해제 된 확장앱 설치** 버튼을 누릅니다.
3. 이 저장소 폴더를 선택합니다.
4. 사이드바에 생긴 Dev Event 아이콘을 누릅니다.

- `background.js`를 고쳤다면 확장앱 관리자에서 확장앱을 새로고침해야 합니다. 규칙은 설치·업데이트 시점(`runtime.onInstalled`)에 등록되기 때문입니다.
- 사이드바 페이지를 디버깅하려면 사이드바에서 마우스 오른쪽 버튼 → **요소 검사**를 누릅니다.

## 스토어 업로드용 ZIP 만들기

`manifest.json`이 ZIP 최상위에 오도록 확장앱 동작에 필요한 파일만 묶습니다. README, `package.json`, `store/`는 넣지 않습니다. 결과물은 `dist/dev-event-whale-<버전>.zip`이고, `*.zip`은 `.gitignore`에 들어 있어 커밋되지 않습니다.

```bash
V=$(python3 -c "import json;print(json.load(open('manifest.json'))['version'])") && mkdir -p dist && rm -f dist/dev-event-whale-$V.zip && zip -r -X dist/dev-event-whale-$V.zip manifest.json background.js static images _locales -x '*.DS_Store'
```

스토어에 업데이트를 올리려면 `manifest.json`의 `version`을 먼저 올려야 합니다.

## Manifest V3 전환 (v1.1.0)

웨일은 2024년 8월 30일부터 스토어에 MV3 업데이트만 받고 있고, MV2 확장앱은 단계적으로 실행이 중단됩니다([웨일 공지](https://forum.whale.naver.com/mv2-sunset)). 이에 맞춰 v1.1.0에서 아래와 같이 바꿨습니다.

| 항목 | 이전 (v1.0.0, MV2) | 이후 (v1.1.0, MV3) |
| --- | --- | --- |
| `manifest_version` | `2` | `3` |
| iframe 주소 | `https://brave-people.github.io/Dev-Event-Client/` (현재 404) | `https://dev-event.vercel.app/` (v1.1.1에서 `https://devevent.app/`으로 변경) |
| iframe 차단 대응 | 없음 | `background.js` 서비스 워커에서 declarativeNetRequest 규칙으로 `X-Frame-Options` 제거 |
| `content_security_policy` | 문자열 형식, 원격 스크립트 출처 포함 | 삭제. MV3는 객체 형식만 받고 원격 스크립트를 허용하지 않습니다. 확장앱 페이지에서 스크립트를 쓰지 않으므로 기본값으로 충분합니다. |
| `web_accessible_resources` | 문자열 배열 형식 | 삭제. MV3는 객체 배열 형식만 받고, 웹페이지가 확장앱 리소스에 접근할 일이 없습니다. |
| 아이콘 | `dev-icon.png` (사이드바 16px만) | 사이트 공식 로고로 교체. 사이드바 16/32px, `icons` 키 16/48/128px |
| `images/` 정리 | 쓰지 않는 예전 이미지·커버·`img.pptx` 20개 | 삭제. 지금 쓰는 아이콘 4개만 남겼습니다. |
| 스토어 스크린샷 | - | `store/screenshot-1280x800.png` 추가 |
| `_locales` 앱 이름 | 드라마바이블 / Drama Bible | Dev Event |

## 도메인 변경 대응 (v1.1.1)

`dev-event.vercel.app`이 `https://devevent.app/`으로 301 리다이렉트되도록 바뀌었습니다. 헤더 제거 규칙은 요청 도메인이 `dev-event.vercel.app`인 응답에만 걸려 있었기 때문에, 리다이렉트된 `devevent.app` 응답의 `X-Frame-Options: SAMEORIGIN`은 그대로 남아 사이드바에 "devevent.app에서 연결을 거부했습니다"가 표시됐습니다. 그래서 iframe 주소, `host_permissions`, 규칙의 `requestDomains`를 모두 `devevent.app`으로 바꿨습니다.

## 유입 경로 표시 (v1.1.2)

사이드바로 들어온 방문을 데브이벤트 웹 통계에서 구분할 수 있도록 iframe 주소를 `https://devevent.app/events?utm_source=whale&utm_medium=sidebar`로 바꿨습니다. `https://devevent.app/`은 `/events`로 308 리다이렉트되는데, 이때 `?utm_...` 쿼리가 떨어지므로 처음부터 `/events`를 엽니다. 도메인은 그대로 `devevent.app`이라 권한과 헤더 제거 규칙은 바꾸지 않았습니다.

## 참고

- 사이트가 CSP `frame-ancestors`를 추가하면 다시 차단될 수 있습니다. 그때는 `background.js` 규칙의 `responseHeaders`에 `content-security-policy` 제거를 추가하면 됩니다.
- [웨일 sidebarAction API](https://developers.whale.naver.com/api/extensions/sidebarAction/)
- [웨일 매니페스트 버전 3 변경하기](https://developers.whale.naver.com/tutorials/mv3-migration/)
- [웨일 확장앱 테스트와 디버깅](https://developers.whale.naver.com/tutorials/debugging/)
