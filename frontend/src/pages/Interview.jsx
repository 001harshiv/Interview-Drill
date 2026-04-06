import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { Bot, Send, User, CheckCircle, XCircle, Mic, Video, MicOff, Camera, Eye, AlertTriangle } from 'lucide-react';

export default function Interview() {
  const navigate = useNavigate();
  
  // High-Level State
  const [phase, setPhase] = useState('setup'); // setup | interview
  const [setupConfig, setSetupConfig] = useState({ role: 'Software Engineer', level: 'Fresher', topics: 'DSA, React' });
  const [modelsLoaded, setModelsLoaded] = useState(false);
  
  // Media & Tracking State
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [postureStatus, setPostureStatus] = useState('warning'); // good | warning
  const trackingIntervalRef = useRef(null);
  
  // AI Chat State
  const [chatHistory, setChatHistory] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [interimValue, setInterimValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const maxQuestions = 5;
  const chatEndRef = useRef(null);
  
  // SpeechRecognition State
  const recognitionRef = useRef(null);

  // Initialize Face API Models
  useEffect(() => {
    // Load Deep Learning Face Models off CDN reliably
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        setModelsLoaded(true);
      } catch (e) {
        console.error("Failed to load ML face tracking models", e);
      }
    };
    loadModels();
    
    // Cleanup WebRTC & TTS on teardown
    return () => {
      if (trackingIntervalRef.current) clearInterval(trackingIntervalRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Text to Speech Vocal Engine
  const speakVoice = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Interrupt old speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1.05;
      utterance.pitch = 1.1; // Slightly robotic/bright avatar voice footprint
      window.speechSynthesis.speak(utterance);
    }
  };

  // ML Tracker Engine (Face Bounding Box Assessment)
  const runDeepLearningTracker = () => {
    if (trackingIntervalRef.current) clearInterval(trackingIntervalRef.current);
    trackingIntervalRef.current = setInterval(async () => {
      if (videoRef.current && modelsLoaded) {
        const detection = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions());
        if (detection && detection.score > 0.6) {
          // Face found firmly in view looking forward
          setPostureStatus('good');
        } else {
          // Face missing, blocked, or sideways pitching violently
          setPostureStatus('warning');
        }
      }
    }, 700); // Poll every ~700ms for strict efficiency tracking instead of rendering heavy mesh
  };

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isProcessing]);

  const startInterview = async () => {
    try {
      // ONLY capture video stream for ML face tracking. 
      // Do not capture audio here, because it locks the hardware exclusively, causing SpeechRecognition to fail silently!
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      setPhase('interview');
      // Delay mounting stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          runDeepLearningTracker();
        }
        fetchLiveQuestion();
      }, 500);
    } catch (err) {
      console.error("Camera denied", err);
      alert("You must allow Camera access to start the live video interview!");
    }
  };

  const endInterview = async () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
    
    // Compile Metrics
    const evals = chatHistory.filter(m => m.type === 'evaluation');
    const totalScore = evals.reduce((acc, curr) => acc + (curr.score || 0), 0);
    const avgScore = evals.length > 0 ? Math.round((totalScore / (evals.length * 10)) * 100) : 0;
    
    try {
      if (auth.currentUser) {
         await fetch('http://localhost:5000/api/interview/live/save', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
             uid: auth.currentUser.uid,
             role: setupConfig.role,
             topic: setupConfig.topics,
             score: avgScore,
             totalQuestions: evals.length,
             overallFeedback: "Live Conversational Completion."
           })
         });
      }
    } catch(e) {
      console.error("Failed to save final data", e);
    }
    
    setTimeout(() => navigate('/feedback'), 1500);
  };

  const toggleMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Your browser does not support Speech-To-Text natively (Try Chrome edge/Safari)");
      return;
    }

    if (isRecordingMic) {
      recognitionRef.current?.stop();
      setIsRecordingMic(false);
    } else {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel(); // Stop AI interrupting you
      
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (event) => {
        let finalStr = "";
        let interimStr = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
             finalStr += event.results[i][0].transcript;
          } else {
             interimStr += event.results[i][0].transcript;
          }
        }
        
        if (finalStr) {
           setInputValue(prev => prev + (prev ? " " : "") + finalStr);
        }
        setInterimValue(interimStr);
      };
      
      recognition.onerror = (e) => {
        console.error("Speech Recognition Error", e);
        setIsRecordingMic(false);
      };
      
      recognition.onend = () => {
        setIsRecordingMic(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecordingMic(true);
    }
  };

  const fetchLiveQuestion = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('http://localhost:5000/api/interview/live/ask', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
            role: setupConfig.role,
            level: setupConfig.level,
            previousContext: chatHistory.length === 0 ? [{ type: 'system', text: `Topics to cover strictly: ${setupConfig.topics}` }] : chatHistory
         })
      });
      const data = await response.json();
      setChatHistory(prev => [...prev, { type: 'ai', text: data.question }]);
      setQuestionCount(prev => prev + 1);
      speakVoice(data.question);
    } catch (error) {
      console.error('Failed to grab question', error);
      const fallbackResponse = `Explain how you would approach ${setupConfig.topics} in a secure, scalable production environment.`;
      setChatHistory(prev => [...prev, { type: 'ai', text: fallbackResponse }]);
      speakVoice(fallbackResponse);
    } finally {
      setIsProcessing(false);
    }
  };

  const submitAnswer = async () => {
    const fullAns = inputValue + (interimValue ? (inputValue ? ' ' : '') + interimValue : '');
    if (!fullAns.trim()) return;
    if (isRecordingMic) toggleMic(); // Auto-stop listening when sending

    const answerStr = fullAns.trim();
    setInputValue('');
    setInterimValue('');
    setChatHistory(prev => [...prev, { type: 'human', text: answerStr }]);
    setIsProcessing(true);

    try {
      const lastAiQuestion = [...chatHistory].reverse().find(msg => msg.type === 'ai')?.text;
      const response = await fetch('http://localhost:5000/api/interview/live/evaluate', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ question: lastAiQuestion, userAnswer: answerStr })
      });
      
      const data = await response.json();
      const evalData = data.evaluation;
      
      setChatHistory(prev => [...prev, { 
         type: 'evaluation', 
         isCorrect: evalData.isCorrect, 
         text: evalData.feedback,
         score: evalData.score 
      }]);
      
      speakVoice(`That is ${evalData.isCorrect ? 'correct' : 'incorrect'}. ${evalData.feedback}`);

      if (questionCount >= maxQuestions) {
         setTimeout(() => endInterview(), 4000);
      } else {
         setTimeout(() => { fetchLiveQuestion(); }, 4000);
      }
    } catch (error) {
       console.error(error);
       setChatHistory(prev => [...prev, { type: 'evaluation', isCorrect: true, text: 'Evaluator bypassed (Network error), processing next question...', score: 5 }]);
       fetchLiveQuestion();
    }
  };

  // -----------------------------
  // RENDER: SETUP PHASE
  // -----------------------------
  if (phase === 'setup') {
    return (
      <div className="container flex-center" style={{ minHeight: '80vh' }}>
        <div className="glass-panel" style={{ padding: '40px', width: '100%', maxWidth: '600px' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '16px' }} className="flex-center">
            <Video size={36} color="var(--primary-accent)" style={{marginRight: '12px'}}/> 
            Live Interview Configuration
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px', textAlign: 'center' }}>
            The AI Agent will source actual recent questions across the web tailored precisely to your requirements. Hardware Mic/Camera must be authorized.
          </p>
          
          <div style={{ display: 'grid', gap: '20px', marginBottom: '40px' }}>
             <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-light)' }}>Job Role</label>
                <input type="text" value={setupConfig.role} onChange={e => setSetupConfig({...setupConfig, role: e.target.value})} className="form-input" />
             </div>
             <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-light)' }}>Interview Level</label>
                <select value={setupConfig.level} onChange={e => setSetupConfig({...setupConfig, level: e.target.value})} className="form-input">
                   <option>Fresher</option>
                   <option>Junior (1-2 Years)</option>
                   <option>Mid-Level</option>
                   <option>Senior / Staff</option>
                </select>
             </div>
             <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-light)' }}>Topics to Cover (e.g. Core Java, System Design, React)</label>
                <input type="text" value={setupConfig.topics} onChange={e => setSetupConfig({...setupConfig, topics: e.target.value})} className="form-input" />
             </div>
          </div>

          <button onClick={startInterview} disabled={!modelsLoaded} className="button-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
            {modelsLoaded ? <><Camera size={20} /> Grant Camera Access & Start</> : <span className="gradient-text">Syncing Neural Trackers...</span>}
          </button>
        </div>
      </div>
    );
  }

  // -----------------------------
  // RENDER: LIVE INTERVIEW PHASE
  // -----------------------------
  return (
    <div className="container" style={{ minHeight: '88vh', display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 2fr', gap: '24px', paddingBottom: '20px', paddingTop: '20px' }}>
      
      {/* LEFT PANEL: Media Feed & Trackers */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
         <div className="glass-panel" style={{ 
            padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative',
            border: `2px solid ${postureStatus === 'good' ? 'rgba(74, 222, 128, 0.4)' : 'rgba(244, 63, 94, 0.8)'}`,
            transition: '0.3s border-color'
         }}>
            <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', alignSelf: 'flex-start', fontSize: '1.1rem' }}>
              <Eye color={postureStatus === 'good' ? "#4ade80" : "#f43f5e"} size={20} /> Computer Vision Tracker
            </h3>
            
            {/* Live Status Overlay Label */}
            <div style={{ position: 'absolute', top: '16px', right: '16px', background: postureStatus === 'good' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(244, 63, 94, 0.2)', color: postureStatus === 'good' ? '#4ade80' : '#f43f5e', padding: '4px 12px', borderRadius: '16px', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px', zIndex: 10 }}>
               {postureStatus === 'good' ? <><CheckCircle size={14}/> Accurate Eye Contact</> : <><AlertTriangle size={14}/> Poor Eye Posture</>}
            </div>

            {/* Video Feed */}
            <div style={{ width: '100%', height: '240px', background: '#000', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
               <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} // Mirror video
               />
               {/* ML Bounds Indicator */}
               <div style={{ position: 'absolute', top: '20%', left: '20%', right: '20%', bottom: '20%', border: `1.5px dashed ${postureStatus === 'good' ? 'rgba(74,222,128,0.7)' : 'rgba(244,63,94,0.7)'}`, borderRadius: '4px', zIndex: 5, pointerEvents: 'none' }}></div>
            </div>
         </div>

         {/* AI Info Panel */}
         <div className="glass-panel" style={{ padding: '24px', flex: 1 }}>
            <h3 style={{ marginBottom: '16px', color: 'var(--text-light)' }}>AI Agent Status</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
               <div className={`ai-avatar ${isProcessing ? 'ai-pulsing' : 'ai-speaking'}`} style={{ width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <Bot color={isProcessing ? "#4ade80" : "#38bdf8"} size={32} />
               </div>
               <div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>Gemini-1.5-Flash Evaluator</div>
                  <div style={{ color: isProcessing ? '#4ade80' : 'var(--primary-accent)', fontWeight: 600 }}>{isProcessing ? 'Analyzing...' : 'Auditioning...'}</div>
               </div>
            </div>
            
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Role Profile Configured:</p>
            <ul style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
               <li><strong>Role:</strong> {setupConfig.role}</li>
               <li><strong>Level:</strong> {setupConfig.level}</li>
               <li><strong>Topics:</strong> {setupConfig.topics}</li>
            </ul>
         </div>
      </div>

      {/* RIGHT PANEL: Chat Feed & Speech Input */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
         
         <div className="flex-between" style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Interview Session</h2>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Question {questionCount} of {maxQuestions}</div>
         </div>

         {/* Conversation Feed */}
         <div className="glass-panel" style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
            {chatHistory.length === 0 && (
               <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>Connecting to Models...</div>
            )}

            {chatHistory.map((msg, idx) => {
               if (msg.type === 'ai') {
                  return (
                     <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', maxWidth: '85%' }}>
                        <div className="ai-avatar" style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '4px' }}>
                           <Bot color="#38bdf8" size={16} />
                        </div>
                        <div style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', padding: '16px', borderRadius: '12px', borderTopLeftRadius: '2px', lineHeight: 1.5, fontSize: '1.05rem' }}>
                           {msg.text}
                        </div>
                     </div>
                  );
               }
               if (msg.type === 'human') {
                  return (
                     <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', maxWidth: '85%', alignSelf: 'flex-end', flexDirection: 'row-reverse' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '4px', background: 'var(--primary-accent)' }}>
                           <User color="white" size={16} />
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '16px', borderRadius: '12px', borderTopRightRadius: '2px', lineHeight: 1.5 }}>
                           {msg.text}
                        </div>
                     </div>
                  );
               }
               if (msg.type === 'evaluation') {
                  return (
                     <div key={idx} style={{ alignSelf: 'center', maxWidth: '80%', padding: '12px 16px', borderRadius: '8px', background: msg.isCorrect ? 'rgba(74, 222, 128, 0.1)' : 'rgba(244, 63, 94, 0.1)', border: `1px solid ${msg.isCorrect ? 'rgba(74, 222, 128, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`, display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                        {msg.isCorrect ? <CheckCircle color="#4ade80" size={18} style={{marginTop: '2px'}} /> : <XCircle color="#f43f5e" size={18} style={{marginTop: '2px'}} />}
                        <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: msg.isCorrect ? '#4ade80' : '#f43f5e', marginBottom: '4px' }}>AI VERDICT (Score: {msg.score}/10)</div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>{msg.text}</div>
                        </div>
                     </div>
                  );
               }
               return null;
            })}

            {isProcessing && chatHistory.length > 0 && chatHistory[chatHistory.length - 1].type === 'human' && (
               <div style={{ alignSelf: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>Evaluating context parameters...</div>
            )}

            <div ref={chatEndRef} />
         </div>

         {/* Speech to Text Input Module */}
         <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <button 
               onClick={toggleMic}
               className={isRecordingMic ? "button-primary" : "button-outline"}
               style={{ 
                  borderRadius: '50%', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0,
                  background: isRecordingMic ? '#f43f5e' : '', borderColor: isRecordingMic ? '#f43f5e' : ''
               }}>
               {isRecordingMic ? <Mic size={24} color="white" /> : <MicOff size={24} color="var(--primary-accent)" />}
            </button>
            <div style={{ flex: 1 }}>
               <textarea 
                  placeholder={isRecordingMic ? "Listening to your voice... Speak now!" : "Click mic to speak out loud, or type here if you prefer..."}
                  value={inputValue + (interimValue ? (inputValue ? ' ' : '') + interimValue : '')}
                  onChange={e => setInputValue(e.target.value)}
                  disabled={isProcessing}
                  style={{
                     width: '100%', padding: '12px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)',
                     border: '1px solid var(--glass-border)', color: 'white', resize: 'none', height: '56px',
                     fontFamily: 'inherit', fontSize: '1rem', outline: 'none', display: 'block'
                  }}
               />
            </div>
            <button 
               onClick={submitAnswer}
               disabled={isProcessing || !(inputValue + interimValue).trim()}
               className="button-primary" 
               style={{ 
                  width: '56px', height: '56px', display: 'flex', padding: 0, alignItems: 'center', justifyContent: 'center', borderRadius: '12px', flexShrink: 0 
               }}>
               <Send size={24} />
            </button>
         </div>

      </div>

    </div>
  );
}
