import React, { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';
import './AlphabetAR.css';

const AlphabetAR = () => {
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [selectedObject, setSelectedObject] = useState({
    letter: 'A',
    name: 'Apple',
    scale: 1.0,
    rotationX: 0,
    rotationZ: 0
  });
  const [autoRotate, setAutoRotate] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState('#f0f8ff');
  
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const objectRef = useRef(null);
  const frameIdRef = useRef(null);

  // Define alphabet objects - this would be expanded for all letters
  const alphabetObjects = [
    { letter: 'A', name: 'Apple', color: '#ff5252' },
    { letter: 'B', name: 'Ball', color: '#4285f4' },
    { letter: 'C', name: 'Cat', color: '#ffab40' },
    { letter: 'D', name: 'Dog', color: '#ff8a65' },
    { letter: 'E', name: 'Elephant', color: '#9e9e9e' },
    { letter: 'F', name: 'Fish', color: '#42a5f5' },
    // Additional letters can be added here
    { letter: 'G', name: 'Goat', color: '#8bc34a' },
    { letter: 'H', name: 'House', color: '#795548' },
    { letter: 'I', name: 'Ice Cream', color: '#f48fb1' },
    { letter: 'J', name: 'Juice', color: '#ff9800' },
    { letter: 'K', name: 'Kite', color: '#9c27b0' },
    { letter: 'L', name: 'Lion', color: '#ffd54f' },
  ];

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current) return;

    // Create scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColor);
    sceneRef.current = scene;

    // Create camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;
    cameraRef.current = camera;

    // Create renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Add light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(0, 1, 1);
    scene.add(directionalLight);

    // Create initial 3D object
    createObject(selectedObject.letter);

    // Animation loop
    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);
      
      if (autoRotate && objectRef.current) {
        objectRef.current.rotation.y += 0.01;
      }
      
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    };
    
    animate();

    // Handle window resize
    const handleResize = () => {
      if (cameraRef.current && rendererRef.current && containerRef.current) {
        cameraRef.current.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
      }
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
    };
  }, [backgroundColor]);

  // Create 3D object based on letter
  const createObject = (letter) => {
    if (!sceneRef.current) return;
    
    // Remove existing object
    if (objectRef.current) {
      sceneRef.current.remove(objectRef.current);
    }

    const alphabetObject = alphabetObjects.find(obj => obj.letter === letter) || alphabetObjects[0];
    
    let geometry;
    let material;
    
    // Create different shapes based on letter
    switch(letter) {
      case 'A':
        // Create a sphere for Apple
        geometry = new THREE.SphereGeometry(1, 32, 32);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.3,
        });
        break;
      case 'B':
        // Create a sphere for Ball
        geometry = new THREE.SphereGeometry(1, 32, 32);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.1,
        });
        break;
      case 'C':
        // Create a box for Cat
        geometry = new THREE.BoxGeometry(1, 1, 1);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.5,
        });
        break;
      case 'D':
        // Create a box for Dog
        geometry = new THREE.BoxGeometry(1, 0.8, 1.5);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.5,
        });
        break;
      case 'E':
        // Create a cylinder for Elephant
        geometry = new THREE.CylinderGeometry(0.7, 0.7, 1.5, 32);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.5,
        });
        break;
      case 'F':
        // Create a fish-like shape
        geometry = new THREE.ConeGeometry(0.7, 1.5, 32);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.1,
        });
        break;
      default:
        // Default cube
        geometry = new THREE.BoxGeometry(1, 1, 1);
        material = new THREE.MeshStandardMaterial({ 
          color: alphabetObject.color,
          roughness: 0.5,
        });
    }
    
    // Create mesh
    const object = new THREE.Mesh(geometry, material);
    
    // Create a text geometry using basic shapes instead of TextGeometry
    // Create a canvas for the letter
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#000000';
    context.font = 'Bold 200px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(letter, canvas.width/2, canvas.height/2);
    
    // Use the canvas as a texture
    const texture = new THREE.CanvasTexture(canvas);
    
    // Create a plane with the texture
    const textGeometry = new THREE.PlaneGeometry(0.8, 0.8);
    const textMaterial = new THREE.MeshBasicMaterial({ 
      map: texture, 
      transparent: true,
      side: THREE.DoubleSide
    });
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.set(0, 0, 1.01); // Position in front of the object
    object.add(textMesh);
    
    sceneRef.current.add(object);
    objectRef.current = object;
    
    // Apply current transformations
    updateObjectTransform();
  };

  // Update object when selected letter changes
  useEffect(() => {
    const obj = alphabetObjects.find(obj => obj.letter === selectedLetter) || alphabetObjects[0];
    setSelectedObject({
      ...selectedObject,
      letter: obj.letter,
      name: obj.name
    });
    createObject(obj.letter);
  }, [selectedLetter]);

  // Update object transform based on slider values
  const updateObjectTransform = () => {
    if (!objectRef.current) return;
    
    objectRef.current.scale.set(
      selectedObject.scale,
      selectedObject.scale,
      selectedObject.scale
    );
    
    objectRef.current.rotation.x = (selectedObject.rotationX * Math.PI) / 180;
    objectRef.current.rotation.z = (selectedObject.rotationZ * Math.PI) / 180;
  };

  // Handle slider changes
  useEffect(() => {
    updateObjectTransform();
  }, [selectedObject.scale, selectedObject.rotationX, selectedObject.rotationZ]);

  // Update background color
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(backgroundColor);
    }
  }, [backgroundColor]);

  // Handle object selection
  const handleObjectSelect = (letter) => {
    setSelectedLetter(letter);
  };

  // Handle slider changes
  const handleSliderChange = (property, value) => {
    setSelectedObject({
      ...selectedObject,
      [property]: value
    });
  };

  // Handle auto-rotate toggle
  const handleAutoRotateToggle = () => {
    setAutoRotate(!autoRotate);
  };

  // Handle reset
  const handleReset = () => {
    setSelectedObject({
      ...selectedObject,
      scale: 1.0,
      rotationX: 0,
      rotationZ: 0
    });
  };

  // Text to speech for the current object
  const speakInfo = () => {
    const speech = new SpeechSynthesisUtterance();
    speech.text = `${selectedObject.letter} for ${selectedObject.name}`;
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;
    
    window.speechSynthesis.speak(speech);
  };

  return (
    <div className="alphabet-ar-container">
      <h1>AR Playground</h1>
      <p className="description">Explore 3D letters and words in an interactive AR-like environment</p>
      
      <div className="ar-content">
        <div className="object-selection">
          <h2>Choose an Object</h2>
          <div className="objects-grid">
            {alphabetObjects.map((obj) => (
              <div 
                key={obj.letter}
                className={`object-item ${selectedLetter === obj.letter ? 'selected' : ''}`}
                onClick={() => handleObjectSelect(obj.letter)}
              >
                <div className="object-icon" style={{ backgroundColor: obj.color }}>
                  {obj.letter}
                </div>
                <div className="object-name">{obj.name}</div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="ar-scene">
          <div 
            ref={containerRef}
            className="scene-container"
            style={{ backgroundColor }}
          ></div>
          <div className="object-info-overlay">
            <div className="object-label">
              {selectedObject.letter} - {selectedObject.name}
              <div className="object-meta">
                Scale: {selectedObject.scale.toFixed(1)}x | Rotation: {selectedObject.rotationX}°
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="controls">
        <div className="control-group">
          <label>Scale</label>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={selectedObject.scale}
            onChange={(e) => handleSliderChange('scale', parseFloat(e.target.value))}
          />
        </div>
        
        <div className="control-group">
          <label>Rotation X</label>
          <input
            type="range"
            min="-180"
            max="180"
            step="5"
            value={selectedObject.rotationX}
            onChange={(e) => handleSliderChange('rotationX', parseInt(e.target.value))}
          />
        </div>
        
        <div className="control-group">
          <label>Rotation Z</label>
          <input
            type="range"
            min="-180"
            max="180"
            step="5"
            value={selectedObject.rotationZ}
            onChange={(e) => handleSliderChange('rotationZ', parseInt(e.target.value))}
          />
        </div>
        
        <div className="control-group">
          <label>Background</label>
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
          />
        </div>
      </div>
      
      <div className="action-buttons">
        <button 
          className={`action-button ${autoRotate ? 'active' : ''}`} 
          onClick={handleAutoRotateToggle}
        >
          Auto Rotate
        </button>
        <button className="action-button" onClick={handleReset}>
          Reset
        </button>
        <button className="action-button" onClick={speakInfo}>
          Speak Info
        </button>
      </div>
      
      <div className="instructions">
        <h3>How to Use:</h3>
        <ul>
          <li>Click on different objects to explore letters and words</li>
          <li>Use the sliders to scale and rotate objects in 3D space</li>
          <li>Change the background color to create different environments</li>
          <li>Enable auto-rotation to see objects from all angles</li>
          <li>Listen to pronunciations with the Speak Info button</li>
        </ul>
      </div>
    </div>
  );
};

export default AlphabetAR;
