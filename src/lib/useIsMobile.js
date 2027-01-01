// React 기능 불러오기: useEffect(화면 크기 감시), useState(모바일 여부 기억)
import { useEffect, useState } from 'react';

// 모바일로 보는 기준 (가로 768px 이하)
const QUERY = '(max-width: 768px)';

// 지금 화면이 모바일 크기인지 알려주는 훅 (창 크기가 바뀌면 다시 계산)
export function useIsMobile() {
  // 처음 값: 지금 화면이 기준에 맞는지
  const [mobile, setMobile] = useState(() => window.matchMedia(QUERY).matches);
  // 화면 크기 변화 감시
  useEffect(() => {
    // 미디어 쿼리 객체
    const mq = window.matchMedia(QUERY);
    // 바뀔 때마다 상태 갱신
    const onChange = (e) => setMobile(e.matches);
    // 감시 시작
    mq.addEventListener('change', onChange);
    // 정리: 감시 중지
    return () => mq.removeEventListener('change', onChange);
  // 처음 한 번만
  }, []);
  // 모바일 여부 반환
  return mobile;
// 훅 끝
}
