# 흐름도 (`flow`)

조건에 따라 길이 갈라지는 일을 보여 준다. 윗줄에는 정상 진행이, 아랫줄에는 예외가 놓인다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `nodes`: 3~9개. 첫 칸이 시작이다. 일반 칸은 `next`로, 질문 칸은 `"kind": "ask"`와 `yes`, `no`로 잇는다. 값은 다른 칸의 `name`이다. `name`은 12자 이하다.
- 막히거나 되돌아가는 칸은 `"kind": "stop"`, 끝나는 칸은 `"kind": "done"`이다. 질문마다 `yes`와 `no` 가운데 하나는 stop으로 이어지게 하면 깔끔하다.
- 질문의 `name`은 "~나요?"로 끝나고 근거가 필요하다. 코드의 if 조건을 쉬운 말로 바꾼 것이다. 같을 때(`<=`와 `<`) 어느 쪽인지 확인한다.
- `steps`: 3~10개. 먼저 정상 진행을 끝까지 보여 준 다음, `"restart": true`로 예외를 보여 준다.
- `icon`은 빼도 된다. 쓸 수 있는 값: user, screen, server, db, doc, truck, check, stop, box, ask, back, stamp, mail, list, calc.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "반입 등록은 어떤 경우에 막혀?",
 "root": "src",
 "views": [
  {
   "template": "flow",
   "title": "반입 등록이 되는 경우",
   "nodes": [
    {"name": "반입 등록", "icon": "truck", "next": "수량이 남았나요?"},
    {"name": "수량이 남았나요?", "kind": "ask", "yes": "기록 저장", "no": "등록 막기", "src": {"file": "back/OutsourcingService.java", "code": "if (inQty > remain) {"}},
    {"name": "기록 저장", "icon": "box", "next": "등록 완료", "src": {"file": "back/OutsourcingService.java", "code": "mapper.updateInQty(lotId, inQty);"}},
    {"name": "등록 완료", "kind": "done"},
    {"name": "등록 막기", "kind": "stop", "src": {"file": "back/OutsourcingService.java", "code": "throw new BizException("}}
   ],
   "steps": [
    {"at": "반입 등록", "say": "들어온 수량을 적어요"},
    {"at": "수량이 남았나요?", "say": "내보낸 수량과 비교해요"},
    {"at": "기록 저장", "say": "남은 만큼이면 저장해요"},
    {"at": "등록 완료", "say": "등록이 끝났어요"},
    {"at": "수량이 남았나요?", "restart": true, "say": "만약 더 많이 적으면?"},
    {"at": "등록 막기", "say": "내보낸 것보다 많아서 막아요"}
   ]
  }
 ]
}
```
