// 코드리뷰 화면 조각들: 코드 창(줄 번호 + 색 입히기)과 설명 글
// zero_2025의 VS Code 다크 테마(vscDarkPlus) 색을 따라 직접 색을 입힘 (추가 설치 없이)

// 코드에서 색을 입힐 부분을 찾는 규칙 (순서대로: 주석 / 문자열 / 태그 / 숫자 / 흐름 키워드 / 선언 키워드 / 함수 호출 / 대문자 이름 / 속성 이름)
const TOKEN_RE = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(<\/?[A-Za-z][\w.-]*|\/?>)|\b(\d+(?:\.\d+)?)\b|\b(import|export|from|default|return|if|else|for|while|switch|case|break|continue|await|async|try|catch|finally|throw|new|of|in)\b|\b(const|let|var|function|class|extends|this|true|false|null|undefined|typeof)\b|([A-Za-z_$][\w$]*)(?=\s*\()|\b([A-Z][\w$]*)\b|([A-Za-z_$][\w$-]*)(?=\s*:(?!:)|=(?!=))/g;

// 찾은 규칙 번호 → 색 이름 (scss의 .rv-주석 등)
const KINDS = ['comment', 'string', 'tag', 'number', 'control', 'keyword', 'func', 'type', 'prop'];

// 코드를 줄마다 [글자, 색 이름] 조각 목록으로 나눔
const tokenize = (code) => {
  // 줄 목록 (줄마다 조각 목록)
  const lines = [[]];
  // 조각 하나를 넣는 함수 (줄바꿈이 있으면 다음 줄로 나눠 넣음)
  const push = (text, kind) => {
    // 줄바꿈 기준으로 나눔
    text.split('\n').forEach((part, i) => {
      // 두 번째 조각부터는 새 줄
      if (i > 0) lines.push([]);
      // 빈 조각이 아니면 지금 줄에 추가
      if (part) lines[lines.length - 1].push([part, kind]);
    // 반복 끝
    });
  // 함수 끝
  };
  // 지난번 찾은 부분이 끝난 위치
  let last = 0;
  // 찾은 부분
  let m;
  // 규칙 처음부터 다시
  TOKEN_RE.lastIndex = 0;
  // 찾은 부분마다
  while ((m = TOKEN_RE.exec(code)) !== null) {
    // 빈 부분이 걸리면 한 글자 넘김 (무한 반복 방지)
    if (!m[0]) { TOKEN_RE.lastIndex++; continue; }
    // 찾은 부분 앞의 보통 글자
    if (m.index > last) push(code.slice(last, m.index), '');
    // 몇 번째 규칙에 걸렸는지 → 색 이름
    const kind = KINDS[m.slice(1).findIndex((g) => g !== undefined)];
    // 색 입힌 조각
    push(m[0], kind);
    // 끝난 위치 기억
    last = m.index + m[0].length;
  // 반복 끝
  }
  // 남은 보통 글자
  if (last < code.length) push(code.slice(last), '');
  // 줄 목록 반환
  return lines;
// 함수 끝
};

// 코드 창: 줄 번호 + 색 입힌 코드 (긴 줄은 다음 줄로 넘어감)
export function CodeView({ code }) {
  // 줄마다 조각 목록
  const lines = tokenize(code);
  // 화면에 그릴 내용 반환
  return (
    // 코드 묶음
    <pre className="rv-code">
      {/* 코드 */}
      <code>
        {/* 줄마다 */}
        {lines.map((parts, i) => (
          // 한 줄
          <span key={i} className="rv-line">
            {/* 줄 번호 */}
            <span className="rv-num" aria-hidden="true">{i + 1}</span>
            {/* 줄 내용 (빈 줄이면 공백 하나로 높이 유지) */}
            <span className="rv-text">{parts.length ? parts.map(([t, k], j) => (k ? <span key={j} className={`rv-${k}`}>{t}</span> : t)) : ' '}</span>
          {/* 한 줄 끝 */}
          </span>
        // 반복 끝
        ))}
      {/* 코드 끝 */}
      </code>
    {/* 코드 묶음 끝 */}
    </pre>
  // 반환 끝
  );
// 컴포넌트 끝
}

// 한 줄 안의 **굵게**, `코드` 표시를 조각으로 바꿈
const inline = (text) => text.split(/(\*\*.+?\*\*|`[^`]+`)/g).filter(Boolean).map((part, i) => {
  // **굵게**
  if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
  // `코드`
  if (/^`[^`]+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
  // 보통 글자
  return part;
// 반복 끝
});

// 설명 글: # 제목, ## / ### 소제목, - 목록, 빈 줄을 구분해서 보여줌
export function ReviewText({ text }) {
  // 설명이 없으면 안내
  if (!text) return <p className="rv-p is-muted">코드리뷰 설명이 없습니다.</p>;
  // 화면에 그릴 내용 반환
  return (
    // 설명 묶음
    <div className="rv-desc">
      {/* 줄마다 */}
      {text.split('\n').map((line, i) => {
        // 앞뒤 공백 제거
        const t = line.trim();
        // 빈 줄이면 간격
        if (!t) return <div key={i} className="rv-gap" />;
        // # 큰 제목
        if (/^#\s+/.test(t)) return <h4 key={i} className="rv-h1">{inline(t.replace(/^#\s+/, ''))}</h4>;
        // ## / ### 소제목
        if (/^#{2,3}\s+/.test(t)) return <h5 key={i} className="rv-h2">{inline(t.replace(/^#{2,3}\s+/, ''))}</h5>;
        // - 목록 (앞에 > 표시)
        if (/^[-*]\s+/.test(t)) return <p key={i} className="rv-li">{inline(t.replace(/^[-*]\s+/, ''))}</p>;
        // 1. 번호 목록 (번호는 그대로)
        if (/^\d+\.\s+/.test(t)) return <p key={i} className="rv-ol">{inline(t)}</p>;
        // 보통 문장
        return <p key={i} className="rv-p">{inline(t)}</p>;
      // 반복 끝
      })}
    {/* 설명 묶음 끝 */}
    </div>
  // 반환 끝
  );
// 컴포넌트 끝
}
