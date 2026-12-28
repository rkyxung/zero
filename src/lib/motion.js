// GSAP 애니메이션 라이브러리 불러오기
import { gsap } from 'gsap';
// React 기능 불러오기: useEffect(이벤트 연결/정리)
import { useEffect } from 'react';

// 사용자가 "애니메이션 줄이기"를 켰는지 확인하는 함수 (켰으면 GSAP 움직임 생략)
export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 공통 움직임 곡선들 (넘치거나 출렁이지 않고 부드럽게 멈춤)
export const EASE = {
  // 부드럽게 감속하며 멈춤 (나타날 때)
  pop: 'power3.out',
  // 빠르게 붙고 천천히 멈춤 (달라붙을 때)
  snap: 'expo.out',
  // 가볍게 감속 (눌림에서 돌아올 때)
  bounce: 'power2.out',
// 곡선 끝
};

// 눌렀을 때 살짝 눌렸다가 돌아오는 효과 (버튼 클릭용)
// el: 효과를 줄 요소
export const squish = (el) => {
  // 요소가 없거나 애니메이션 줄이기면 생략
  if (!el || reduceMotion()) return;
  // 4% 작아졌다가 원래 크기로
  gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.3, ease: EASE.bounce, overwrite: 'auto' });
// 함수 끝
};

// 커서를 따라 살짝 끌려오는 자석 효과 (커서가 떠나면 부드럽게 돌아옴)
// ref: 효과를 줄 요소의 참조 / strength: 끌려오는 정도 (0.3 = 커서와의 거리의 30%)
export function useMagnetic(ref, strength = 0.3) {
  // 화면에 나타나면 이벤트 연결
  useEffect(() => {
    // 요소
    const el = ref.current;
    // 요소가 없거나 애니메이션 줄이기면 생략
    if (!el || reduceMotion()) return;
    // x 위치를 부드럽게 따라가게 하는 함수 (매번 새 애니메이션을 만들지 않아 가벼움)
    const toX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    // y 위치도 같은 방식
    const toY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    // 커서가 요소 위에서 움직일 때
    const move = (e) => {
      // 요소의 화면상 위치·크기
      const r = el.getBoundingClientRect();
      // 요소 가운데에서 커서까지 거리 × 세기만큼 x 이동
      toX((e.clientX - (r.left + r.width / 2)) * strength);
      // y도 같은 방식
      toY((e.clientY - (r.top + r.height / 2)) * strength);
    // 함수 끝
    };
    // 커서가 떠날 때: 부드럽게 제자리로
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: EASE.bounce, overwrite: 'auto' });
    // 움직임 연결
    el.addEventListener('pointermove', move);
    // 떠남 연결
    el.addEventListener('pointerleave', leave);
    // 사라질 때 연결 해제
    return () => {
      // 움직임 해제
      el.removeEventListener('pointermove', move);
      // 떠남 해제
      el.removeEventListener('pointerleave', leave);
    // 정리 끝
    };
  // 요소·세기가 바뀔 때만 다시 연결
  }, [ref, strength]);
// 훅 끝
}
