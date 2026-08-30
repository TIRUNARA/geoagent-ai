# 🛰️ GeoAgent AI — Autonomous Satellite & GIS Intelligence Suite

> **Official Entry for Google's "All Things Agentic" Hackathon (Devpost)**  
> **Track**: *The Taskmaster* / *The Collaborative Partner*  
> **Live Target**: Deployed on Google Cloud Run with Gemini 3.5 Multimodal Vision & Agent Framework

---

## 📌 Executive Summary

**GeoAgent AI** is an autonomous spatial intelligence platform that bridges the gap between natural language intent and complex geospatial analytics. Built specifically for Google's **All Things Agentic Hackathon**, it combines:
1. **Google Gemini 3.5 API**: Powers multi-modal spatial reasoning, autonomous tool selection, and intent decomposition.
2. **PyTorch Sub-Pixel Super-Resolution (`SatelliteSRMNet`)**: Enhances Sentinel-2 10m spatial resolution imagery to 2.5m high-definition output using deep residual sub-pixel convolution networks.
3. **Sandboxed Spectral GIS Engine**: Dynamically calculates real-time NDVI (Vegetation Health), NDWI (Water Index), and Land Cover Classification.
4. **Defense-Grade Leaflet Workbench**: Sleek dark-mode GIS interface with split-screen comparison slider and live agent terminal log drawer.

---

## 🏗️ System Architecture & Connectivity Blueprint

```mermaid
graph TD
    User([👤 User / GIS Analyst]) -->|Natural Language Prompt & ROI| UI[🛰️ Leaflet Defense UI Workbench]
    
    subgraph Google Cloud Run Environment
        UI -->|REST / WebSocket Stream| API[⚡ FastAPI Orchestration Server]
        
        subgraph Agentic Core
            API -->|GenAI SDK Tool Loop| Agent[🧠 Gemini 3.5 Agentic Reasoner]
            Agent -->|1. Parse Goal & Plan| Monologue[📜 Real-time Agent Thought Stream]
            Monologue -->|Push Updates| UI
            
            Agent -->|2. Tool Call| SRMTool[🔍 Tool: PyTorch SatelliteSRMNet]
            Agent -->|3. Tool Call| GISTool[🌱 Tool: Spectral GIS Engine]
            Agent -->|4. Tool Call| ReportTool[📄 Tool: Intelligence PDF Exporter]
        end
        
        SRMTool -->|10m -> 2.5m Super-Resolution| RasterEngine[🗺️ Raster Processing Pipeline]
        GISTool -->|NDVI / NDWI Heatmaps| RasterEngine
        ReportTool -->|Synthesize Executive Brief| PDFEngine[📄 PDF Synthesis Engine]
    end
    
    RasterEngine -->|Rendered Tile Overlays & Split Slider| UI
    PDFEngine -->|Downloadable Intelligence Brief| UI
```

---

## ⚙️ Detailed Feature Framework & Connection Mechanics

### 1. 🧠 Observable Agentic Planning & Thought Drawer
* **Connection**: The user sends a query (*"Assess agricultural health and water availability in this bounding box"*). FastAPI passes the prompt to `Gemini 3.5` via the Google GenAI SDK.
* **Mechanics**: As Gemini plans and calls tools, internal thoughts are streamed to a dedicated **Agent Terminal Drawer** in the UI via WebSockets/SSE.
* **Judge Impact**: Solves the "black box" AI issue—judges explicitly see tool choice, arguments, execution status, and self-reflection in real time.

### 2. 🔍 4x PyTorch Sub-Pixel Super-Resolution Engine (`SatelliteSRMNet`)
* **Connection**: When the agent detects low resolution in a region of interest, it invokes `super_resolution_tool(roi_tensor)`.
* **Mechanics**: Sentinel-2 4-channel tensors (RGB + NIR) pass through a PyTorch Deep Residual Sub-Pixel Convolution network, scaling resolution 4x from 10m to 2.5m per pixel.
* **Judge Impact**: Highlighted on the frontend via a **Split-Screen Comparison Slider**, allowing judges to drag left/right to compare raw vs 4x enhanced imagery.

### 3. 🌱 Sandboxed Spectral GIS Engine
* **Connection**: Called by Gemini 3.5 (`analyze_spectral_indices`).
* **Mechanics**: Computes vectorized NumPy matrix operations:
  $$\text{NDVI} = \frac{\text{NIR} - \text{Red}}{\text{NIR} + \text{Red}}, \quad \text{NDWI} = \frac{\text{Green} - \text{NIR}}{\text{Green} + \text{NIR}}$$
  Generates spatial heatmaps and land cover masks dynamically.

### 4. 📄 Executive Intelligence Briefing Generator
* **Connection**: Triggered automatically upon workflow completion (`generate_pdf_report`).
* **Mechanics**: ReportLab and Markdown renderers compile the agent's findings, ROI coordinates, resolution metrics, and spectral indices into a downloadable PDF report.

---

## 🛠️ Mandatory Tech Stack Mapping

| Google Hackathon Requirement | Implementation in GeoAgent AI | Location in Codebase |
| :--- | :--- | :--- |
| **Gemini 3.5 API** | Spatial reasoning, tool selection, report generation | `src/api/server.py` |
| **Google Agent Framework** | GenAI SDK Tool-calling loop & flow manager | `src/tools/gis_tools.py` |
| **Google Cloud Infrastructure** | Serverless deployment on Google Cloud Run | `Dockerfile` |

---

## 🚀 Quick Start & Local Verification

### 1. Prerequisites
* Python 3.12+
* Google Gemini API Key (`GOOGLE_API_KEY`)

### 2. Installation
```bash
cd Projects/geoagent-ai
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 3. Set Environment Variable & Run
```bash
export GOOGLE_API_KEY="your-gemini-api-key"
python3 src/api/server.py
```
Open `http://localhost:8000` in your browser.

---

## 🐳 Containerization & Cloud Run Deployment

```bash
# Build Docker Image
docker build -t gcr.io/your-project-id/geoagent-ai:latest .

# Deploy to Google Cloud Run
gcloud run deploy geoagent-ai \
  --image gcr.io/your-project-id/geoagent-ai:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

---

## 📄 License
Designed & Built by **Tirunara (Shiva)** & **Integrity**. Released under the MIT License.
