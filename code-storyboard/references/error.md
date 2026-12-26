# 오류 지점 (`error`)

오류가 나기까지의 순서, 멈춘 곳, 실제 코드, 증상과 원인과 해결을 한 장으로 보여 준다.

## 쓰는 법

- `title`: 24자 이하. 답이나 질문을 쉬운 말로 쓴다.
- `actors`, `steps`: 시퀀스와 같은 형식이다. `actors`의 `role`은 user, screen, server, db, external 중 하나다. 앞 단계의 `to`가 다음 단계의 `from`이 된다. `word`는 12자 이하다.
- 멈춘 단계가 마지막이고, 그 단계에만 `"fail": true`를 넣는다. 한 곳 안에서 멈췄다면 `from`과 `to`를 같게 쓴다.
- `code`: 1~2개. 첫 번째는 **멈춘 줄**이다. 원인이 다른 파일에 있으면 두 번째에 넣는다. `code`에 한 줄을 그대로 복사하면 앞뒤 줄은 프로그램이 읽어 온다. `mark`는 그 줄에서 문제가 되는 부분이다. `note`는 24자, `role`은 12자 이하다.
- `log`: 오류 기록 파일이 있으면 오류 이름이 적힌 줄을 넣는다. 프로그램이 멈춘 줄 번호를 대조한다. 사용자가 기록을 대화로만 줬다면 빼고, `verdict`를 "likely"로 쓴다.
- `verdict`: **왜 그 값이 들어왔는지까지** 기록이나 코드로 확인했으면 "confirmed", 아니면 "likely"다. 멈춘 줄은 확실해도, 값이 비어 있는 이유가 DB의 자료에 달려 있고 자료를 보지 못했다면 "likely"다.
- `facts`: 증상, 원인, 해결을 각각 40자 이하로 쓴다. 해결은 제안이다. 실제로 고치지 않았는데 고쳤다고 쓰지 않는다. 빈칸을 0으로 바꾸는 것처럼 화면은 살아나지만 숫자가 틀려지는 방법은 그 부작용을 함께 쓴다. 예: "단가를 채워요. 0으로 넘기면 금액이 줄어요".
- 사용자가 고치는 방법까지 물었다면 `references/diff.md`도 읽고 `diff` 도식을 하나 더 넣는다.

## 완성된 예시

가상의 코드로 만든 예시다. 내용을 베끼지 말고 형식만 따른다.

```json
{
 "question": "반입 등록하면 오류가 나는데 왜 그래?",
 "root": "src",
 "views": [
  {
   "template": "error",
   "title": "반입 등록이 안 되는 이유",
   "actors": [{"role": "user", "name": "사용자"}, {"role": "screen", "name": "화면"}, {"role": "server", "name": "서버"}, {"role": "db", "name": "DB"}],
   "steps": [
    {
     "from": "사용자",
     "to": "화면",
     "word": "25매 들어왔어요",
     "say": "사용자가 반입 등록을 눌러요",
     "src": {"file": "front/OutsourcingInRegister.tsx", "code": "<button onClick={handleSave}>반입 등록</button>"}
    },
    {
     "from": "화면",
     "to": "서버",
     "word": "25매 등록해 줘",
     "say": "화면이 서버에 전달해요",
     "src": {"file": "front/OutsourcingInRegister.tsx", "code": "await api.post('/outsourcing/in', { lotId, inQty });"}
    },
    {
     "from": "서버",
     "to": "DB",
     "word": "전에 몇 매 왔어?",
     "say": "서버가 지난 수량을 물어봐요",
     "src": {"file": "back/OutsourcingService.java", "code": "OutLot lot = mapper.selectOutLot(lotId);"}
    },
    {"from": "DB", "to": "서버", "word": "(빈칸)", "icon": "ask", "say": "처음이라 기록이 비어 있어요"},
    {
     "from": "서버",
     "to": "서버",
     "word": "빈칸을 어떻게 빼지?",
     "fail": true,
     "say": "빈칸을 계산하지 못해 멈췄어요",
     "src": {"file": "back/OutsourcingService.java", "code": "int remain = lot.getOutQty() - lot.getInQtySum();"}
    }
   ],
   "code": [
    {
     "file": "back/OutsourcingService.java",
     "code": "int remain = lot.getOutQty() - lot.getInQtySum();",
     "mark": "lot.getInQtySum()",
     "role": "멈춘 곳",
     "note": "빈칸(null)이라 뺄 수 없어요"
    },
    {
     "file": "back/OutsourcingMapper.xml",
     "code": "(SELECT SUM(I.IN_QTY) FROM TB_IN_LOT I WHERE I.LOT_ID = O.LOT_ID) AS IN_QTY_SUM",
     "mark": "SUM(I.IN_QTY)",
     "role": "빈칸이 나온 곳",
     "note": "첫 반입이면 빈칸이 나와요"
    }
   ],
   "log": {"file": "logs/error.log", "code": "java.lang.NullPointerException: Cannot invoke"},
   "verdict": "confirmed",
   "facts": {"symptom": "처음 들어온 LOT은 반입 등록이 안 돼요", "cause": "지난 수량이 빈칸이라 계산하지 못해요", "fix": "빈칸을 0으로 바꿔서 계산해요"}
  }
 ]
}
```
