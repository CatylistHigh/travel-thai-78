# 6개월 여행 태국어 — 78회 독학 교재 사이트

한국어 화자가 주 3회, 1회 60분씩 26주(78회) 동안 공부해 방콕 여행에서 띄엄띄엄 대화하고 표지판·메뉴·간판을 읽을 수 있도록 만든 무료 교재 사이트입니다. 교재 속 모든 태국어에 재생 버튼이 있어 발음을 들을 수 있습니다.

## 구조

- `content/book.md` — 교재 원고(마크다운)
- `content/about.md` — 사이트 소개·라이선스
- `assets/` — CSS, JS, 파비콘
- `build.py` — 원고를 `dist/`의 정적 HTML로 바꾸고, 태국어 구간마다 MMS-TTS 태국어 모델로 mp3 음원을 만든다
- `dist/` — 배포되는 결과물(Netlify가 이 폴더를 그대로 공개한다)

## 다시 빌드하기

```bash
pip install markdown beautifulsoup4 sherpa-onnx pythainlp numpy
# vits-mms-tha 모델(sherpa-onnx tts-models 릴리스)을 받아 MMS_THA 경로에 둔다
MMS_THA=/path/to/vits-mms-tha/ python3 build.py   # 페이지 + 새로 필요한 음원만 생성
python3 build.py --no-audio                       # 페이지만
```

ffmpeg(libmp3lame)가 필요합니다. 이미 있는 음원은 다시 만들지 않으며, 쓰이지 않는 음원은 지웁니다. 모델 글자표에 없는 ๆ(반복 기호)와 태국 숫자는 읽을 수 있는 글자로 바꿔 합성합니다.

## 라이선스

- 음성 모델: Meta AI MMS-TTS 태국어(facebook/mms-tts-tha), CC BY-NC 4.0. 합성 음성 파일도 같은 조건(비영리)으로 배포합니다.
- 음성합성 실행: sherpa-onnx (Apache 2.0)


## 발음 음성 (2026-12-08 변경)

MMS 태국어 합성음 1,064개를 전수 검사한 결과(`docs/audio-check-2026-12-08.csv`), 단음절 상승성 43개 중 42개·고성 37개 중 34개가 하강조로 합성되는 등 성조·발음 오류가 많아 음성 파일을 모두 삭제했다. 재생은 기기의 태국어 음성(Web Speech API, iOS Kanya 등)으로만 하며, 태국어 음성이 없는 기기에는 설치 안내를 띄운다. `build.py`는 더 이상 음원을 만들지 않는다.
