var e=`# 스크롤 기반 3D 책 애니메이션

## 개요
스크롤 위치를 0~1 사이의 진행률로 바꾸고, 구간마다 책과 카메라의 상태를 \`lerp\`로 보간합니다. 하나의 진행률로 책 세우기 → 펼치기 → 줌인 → 줌아웃 → 닫기 다섯 단계를 순서대로 이어서, 스크롤을 되돌리면 모션도 그대로 거꾸로 재생됩니다.

## 주요 코드
\`\`\`js
const PHASE_ORIENT_END = 0.25;   // 책 세우기
const PHASE_FLIP_END = 0.6;      // 책 펼치기
const PHASE_ZOOM_END = 0.85;     // 줌인
const PHASE_ZOOM_OUT_END = 1.1;  // 줌아웃
const PHASE_CLOSE_END = 1.6;     // 책 닫기
const BOOK_ANIMATION_HEIGHT = 600; // 600vh

function updateBookAnimation() {
  const bookAnimationHeight = window.innerHeight * (BOOK_ANIMATION_HEIGHT / 100);
  const scrollRatio = Math.min(window.scrollY / bookAnimationHeight, 1.0);
  const lerp = (start, end, ratio) => start * (1 - ratio) + end * ratio;
  const middleIndex = Math.floor(pages.length / 2);

  if (scrollRatio <= PHASE_ORIENT_END) {
    // [PHASE 1] 책 세우기
    const t = scrollRatio / PHASE_ORIENT_END;
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    book.rotation.y = lerp(Math.PI / 6, 0, eased);
    book.position.x = lerp(-0.8, -1.3, eased);
    camera.position.z = lerp(5.0, 4.0, eased);
  } else if (scrollRatio <= PHASE_FLIP_END) {
    // [PHASE 2] 책 펼치기
    const t = (scrollRatio - PHASE_ORIENT_END) / (PHASE_FLIP_END - PHASE_ORIENT_END);
    book.position.x = lerp(-1.3, 0, t * t * (3 - 2 * t));
    pages.forEach((pageGroup, i) => {
      if (i < middleIndex) {
        const pageT = Math.min(1, Math.max(0, t * 1.5 - i * 0.04));
        pageGroup.rotation.y = lerp(0, -Math.PI, pageT);
      }
    });
  } else if (scrollRatio <= PHASE_ZOOM_END) {
    // [PHASE 3] 줌인
    const t = (scrollRatio - PHASE_FLIP_END) / (PHASE_ZOOM_END - PHASE_FLIP_END);
    camera.position.z = lerp(4.0, 1.5, t * t * (3 - 2 * t));
  }
  // ... PHASE 4 줌아웃, PHASE 5 책 닫기
}
\`\`\`
- 진행률 계산: 600vh 구간을 기준으로 \`scrollY / bookAnimationHeight\`를 계산해 \`scrollRatio\`로 사용.
- 단계 분리: \`PHASE_ORIENT_END(0.25)\`, \`PHASE_FLIP_END(0.6)\`, \`PHASE_ZOOM_END(0.85)\` 등 상수로 구간 경계를 정하고, 구간 안의 진행률을 다시 0~1로 정규화.
- 페이지 시차: 왼쪽 절반 페이지마다 \`i * 0.04\`만큼 시작을 늦춰 \`rotation.y\`를 0 → -π로 회전시켜, 한 장씩 넘어가는 느낌 구현.
- 구간별 이징: 책 세우기에는 easeInOutCubic, 펼치기 이동과 줌인에는 smoothstep(\`t * t * (3 - 2 * t)\`)을 적용해 단계마다 속도감 조절.

## 기술적 특징
- **상태 없는 보간**: 애니메이션 상태를 따로 저장하지 않고 매번 \`scrollRatio\`로 다시 계산해, 어느 위치에서 새로고침하거나 되돌아가도 같은 화면 유지.
- **두께가 있는 페이지**: 속지를 \`PlaneGeometry\` 대신 얇은 \`BoxGeometry\`로 만들고 \`pageThickness\`만큼 쌓아, 펼치고 닫을 때 생기는 틈 제거.
- **사운드 동기화**: 펼치기 구간에 들어서면 페이지 넘김 사운드를 재생하고, 구간을 벗어나면 정지·초기화해 스크롤과 소리를 일치.
`;export{e as default};