Marine Waste Detection System - Complete Guide

Overview

This is a comprehensive marine waste detection system featuring dual AI approaches for maximum accuracy and flexibility. The system combines YOLOv11x real-time detection with Google Gemini AI for advanced image analysis, providing both live camera feeds and sophisticated waste classification capabilities.

Features

- Dual AI Detection: YOLOv11x for real-time detection + Google Gemini for advanced analysis
- Real-time Detection: Live camera feeds with 60Hz performance optimization
- Advanced Image Analysis: Upload images for detailed waste detection and classification
- Modern Web Interface: React-based dashboard with glass morphism design
- Multiple Detection Modes: Live camera, image upload, and batch processing
- Comprehensive Waste Categories: Plastic bottles, bags, glass, metal, paper, fishing gear, food wrappers, and other marine debris
- Professional UI: Premium design with real-time stats and system monitoring

Quick Start

1. Installation

```bash
# Clone or download the project
# Navigate to the project directory

# Install Python dependencies
pip install -r requirements.txt

# Install Node.js dependencies (for VividCanvas frontend)
cd VividCanvas
npm install
cd ..
```

2. Start the System

```bash
# Start the main application (includes both backend and frontend)
cd VividCanvas
npm run dev

# The system will be available at http://localhost:5000
```

3. Alternative: Simple Flask Interface

```bash
# For a simpler interface, run the Flask version
python simple_waste_detection.py

# Access at http://localhost:5001
```

System Architecture

Dual AI Detection System

YOLOv11x Real-time Detection:
- Model: YOLOv11x (extra-large) for maximum accuracy
- Fallback: YOLOv11n (nano) for compatibility
- Performance: Optimized for 60Hz camera feeds
- Categories: 8+ waste categories with intelligent classification

Google Gemini AI Analysis:
- Model: Gemini 2.5 Flash for advanced image analysis
- Features: Precise bounding box detection and classification
- Categories: Marine-specific waste detection (bottles, bags, fishing gear, etc.)
- API: RESTful endpoint for image upload and analysis

Performance Metrics
- Real-time Processing: 30-60 FPS depending on hardware
- Detection Accuracy: High precision with confidence scoring
- Response Time: <100ms for live detection, <3s for image analysis
- Supported Formats: JPEG, PNG, WebP images

Project Structure

```
Marine/
├── server.py                    # FastAPI server with Gemini AI integration
├── simple_waste_detection.py    # Flask app with YOLOv11x real-time detection
├── requirements.txt             # Python dependencies
├── templates/
│   └── simple_index.html       # Simple Flask interface template
├── yolo11n.pt                  # YOLOv11 nano model weights
├── yolo11x.pt                  # YOLOv11 extra-large model weights
└── VividCanvas/                # Modern React frontend
    ├── client/                 # React application
    │   ├── src/
    │   │   ├── components/     # Reusable UI components
    │   │   ├── pages/         # Main dashboard and pages
    │   │   └── lib/          # Utilities and configurations
    │   └── index.html         # Main HTML template
    ├── server/                # Express.js backend
    │   ├── index.ts          # Main server file
    │   ├── routes.ts         # API routes and detection management
    │   └── storage.ts        # Data storage utilities
    ├── package.json          # Node.js dependencies
    └── design_guidelines.md  # UI/UX design specifications
```

Supported Waste Types

YOLOv11x Detection Categories
1. Plastic Bottle - Various plastic containers and bottles
2. Plastic Cup - Disposable cups and containers
3. Plastic Container - Food containers and packaging
4. Food Waste - Organic waste materials
5. Food Package - Wrappers and packaging materials
6. Paper Waste - Books, newspapers, cardboard
7. Electronic Waste - Small electronic devices
8. Other Waste - Miscellaneous debris and objects

Gemini AI Marine-Specific Detection
- Marine Debris: Bottles, bags, cans, straws, tires
- Fishing Equipment: Nets, lines, buoys, traps, ropes
- Marine Containers: Crates, barrels, containers
- Personal Protective Equipment: Gloves, masks, safety gear
- General Waste: Any marine-specific waste items

Usage Guide

Live Camera Detection

1. Start the System:
   ```bash
   cd VividCanvas
   npm run dev
   ```

2. Access the Dashboard: Open http://localhost:5000

3. Start Live Detection: Click "Start Detection" button

4. Monitor Performance: View real-time FPS and detection counts

Image Analysis

1. Upload Image: Use the "Image Analysis" tab
2. Adjust Settings: Configure confidence threshold and max objects
3. View Results: See bounding boxes and detailed classifications
4. Export Data: Copy detection results for further analysis

API Usage

Start Detection:
```bash
curl -X POST http://localhost:5000/api/start-detection
```

Stop Detection:
```bash
curl -X POST http://localhost:5000/api/stop-detection
```

Image Detection:
```bash
curl -X POST -F "file=@image.jpg" http://localhost:5000/api/image-detect
```

Performance Optimization

For Maximum Performance

1. GPU Acceleration: Ensure CUDA is available for YOLOv11x
2. Model Selection: Use YOLOv11x for accuracy, YOLOv11n for speed
3. Camera Settings: Optimize resolution (640x480 recommended)
4. Memory Management: Monitor RAM usage during detection
5. Network Optimization: Use local processing to reduce latency

For Real-time Performance

1. Lower Resolution: Use 416x416 or 640x480 input size
2. Confidence Threshold: Adjust threshold (0.3-0.5) for speed vs accuracy
3. Batch Processing: Process frames in batches when possible
4. Hardware Requirements: Minimum 8GB RAM, recommended 16GB+

System Requirements

Minimum Requirements
- Python: 3.8+
- Node.js: 16+
- RAM: 8GB
- Storage: 10GB
- CPU: Multi-core processor
- Camera: USB webcam or built-in camera

Recommended Requirements
- Python: 3.9+
- Node.js: 18+
- RAM: 16GB+
- Storage: 20GB+
- GPU: NVIDIA GPU with 8GB+ VRAM
- CUDA: 11.8+ for GPU acceleration
- Camera: High-resolution USB camera

API Keys Required
- Google Gemini API: Required for advanced image analysis
- MongoDB: Optional for data storage (defaults to local)

Troubleshooting

Common Issues

1. Camera Not Detected
   ```bash
   # Check camera permissions
   # Try different camera index in code
   # Ensure camera is not used by other applications
   ```

2. Model Loading Failed
   ```bash
   # Ensure YOLO model files are present
   # Check internet connection for model download
   # Verify PyTorch installation
   ```

3. Low Detection Performance
   ```bash
   # Adjust confidence threshold
   # Check lighting conditions
   # Ensure camera is properly positioned
   ```

4. FastAPI Server Issues
   ```bash
   # Install required dependencies
   pip install fastapi uvicorn google-genai pillow motor
   
   # Check API key configuration
   # Verify MongoDB connection (if used)
   ```

5. Frontend Not Loading
   ```bash
   # Install Node.js dependencies
   cd VividCanvas && npm install
   
   # Check port availability
   # Verify Node.js version compatibility
   ```

Performance Tips

- GPU Usage: Enable CUDA for faster YOLOv11x processing
- Memory Management: Monitor RAM usage, restart if needed
- Camera Optimization: Use MJPEG format for better performance
- Network Latency: Use local processing to minimize delays
- Model Selection: Choose appropriate model size for your hardware

Technical Details

AI Models Used
- YOLOv11x: Extra-large model for maximum accuracy
- YOLOv11n: Nano model for speed optimization
- Google Gemini 2.5 Flash: Advanced vision model for detailed analysis

Technologies Stack
- Backend: FastAPI, Flask, Express.js
- Frontend: React, TypeScript, Tailwind CSS
- AI/ML: PyTorch, Ultralytics YOLO, Google Gemini
- Database: MongoDB (optional)
- Computer Vision: OpenCV, PIL

API Endpoints
- POST /api/start-detection - Start live detection
- POST /api/stop-detection - Stop live detection
- GET /api/get-frame - Get latest camera frame
- GET /api/detection-status - Get detection status
- POST /api/image-detect - Analyze uploaded image
- GET /api/health - Health check

Getting Started Examples

Example 1: Basic Live Detection
```bash
# Start the system
cd VividCanvas
npm run dev

# Open browser to http://localhost:5000
# Click "Start Detection" to begin live camera analysis
```

Example 2: Image Analysis
```bash
# Upload an image through the web interface
# Or use the API directly:
curl -X POST -F "file=@marine_waste.jpg" http://localhost:5000/api/image-detect
```

Example 3: Custom Configuration
```python
# Modify confidence threshold in simple_waste_detection.py
detector = SimpleWasteDetector(conf_threshold=0.5)  # Adjust sensitivity

# Or adjust camera settings
detector.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)  # Higher resolution
detector.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
```

Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Development Setup
```bash
# Install development dependencies
pip install -r requirements.txt
cd VividCanvas && npm install

# Run in development mode
npm run dev
```

License

This project is licensed under the MIT License - see the LICENSE file for details.

Support

For issues and questions:
1. Check the troubleshooting section above
2. Review the technical documentation
3. Create an issue on GitHub with detailed information
4. Contact the development team

Success Metrics

This system provides:
- Real-time Detection: 30-60 FPS performance
- High Accuracy: Advanced AI models for precise classification
- Dual AI Approach: YOLOv11x + Gemini for comprehensive analysis
- Professional Interface: Modern, responsive web dashboard
- Easy Deployment: Simple setup and configuration

Advanced Marine Waste Detection System - Powered by AI