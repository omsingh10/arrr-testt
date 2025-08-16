import React, { useRef, useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocossd from '@tensorflow-models/coco-ssd';
import * as mobilenet from '@tensorflow-models/mobilenet';
import * as THREE from 'three';
import Webcam from 'react-webcam';
import './ObjectDetection.css';

const ObjectDetection = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const modelViewerRef = useRef(null);
  const [cocoModel, setCocoModel] = useState(null);
  const [mobileNetModel, setMobileNetModel] = useState(null);
  const [detectedObject, setDetectedObject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modelScene, setModelScene] = useState(null);
  const [modelRenderer, setModelRenderer] = useState(null);
  const [modelCamera, setModelCamera] = useState(null);
  const [modelObject, setModelObject] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Object database with 3D model representations
  const objectModels = {
    person: { color: '#FF5733', shape: 'humanoid' },
    cup: { color: '#33A1FD', shape: 'cylinder' },
    "cell phone": { color: '#2E4053', shape: 'rectangle' },
    book: { color: '#A569BD', shape: 'box' },
    keyboard: { color: '#616A6B', shape: 'rectangle' },
    laptop: { color: '#7D3C98', shape: 'box' },
    mouse: { color: '#566573', shape: 'ellipsoid' },
    bottle: { color: '#27AE60', shape: 'cylinder' },
    chair: { color: '#F1C40F', shape: 'complex' },
    car: { color: '#E74C3C', shape: 'complex' },
    // Add more objects as needed
  };

  // Load COCO-SSD model and MobileNet for more accurate classification
  const loadModels = async () => {
    try {
      setLoadingProgress(10);
      // Load TensorFlow.js
      await tf.ready();
      setLoadingProgress(30);
      
      // Load COCO-SSD for object detection
      const cocoNet = await cocossd.load({
        base: 'lite_mobilenet_v2'  // Use a lighter model for better performance
      });
      setCocoModel(cocoNet);
      setLoadingProgress(60);
      
      // Load MobileNet for classification
      const mobileNetModel = await mobilenet.load();
      setMobileNetModel(mobileNetModel);
      setLoadingProgress(90);
      
      setLoading(false);
      setLoadingProgress(100);
      console.log('Models loaded');
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  // Initialize 3D scene for model viewing
  const initModelViewer = () => {
    if (!modelViewerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2c3e50);
    
    const camera = new THREE.PerspectiveCamera(
      75,
      modelViewerRef.current.clientWidth / modelViewerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(modelViewerRef.current.clientWidth, modelViewerRef.current.clientHeight);
    modelViewerRef.current.appendChild(renderer.domElement);
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(0, 1, 1);
    scene.add(directionalLight);
    
    setModelScene(scene);
    setModelCamera(camera);
    setModelRenderer(renderer);
    
    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      if (modelObject) {
        modelObject.rotation.y += 0.01;
      }
      
      renderer.render(scene, camera);
    };
    
    animate();
  };

  // Create a 3D model for the detected object
  const createObjectModel = (objectClass) => {
    if (!modelScene) return;
    
    // Remove existing model
    if (modelObject) {
      modelScene.remove(modelObject);
    }
    
    const objectInfo = objectModels[objectClass.toLowerCase()] || { 
      color: '#3498DB', 
      shape: 'box' 
    };
    
    let geometry;
    switch(objectInfo.shape) {
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(1, 1, 2, 32);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(1, 32, 32);
        break;
      case 'rectangle':
        geometry = new THREE.BoxGeometry(2, 1, 0.2);
        break;
      case 'ellipsoid':
        geometry = new THREE.SphereGeometry(1, 32, 16);
        // Scale to create an ellipsoid shape
        geometry.scale(1, 0.6, 0.8);
        break;
      case 'humanoid':
        // Simple humanoid representation
        const group = new THREE.Group();
        
        // Body
        const bodyGeom = new THREE.CylinderGeometry(0.5, 0.5, 1.2, 16);
        const bodyMat = new THREE.MeshStandardMaterial({ color: objectInfo.color });
        const body = new THREE.Mesh(bodyGeom, bodyMat);
        group.add(body);
        
        // Head
        const headGeom = new THREE.SphereGeometry(0.4, 24, 24);
        const headMat = new THREE.MeshStandardMaterial({ color: objectInfo.color });
        const head = new THREE.Mesh(headGeom, headMat);
        head.position.y = 1;
        group.add(head);
        
        setModelObject(group);
        modelScene.add(group);
        return;
      default:
        geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    }
    
    const material = new THREE.MeshStandardMaterial({ 
      color: objectInfo.color,
      roughness: 0.4,
      metalness: 0.3
    });
    
    const object = new THREE.Mesh(geometry, material);
    setModelObject(object);
    modelScene.add(object);
  };

  useEffect(() => {
    loadModels();
  }, []);

  useEffect(() => {
    if (!loading) {
      initModelViewer();
    }
  }, [loading]);

  // Perform object detection
  const detect = async () => {
    if (cocoModel && webcamRef.current && webcamRef.current.video.readyState === 4) {
      // Get video properties
      const video = webcamRef.current.video;
      const videoWidth = webcamRef.current.video.videoWidth;
      const videoHeight = webcamRef.current.video.videoHeight;

      // Set canvas width and height
      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      try {
        // Make detection
        const predictions = await cocoModel.detect(video);

        // Get canvas context for drawing
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, videoWidth, videoHeight);
        
        // Draw detections
        if (predictions.length > 0) {
          // Set the most confident prediction as the detected object
          const topPrediction = predictions.reduce((prev, current) => 
            (prev.score > current.score) ? prev : current
          );

          // If the detected object is different from previous, get more accurate classification
          if (!detectedObject || detectedObject.class !== topPrediction.class) {
            // Get more detailed classification using MobileNet if available
            let detailedClassification = topPrediction.class;
            
            if (mobileNetModel) {
              try {
                // Crop the image to the bounding box for better classification
                const [x, y, width, height] = topPrediction.bbox;
                
                // Only if the bounding box is fully visible
                if (x >= 0 && y >= 0 && x + width <= videoWidth && y + height <= videoHeight) {
                  const mobileNetResult = await mobileNetModel.classify(video);
                  
                  if (mobileNetResult && mobileNetResult.length > 0) {
                    // Use MobileNet's top prediction if it's confident enough
                    const mobileNetTop = mobileNetResult[0];
                    if (mobileNetTop.probability > 0.7) {
                      detailedClassification = mobileNetTop.className.split(',')[0];
                    }
                  }
                }
              } catch (err) {
                console.log('MobileNet classification error:', err);
              }
            }
            
            setDetectedObject({
              ...topPrediction,
              detailedClass: detailedClassification
            });
            
            // Create 3D model for this object
            createObjectModel(detailedClassification);
          }

          // Draw bounding box
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 3;
          ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';

          ctx.fillRect(
            topPrediction.bbox[0],
            topPrediction.bbox[1],
            topPrediction.bbox[2],
            topPrediction.bbox[3]
          );
          
          ctx.strokeRect(
            topPrediction.bbox[0],
            topPrediction.bbox[1],
            topPrediction.bbox[2],
            topPrediction.bbox[3]
          );

          // Draw label
          ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
          ctx.fillRect(
            topPrediction.bbox[0],
            topPrediction.bbox[1] > 20 ? topPrediction.bbox[1] - 20 : 10,
            ctx.measureText(detectedObject.detailedClass).width + 120,
            25
          );
          
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 16px Arial';
          ctx.fillText(
            `${detectedObject.detailedClass} - ${Math.round(topPrediction.score * 100)}%`,
            topPrediction.bbox[0] + 5,
            topPrediction.bbox[1] > 20 ? topPrediction.bbox[1] - 5 : 20
          );
        } else {
          setDetectedObject(null);
        }
      } catch (err) {
        console.error('Detection error:', err);
      }
    }
  };

  // Run detection at fixed interval
  useEffect(() => {
    let intervalId;
    
    if (!loading) {
      intervalId = setInterval(() => {
        detect();
      }, 100);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [loading, cocoModel, mobileNetModel, detectedObject]);

  return (
    <div className="object-detection-container">
      <h2>Object Detection & AR Visualization</h2>
      <p className="description">Point your camera at objects to identify them and display 3D models</p>
      
      {loading ? (
        <div className="loading-container">
          <div className="loading-progress">
            <div 
              className="progress-bar" 
              style={{ width: `${loadingProgress}%` }}
            ></div>
          </div>
          <div className="loading-text">
            Loading models... {loadingProgress}%
          </div>
        </div>
      ) : (
        <div className="detection-content">
          <div className="camera-view">
            <Webcam
              ref={webcamRef}
              muted={true}
              className="webcam"
            />
            <canvas
              ref={canvasRef}
              className="detection-canvas"
            />
          </div>
          
          <div className="object-details">
            {detectedObject ? (
              <>
                <div className="object-info-card">
                  <h3>Detected Object</h3>
                  <div className="info-item">
                    <span className="label">Name:</span>
                    <span className="value">{detectedObject.detailedClass || detectedObject.class}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Confidence:</span>
                    <span className="value">{Math.round(detectedObject.score * 100)}%</span>
                  </div>
                  <div className="object-description">
                    <p>This is a {detectedObject.detailedClass || detectedObject.class}.</p>
                    <p>The model is displaying a 3D representation.</p>
                  </div>
                </div>
                
                <div className="model-viewer" ref={modelViewerRef}>
                  {/* 3D model is rendered here by Three.js */}
                </div>
              </>
            ) : (
              <div className="no-detection">
                <p>No objects detected</p>
                <p>Point your camera at something to begin</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      <div className="instructions">
        <h3>How to Use:</h3>
        <ul>
          <li>Allow camera access when prompted</li>
          <li>Point your camera at objects around you</li>
          <li>The system will identify objects and display their 3D models</li>
          <li>Move around to see different objects</li>
          <li>The green box shows the detected object</li>
        </ul>
      </div>
    </div>
  );
};

export default ObjectDetection;
