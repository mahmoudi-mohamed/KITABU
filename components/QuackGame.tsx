
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Mic, Settings, RotateCcw, Volume2, Trophy, ChevronDown, ChevronUp, Clock, AlertCircle } from 'lucide-react';

interface QuackGameProps {
  onBack: () => void;
  onAddPoints: (points: number) => void;
}

const GAME_QUESTIONS = [
    { q: "12 x 12 = ?", options: ["144", "124", "148"], a: "144" },
    { q: "Capital of Kenya?", options: ["Mombasa", "Kisumu", "Nairobi"], a: "Nairobi" },
    { q: "H2O is?", options: ["Hydrogen", "Water", "Helium"], a: "Water" },
    { q: "Opposite of 'Happy'?", options: ["Sad", "Joyful", "Glad"], a: "Sad" },
    { q: "50% of 200?", options: ["50", "100", "150"], a: "100" },
    { q: "Planets in solar system?", options: ["7", "8", "9"], a: "8" },
    { q: "Past tense of 'Run'?", options: ["Running", "Ran", "Runned"], a: "Ran" },
    { q: "3 squared (3²)?", options: ["6", "9", "33"], a: "9" },
    { q: "Photosynthesis needs?", options: ["Moonlight", "Sunlight", "Fire"], a: "Sunlight" },
    { q: "Verb in 'I run fast'?", options: ["I", "Run", "Fast"], a: "Run" },
    { q: "7 x 8 = ?", options: ["54", "56", "58"], a: "56" },
    { q: "Freezing point of water?", options: ["0°C", "100°C", "-10°C"], a: "0°C" },
    { q: "Continent Kenya is in?", options: ["Asia", "Africa", "Europe"], a: "Africa" },
    { q: "How many legs has a spider?", options: ["6", "8", "10"], a: "8" },
    { q: "Color of chlorophyll?", options: ["Red", "Green", "Blue"], a: "Green" },
];

const QuackGame: React.FC<QuackGameProps> = ({ onBack, onAddPoints }) => {
  // Game State (UI)
  const [gameState, setGameState] = useState<'start' | 'playing' | 'quiz' | 'gameover'>('start');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [micPermission, setMicPermission] = useState(false);
  const [sensitivity, setSensitivity] = useState(20); 
  const [currentVolume, setCurrentVolume] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  
  // Use ref for score to ensure game loop always has fresh value
  const scoreRef = useRef(0);
  
  // Quiz State
  const [livesUsed, setLivesUsed] = useState(0);
  const [quizState, setQuizState] = useState<{
      question: string;
      options: string[];
      answer: string;
      timeLeft: number;
      totalTime: number;
  } | null>(null);

  // Canvas & Audio Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const timerRef = useRef<any>(null);

  // Game Logic Refs (Mutable state for game loop)
  const gameRef = useRef({
    chickenY: 300,
    velocity: 0,
    gravity: 0.6,
    jumpStrength: 15,
    obstacles: [] as { x: number, y: number, w: number, h: number, type: 'fire' | 'arrow' }[],
    frame: 0,
    speed: 6,
    isBurnt: false,
    difficultyMultiplier: 1,
    isPaused: false
  });

  // --- Audio Setup ---
  const initAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      
      analyser.fftSize = 256;
      source.connect(analyser);
      
      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
      setMicPermission(true);
      startGame();
    } catch (err) {
      console.error("Mic access denied", err);
      alert("Microphone access is needed to play Quack!");
    }
  };

  // --- Game Functions ---
  const startGame = () => {
    setGameState('playing');
    setScore(0);
    scoreRef.current = 0;
    setLivesUsed(0);
    gameRef.current = {
      chickenY: 300,
      velocity: 0,
      gravity: 0.6,
      jumpStrength: 15,
      obstacles: [],
      frame: 0,
      speed: 6,
      isBurnt: false,
      difficultyMultiplier: 1,
      isPaused: false
    };
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    loop();
  };

  const handleCollision = (obstacleIndex: number) => {
      // Pause game loop
      gameRef.current.isPaused = true;
      
      if (livesUsed >= 2) {
          // 3rd hit = Immediate Death
          gameRef.current.isBurnt = true;
          endGame();
      } else {
          // Trigger Quiz
          // Remove the obstacle we hit so we don't die instantly upon resume
          gameRef.current.obstacles.splice(obstacleIndex, 1);
          
          startQuiz();
      }
  };

  const startQuiz = () => {
      const randomQ = GAME_QUESTIONS[Math.floor(Math.random() * GAME_QUESTIONS.length)];
      // Shuffle options
      const shuffledOptions = [...randomQ.options].sort(() => Math.random() - 0.5);
      
      const timeLimit = livesUsed === 0 ? 5 : 3; // 5s for first hit, 3s for second

      setQuizState({
          question: randomQ.q,
          options: shuffledOptions,
          answer: randomQ.a,
          timeLeft: timeLimit,
          totalTime: timeLimit
      });
      setGameState('quiz');
  };

  const handleQuizAnswer = (selectedOption: string) => {
      if (!quizState) return;
      
      if (selectedOption === quizState.answer) {
          // Correct! Resume Game
          setLivesUsed(prev => prev + 1);
          setQuizState(null);
          setGameState('playing');
          gameRef.current.isPaused = false;
          // Small upward bump to ensure safety
          gameRef.current.velocity = -5;
          loop();
      } else {
          // Wrong! Roast
          gameRef.current.isBurnt = true;
          setQuizState(null);
          endGame();
      }
  };

  // Quiz Timer Effect
  useEffect(() => {
      if (gameState === 'quiz' && quizState) {
          timerRef.current = setInterval(() => {
              setQuizState(prev => {
                  if (!prev) return null;
                  if (prev.timeLeft <= 0) {
                      // Time's up!
                      clearInterval(timerRef.current!);
                      gameRef.current.isBurnt = true;
                      endGame();
                      return null;
                  }
                  return { ...prev, timeLeft: prev.timeLeft - 0.1 };
              });
          }, 100);
      }
      return () => {
          if (timerRef.current) clearInterval(timerRef.current);
      };
  }, [gameState]);


  const loop = () => {
    // If paused for quiz or game over, stop loop
    if (gameRef.current.isPaused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Audio Processing
    let jumpFactor = 0;
    if (analyserRef.current && dataArrayRef.current) {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        const average = dataArrayRef.current.reduce((a, b) => a + b, 0) / dataArrayRef.current.length;
        setCurrentVolume(average);

        const threshold = sensitivity * 1.5; 
        
        if (average > threshold) {
             const force = Math.min((average - threshold) / 5, 2.5); 
             jumpFactor = force;
        }
    }

    // 2. Physics Update
    const state = gameRef.current;
    
    // Jump logic
    if (jumpFactor > 0) {
        state.velocity = -1 * (state.jumpStrength * (0.5 + (jumpFactor * 0.5)));
    }

    state.velocity += state.gravity;
    state.chickenY += state.velocity;

    // Ground Collision
    const groundLevel = canvas.height - 50;
    if (state.chickenY > groundLevel - 40) {
        state.chickenY = groundLevel - 40;
        state.velocity = 0;
    }
    // Ceiling Collision
    if (state.chickenY < 0) {
        state.chickenY = 0;
        state.velocity = 0;
    }

    // Difficulty Progression
    // Increase difficulty every 50 points (10 obstacles)
    state.difficultyMultiplier = 1 + (scoreRef.current / 50); 
    const currentSpeed = Math.min(6 + (state.difficultyMultiplier * 1.5), 15); // Cap speed at 15
    state.speed = currentSpeed;

    // Spawn Logic
    state.frame++;
    // Spawn rate gets faster as difficulty increases (Minimum 40 frames gap)
    const spawnRate = Math.max(40, Math.floor(120 / state.difficultyMultiplier));

    if (state.frame % spawnRate === 0) { 
        const isAir = scoreRef.current >= 25 && Math.random() > 0.6; // Start air obstacles after 25 points
        
        state.obstacles.push({
            x: canvas.width,
            y: isAir ? groundLevel - 150 - (Math.random() * 50) : groundLevel - 50, // Air or Ground
            w: 40,
            h: 50,
            type: isAir ? 'arrow' : 'fire'
        });
    }

    // Update Obstacles & Score
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
        const obs = state.obstacles[i];
        obs.x -= state.speed;

        // Collision Detection
        const chickenHitbox = { x: 70 - 15, y: state.chickenY + 10, w: 30, h: 30 }; 
        const obsHitbox = { x: obs.x + 10, y: obs.y + 10, w: obs.w - 20, h: obs.h - 10 };

        if (
            chickenHitbox.x < obsHitbox.x + obsHitbox.w &&
            chickenHitbox.x + chickenHitbox.w > obsHitbox.x &&
            chickenHitbox.y < obsHitbox.y + obsHitbox.h &&
            chickenHitbox.y + chickenHitbox.h > obsHitbox.y
        ) {
            handleCollision(i);
            return; 
        }

        // Remove off-screen
        if (obs.x + obs.w < 0) {
            state.obstacles.splice(i, 1);
            scoreRef.current += 5;
            setScore(scoreRef.current);
        }
    }

    // 3. Render
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#87CEEB");
    gradient.addColorStop(1, "#E0F7FA");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(0, groundLevel, canvas.width, 50);
    ctx.fillStyle = "#22C55E";
    ctx.fillRect(0, groundLevel, canvas.width, 10);

    // Draw Obstacles
    ctx.font = "40px serif";
    ctx.textAlign = "center";
    state.obstacles.forEach(obs => {
        if (obs.type === 'arrow') {
             ctx.save();
             ctx.translate(obs.x + 20, obs.y + 25);
             ctx.scale(-1, 1); // Arrow faces left
             ctx.fillText("🏹", 0, 15);
             ctx.restore();
        } else {
             ctx.fillText("🔥", obs.x + 20, obs.y + 40);
        }
    });

    // Draw Chicken
    ctx.font = "40px serif";
    ctx.save();
    ctx.translate(70, state.chickenY + 20); // Move context to chicken center
    
    // FLIP CHICKEN TO FACE RIGHT
    ctx.scale(-1, 1); 

    if (state.isBurnt) {
        ctx.fillText("🍗", 0, 20);
    } else {
        // Rotation logic needs to be inverted because of the scale(-1, 1) flip
        // Velocity > 0 (falling) should rotate nose down (clockwise visually)
        // With scale(-1, 1), normal rotation is inverted.
        const rotation = Math.min(Math.max(state.velocity * 0.05, -0.3), 0.3);
        ctx.rotate(-rotation); // Invert rotation to look correct
        ctx.fillText("🐔", 0, 15); 
    }
    ctx.restore();
    
    // Minimalist "Voice Force" ring (only when jumping)
    if (jumpFactor > 0) {
        ctx.beginPath();
        ctx.arc(70, state.chickenY + 35, 20 + jumpFactor * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(jumpFactor, 0.6)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    requestRef.current = requestAnimationFrame(loop);
  };

  const endGame = () => {
    setGameState('gameover');
    setHighScore(prev => Math.max(prev, scoreRef.current));
    onAddPoints(scoreRef.current); // Add accumulated points to global leaderboard
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Draw explosion on last frame
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.font = "60px serif";
            ctx.fillText("💥", 70, gameRef.current.chickenY + 40);
        }
    }
  };

  useEffect(() => {
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        if (audioContextRef.current) audioContextRef.current.close();
        if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center font-sans">
      
      {/* Minimalist Game Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
        <button onClick={onBack} className="p-2 bg-black/20 text-white rounded-full hover:bg-black/40 backdrop-blur-md">
            <ArrowLeft className="w-6 h-6" />
        </button>
        {gameState !== 'playing' && gameState !== 'quiz' && (
             <div className="bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full font-bold flex items-center gap-2 text-sm shadow-sm">
                <Trophy className="w-3.5 h-3.5 text-yellow-500" />
                <span>Best: {Math.max(score, highScore)}</span>
            </div>
        )}
      </div>

      {/* Canvas Layer */}
      <canvas 
        ref={canvasRef} 
        width={window.innerWidth > 600 ? 600 : window.innerWidth} 
        height={window.innerHeight}
        className="bg-sky-300 shadow-2xl max-w-full"
      />

      {/* Start Screen */}
      {gameState === 'start' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20">
            <div className="bg-white p-8 rounded-[2rem] max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95 relative mx-4">
                <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg relative -mt-12">
                    <span className="text-4xl">🐔</span>
                </div>
                <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Quack!</h1>
                <p className="text-gray-500 text-sm mb-6 font-medium">
                    Scream to jump! 🎤
                </p>

                <button 
                    onClick={initAudio}
                    className="w-full py-4 bg-black text-white font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2 mb-4"
                >
                    <Mic className="w-5 h-5" />
                    Play Now
                </button>

                {/* Collapsible Settings */}
                <div className="bg-gray-50 rounded-2xl overflow-hidden transition-all">
                    <button 
                        onClick={() => setShowSettings(!showSettings)}
                        className="w-full p-3 flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider hover:bg-gray-100"
                    >
                        <div className="flex items-center gap-2">
                             <Settings className="w-3.5 h-3.5" /> Mic Settings
                        </div>
                        {showSettings ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    
                    {showSettings && (
                        <div className="p-4 pt-0 border-t border-gray-100">
                             <div className="flex items-center justify-between mb-2 mt-3">
                                <span className="text-xs font-medium text-gray-600">Sensitivity</span>
                                <span className="text-xs font-bold text-blue-600">{sensitivity}</span>
                            </div>
                            <input 
                                type="range" 
                                min="5" 
                                max="50" 
                                step="1"
                                value={sensitivity}
                                onChange={(e) => setSensitivity(Number(e.target.value))}
                                className="w-full accent-blue-600 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="mt-3 flex items-center gap-2">
                                <Volume2 className="w-3 h-3 text-gray-400" />
                                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-green-500 transition-all duration-75"
                                        style={{ width: `${Math.min(currentVolume, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* QUIZ MODAL */}
      {gameState === 'quiz' && quizState && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-30 animate-in fade-in duration-200">
              <div className="bg-white rounded-[2rem] p-6 max-w-xs w-full shadow-2xl animate-in zoom-in-95 border-4 border-orange-400 relative overflow-hidden">
                  
                  {/* Timer Bar */}
                  <div className="absolute top-0 left-0 w-full h-2 bg-gray-200">
                      <div 
                        className={`h-full transition-all duration-100 linear ${quizState.timeLeft < 2 ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${(quizState.timeLeft / quizState.totalTime) * 100}%` }}
                      ></div>
                  </div>

                  <div className="text-center mt-4">
                       <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold mb-3 uppercase tracking-wider animate-pulse">
                          <AlertCircle className="w-3 h-3" />
                          {livesUsed === 0 ? "Second Chance!" : "Last Chance!"}
                       </div>
                       
                       <h3 className="text-2xl font-black text-gray-900 mb-6 leading-tight">
                           {quizState.question}
                       </h3>
                       
                       <div className="grid gap-3">
                           {quizState.options.map((option, idx) => (
                               <button 
                                key={idx}
                                onClick={() => handleQuizAnswer(option)}
                                className="w-full py-3.5 bg-gray-50 hover:bg-blue-600 hover:text-white border-2 border-gray-200 hover:border-blue-600 text-gray-800 font-bold rounded-xl transition-all active:scale-95"
                               >
                                   {option}
                               </button>
                           ))}
                       </div>
                       
                       <div className="mt-4 flex items-center justify-center gap-1 text-gray-400 text-xs font-mono">
                           <Clock className="w-3 h-3" />
                           <span>{Math.max(0, quizState.timeLeft).toFixed(1)}s remaining</span>
                       </div>
                  </div>
              </div>
          </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-20">
            <div className="bg-white p-8 rounded-[2rem] max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95 mx-4">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <span className="text-4xl">🍗</span>
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">You got roasted!</h2>
                
                <div className="my-6">
                    <p className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-1">Total Score</p>
                    <p className="text-5xl font-black text-orange-500">{score}</p>
                    <p className="text-xs text-gray-400 mt-2 font-medium">You survived {score / 5} obstacles</p>
                </div>

                <button 
                    onClick={startGame}
                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                    <RotateCcw className="w-5 h-5" />
                    Try Again
                </button>
            </div>
        </div>
      )}

      {/* In-Game Minimalist HUD */}
      {(gameState === 'playing' || gameState === 'quiz') && (
        <>
            <div className="absolute top-16 text-white text-6xl font-black drop-shadow-lg z-10 pointer-events-none select-none" style={{ textShadow: '0 4px 10px rgba(0,0,0,0.3)' }}>
                {score}
            </div>
            {livesUsed > 0 && (
                 <div className="absolute top-32 flex gap-1 justify-center w-full z-10">
                    <div className="w-3 h-3 rounded-full bg-red-500 border-2 border-white shadow-sm"></div>
                    {livesUsed === 1 && <div className="w-3 h-3 rounded-full bg-gray-400/50 border-2 border-white/50"></div>}
                 </div>
            )}
        </>
      )}

    </div>
  );
};

export default QuackGame;
