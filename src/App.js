import React, { useState } from 'react';
import './App.css';
import AlphabetAR from './components/AlphabetAR';
import ObjectDetection from './components/ObjectDetection';

function App() {
  const [activeTab, setActiveTab] = useState('alphabet'); // 'alphabet' or 'object'
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>AR Interactive Learning</h1>
        <div className="tab-navigation">
          <button 
            className={`tab-button ${activeTab === 'alphabet' ? 'active' : ''}`}
            onClick={() => setActiveTab('alphabet')}
          >
            Alphabet AR Playground
          </button>
          <button 
            className={`tab-button ${activeTab === 'object' ? 'active' : ''}`}
            onClick={() => setActiveTab('object')}
          >
            Object Detection AR
          </button>
        </div>
      </header>
      
      <main className="App-main">
        {activeTab === 'alphabet' ? (
          <AlphabetAR />
        ) : (
          <ObjectDetection />
        )}
      </main>
      
      <footer className="App-footer">
        <p>AR Interactive Learning Platform &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;
