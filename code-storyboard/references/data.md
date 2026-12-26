# 데이터 변화 (`data`)

DB에 쌓인 기록이 걸러지고, 모이고, 더해져서 화면의 숫자가 되는 과정을 보여 준다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `place`: **실제로 계산하는 곳**이다. SQL의 SUM이나 COUNT면 db, 서버 코드의 반복문이면 server, 화면 코드면 screen이다. 코드를 보고 정한다. `name`은 8자, `screen`(화면 이름)은 14자 이하다.
- `rows`: 지어낸 예시 기록 2~8개다. `group`은 묶는 기준(GROUP BY)의 값이고 4가지까지 쓴다. 조건에서 빠지는 기록은 `"keep": false`와 `why`를 쓴다. 조건이 있다면 빠지는 기록을 하나 넣어야 이해하기 쉽다.
- 글자 수: `label` 9자, `group` 8자, `why` 14자 이하.
- 건수를 세는 화면이면 `value`를 모두 1로 쓴다.
- 같은 `group`에 `"keep": true`인 기록이 2개 이상 있어야 더해지는 모습이 보인다. 합계는 프로그램이 계산한다.
- `say`: show, filter, gather, add, result의 다섯 문장이다. 빠지는 기록이 없으면 filter를, group이 하나면 gather를 뺀다.
- `sources`: 거르는 조건, 묶는 기준, 더하는 계산의 근거 줄이다. 1~4개를 쓴다.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "반출 현황의 반출 수량은 어디서 나온 숫자야?",
 "root": "src",
 "views": [
  {
   "template": "data",
   "title": "1,250은 어디서 왔을까요?",
   "place": {"role": "db", "name": "DB"},
   "screen": "반출 현황 화면",
   "rows": [
    {"label": "12월 11일", "group": "가온전자", "value": 750, "keep": true},
    {"label": "12월 8일", "group": "가온전자", "value": 500, "keep": true},
    {"label": "11월 28일", "group": "가온전자", "value": 400, "keep": false, "why": "11월이라 빼요"},
    {"label": "12월 3일", "group": "나래테크", "value": 300, "keep": true}
   ],
   "say": {"show": "DB에는 기록이 쌓여 있어요", "filter": "12월 것만 남겨요", "gather": "같은 회사끼리 모아요", "add": "하나씩 붙여서 더해요", "result": "더한 값이 화면에 나와요"},
   "sources": [
    {"label": "거르기", "src": {"file": "back/OutsourcingMapper.xml", "code": "WHERE O.OUT_DATE >= #{fromDate}"}},
    {"label": "모으기", "src": {"file": "back/OutsourcingMapper.xml", "code": "GROUP BY V.VENDOR_NAME"}},
    {"label": "더하기", "src": {"file": "back/OutsourcingMapper.xml", "code": "SUM(O.OUT_QTY)  AS totalQty"}}
   ]
  }
 ]
}
```
