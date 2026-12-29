// 개발자 프로젝트 코드리뷰 불러오기 (zero_2025 포트폴리오와 같은 방식)
// src/codeReview/<폴더>/<파일>.md 를 프로젝트마다 탭 하나씩으로 만듦

// 코드리뷰 마크다운 파일들 (필요할 때만 글자 그대로 불러옴)
const REVIEW_FILES = import.meta.glob('../../codeReview/**/*.md', { query: '?raw', import: 'default' });

// 탭 순서 (이 이름들이 먼저, 나머지는 알파벳순 / The Line·Linker는 받은 문서의 탭 1 → 2 → 3 순서)
const ORDER = ['main', 'getfever', 'curriculum', 'countdown', 'nav', 'bookscrollphase', 'svgdrawingsync', 'brusherasereveal', 'sessionauth', 'scraptoggle', 'foldercollection'];

// 마크다운을 "설명 글"과 "코드"로 나누는 함수 (코드 블록은 모두 이어 붙여 한 화면에)
export const parseReview = (raw) => {
  // ``` 코드 블록 찾기
  const CODE_BLOCK_RE = /```([\s\S]*?)```/g;
  // 코드 블록들
  const codeBlocks = [];
  // 설명 글 조각들
  const descriptionParts = [];
  // 지난번 코드 블록이 끝난 위치
  let lastIndex = 0;
  // 찾은 코드 블록
  let match;
  // 구분선(---)을 지우는 함수
  const stripSeparators = (chunk) => chunk.split('\n').filter((line) => !/^[-*_]{3,}$/.test(line.trim())).join('\n').trim();
  // 코드 블록마다
  while ((match = CODE_BLOCK_RE.exec(raw)) !== null) {
    // 코드 블록 앞의 설명 글
    const before = stripSeparators(raw.slice(lastIndex, match.index));
    // 있으면 저장
    if (before) descriptionParts.push(before);
    // 코드 블록 안쪽
    const body = match[1] || '';
    // 첫 줄은 언어 이름, 나머지는 코드
    const [langLine = '', ...rest] = body.split('\n');
    // 코드 블록 저장
    codeBlocks.push({ language: langLine.trim() || 'jsx', code: rest.join('\n') });
    // 끝난 위치 기억
    lastIndex = match.index + match[0].length;
  // 반복 끝
  }
  // 마지막 코드 블록 뒤의 설명 글
  const tail = stripSeparators(raw.slice(lastIndex));
  // 있으면 저장
  if (tail) descriptionParts.push(tail);
  // 코드 블록들을 빈 줄 하나씩 두고 이어 붙임
  const code = codeBlocks.map((b) => b.code).filter(Boolean).join('\n\n').trim();
  // 설명 글 + 언어 + 코드 반환
  return { description: descriptionParts.join('\n\n').trim(), language: codeBlocks[0]?.language || 'jsx', code: code || '// 코드 블록이 없습니다' };
// 함수 끝
};

// 프로젝트 폴더 이름으로 탭 목록 불러오기 (예: 'PIVOTTIME' → Main, GetFever, …)
export const loadReview = async (folder) => {
  // 폴더가 없으면 빈 목록
  if (!folder) return [];
  // 이 폴더 안의 파일들만
  const entries = Object.entries(REVIEW_FILES).filter(([path]) => path.includes(`/${folder}/`));
  // 파일마다 탭 하나
  const tabs = await Promise.all(entries.map(async ([path, load]) => {
    // 파일 내용
    const raw = await load();
    // 파일 이름 (확장자 없이)
    const name = path.split('/').pop().replace(/\.[^/.]+$/, '');
    // 탭 정보 반환 (id는 소문자 이름)
    return { id: name.toLowerCase(), name, ...parseReview(raw) };
  // 반복 끝
  }));
  // 정한 순서대로 정렬, 나머지는 알파벳순
  return tabs.sort((a, b) => {
    // 정한 순서에서의 위치
    const ia = ORDER.indexOf(a.id);
    // 정한 순서에서의 위치
    const ib = ORDER.indexOf(b.id);
    // 둘 다 정한 순서에 있으면 그 순서
    if (ia !== -1 && ib !== -1) return ia - ib;
    // 하나만 있으면 그게 먼저
    if (ia !== -1) return -1;
    // 하나만 있으면 그게 먼저
    if (ib !== -1) return 1;
    // 둘 다 없으면 알파벳순
    return a.name.localeCompare(b.name, 'en');
  // 정렬 끝
  });
// 함수 끝
};
