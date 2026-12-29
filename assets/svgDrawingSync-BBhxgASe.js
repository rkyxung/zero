var e=`# SVG 드로잉 & 타이핑 동기화

## 개요
각 페이지의 그림(SVG)과 글을 같은 스크롤 진행률에 묶었습니다. 스크롤하는 만큼 선이 그려지고, 이어서 글이 한 글자씩 써집니다. 타이핑이 끝나면 페이지 넘김 상태로 바뀌어 다음 장으로 넘어갈 수 있습니다.

## 주요 코드
\`\`\`js
// 섹션 진행률 → SVG 드로잉 진행률
const rawProgress = clamp01((sectionProgress - SECTION_START) / (1 - SECTION_START));
const svgProgress = Math.pow(easeInOutCubic(rawProgress), DRAW_EASE_POWER);

// path를 순서대로 그리기
const progressPerPath = 1 / svgPaths.length;
svgPaths.forEach((path, index) => {
  const length = path.getTotalLength();
  const start = index * progressPerPath;
  const end = (index + 1) * progressPerPath;
  let pathProgress = 0;
  if (svgProgress >= end) pathProgress = 1;
  else if (svgProgress > start) pathProgress = (svgProgress - start) / progressPerPath;
  path.style.strokeDashoffset = length * (1 - pathProgress);
});

// SVG가 50% 그려진 뒤 텍스트 타이핑 시작
if (svgProgress >= TEXT_START_PROGRESS) {
  sectionState = SectionState.TYPING;
  animateTextTyping(svgProgress);
}

// animateTextTyping 내부
const normalized = clamp01((svgProgress - TEXT_START_PROGRESS) / (1 - TEXT_START_PROGRESS));
const eased = Math.pow(easeInOutCubic(normalized), TEXT_EASE_POWER);
const charsToShow = Math.floor(eased * typingText.length);
textContainer.textContent = typingText.substring(0, charsToShow);

if (charsToShow >= typingText.length && !typingComplete) {
  typingComplete = true;
  sectionState = SectionState.PAGE_TURN;
  showPageTurnIndicator();
}
\`\`\`
- 섹션 진행률: 섹션마다 800vh의 스크롤 구간을 계산하고, 현재 구간 안의 위치를 0~1로 변환.
- 경로별 순차 드로잉: path 개수만큼 진행률을 나누고, 각 path의 \`strokeDashoffset\`을 \`getTotalLength()\` 기준으로 줄여 선이 순서대로 그려지게 처리.
- 타이핑 연결: SVG가 50% 그려진 시점(\`TEXT_START_PROGRESS\`)부터 남은 진행률을 글자 수로 바꿔 \`substring\`으로 출력.
- 상태 전환: \`SectionState\`(svg → typing → pageTurn)로 단계를 관리하고, 타이핑이 끝나면 페이지 넘김 표시를 띄움.

## 기술적 특징
- **이징 거듭제곱**: easeInOutCubic 결과에 \`DRAW_EASE_POWER\`, \`TEXT_EASE_POWER\`를 거듭제곱해, 드로잉은 빠르게 하고 타이핑은 초반을 천천히 조절.
- **데이터 분리**: 페이지별 SVG·이미지 경로, 글, 글 위치를 \`sections.json\`으로 분리해 코드 수정 없이 페이지 추가·변경 가능.
- **역방향 대응**: 이전 진행률과 비교해 되감기를 감지하고, 드로잉 사운드는 진행 구간(10~90%) 안에서만 재생.
`;export{e as default};