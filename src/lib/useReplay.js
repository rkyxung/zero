// React 기능 불러오기: useEffect(감시 시작/정리), useRef(최신 함수 기억)
import { useEffect, useRef } from 'react';

// 섹션에 다시 들어올 때마다 모션을 다시 실행하게 해주는 공통 훅
// 요소가 threshold만큼 보이면 onEnter 실행, 화면에서 완전히 사라지면 onLeave 실행 (처음 상태로 되돌리기)
// → 한 번 보고 지나간 섹션도 다시 돌아오면 처음부터 다시 움직임
// ref: 감시할 요소 / threshold: 시작할 때 보이는 비율 (0 ~ 1) / onEnter: 들어올 때 / onLeave: 완전히 나갔을 때
export function useReplay(ref, threshold, onEnter, onLeave) {
  // 매번 새로 만들어지는 함수의 최신 버전 기억 (감시자는 한 번만 만들기 위해)
  const enter = useRef(onEnter);
  // 나갈 때 함수의 최신 버전
  const leave = useRef(onLeave);
  // 렌더할 때마다 최신 함수로 바꿔둠
  useEffect(() => {
    // 들어올 때 함수 갱신
    enter.current = onEnter;
    // 나갈 때 함수 갱신
    leave.current = onLeave;
  // 매 렌더마다
  });

  // 요소가 보이는지 감시
  useEffect(() => {
    // 감시할 요소
    const el = ref.current;
    // 없으면 할 일 없음
    if (!el) return;
    // 지금 실행 중인지 (들어와서 아직 완전히 나가지 않음)
    let active = false;
    // 보이는 비율이 0 또는 threshold를 넘나들 때 알려주는 감시자
    const observer = new IntersectionObserver(([entry]) => {
      // 충분히 보이고 아직 실행 전이면
      if (!active && entry.isIntersecting && entry.intersectionRatio >= threshold) {
        // 실행 중으로 표시
        active = true;
        // 모션 시작
        enter.current?.();
      // 완전히 화면 밖으로 나갔고 실행 중이었으면 (영상 전체화면 중에는 섹션이 가려진 것뿐이라 나간 걸로 치지 않음 → 전체화면을 꺼도 등장 효과가 다시 재생되지 않음)
      } else if (active && !entry.isIntersecting && !document.fullscreenElement) {
        // 다음에 다시 시작할 수 있게
        active = false;
        // 처음 상태로 되돌리기
        leave.current?.();
      // 분기 끝
      }
    // 0(완전히 나감)과 threshold(시작) 두 지점에서 알림
    }, { threshold: [0, threshold] });
    // 감시 시작
    observer.observe(el);
    // 사라질 때 감시 중지
    return () => observer.disconnect();
  // 처음 한 번만 (요소·비율은 바뀌지 않음)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
// 훅 끝
}
