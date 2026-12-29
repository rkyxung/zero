var e=`# 세션 인증 & 접근 제어

## 개요
\`express-session\`으로 로그인 상태를 서버 세션에 저장하고, 모든 요청에서 현재 사용자 정보를 화면에 전달합니다. 로그인이 필요한 페이지에는 \`requireAuth\` 미들웨어를 붙여, 로그인하지 않은 사용자를 로그인 화면으로 보냅니다.

## 주요 코드
\`\`\`js
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));

// 모든 뷰에서 로그인 사용자 정보 사용
app.use((req, res, next) => {
  res.locals.currentUser = req.session?.userId
    ? { id: req.session.userId, name: req.session.name, nickname: req.session.nickname }
    : null;
  next();
});

// 로그인이 필요한 라우트 보호
const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  res.redirect("/login");
};

app.get("/", requireAuth, asyncHandler(async (req, res) => { /* ... */ }));

// 로그인 처리 (userController.loginUser)
const user = await User.findOne({ email: normalizedEmail });
if (!user) {
  return res.status(401).render("auth/signIn", { error: "일치하는 회원 정보가 없습니다." });
}

let isPasswordValid = false;
if (/^\\$2[aby]\\$/.test(user.password)) {
  isPasswordValid = await bcrypt.compare(trimmedPassword, user.password);
} else {
  // 기존 평문 비밀번호 → 로그인 성공 시 해시로 전환
  isPasswordValid = user.password === trimmedPassword;
  if (isPasswordValid) {
    user.password = await bcrypt.hash(trimmedPassword, 10);
    await user.save();
  }
}

req.session.userId = user._id.toString();
res.redirect("/");
\`\`\`
- 세션 설정: \`SESSION_SECRET\` 환경변수로 세션을 서명하고, \`saveUninitialized: false\`로 로그인 전에는 세션을 만들지 않음.
- 공통 사용자 정보: 미들웨어에서 \`res.locals.currentUser\`를 채워, 모든 EJS 템플릿에서 따로 넘기지 않아도 로그인 정보를 사용.
- 접근 제어: \`requireAuth\`가 \`session.userId\`를 확인하고, 없으면 \`/login\`으로 리다이렉트. 메인·게시판·마이페이지 라우트에 공통 적용.
- 로그인 처리: 이메일을 정규화해 사용자를 찾고, \`bcrypt.compare\`로 비밀번호를 검증한 뒤 세션에 사용자 정보 저장.

## 기술적 특징
- **비밀번호 전환**: 저장된 값이 bcrypt 해시(\`$2a$\`/\`$2b$\`/\`$2y$\`)가 아니면 평문으로 비교하고, 로그인에 성공하는 순간 해시로 바꿔 저장해 기존 계정도 끊김 없이 전환.
- **동일한 오류 문구**: 이메일이 없을 때와 비밀번호가 틀렸을 때 같은 문구를 보여, 계정 존재 여부가 드러나지 않게 처리.
- **미들웨어 재사용**: 인증 로직을 하나의 함수로 분리해 라우트마다 붙이는 방식으로 중복 제거.
`;export{e as default};