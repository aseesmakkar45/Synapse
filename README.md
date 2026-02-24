# CricSenseAI (SynapseAI)

An AI-powered cricket fielding analytics platform that leverages Computer Vision and Machine Learning to provide deep insights into fielding performance, strategic placement, and zone coverage.

## Features

- **Computer Vision Player Tracking**: Utilizes YOLOv8 and ByteTrack (simulated pipeline) to detect and track fielders, batters, and the ball across frames.
- **Field Placement AI**: Provides dynamic field placement recommendations based on historical boundary risks, player strengths, and zone leakage probabilities.
- **Movement Heatmaps**: Generates visual heatmaps to analyze player movement patterns, high-activity zones, and fielding efficiency.
- **Strategy Cards**: Auto-generates actionable insights and strategies tailored against specific batters and match situations.
- **Metrics Dashboard**: Computes reaction times, sprint speeds, and throw velocities to quantify fielding impact.

## Tech Stack

### Frontend
- **React.js (Vite)**: Fast, modern UI development.
- **Redux Toolkit**: State management for complex API data.
- **Tailwind CSS**: Rapid, responsive UI styling.
- **Framer Motion**: Smooth component transitions and animations.

### Backend
- **FastAPI**: High-performance Python backend for serving analytics.
- **Python (Pandas, Numpy)**: Data processing and synthetic data generation.
- **Ultralytics YOLO & ByteTrack**: (Simulated) for computer vision processing.

## Running Locally

### Prerequisites
- Node.js (v16+)
- Python (3.9+)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows
   .\venv\Scripts\activate
   # On Mac/Linux
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI server:
   ```bash
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

## Hackathon Context
This project was developed as part of a Hackathon submission, demonstrating how modern AI techniques can revolutionize sports analytics.
