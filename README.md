# 방송 순위

라방바 데이터랩의 라방·홈쇼핑 방송 순위를 유형별로 보여주는 웹 페이지입니다.

## 실행 방법

### 웹 페이지 실행

Node.js 20.19 이상이 필요합니다.

```bash
npm install
npm run dev
```

터미널에 표시되는 주소로 접속합니다. 기본 주소는 `http://localhost:5173`입니다.

저장소에 포함된 데이터로 실행되므로 별도의 로그인이나 환경 변수 설정은 필요하지 않습니다.

### 데이터 갱신 (선택 사항)

최신 방송 데이터를 다시 수집하려면 다음 순서로 진행합니다.

1. [과제 페이지](https://live.ecomm-data.com/assignment)에 로그인합니다.
2. 브라우저 개발자 도구의 Network 탭에서 `POST /api/assignment/list` 요청을 선택합니다.
3. Headers의 Request Headers 영역에서 `Cookie` 값을 복사합니다.
4. `.env.example`을 복사해 프로젝트 루트에 `.env.local`을 만들고 아래 값을 입력합니다.

```env
LABANG_COOKIE="복사한 Cookie 헤더 값"
LABANG_USER_AGENT="필요한 경우 요청 브라우저의 User-Agent"
```

5. 데이터 수집 명령을 실행합니다.

```bash
npm run collect:data
```

수집한 데이터는 `src/data/broadcasts.json`에 저장됩니다. 수집에 실패하면 기존 데이터는 변경되지 않습니다.

`.env.local`은 Git에서 제외되어 있습니다. Cookie는 로그인 정보이므로 저장소에 올리거나 공유하지 마세요.
