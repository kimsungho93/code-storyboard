---
name: code-storyboard
description: 소스 코드를 읽고 비개발자도 이해하는 움직이는 도식(HTML 한 파일)을 만든다. 질문에 맞춰 시퀀스, 데이터 변화, 흐름도, 상태 변화, 구조도, 오류 지점, 변경 전후, 영향 범위 중에서 고른다. "이 버튼 누르면 어떻게 돌아가?", "이 숫자 어디서 나와?", "어떤 경우에 막혀?", "지금 왜 이 버튼을 못 눌러?", "시스템 구조 보여 줘", "왜 에러 났어?", "오류 보고서", "뭐가 바뀌었어?", "이거 고치면 어디까지 영향 가?", "현업한테 설명할 자료"처럼 코드의 동작, 원인, 변경, 영향을 설명해 달라고 하면 도식이라는 말이 없어도 이 스킬을 쓸 것. 코드 수정만 요청한 경우에는 쓰지 않는다.
hooks:
  PostToolUse:
    - matcher: "Write|Edit|MultiEdit"
      hooks:
        - type: command
          command: >-
            node -e "const p=require('path'),f=require('fs'),e=process.env,n='.claude/skills/code-storyboard',d=[e.CLAUDE_SKILL_DIR,e.CLAUDE_PLUGIN_ROOT,p.join(e.CLAUDE_PROJECT_DIR||'.',n),p.join(require('os').homedir(),n)].filter(Boolean).map(x=>p.join(x,'scripts/hook.mjs')).find(x=>f.existsSync(x));if(d)import(require('url').pathToFileURL(d).href);else{console.error('code-storyboard: hook.mjs not found');process.exitCode=1}"
          timeout: 60
  Stop:
    - hooks:
        - type: command
          command: >-
            node -e "const p=require('path'),f=require('fs'),e=process.env,n='.claude/skills/code-storyboard',d=[e.CLAUDE_SKILL_DIR,e.CLAUDE_PLUGIN_ROOT,p.join(e.CLAUDE_PROJECT_DIR||'.',n),p.join(require('os').homedir(),n)].filter(Boolean).map(x=>p.join(x,'scripts/hook.mjs')).find(x=>f.existsSync(x));if(d)import(require('url').pathToFileURL(d).href);else{console.error('code-storyboard: hook.mjs not found');process.exitCode=1}"
          timeout: 60
---

# 코드 흐름 도식

당신은 내용만 JSON으로 쓴다. 그림, 색, 움직임, 배치는 프로그램이 정한다. HTML, SVG, 머메이드를 직접 쓰지 않는다. 직접 그리면 보고서마다 모양이 달라진다.

## 1. 질문에 맞는 도식을 고른다

사용자가 **무엇을 알고 싶은지**를 보고 고른다. 화면 이름이나 코드의 모양으로 고르지 않는다.

| 사용자가 알고 싶은 것 | template |
|---|---|
| 버튼을 누르면 누가 무엇을 하나 | `sequence` |
| 이 숫자(합계, 수량)가 어떻게 나왔나 | `data` |
| 어떤 조건에서 어느 길로 가나, 언제 막히나 | `flow` |
| 지금 상태에서 무엇을 할 수 있고, 왜 못 하나 | `state` |
| 어떤 시스템이 있고 어떻게 이어져 있나 | `architecture` |
| 오류가 어디서 왜 났나 | `error` |
| 무엇이 어떻게 달라졌나 | `diff` |
| 이것을 고치면 어디까지 바뀌나 | `impact` |

헷갈리면 이렇게 가른다.

- `sequence`와 `flow`: 항상 같은 순서로 일어나면 `sequence`, "만약"으로 갈라지면 `flow`.
- `flow`와 `state`: 일의 순서를 물으면 `flow`, 상태값(STATUS)에 따라 되는 행동을 물으면 `state`.
- `sequence`와 `data`: 화면의 숫자가 궁금하면 `data`, 버튼의 동작이 궁금하면 `sequence`.
- `sequence`와 `error`: 오류를 물으면 항상 `error`. 오류가 나기 전까지의 순서도 `error` 안에 들어 있다.
- `diff`와 `impact`: 이미 정한 변경의 앞뒤 비교는 `diff`, 고치기 전에 관련된 곳을 찾는 것은 `impact`.

**도식은 하나가 기본이다.** 질문이 정말 두 가지일 때만 늘리고, 최대 3개다. 좋은 예: "왜 났고 어떻게 고쳐?" → `error` + `diff`. 사용자가 도식 이름을 직접 말하면 그대로 따른다.

## 2. 안내서를 읽는다

고른 도식의 안내서 `${CLAUDE_SKILL_DIR}/references/<template>.md`를 읽는다. 형식과 완성된 예시가 있다. 고르지 않은 도식의 안내서는 읽지 않는다.

## 3. 코드를 확인한다

파일 이름으로 짐작하지 말고 실제로 연다. 화면의 버튼 글자 → 연결된 처리 → 서버 주소 → 서버 코드 → 쿼리 순서로 따라간다. 오류라면 오류 기록이 가리키는 파일과 줄을 먼저 연다.

## 4. `<이름>.flow.json`을 쓴다

작업 폴더에 Write 도구로 저장한다. 파일 이름은 반드시 `.flow.json`으로 끝난다.

```json
{ "question": "사용자가 한 말 그대로", "root": "소스 최상위 폴더 경로", "views": [ { "template": "…" } ] }
```

- **핵심만 쓴다.** `say`는 한 장면에 짧은 한 문장(22자 이하)이고 "~해요"로 끝난다. 10살 아이가 읽는다고 생각한다. 나쁜 예: "서비스가 매퍼를 호출한다". 좋은 예: "서버가 DB에 물어봐요".
- **근거를 댄다.** `src`의 `code`에는 원본의 한 줄(또는 그 일부)을 그대로 복사한다. 줄 번호는 프로그램이 찾는다. 코드에서 확인하지 못했다면 `src` 대신 `"guess": "확인하지 못한 이유"`를 쓴다. 화면에 "확인 필요"로 표시된다. 읽는 사람은 틀린 내용을 걸러 낼 수 없으므로, 틀린 확신보다 모른다는 표시가 낫다.
- 예시 값은 지어낸다. 실제 고객명, 사번, 비밀번호, 접속 정보는 넣지 않는다.

## 5. 검사를 통과시킨다

저장하면 자동으로 검사하고, 통과하면 같은 자리에 `<이름>.html`이 생긴다. "고칠 항목"이 나오면 적힌 곳을 모두 고쳐 다시 저장한다. 저장한 뒤 아무 결과도 나오지 않으면 직접 실행한다.

```
node "${CLAUDE_SKILL_DIR}/scripts/build.mjs" <이름>.flow.json
```

검사를 피하려고 근거가 있는 곳을 `guess`로 바꾸거나 스크립트를 고치지 않는다. 같은 항목이 세 번 고쳐지지 않으면 멈추고 그 항목을 사용자에게 보여 준다.

통과하면 화면의 말과 실제 코드가 짝으로 나온다. 프로그램은 코드가 있는지만 확인할 수 있고, 뜻이 맞는지는 당신만 확인할 수 있다. 짝을 한 번 읽고 틀린 말이 있으면 고친다.

## 6. 답한다

HTML 경로, 답 한두 문장, "확인 필요"로 표시한 부분만 알린다. 어떤 도식을 왜 골랐는지는 한 마디로 덧붙인다.
