var e=`# 브러쉬 지우기 인터랙션

## 개요
글이 다 써지면 붓이 나타나고, 붓을 드래그해 그림을 문지르면 아래에 있던 실제 사진이 드러납니다. 화면에 보이는 지우기 효과는 SVG 마스크로, 얼마나 지웠는지 계산하는 일은 보이지 않는 Canvas로 나눠 처리했습니다.

## 주요 코드
\`\`\`js
// 이전 위치와 현재 위치 사이를 원으로 촘촘히 채우기
const steps = Math.ceil(distance / (brushRadius * 0.5));
const fragment = document.createDocumentFragment();

for (let i = 0; i <= steps; i++) {
  const circleX = lastX + stepX * i;
  const circleY = lastY + stepY * i;

  // 1) 판정용 Canvas에 지운 영역 기록
  const { x, y, canvasIndex } = toCanvasCoords(circleX, circleY);
  const ctx = eraseCtxs[canvasIndex];
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
  ctx.fill();

  // 2) 화면에 보이는 SVG 마스크에 검은 원 추가
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', circleX);
  circle.setAttribute('cy', circleY);
  circle.setAttribute('r', brushRadius);
  circle.setAttribute('fill', 'black');
  circle.setAttribute('fill-opacity', '0.6');
  fragment.appendChild(circle);
}
mask.appendChild(fragment);

// 지운 비율 계산 (4픽셀마다 샘플링)
const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
for (let i = 0; i < data.length; i += 16) {
  totalImagePixels++;
  if (data[i + 3] < 10) totalErasedPixels++;
}
const ratio = totalErasedPixels / totalImagePixels;
if (ratio >= 0.5) startFadeOut(); // 마지막 페이지는 0.2
\`\`\`
- 마스크 구조: 흰색으로 채운 SVG \`mask\`를 그림 위에 적용하고, 붓이 지나간 자리에 검은 원(\`fill-opacity: 0.6\`)을 추가해 그 부분만 비치게 처리.
- 끊김 없는 선: 이전 좌표와 현재 좌표 사이를 브러쉬 반지름의 절반 간격으로 나눠 원을 여러 개 찍어, 빠르게 움직여도 선이 이어지도록 보간.
- 지운 면적 계산: 이미지마다 같은 크기의 Canvas에 \`destination-out\`으로 같은 원을 그리고, \`getImageData\`의 alpha 값으로 지워진 픽셀 비율을 계산.
- 자동 공개: 지운 비율이 50%(마지막 페이지는 20%)를 넘으면 마스크 전체를 1.5초 동안 페이드아웃해 사진을 완전히 공개.

## 기술적 특징
- **표시와 판정 분리**: 보이는 효과(SVG mask)와 판정용 데이터(Canvas)를 나눠, 시각 효과를 바꿔도 판정 로직은 그대로 유지.
- **성능 최적화**: 마우스 이동은 \`requestAnimationFrame\`으로 묶고, 원은 \`DocumentFragment\`로 한 번에 추가하고, 픽셀 검사는 샘플링과 주기 제한을 둬 부담 감소.
- **붓 끝 좌표 보정**: 브러쉬 SVG의 viewBox 안 붓 끝 위치를 비율로 계산해, 커서 위치가 아니라 붓 끝이 닿는 곳이 지워지도록 처리.
`;export{e as default};