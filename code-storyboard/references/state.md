# 상태 변화 (`state`)

지금 어떤 상태이고, 지금 할 수 있는 행동과 할 수 없는 행동이 무엇인지 보여 준다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `states`: 3~7개. `name`은 7자 이하다. 첫 번째가 시작 상태다. 정상 진행 순서대로 쓰고, 반려나 취소 같은 옆길은 뒤에 쓴다. 코드의 상태값(STATUS, 코드표)을 쉬운 말로 바꾼다.
- `actions`: 한 상태에서 다른 상태로 넘어가게 하는 행동이다. 2~10개이고 `name`은 7자 이하다. 상태값을 바꾸는 코드가 근거다. 코드에서 찾지 못한 행동은 지어내지 말고 빼거나 `guess`를 쓴다.
- `steps`: 2~8개. `at`은 지금 상태다. 앞 단계의 상태에서 `actions`로 바로 갈 수 있는 상태만 다음에 올 수 있다. 다른 상태로 건너뛰려면 `"restart": true`를 넣는다. 아직 할 수 없는 행동을 보여 주려면 `deny`에 행동의 `name`을 쓴다. 사용자가 "왜 못 해?"라고 물었다면 `deny`가 있는 단계를 꼭 넣는다.
- `icon`은 빼도 된다. 쓸 수 있는 값: user, screen, server, db, doc, truck, check, stop, box, ask, back, stamp, mail, list, calc.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "결재 중인 LOT은 왜 반출 버튼이 안 눌려?",
 "root": "src",
 "views": [
  {
   "template": "state",
   "title": "언제 반출할 수 있을까요?",
   "states": [
    {"name": "요청함", "icon": "doc"},
    {"name": "결재 중", "icon": "stamp"},
    {"name": "결재 완료", "icon": "check"},
    {"name": "반출됨", "icon": "truck"},
    {"name": "반려됨", "icon": "back"}
   ],
   "actions": [
    {"from": "요청함", "to": "결재 중", "name": "결재 올리기", "src": {"file": "back/OutRequestService.java", "code": "mapper.updateStatus(reqId, \"REQ\", \"APPR_ING\");"}},
    {"from": "결재 중", "to": "결재 완료", "name": "승인", "src": {"file": "back/OutRequestService.java", "code": "mapper.updateStatus(reqId, \"APPR_ING\", \"APPR_OK\");"}},
    {"from": "결재 완료", "to": "반출됨", "name": "반출하기", "src": {"file": "back/OutRequestService.java", "code": "mapper.updateStatus(reqId, \"APPR_OK\", \"OUT\");"}},
    {"from": "결재 중", "to": "반려됨", "name": "반려", "src": {"file": "back/OutRequestService.java", "code": "mapper.updateStatus(reqId, \"APPR_ING\", \"REJECT\");"}}
   ],
   "steps": [
    {"at": "결재 중", "say": "지금은 결재를 기다려요"},
    {"at": "결재 중", "deny": "반출하기", "say": "아직 반출할 수 없어요"},
    {"at": "결재 완료", "say": "승인되면 반출할 수 있어요"},
    {"at": "반출됨", "say": "외주처로 나갔어요"}
   ]
  }
 ]
}
```
