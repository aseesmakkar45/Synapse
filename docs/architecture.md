# Cricket Fielding Analytics & Heatmap System

## System Architecture

```mermaid
graph TB
    subgraph Frontend["⚛️ React Frontend (Vite + MUI)"]
        UI[Dashboard UI] --> Redux[Redux Toolkit Store]
        Redux --> API[Axios API Layer]
        UI --> D3[D3.js Heatmaps]
        UI --> Plotly[Plotly.js Charts]
        UI --> Framer[Framer Motion]
    end

    subgraph Backend["🐍 Python Backend (FastAPI)"]
        FastAPI[FastAPI Server] --> Routers[API Routers]
        Routers --> HeatmapR[/api/heatmap]
        Routers --> PerfR[/api/performance]
        Routers --> MLR[/api/ml]
        Routers --> StratR[/api/strategy]
        Routers --> CVR[/api/cv]
    end

    subgraph CVPipe["📹 Computer Vision Pipeline"]
        YOLO[YOLOv8 Detector] --> SORT[ByteTrack Tracker]
        SORT --> Homography[Homography Transform]
        Homography --> Features[Feature Extractor]
    end

    subgraph MLPipe["🧠 ML Pipeline"]
        KMeans[KMeans Clustering]
        LogReg[Logistic Regression]
        RF[Random Forest]
        LinReg[Linear Regression]
        Ridge[Ridge Regression]
        XGB[XGBoost]
    end

    subgraph Data["📊 Data Layer"]
        Cricsheet[Cricsheet Data]
        SyntheticCV[Synthetic CV Data]
        Generated[Generated Heatmaps]
    end

    API -->|HTTP| FastAPI
    CVR --> CVPipe
    MLR --> MLPipe
    HeatmapR --> Generated
    Data --> MLPipe
    Data --> CVPipe
```

## Data Flow Diagram

```mermaid
flowchart LR
    A[Raw Video] -->|Frame Extract| B[OpenCV Frames]
    B -->|Object Detection| C[YOLOv8 Detections]
    C -->|Multi-Object Track| D[ByteTrack IDs]
    D -->|Coordinate Transform| E[Field Coordinates]
    E -->|Feature Extract| F[Fielding Metrics]
    F -->|ML Training| G[Trained Models]
    G -->|Predictions| H[Strategy Cards]
    E -->|Heatmap Gen| I[Matplotlib Heatmaps]
    F --> J[FastAPI Endpoints]
    G --> J
    H --> J
    I --> J
    J -->|JSON/Images| K[React Dashboard]
```

## CV Pipeline Detail

```mermaid
flowchart TD
    V[Video Input 1920x1080] --> FE[Frame Extraction @ 30fps]
    FE --> PP[Pre-processing & Resize]
    PP --> YOLO[YOLOv8n Detection]
    YOLO --> |Bounding Boxes| BT[ByteTrack MOT]
    BT --> |Track IDs| HT[Homography Transform]
    HT --> |Field Coords| RE[Reaction Time Detection]
    HT --> SP[Sprint Path Tracking]
    HT --> TV[Throw Velocity Estimation]
    RE --> AGG[Metric Aggregation]
    SP --> AGG
    TV --> AGG
    AGG --> DB[Data Storage CSV/JSON]
```

## ML Pipeline Detail

```mermaid
flowchart TD
    D1[Cricsheet Ball-by-Ball] --> FE1[Feature Engineering]
    D2[CV Tracking Data] --> FE2[Event Features]
    D3[Match Context] --> FE1

    FE1 --> S[Train/Test Split 70/30]
    FE2 --> S

    S --> KM[KMeans k=5]
    S --> LR[LogReg: Catch Probability]
    S --> RF[RandomForest: Zone Leakage]
    S --> LIN[LinReg: Speed Estimation]
    S --> RID[Ridge: Throw Velocity]
    S --> XGB[XGBoost: Field Placement]

    KM --> R1[Cluster Centers + Labels]
    LR --> R2[Coefficients + Accuracy]
    RF --> R3[Feature Importance + Accuracy]
    LIN --> R4[R² Score + RMSE]
    RID --> R5[Coefficients + R²]
    XGB --> R6[Recommendations + Accuracy]

    R1 --> API[FastAPI /api/ml/*]
    R2 --> API
    R3 --> API
    R4 --> API
    R5 --> API
    R6 --> API
```

## React Component Tree

```mermaid
graph TD
    App --> Sidebar
    App --> TopBar
    App --> Router{React Router}
    Router --> Dashboard
    Router --> HeatmapView
    Router --> PerformancePage
    Router --> MLInsights
    Router --> StrategyCards
    Router --> CVPipeline

    Dashboard --> KPICard["KPICard × 6"]
    Dashboard --> MLSummary[ML Summary Panel]
    Dashboard --> CVStatus[CV Status Panel]
    Dashboard --> FielderTable[Top Fielders Table]

    HeatmapView --> TabBar[Heatmap Tabs × 4]
    HeatmapView --> HeatmapImg[Heatmap Image]
    HeatmapView --> ZoneAnalytics[Zone Analytics Panel]

    PerformancePage --> TeamKPIs[Team KPIs × 6]
    PerformancePage --> FielderCard["FielderCard × N"]
    FielderCard --> MetricBar["MetricBar × 5"]

    MLInsights --> ModelCard["ModelCard × 6"]
    StrategyCards --> StratCardItem["StrategyCardItem × N"]
    CVPipeline --> PipeConfig[Pipeline Config]
    CVPipeline --> DetTable[Detection Table]
    CVPipeline --> TrackTable[Tracking Table]
```

## API Layer

| Endpoint | Method | Returns |
|---|---|---|
| `/api/heatmap/data` | GET | Heatmap image URLs + zone analytics |
| `/api/performance/metrics` | GET | Team summary + per-fielder metrics |
| `/api/ml/results` | GET | All 6 ML model results |
| `/api/ml/clusters` | GET | KMeans clustering data |
| `/api/ml/predictions` | GET | Classification/regression predictions |
| `/api/ml/placement` | GET | XGBoost field placement recommendations |
| `/api/strategy/cards` | GET | Auto-generated strategy cards |
| `/api/cv/tracking` | GET | CV pipeline output + tracking data |
