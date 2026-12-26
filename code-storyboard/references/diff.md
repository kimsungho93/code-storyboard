# 변경 전후 (`diff`)

달라진 것만 왼쪽(전)과 오른쪽(후)에 놓고 비교한다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `rows`: 1~4개. 사용자가 느끼는 차이를 쓴다. `label`은 10자, `before`와 `after`는 14자 이하다. 코드의 차이가 아니라 결과의 차이다. 바꾸기 **전**의 값이 문제면 `"bad": true`(전이 빨간색), 바꾼 **뒤**의 값이 나빠지면 `"worse": true`(후가 주황색)를 넣는다. 둘을 함께 쓰지 않는다. 설명은 쓰지 않는다. 바꾸면 나빠지는 점이 있으면 그것도 한 줄 넣는다. 예: `{"label": "합계 금액", "before": "안 나옴", "after": "실제보다 적음", "worse": true}`
- `status`: 아직 고치지 않은 제안이면 "proposed", 이미 고쳤으면 "applied". 원본 파일과 대조하므로 거짓으로 쓰면 걸린다.
- `code`: 가장 핵심인 한 줄이다. `before`와 `after`를 모두 쓴다. proposed면 `before`가, applied면 `after`가 원본에 있어야 한다. 보여 줄 코드가 없으면 `code` 대신 `src`나 `guess`를 쓴다.
- `say`: before, after, code의 세 문장이다. `code`가 없으면 code 문장도 뺀다.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "그 오류 고치면 뭐가 달라져?",
 "root": "src",
 "views": [
  {
   "template": "diff",
   "title": "첫 반입도 등록돼요",
   "status": "proposed",
   "rows": [{"label": "지난 반입 수량", "before": "빈칸", "after": "0", "bad": true}, {"label": "반입 등록", "before": "멈춤", "after": "완료", "bad": true}],
   "say": {"before": "빈칸이라 멈췄어요", "after": "0으로 계산하면 등록돼요", "code": "딱 한 줄만 바꾸면 돼요"},
   "code": {
    "file": "back/OutsourcingMapper.xml",
    "before": "(SELECT SUM(I.IN_QTY) FROM TB_IN_LOT I WHERE I.LOT_ID = O.LOT_ID) AS IN_QTY_SUM",
    "after": "(SELECT NVL(SUM(I.IN_QTY), 0) FROM TB_IN_LOT I WHERE I.LOT_ID = O.LOT_ID) AS IN_QTY_SUM"
   }
  }
 ]
}
```
