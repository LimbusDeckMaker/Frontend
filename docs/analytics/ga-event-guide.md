# GA 로그 설명서 (데이터 분석용)

GA에서 보는 각 수치가 무엇을 센 것인지 정리한 문서다. 실제 구현을 기준으로 쓴다. 왜 이 이벤트를 모으는지는 [GA 이벤트 수집 기획안](ga-event-plan-v2.md)에 있다. 도감 상세 페이지의 이벤트를 모으는 이유는 [상세 페이지 기획](ga-event-plan-detail.md)에 있다.

## 1. 개요

| 항목 | 내용 |
|---|---|
| 수집 도구 | Google Analytics 4 (gtag.js) |
| 전송 환경 | 운영 도메인 `baslimbus.info`의 프로덕션 빌드에서만. 로컬, 개발 서버, 미리보기 주소에서는 GA를 아예 불러오지 않는다 |
| 수집 시작일 | 배포 후 기입 |
| 자동 이벤트 | `page_view`, `scroll`, `click`(외부 링크) 등 GA가 스스로 만드는 것. 코드로 만들지 않는다 |
| 직접 만든 이벤트 | 아래 24개 |

- `www.baslimbus.info`는 `baslimbus.info`로 옮겨진 뒤에 화면이 뜨므로 함께 집계된다.
- 이 배포 전에는 로컬과 개발 서버의 프로덕션 빌드도 같은 GA 속성으로 전송했다. 배포 전후의 자동 이벤트 수를 비교할 때 참고한다.
- 광고 차단기를 쓰는 방문자의 데이터는 들어오지 않는다.

## 2. 이벤트 요약

| 이벤트 | 화면 | 한 줄 의미 |
|---|---|---|
| `section_view` | 메인 `/` | 메인의 한 영역을 봤다 |
| `notice_popup_view` | 메인 | 공지 팝업이 떴다 |
| `notice_popup_close` | 메인 | 공지 팝업을 닫았다 |
| `notice_open` | 메인 | 공지 리스트에서 항목을 펼쳤다 |
| `main_banner_click` | 메인 | 배너의 "도감 바로가기"를 눌렀다 |
| `review_click` | 메인 | 최신 또는 인기 리뷰를 눌렀다 |
| `main_menu_click` | 메인 | 메인 메뉴를 눌렀다 |
| `search` | 도감 `/identity`, `/ego`, `/passive` | 검색어를 입력했다 |
| `filter_apply` | 도감 | 필터 값을 새로 켰다 |
| `collection_save` | 보유 인격 `/deck` | 보유 인격 선택을 저장했다 |
| `collection_image_save` | 보유 인격 `/deck` | 보유 인격 이미지를 내려받았다 |
| `deck_edit_start` | 덱 편성 `/building` | 편성을 처음 바꿨다 |
| `deck_code_create` | 덱 편성 `/building` | 편성 코드를 만들었다 |
| `deck_code_copy` | 덱 편성 `/building` | 방금 만든 코드를 복사했다 |
| `action_error` | `/deck`, `/building`, 상세 | 이미지 저장, 코드 생성, 평가 작성이 실패했다 |
| `select_content` | `/identity`, `/ego`, `/tier`, `/keyword` | 상세로 가는 카드를 눌렀다 |
| `detail_tab_select` | 상세 `/identity/[id]`, `/ego/[id]` | 탭을 바꿨다 |
| `detail_sync_change` | 상세 | 동기화 단계를 바꿨다 |
| `detail_image_open` | 상세 | 그림 확대 창을 열었다 |
| `detail_image_switch` | 상세 | 그림을 바꿨다 |
| `review_sort_change` | 상세 | 평가 정렬을 바꿨다 |
| `review_submit` | 상세 | 평가를 작성했다 |
| `review_like` | 상세 | 평가에 좋아요를 눌렀다 |
| `review_login_required` | 상세 | 로그인하지 않고 작성, 좋아요, 신고를 시도했다 |

## 3. 이벤트별 설명

"메인에 한 번 들어올 때"는 다른 화면에서 메인으로 돌아오는 것도 새로 들어온 것으로 센다.

### section_view

- **발생**: 영역의 절반 이상이 1초 연속 화면에 보일 때. 영역이 화면보다 길면 화면의 절반 이상이 보여야 한다.
- **보내지 않는 경우**: 공지 팝업이 떠 있는 동안, 브라우저 탭이 가려진 동안, 리뷰와 공지의 목록이 로딩 중이거나 비었거나 오류일 때. 중간에 화면에서 벗어나면 1초를 처음부터 다시 잰다.
- **횟수**: 메인에 한 번 들어올 때 영역마다 1회.
- **파라미터**: `section_name` = `review_recent`(최신 리뷰 목록), `review_popular`(인기 리뷰 목록), `donation`(후원 문구와 버튼. 배경 도형은 제외), `notice_list`(공지 리스트)
- **예시**: `section_view { section_name: "notice_list" }`
- **주의**: 상단 고정 헤더에 가려진 부분도 보인 것으로 계산한다. 영역에 도달했다는 뜻이지 읽었다는 뜻이 아니다.
- **코드**: `src/hooks/useSectionView.ts`의 `useSectionView`. 붙인 곳은 `RecentReviewList`, `PopularReviewList`, `DonationBanner`, `Notice`

### notice_popup_view

- **발생**: 공지 팝업이 화면에 떴을 때.
- **보내지 않는 경우**: "다시 보지 않기"로 닫은 공지, 공지가 없거나 불러오지 못했을 때.
- **횟수**: 메인에 한 번 들어올 때 1회.
- **파라미터**: `notice_id` = 공지 번호(문자열)
- **예시**: `notice_popup_view { notice_id: "7" }`
- **주의**: 횟수가 아니라 사용자 수로 본다(6장).
- **코드**: `src/components/main/notice/NoticePopup.tsx`의 `NoticePopup`

### notice_popup_close

- **발생**: 팝업을 X, 바깥 영역 클릭, Esc 키로 닫았을 때.
- **보내지 않는 경우**: 팝업을 닫지 않고 화면을 떠난 경우.
- **횟수**: 팝업이 한 번 뜰 때 최대 1회.
- **파라미터**: `notice_id` = 공지 번호, `dont_show_again` = `yes`(닫을 때 "다시 보지 않기"가 체크됨), `no`
- **예시**: `notice_popup_close { notice_id: "7", dont_show_again: "yes" }`
- **주의**: 닫는 방법(X, 바깥, Esc)은 구분하지 않는다.
- **코드**: `NoticePopup.tsx`의 `handleClose`

### notice_open

- **발생**: 공지 리스트에서 항목을 펼쳤을 때.
- **보내지 않는 경우**: 접을 때.
- **횟수**: 펼칠 때마다.
- **파라미터**: `notice_id` = 공지 번호
- **예시**: `notice_open { notice_id: "6" }`
- **주의**: 접었다가 다시 펼치면 다시 센다. 공지 제목은 보내지 않는다.
- **코드**: `src/components/main/notice/Notice.tsx`의 `handleNoticeClick`

### main_banner_click

- **발생**: 배너의 "도감 바로가기" 버튼을 눌렀을 때.
- **보내지 않는 경우**: 배너 이미지나 영상을 누른 경우(눌러도 아무 동작이 없다).
- **횟수**: 누를 때마다.
- **파라미터**: `banner_link` = 버튼이 여는 경로
- **예시**: `main_banner_click { banner_link: "/identity/215" }`
- **주의**: 배너에 고정 번호가 없어 경로로 구분한다. 만우절(4월 1일) 배너의 경로는 `/aprilFool`이다.
- **코드**: `src/components/main/banner/BannerLinkButton.tsx`의 `BannerLinkButton`

### review_click

- **발생**: 메인의 최신 또는 인기 리뷰 행을 눌렀을 때.
- **보내지 않는 경우**: 마우스를 올려 보기만 한 경우, 마우스 휠 버튼으로 새 탭을 연 경우.
- **횟수**: 누를 때마다.
- **파라미터**: `list_name` = `recent`(최신), `popular`(인기). `content_type` = `identity`, `ego`. `content_id` = 리뷰가 달린 인격 또는 E.G.O의 번호(리뷰 번호가 아니다)
- **예시**: `review_click { list_name: "recent", content_type: "ego", content_id: "101" }`
- **주의**: 리뷰 본문과 작성자는 보내지 않는다.
- **코드**: `RecentReviewList.tsx`, `PopularReviewList.tsx`의 행 링크 `onClick`

### main_menu_click

- **발생**: 메인 메뉴(PC 우측 세로 메뉴, 모바일 가로 메뉴)를 눌렀을 때.
- **보내지 않는 경우**: 상단 헤더의 메뉴를 누른 경우.
- **횟수**: 누를 때마다.
- **파라미터**: `menu_name` = `identity`(인격 도감), `ego`(에고 도감), `deck`(보유 인격 분류, `/deck`), `extraction`(빵칭코), `limbooks`(림북스)
- **예시**: `main_menu_click { menu_name: "identity" }`
- **주의**: `deck`은 덱 편성이 아니다. `limbooks`는 외부 링크라 자동 `click`에도 남는다.
- **코드**: `src/components/main/banner/SubNavTrackedLink.tsx`의 `SubNavTrackedLink`

### search

- **발생**: 검색창 입력을 멈추고 1초 뒤. 한글을 조합하는 중이면 조합이 끝날 때 보낸다. 결과가 아직 판정되지 않았으면 판정될 때 보낸다. 인격, E.G.O 도감에서 아직 보내지 않은 검색어가 있는 채로 카드를 누르면 기다리지 않고 `has_result=yes`로 먼저 보낸다.
- **보내지 않는 경우**: 빈 값, 직전에 보낸 것과 같은 검색어, 1초가 되기 전에 지우거나 바꾸거나 (카드를 누르지 않고) 떠난 입력. 한글 조합을 끝내지 않은 채 검색어를 고친 경우(단어 전체를 한 번에 조합하는 일부 모바일 키보드에서 생길 수 있다)의 고치기 전 검색어.
- **횟수**: 검색어마다 1회. 화면을 다시 들어와 같은 말을 입력하면 다시 센다.
- **파라미터**
  - `search_term`: 입력한 검색어. 앞뒤 공백을 지우고 100자까지만 보낸다.
  - `has_result`: `yes`(결과가 1개 이상 보임, 또는 결과 카드를 누름), `no`(끝까지 불러왔는데 0개, 패시브의 "해당하는 패시브가 없습니다" 포함), `unknown`(판정 전에 검색어를 바꾸거나 화면을 떠남. 네트워크 오류로 판정하지 못한 경우 포함)
- **예시**: `search { search_term: "파우스트", has_result: "yes" }`
- **주의**
  - 어느 도감인지는 페이지 경로로 구분한다. 화면을 떠난 뒤 보내는 건도 검색한 화면의 경로로 기록된다.
  - 결과는 그때 켜 둔 필터가 함께 적용된 값이다. `no`가 곧 "그 이름이 없다"는 뜻은 아니다.
  - 인격은 이름과 별명, E.G.O는 이름, 패시브는 수감자명, 인격명, 키워드에서 찾는다. 따라서 인격 도감에서 수감자 이름을 검색하면 `no`가 될 수 있다.
  - 입력 도중 1초 넘게 멈추면 그때까지의 글자가 검색어 1건이 된다.
- **코드**: `src/lib/searchTracking.ts`의 `createSearchTracker`, `src/hooks/useSearchTracking.ts`의 `useSearchTracking`

### filter_apply

- **발생**: 필터 값을 새로 켰을 때. 추가된 값마다 1건.
- **보내지 않는 경우**: 해제, "필터초기화", 기본값으로 되돌리기, 화면에 들어오거나 돌아왔을 때 유지되는 필터, "3동기화 일러스트" 스위치.
- **횟수**: 켤 때마다. 껐다가 다시 켜면 다시 센다.
- **파라미터**: `filter_name`, `filter_value` (4장의 표). `filter_name`이 `keyword`면 `filter_source`도 보낸다
- **예시**: `filter_apply { filter_name: "speed", filter_value: "3-7" }`
- **주의**: 범위 필터는 값을 바꿀 때마다 센다. 범위를 넓혀도(전체 범위가 아니면) 1건이다. 최소와 최대를 차례로 입력하면 2건이 된다.
- **코드**: `src/lib/filterDiff.ts`의 `getAddedFilters`, 세 필터 store(`src/zustand/use*FilterStore.ts`)의 `setOptions`, `setIsClashable`

### collection_save

- **발생**: 인격을 1개 이상 고르고 "저장"을 눌러 브라우저에 저장된 뒤.
- **보내지 않는 경우**: 0개를 저장한 경우, 저장에 실패한 경우.
- **횟수**: 저장할 때마다.
- **파라미터**: `identity_count` = 선택한 인격 수(숫자)
- **예시**: `collection_save { identity_count: 42 }`
- **주의**: 저장은 방문자의 브라우저에만 남는다. 서버로 가지 않는다.
- **코드**: `src/components/deck/SelectIdentity.tsx`의 `handleSave`

### collection_image_save

- **발생**: "스크린샷"을 눌러 이미지가 만들어지고 다운로드를 시작한 뒤.
- **보내지 않는 경우**: 이미지 생성 실패(`action_error`).
- **횟수**: 내려받을 때마다.
- **파라미터**: `identity_count` = 선택한 인격 수
- **예시**: `collection_image_save { identity_count: 42 }`
- **주의**: 파일이 실제로 저장됐는지는 알 수 없다.
- **코드**: `src/components/deck/ShowIdentity.tsx`의 `downloadScreenshot`

### deck_edit_start

- **발생**: 카드 창을 닫았을 때 인격, E.G.O, 편성/서포트 중 하나가 창을 열 때와 달라졌으면.
- **보내지 않는 경우**: 바꾸지 않고 닫은 경우, 첫 방문 때 자동으로 만들어지는 덱.
- **횟수**: 화면에 한 번 들어올 때 최대 1회.
- **파라미터**: 없음
- **예시**: `deck_edit_start`
- **주의**: 몇 번 바꿨는지는 알 수 없다.
- **코드**: `src/components/building/DeckBuildingWrap.tsx`의 `CardModal` `onClose`, 비교는 `src/lib/deckEdit.ts`의 `isDeckCardChanged`

### deck_code_create

- **발생**: "코드 생성"을 눌러 코드가 정상으로 나온 뒤.
- **보내지 않는 경우**: 생성 실패(`action_error`).
- **횟수**: 생성할 때마다.
- **파라미터**: `member_count` = "편성" 상태인 수감자 수(숫자, 서포트와 미사용 제외)
- **예시**: `deck_code_create { member_count: 12 }`
- **주의**: 저장된 덱을 다시 불러오면 전원이 "편성"으로 돌아오므로 12가 많이 나온다. 덱 코드 값은 보내지 않는다.
- **코드**: `DeckBuildingWrap.tsx`의 `handleExtract`

### deck_code_copy

- **발생**: "코드 복사"가 성공했고, 복사한 값이 이번 방문에서 방금 만든 코드와 같을 때.
- **보내지 않는 경우**: 복사 실패, 입력칸에 직접 입력하거나 고친 값을 복사한 경우.
- **횟수**: 복사할 때마다.
- **파라미터**: 없음
- **예시**: `deck_code_copy`
- **주의**: 입력칸을 직접 드래그해 복사하면 잡히지 않는다.
- **코드**: `DeckBuildingWrap.tsx`의 `handleCopy`

### action_error

- **발생**: 이미지 저장, 코드 생성, 평가 작성이 실패했을 때.
- **보내지 않는 경우**: 그 밖의 오류(복사 실패, 목록 불러오기 실패, 좋아요·신고·수정·삭제 실패 등). 로그인이 풀려(401) 실패한 평가 작성은 `review_login_required`로 보낸다.
- **횟수**: 실패할 때마다.
- **파라미터**: `action_name` = `collection_image_save`, `deck_code_create`, `review_submit`
- **예시**: `action_error { action_name: "deck_code_create" }`
- **주의**: 실패 원인은 보내지 않는다. 코드 생성은 서버가 코드를 주지 않은 경우도 실패로 센다.
- **코드**: `ShowIdentity.tsx`의 `downloadScreenshot`, `DeckBuildingWrap.tsx`의 `handleExtract`, `ReviewInput.tsx`의 `onError`

### select_content

- **발생**: `/identity`, `/ego`, `/tier`, `/keyword`에서 상세로 가는 카드를 눌렀을 때. Ctrl, Cmd, Shift를 누른 클릭도 포함한다.
- **보내지 않는 경우**: 가운데 버튼 클릭, 우클릭 메뉴로 연 새 탭. 메인의 리뷰(`review_click`)와 배너(`main_banner_click`)는 따로 센다. 패시브 도감의 카드는 상세로 가지 않는다.
- **횟수**: 누를 때마다.
- **파라미터**
  - `content_type`: `identity`, `ego`
  - `content_id`: 누른 인격 또는 E.G.O의 번호
  - `list_state`: `/identity`, `/ego`에서만. 누른 순간의 상태 `none`, `search`(검색어 있음), `filter`(기본값과 다른 필터 있음), `search_filter`
- **예시**: `select_content { content_type: "identity", content_id: "215", list_state: "search" }`
- **주의**: 어느 화면에서 눌렀는지는 페이지 경로로 구분한다. 인격의 "합가능" 체크는 필터로 보고, "3동기화 일러스트"는 필터가 아니다.
- **코드**: `IdentityThumnailList.tsx`, `EgoThumnailList.tsx`의 `handleCardSelect`, `TierCard.tsx`

### detail_tab_select

- **발생**: 상세에서 다른 탭(스킬, 패시브, 키워드, 유저 평가)으로 바꿨을 때. 키보드로 바꾼 것도 포함한다.
- **보내지 않는 경우**: 처음에 열려 있는 탭, `?tab=review`로 들어온 경우, 선택된 탭을 다시 누른 경우.
- **횟수**: 바꿀 때마다.
- **파라미터**: `tab_name` = `skill`, `passive`, `keyword`, `review`
- **예시**: `detail_tab_select { tab_name: "review" }`
- **주의**: 탭 내용은 페이지를 열 때 모두 만들어지므로, 이 이벤트만 "탭을 열었다"는 뜻이다.
- **코드**: `IdentityTabs.tsx`, `EgoTabs.tsx`의 `handleTabChange`

### detail_sync_change

- **발생**: 동기화 III·IV 버튼 또는 에고의 ◀ ▶로 단계가 실제로 바뀌었을 때.
- **보내지 않는 경우**: 선택된 단계를 다시 누른 경우, 페이지를 떠날 때 자동 초기화.
- **횟수**: 바꿀 때마다.
- **파라미터**: `sync_level` = `3`, `4`, `5`(바꾼 뒤의 단계), `tab_name` = 누를 때 보던 탭
- **예시**: `detail_sync_change { sync_level: "4", tab_name: "skill" }`
- **주의**: 버튼이 보여도 내용이 바뀌지 않는 탭이 있다(에고의 패시브·키워드, 인격의 키워드). V에서 ▶를 눌러 III으로 돌아가면 `3`이다.
- **코드**: `SyncButton.tsx`의 `changeLevel`

### detail_image_open

- **발생**: 프로필 그림이나 "크게보기"를 눌러 확대 창이 열렸을 때.
- **보내지 않는 경우**: 이미 열려 있을 때, 창을 닫을 때.
- **횟수**: 열 때마다.
- **파라미터**: 없음
- **예시**: `detail_image_open`
- **코드**: `IdentityInfoBox.tsx`, `EgoInfoBox.tsx`의 `openProfileModal`

### detail_image_switch

- **발생**: "동기화"·"침식" 점 버튼, 확대 창의 "동기화 전환"·"전환"으로 그림을 바꿨을 때.
- **보내지 않는 경우**: 화면에 들어올 때.
- **횟수**: 누를 때마다.
- **파라미터**: `image_state` = 바꾼 뒤의 그림. 인격 `sync_3`, `sync_4` / 에고 `awakening`, `corrosion`
- **예시**: `detail_image_switch { image_state: "corrosion" }`
- **주의**: 해당 그림이 없는 대상도 버튼은 눌리고 센다. 점 버튼은 PC 화면에만 있다.
- **코드**: `IdentityInfoBox.tsx`의 `switchImage`, `EgoInfoBox.tsx`의 `toggleCorrosion`

### review_sort_change

- **발생**: 유저 평가 탭의 최신순·인기순 버튼을 눌렀을 때. 버튼 하나라 어느 글자를 눌러도 반대 값으로 바뀐다.
- **보내지 않는 경우**: 처음의 최신순.
- **횟수**: 누를 때마다.
- **파라미터**: `sort_type` = `latest`, `popular`(바꾼 뒤의 값)
- **예시**: `review_sort_change { sort_type: "popular" }`
- **코드**: `SortOrderButton.tsx`의 `handleToggle`

### review_submit

- **발생**: 평가 작성에 성공했을 때.
- **보내지 않는 경우**: 빈 입력, 실패(`action_error` 또는 `review_login_required`).
- **횟수**: 성공할 때마다.
- **파라미터**: 없음
- **예시**: `review_submit`
- **주의**: 평가 내용은 보내지 않는다. 주요 이벤트로 등록했다.
- **코드**: `ReviewInput.tsx`의 `onSuccess`

### review_like

- **발생**: 좋아요에 성공했을 때.
- **보내지 않는 경우**: 좋아요 취소, 실패.
- **횟수**: 성공할 때마다. 취소 후 다시 누르면 다시 센다.
- **파라미터**: 없음
- **예시**: `review_like`
- **코드**: `UserReviewCard.tsx`의 `mutateLike`

### review_login_required

- **발생**: 로그인하지 않은 사용자가 작성, 좋아요, 신고를 시도했을 때. 평가 작성이 401로 실패했을 때.
- **보내지 않는 경우**: 로그인 여부를 확인하는 중에 누른 경우(화면은 그대로 로그인으로 이동한다). 좋아요·신고가 401로 실패한 경우.
- **횟수**: 시도할 때마다.
- **파라미터**: `action_name` = `review_submit`, `review_like`, `review_report`
- **예시**: `review_login_required { action_name: "review_like" }`
- **주의**: 보낸 직후 로그인 페이지로 이동한다. 이동 중 실제로 GA에 도착하는지는 DebugView로 확인한다.
- **코드**: `ReviewInput.tsx`, `UserReviewCard.tsx`의 `requireLogin`

## 4. 파라미터 사전

| 이름 | 의미 | 값 | GA 등록 |
|---|---|---|---|
| `section_name` | 메인의 영역 | `review_recent`, `review_popular`, `donation`, `notice_list` | 맞춤 측정기준 |
| `notice_id` | 공지 번호 | 숫자 문자열 | 맞춤 측정기준 |
| `dont_show_again` | 다시 보지 않기 체크 | `yes`, `no` | 맞춤 측정기준 |
| `banner_link` | 배너가 여는 경로 | 경로 문자열 | 맞춤 측정기준 |
| `list_name` | 리뷰 목록 | `recent`, `popular` | 맞춤 측정기준 |
| `menu_name` | 메인 메뉴 항목 | `identity`, `ego`, `deck`, `extraction`, `limbooks` | 맞춤 측정기준 |
| `filter_name` | 필터 종류 | 아래 표 | 맞춤 측정기준 |
| `filter_value` | 켠 값 | 아래 표 | 맞춤 측정기준 |
| `filter_source` | 키워드를 고른 곳 | `icon`(7대 키워드 아이콘), `dropdown`(키워드 목록) | 맞춤 측정기준 (GA 등록 필요) |
| `has_result` | 검색 결과 유무 | `yes`, `no`, `unknown` | 맞춤 측정기준 |
| `action_name` | 실패했거나 로그인이 필요했던 동작 | `collection_image_save`, `deck_code_create`, `review_submit`, `review_like`, `review_report` | 맞춤 측정기준 |
| `list_state` | 카드를 누를 때의 목록 상태 | `none`, `search`, `filter`, `search_filter` | 맞춤 측정기준 |
| `tab_name` | 상세의 탭 | `skill`, `passive`, `keyword`, `review` | 맞춤 측정기준 |
| `sync_level` | 바꾼 뒤의 동기화 단계 | `3`, `4`, `5` | 맞춤 측정기준 |
| `image_state` | 바꾼 뒤의 그림 | `sync_3`, `sync_4`, `awakening`, `corrosion` | 맞춤 측정기준 |
| `sort_type` | 평가 정렬 | `latest`, `popular` | 맞춤 측정기준 |
| `identity_count` | 선택한 인격 수 | 숫자 | 맞춤 측정항목 |
| `member_count` | 편성 인원 | 숫자 | 맞춤 측정항목 |
| `search_term` | 검색어 | 최대 100자 | 기본 측정기준 (등록 불필요) |
| `content_type` | 콘텐츠 종류 | `identity`, `ego` | 기본 측정기준 (등록 불필요) |
| `content_id` | 콘텐츠 번호 | 숫자 문자열 | 기본 측정기준 (등록 불필요) |

`search`를 화면을 떠난 뒤 보낼 때만 GA 표준 필드 `page_location`(검색한 도감의 전체 URL)이 함께 간다. 다른 이벤트에는 넣지 않는다. 등록할 필요 없다.

GA 등록 상태: 2026-12-25 등록 완료. 맞춤 측정기준 15개, 맞춤 측정항목 2개(`identity_count`, `member_count`), 주요 이벤트 3개(`collection_save`, `deck_code_create`, `review_submit`, 금액 값 없음).

### filter_name별 값

| `filter_name` | 화면 이름 | `filter_value` | 인격 | E.G.O | 패시브 |
|---|---|---|---|---|---|
| `sinner` | 수감자 아이콘 | 이상, 파우스트, 돈키호테, 료슈, 뫼르소, 홍루, 히스클리프, 이스마엘, 로쟈, 싱클레어, 오티스, 그레고르 | O | O | O |
| `resources` | 죄악 자원 아이콘 | 분노, 색욕, 나태, 탐식, 우울, 오만, 질투 | O | O | O |
| `types` | 공격 유형 아이콘 | 참격, 관통, 타격, 방어, 회피, 반격 (E.G.O는 앞의 3개) | O | O | |
| `clashableTypes` | "합가능"을 켠 상태의 방어, 반격 아이콘 | `guard`(방어), `counter`(반격) | O | | |
| `isClashable` | "합가능" 체크 | `on` | O | | |
| `grade` | 등급 | 인격, 패시브: `1`, `2`, `3` / E.G.O: `ZAYIN`, `TETH`, `HE`, `WAW`, `ALEPH` | O | O | O |
| `keyword` | 키워드 | 키워드 이름 (예: 침잠, 마비) | O | O | O |
| `affiliation` | 소속 | 소속 이름 (예: 세븐 협회) | O | | |
| `etcKeyword` | 그 외 효과 | 효과 이름 (예: 정신력 회복) | O | O | O |
| `season` | 시즌 범위 | `최소-최대` (1~8, 예: `3-7`) | O | O | O |
| `speed` | 속도 범위 | `최소-최대` (1~9) | O | | |
| `weight` | 가중치 범위 | `최소-최대` (인격 1~9, E.G.O 1~7) | O | O | |
| `resourceBy` | "사용자원 / 에고죄악" 전환 | `sin`(에고죄악). 기본값인 사용자원으로 돌아갈 때는 보내지 않음 | | O | |
| `hasSync5` | 5동기화 | `on` | | O | |
| `unclashable` | 합불가 | `on` | | O | |
| `activeConds` | "공명 / 보유" 전환 | `공명`, `보유` | | | O |

`season`, `speed`, `weight`는 코드 안에서 최소와 최대 두 값으로 나뉘어 있어 하나로 묶은 이름이다.

## 5. 자주 보는 지표

| 지표 | 분자 | 분모 | 기준 |
|---|---|---|---|
| 메인 영역별 도달률 | `section_view` (`section_name`별) | 메인 `page_view` | 사용자 |
| 배너 클릭률 | `main_banner_click` | 메인 `page_view` | 사용자 |
| 리뷰 클릭률 | `review_click` (`list_name`별) | 같은 목록의 `section_view` | 사용자 |
| 공지 열람률 | `notice_open` | `section_view` (`notice_list`) | 사용자 |
| 팝업 다시 보지 않기 비율 | `notice_popup_close` (`dont_show_again=yes`) | `notice_popup_view` | 사용자 |
| 메인에서 이동하는 경로 | 배너, 리뷰, 메뉴 클릭 각각 | 메인 `page_view` | 사용자 |
| 결과 없는 검색 비율 | `search` (`no`) | `search` (`yes` + `no`) | 횟수 |
| 결과 없는 검색어 순위 | `search` (`no`)의 `search_term` | - | 횟수, 사용자 수 함께 |
| 검색 후 상세 이동률 | `search` 다음에 상세 `page_view` | `search` | 사용자 (유입경로 탐색) |
| 필터 사용 순위 | `filter_apply` (`filter_name`별) | - | 사용자 |
| 보유 인격 저장률 | `collection_save` | `/deck` `page_view` | 사용자 |
| 편성 완료율 | `/building` `page_view`, `deck_edit_start`, `deck_code_create`, `deck_code_copy` | 앞 단계 | 사용자 (유입경로 탐색) |
| 실패율 | `action_error` (`action_name`별) | 성공 이벤트 + `action_error` | 횟수 |
| 탭별 이용률 | `detail_tab_select` (`tab_name`별) | 상세 `page_view` | 사용자 |
| 평가를 본 사용자 | `detail_tab_select` (`review`) 또는 `?tab=review` `page_view` | - | 사용자 (세그먼트로 묶음) |
| IV 단계 전환율 | `detail_sync_change` (`sync_level=4`) | 상세 `page_view` | 사용자 |
| 평가 참여율 | `review_submit` 또는 `review_like` | 평가를 본 사용자 | 사용자 |
| 로그인 장벽 | `review_login_required` | 평가를 본 사용자 | 사용자 |
| 검색·필터 기여도 | `select_content` (`list_state`별) | `select_content` 중 `list_state`가 있는 것 | 횟수 |

목표 수치는 배포 후 2주를 모은 뒤 정한다.

## 6. 해석할 때 주의점

- 공지 팝업은 "다시 보지 않기"를 체크하지 않으면 메인에 돌아올 때마다 다시 뜬다. 횟수는 부풀려지므로 사용자 수로 본다. 브라우저 저장소가 막힌 방문자는 체크해도 다시 뜬다.
- 배너 노출 이벤트는 없다. 메인 페이지뷰를 배너 노출로 쓴다.
- 림북스는 `click`과 `main_menu_click`에 모두 남는다. 두 수치를 더하지 않는다. 후원 버튼은 `click`에만 남는다.
- `has_result`의 `unknown`은 비율 계산에서 뺀다.
- 카드를 누를 때 `search`를 `yes`로 보내는 처리가 들어가기 전의 데이터는, 1초 안에 카드를 누른 검색이 빠져 "결과 없는 검색 비율"이 높게 나올 수 있다.
- `select_content`는 새 탭으로 연 일부 클릭이 빠진다.
- 스킬은 처음 열리는 탭이라 `detail_tab_select`의 `skill`은 다른 탭에서 돌아온 경우만이다.
- 상세의 대상 번호는 파라미터로 보내지 않는다. 페이지 경로(`/identity/212`)로 구분한다.
- `/deck`은 보유 인격 체크이고, `/building`이 덱 편성이다. 이벤트 이름의 `collection_`은 `/deck`, `deck_`은 `/building`이다.
- 2026-12-25에 향상된 측정의 "동영상에 호응"을 껐다. 그 전 기간과 전체 이벤트 수를 비교하면 약 13% 줄어 보인다. 비교할 때 동영상 이벤트를 뺀다.
- 2026-12-25에 이벤트 데이터 보관 기간을 2개월에서 14개월로 바꿨다.
- 맞춤 측정기준과 측정항목은 등록 전 데이터에 소급되지 않는다. 지금 항목은 2026-12-25에 등록했다.
- 화면 안에서의 이동은 GA 향상된 측정의 "브라우저 기록 이벤트" 설정이 켜져 있어야 `page_view`로 잡힌다. 분모로 페이지뷰를 쓰기 전에 확인한다.

## 7. 이벤트를 추가하거나 바꿀 때

1. `src/lib/analytics.ts`의 `AnalyticsEvents`(이벤트와 파라미터)와 값 타입(`SectionName`, `FilterName` 등)을 고친다. 타입에 없는 이벤트나 값은 타입 검사에서 막힌다.
2. 화면 코드에서 `trackEvent`를 호출한다. `gtag`를 직접 부르지 않는다. 새 범위 필터는 `src/lib/filterDiff.ts`의 `RANGES`에도 추가한다.
3. 새 파라미터는 배포 전에 GA 관리 화면에서 맞춤 측정기준 또는 측정항목으로 등록한다. 이름은 코드와 같아야 한다.
4. 이 문서의 2장, 3장, 4장을 갱신한다.

개인 정보, 로그인 ID, 덱 코드, 리뷰 본문, 공지 제목은 파라미터로 보내지 않는다.
