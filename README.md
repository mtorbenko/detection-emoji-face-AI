# Emotion Detection AI

A web app that detects emotions on a face photo. You upload an image (file, URL or Ctrl+V), the backend runs it through a CNN model, and the frontend shows the emotion with a confidence score.

It started as a university project at WSB Merito Gdańsk (Computer Engineering), made together with Maksym Liashenko. Later I moved the frontend to TypeScript and added Docker and CI.

## Features

- Upload an image from your computer, from a URL, or paste it with Ctrl+V / Cmd+V
- Detects 7 emotions: Angry, Disgust, Fear, Happy, Sad, Surprise, Neutral
- Shows a confidence score for each prediction
- Shows the model's training and validation accuracy

## Tech stack

**Frontend:** React 19, TypeScript, Vite  
**Backend:** Python, Flask, TensorFlow / Keras, Pillow  
**DevOps:** Docker, Docker Compose, GitHub Actions

## How it works

```
React (Vite, TypeScript)  ──POST /predict (image)──▶  Flask API  ──▶  Keras CNN (48×48 grayscale)
                          ◀── { emotion, confidence } ──
```

- `POST /predict`: takes an image, returns `{ "emotion": "Happy", "confidence": 0.82 }`
- `GET /metrics`: returns the model's training history

The model is a small CNN trained from scratch on the [FER-2013](https://www.kaggle.com/datasets/msambare/fer2013) dataset (`backend/train_model.py`).

## About the model

This is a learning project, so the model is simple:

| Metric | Value |
|---|---|
| Training accuracy | 60.1% |
| Validation accuracy | 54.2% |

FER-2013 is a hard dataset (small 48×48 grayscale faces, some labels are noisy), and human accuracy on it is around 65%. The goal here was to build and train the model end to end, not to beat the state of the art. A pretrained model or transfer learning would be the next step to improve it.

## Run with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5005

## Run locally

Backend (Python 3.10+):

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd backend
python app.py
```

Frontend (Node.js 18+):

```bash
cd frontend
npm install
npm run dev
```

The frontend calls `http://localhost:5005` by default. To use another backend, set `VITE_API_URL` in `frontend/.env.local`.

## Project structure

```
detection-emoji-face-AI/
├── backend/
│   ├── app.py            # Flask API
│   ├── train_model.py    # model training on FER-2013
│   ├── model/            # trained model + metrics
│   └── Dockerfile
├── frontend/
│   ├── src/              # React + TypeScript
│   └── Dockerfile
├── docker-compose.yml
└── requirements.txt
```

## Authors

Maksym Torbenko, Maksym Liashenko

## License

MIT
