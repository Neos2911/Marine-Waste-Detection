import cv2
import base64
import threading
import time
from flask import Flask, render_template, Response, jsonify
from ultralytics import YOLO
import numpy as np

app = Flask(__name__)

class SimpleWasteDetector:
    def __init__(self, conf_threshold=0.4):
        self.conf_threshold = conf_threshold
        self.model = None
        self.cap = None
        self.running = False
        self.latest_frame = None
        self.detection_count = 0
        self.fps = 0
        self.frame_lock = threading.Lock()
        
        # Load YOLO 11x model
        try:
            self.model = YOLO('yolo11x.pt')
            print("YOLO 11x model loaded successfully")
        except Exception as e:
            print(f"Error loading YOLO 11x model: {e}")
            # Fallback to YOLO 11n if 11x fails
            try:
                self.model = YOLO('yolo11n.pt')
                print("Fallback to YOLO 11n model")
            except Exception as e2:
                print(f"Error loading fallback model: {e2}")
                self.model = None
        
        # Define waste categories (only actual waste items)
        self.waste_categories = {
            'bottle': 'Plastic Bottle',
            'cup': 'Plastic Cup',
            'bowl': 'Plastic Container',
            'banana': 'Food Waste',
            'apple': 'Food Waste',
            'sandwich': 'Food Waste',
            'pizza': 'Food Waste',
            'donut': 'Food Waste',
            'cake': 'Food Waste',
            'orange': 'Food Waste',
            'broccoli': 'Food Waste',
            'carrot': 'Food Waste',
            'book': 'Paper Waste',
            'newspaper': 'Paper Waste',
            'scissors': 'Other Waste',
            'teddy bear': 'Other Waste',
            'hair drier': 'Other Waste',
            'toothbrush': 'Other Waste',
            'cell phone': 'Electronic Waste',
            'laptop': 'Electronic Waste',
            'mouse': 'Electronic Waste',
            'remote': 'Electronic Waste',
            'keyboard': 'Electronic Waste',
            'clock': 'Electronic Waste',
            'vase': 'Other Waste',
            'chair': 'Other Waste',
            'couch': 'Other Waste',
            'bed': 'Other Waste',
            'dining table': 'Other Waste',
            'toilet': 'Other Waste',
            'tv': 'Electronic Waste',
            'microwave': 'Electronic Waste',
            'oven': 'Electronic Waste',
            'toaster': 'Electronic Waste',
            'sink': 'Other Waste',
            'refrigerator': 'Electronic Waste',
            'backpack': 'Other Waste',
            'handbag': 'Other Waste',
            'suitcase': 'Other Waste',
            'umbrella': 'Other Waste',
            'tie': 'Other Waste',
            'frisbee': 'Other Waste',
            'skis': 'Other Waste',
            'snowboard': 'Other Waste',
            'sports ball': 'Other Waste',
            'kite': 'Other Waste',
            'baseball bat': 'Other Waste',
            'baseball glove': 'Other Waste',
            'skateboard': 'Other Waste',
            'surfboard': 'Other Waste',
            'tennis racket': 'Other Waste',
            'wine glass': 'Other Waste',
            'fork': 'Other Waste',
            'knife': 'Other Waste',
            'spoon': 'Other Waste',
        }
        
        # Items that are commonly misclassified - map them to correct categories
        self.misclassification_fixes = {
            # Small packets/packages are often misclassified as electronics
            'cell phone': 'Food Package',  # Small rectangular items
            'remote': 'Food Package',      # Small rectangular items
            'mouse': 'Food Package',      # Small items
            'clock': 'Food Package',      # Small circular items
            'keyboard': 'Food Package',   # Flat rectangular items
        }
        
        # Items to ignore (not waste - people and animals)
        self.ignore_items = {
            'person', 'people', 'hand', 'finger', 'arm', 'leg', 'foot', 'head', 'face',
            'cat', 'dog', 'bird', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra',
            'giraffe', 'hot dog'  # hot dog refers to the food, not the animal
        }
        
        # Colors for different object types
        self.waste_colors = {
            'Plastic Bottle': (0, 255, 0),      # Green
            'Plastic Cup': (0, 255, 0),         # Green
            'Plastic Container': (0, 255, 0),   # Green
            'Food Waste': (0, 165, 255),        # Orange
            'Food Package': (255, 165, 0),      # Dark Orange
            'Paper Waste': (255, 255, 0),       # Cyan
            'Electronic Waste': (255, 0, 255),  # Magenta
            'Other Waste': (128, 128, 128),     # Gray
            'Other Object': (255, 0, 0),        # Red for unknown objects
        }
    
    def load_model(self):
        """Load the pre-trained YOLO model"""
        try:
            self.model = YOLO('yolo11x.pt')
            print("✅ Model loaded successfully")
            return True
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            return False
    
    def start_camera(self, camera_index=0):
        """Start camera capture optimized for 60Hz"""
        try:
            self.cap = cv2.VideoCapture(camera_index)
            if not self.cap.isOpened():
                print(f"❌ Could not open camera {camera_index}")
                return False
            
            # Optimized camera properties for 60Hz performance
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.cap.set(cv2.CAP_PROP_FPS, 60)  # Set to 60 FPS
            self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)  # Reduce buffer to minimize lag
            self.cap.set(cv2.CAP_PROP_FOURCC, cv2.VideoWriter_fourcc('M', 'J', 'P', 'G'))  # Use MJPEG for better performance
            
            print("✅ Camera started successfully at 60Hz")
            return True
        except Exception as e:
            print(f"❌ Error starting camera: {e}")
            return False
    
    def stop_camera(self):
        """Stop camera capture"""
        self.running = False
        if self.cap:
            self.cap.release()
            self.cap = None
        print("📹 Camera stopped")
    
    def run_detection_loop(self):
        """Run continuous detection loop optimized for 60Hz"""
        print("🔄 Starting detection loop at 60Hz...")
        frame_count = 0
        start_time = time.time()
        last_detection_time = 0
        detection_interval = 1.0 / 30  # Run detection at 30Hz, display at 60Hz
        
        while self.running and self.cap and self.cap.isOpened():
            try:
                ret, frame = self.cap.read()
                if not ret:
                    print("❌ Failed to read frame from camera")
                    break
                
                frame_count += 1
                current_time = time.time()
                
                # Run detection at 30Hz to reduce computational load
                if self.model and (current_time - last_detection_time) >= detection_interval:
                    results = self.model(frame, conf=self.conf_threshold, verbose=False)
                    
                    # Draw detections on frame
                    annotated_frame = self.draw_detections(frame, results[0])
                    
                    # Update latest frame with annotations
                    with self.frame_lock:
                        self.latest_frame = annotated_frame
                        self.detection_count = len(results[0].boxes) if results[0].boxes is not None else 0
                    
                    last_detection_time = current_time
                else:
                    # Use previous annotated frame for smooth 60Hz display
                    with self.frame_lock:
                        if self.latest_frame is not None:
                            # Frame already available, no need to process
                            pass
                
                # Calculate FPS every 60 frames (1 second at 60Hz)
                if frame_count % 60 == 0:
                    elapsed_time = time.time() - start_time
                    self.fps = frame_count / elapsed_time
                    print(f"📊 FPS: {self.fps:.1f}, Detections: {self.detection_count}")
                
                # Optimized timing for 60Hz (16.67ms per frame)
                time.sleep(0.0167)  # ~60 FPS
                
            except Exception as e:
                print(f"❌ Error in detection loop: {e}")
                break
        
        print("🛑 Detection loop stopped")
    
    def draw_detections(self, image, results):
        """Draw bounding boxes and labels on the image"""
        annotated_image = image.copy()
        object_count = 0
        
        if results.boxes is not None:
            boxes = results.boxes.xyxy.cpu().numpy()
            confidences = results.boxes.conf.cpu().numpy()
            class_ids = results.boxes.cls.cpu().numpy().astype(int)
            
            # Get class names from model
            class_names = self.model.names
            
            for i, (box, conf, class_id) in enumerate(zip(boxes, confidences, class_ids)):
                x1, y1, x2, y2 = map(int, box)
                
                # Get class name
                class_name = class_names[class_id]
                
                # Skip if it's in the ignore list (people, animals, etc.)
                if class_name in self.ignore_items:
                    continue
                
                # Detect ALL objects except those in ignore list
                object_count += 1
                
                # Calculate bounding box size
                box_width = x2 - x1
                box_height = y2 - y1
                box_area = box_width * box_height
                
                # Determine object category
                if class_name in self.waste_categories:
                    # Known waste items
                    if class_name in self.misclassification_fixes:
                        # Apply size-based correction for small items
                        if box_area < 5000:  # Small items (less than ~70x70 pixels)
                            object_category = self.misclassification_fixes[class_name]
                        else:
                            # Large items keep original classification
                            object_category = self.waste_categories[class_name]
                    else:
                        # Map to waste category
                        object_category = self.waste_categories[class_name]
                else:
                    # Unknown objects - categorize as "Other Object"
                    object_category = "Other Object"
                
                # Get color for object category
                color = self.waste_colors.get(object_category, (255, 0, 0))  # Default red for unknown
                
                # Draw bounding box
                cv2.rectangle(annotated_image, (x1, y1), (x2, y2), color, 3)
                
                # Draw label background
                label = f"{object_category}: {conf:.2f}"
                label_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.7, 2)[0]
                cv2.rectangle(annotated_image, (x1, y1 - label_size[1] - 10), 
                             (x1 + label_size[0], y1), color, -1)
                
                # Draw label text
                cv2.putText(annotated_image, label, (x1, y1 - 5), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                
                # Debug: Print detection info
                print(f"🔍 Detected: {class_name} -> {object_category} (size: {box_area}, conf: {conf:.2f})")
        
        return annotated_image, object_count
    
    def add_info_overlay(self, frame, fps, detections):
        """Add information overlay to the frame"""
        # Add FPS counter
        cv2.putText(frame, f"FPS: {fps:.1f}", 
                   (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
        
        # Add detection count
        cv2.putText(frame, f"Waste Items: {detections}", 
                   (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
        
        # Add title
        cv2.putText(frame, "Live Waste Detection", 
                   (frame.shape[1] - 250, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
        
        return frame
    
    def process_single_frame(self):
        """Process a single frame and return it"""
        if not self.cap or not self.cap.isOpened():
            return None, 0, 0
        
        ret, frame = self.cap.read()
        if not ret:
            return None, 0, 0
        
        try:
            # Run detection
            results = self.model(frame, conf=self.conf_threshold)
            
            # Draw detections and get waste count
            annotated_frame, waste_count = self.draw_detections(frame, results[0])
            
            # Add info overlay
            annotated_frame = self.add_info_overlay(annotated_frame, 20.0, waste_count)  # Fixed FPS to 20.0 for now
            
            return annotated_frame, waste_count, 20.0  # Fixed FPS to 20.0 for now
            
        except Exception as e:

            print(f"❌ Error processing frame: {e}")
            return None, 0, 0
    
    def get_latest_frame_base64(self):
        """Get the latest frame as base64 string"""
        with self.frame_lock:
            if self.latest_frame is not None:
                # Encode frame as JPEG
                _, buffer = cv2.imencode('.jpg', self.latest_frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
                frame_base64 = base64.b64encode(buffer).decode('utf-8')
                return frame_base64
        return None

# Global detector instance
detector = SimpleWasteDetector()

@app.route('/')
def index():
    return render_template('simple_index.html')

@app.route('/start_detection', methods=['GET', 'POST'])
def start_detection():
    """Start the waste detection"""
    try:
        if not detector.model:
            if not detector.load_model():
                return jsonify({'success': False, 'message': 'Failed to load model'})
        
        if not detector.cap or not detector.cap.isOpened():
            if not detector.start_camera():
                return jsonify({'success': False, 'message': 'Failed to start camera'})
        
        detector.running = True
        
        # Start detection loop in a separate thread
        detection_thread = threading.Thread(target=detector.run_detection_loop, daemon=True)
        detection_thread.start()
        
        print("✅ Detection started with continuous loop")
        return jsonify({'success': True, 'message': 'Detection started'})
    except Exception as e:
        print(f"❌ Error starting detection: {e}")
        return jsonify({'success': False, 'message': f'Error: {str(e)}'})

@app.route('/stop_detection', methods=['GET', 'POST'])
def stop_detection():
    """Stop the waste detection"""
    try:
        detector.stop_camera()
        print("✅ Detection stopped")
        return jsonify({'success': True, 'message': 'Detection stopped'})
    except Exception as e:
        print(f"❌ Error stopping detection: {e}")
        return jsonify({'success': False, 'message': f'Error: {str(e)}'})

@app.route('/get_frame')
def get_frame():
    """Get the latest frame"""
    try:
        if not detector.running or not detector.cap or not detector.cap.isOpened():
            return jsonify({'success': False, 'message': 'Camera not running'})
        
        # Process frame on demand
        frame, detections, fps = detector.process_single_frame()
        
        if frame is not None:
            # Store latest frame
            with detector.frame_lock:
                detector.latest_frame = frame
                detector.detection_count = detections
                detector.fps = fps
            
            # Encode frame as JPEG
            _, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
            frame_base64 = base64.b64encode(buffer).decode('utf-8')
            
            return jsonify({
                'success': True,
                'frame': frame_base64,
                'detections': detections,
                'fps': round(fps, 1)
            })
        else:
            return jsonify({'success': False, 'message': 'No frame available'})
    except Exception as e:
        print(f"❌ Error getting frame: {e}")
        return jsonify({'success': False, 'message': f'Error: {str(e)}'})

@app.route('/status')
def status():
    """Get detection status"""
    return jsonify({
        'running': detector.running,
        'detections': detector.detection_count,
        'fps': round(detector.fps, 1)
    })

if __name__ == '__main__':
    print("🌐 Starting SIMPLE Live Waste Detection")
    print("=" * 50)
    print("📋 Features:")
    print("   🟢 Live camera feed in browser")
    print("   🟠 Real-time waste detection")
    print("   🟡 Color-coded bounding boxes")
    print("   🟣 FPS counter and detection count")
    print("\n🚀 Starting web server...")
    print("📱 Open your browser and go to: http://localhost:5000")
    print("💡 Press Ctrl+C to stop the server")
    
    app.run(host='0.0.0.0', port=5001, debug=True, threaded=True)