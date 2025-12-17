import React, { useEffect, useRef, useState } from 'react';
import { X, Mic, MicOff } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface LiveAudioOrbProps {
  onClose: () => void;
}

const LiveAudioOrb: React.FC<LiveAudioOrbProps> = ({ onClose }) => {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error' | 'disconnected'>('connecting');
  const [isMicOn, setIsMicOn] = useState(true);
  const [volumeLevel, setVolumeLevel] = useState(0); // 0 to 1 for visual scaling

  // Refs for audio handling to avoid re-renders
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    let isMounted = true;

    const startSession = async () => {
      try {
        const apiKey = process.env.API_KEY;
        if (!apiKey) throw new Error("API Key missing");

        const ai = new GoogleGenAI({ apiKey });
        
        // Initialize Audio Contexts
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass({ sampleRate: 24000 }); // Output rate
        audioContextRef.current = ctx;

        // Input stream (Mic)
        const stream = await navigator.mediaDevices.getUserMedia({ audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          autoGainControl: true,
          noiseSuppression: true
        }});
        mediaStreamRef.current = stream;

        // Connect to Gemini Live
        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          callbacks: {
            onopen: () => {
              if (isMounted) setStatus('connected');
              
              // Setup Audio Input Processing
              const inputCtx = new AudioContextClass({ sampleRate: 16000 });
              const source = inputCtx.createMediaStreamSource(stream);
              const processor = inputCtx.createScriptProcessor(4096, 1, 1);
              
              processor.onaudioprocess = (e) => {
                if (!isMicOn) return; // Mute logic
                
                const inputData = e.inputBuffer.getChannelData(0);
                
                // Calculate volume for visualizer
                let sum = 0;
                for (let i = 0; i < inputData.length; i++) {
                    sum += inputData[i] * inputData[i];
                }
                const rms = Math.sqrt(sum / inputData.length);
                if (isMounted) setVolumeLevel(Math.min(rms * 5, 1)); // Scale up a bit

                // Send to Gemini
                const pcmData = float32ToInt16(inputData);
                const base64Data = arrayBufferToBase64(pcmData.buffer);
                
                sessionPromise.then((session) => {
                  session.sendRealtimeInput({
                    media: {
                      mimeType: 'audio/pcm;rate=16000',
                      data: base64Data
                    }
                  });
                });
              };

              source.connect(processor);
              processor.connect(inputCtx.destination);
              
              inputSourceRef.current = source;
              processorRef.current = processor;
            },
            onmessage: async (message: LiveServerMessage) => {
              // Handle Audio Output from Gemini
              const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              
              if (audioData && audioContextRef.current) {
                // Visual feedback for AI speaking
                if (isMounted) setVolumeLevel(0.5 + Math.random() * 0.3);

                const audioBuffer = await decodeAudioData(audioData, audioContextRef.current);
                
                const source = audioContextRef.current.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioContextRef.current.destination);
                
                // Schedule playback
                const currentTime = audioContextRef.current.currentTime;
                if (nextStartTimeRef.current < currentTime) {
                  nextStartTimeRef.current = currentTime;
                }
                
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                
                sourcesRef.current.add(source);
                source.onended = () => {
                  sourcesRef.current.delete(source);
                  if (sourcesRef.current.size === 0 && isMounted) {
                     setVolumeLevel(0); // Reset visualizer
                  }
                };
              }

              // Handle interruption
              if (message.serverContent?.interrupted) {
                 sourcesRef.current.forEach(s => s.stop());
                 sourcesRef.current.clear();
                 nextStartTimeRef.current = 0;
              }
            },
            onclose: () => {
              if (isMounted) setStatus('disconnected');
            },
            onerror: (err) => {
              console.error("Gemini Live Error:", err);
              if (isMounted) setStatus('error');
            }
          },
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
            },
            systemInstruction: "You are Rafiki, a Socratic AI tutor. Do NOT give direct answers. Instead, guide the student by asking ONE simple, probing question at a time to gauge their knowledge. Always finish every response with a question. Be engaging, friendly, and patient.",
          }
        });
        
        sessionPromiseRef.current = sessionPromise;
      } catch (err) {
        console.error("Setup failed", err);
        setStatus('error');
      }
    };

    startSession();

    return () => {
      isMounted = false;
      // Cleanup
      sessionPromiseRef.current?.then(session => session.close());
      mediaStreamRef.current?.getTracks().forEach(track => track.stop());
      processorRef.current?.disconnect();
      inputSourceRef.current?.disconnect();
      audioContextRef.current?.close();
      sourcesRef.current.forEach(s => s.stop());
    };
  }, []); // Run once on mount

  // --- Helper Functions ---

  const float32ToInt16 = (float32Array: Float32Array) => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array;
  };

  const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (base64String: string, ctx: AudioContext) => {
    const binaryString = atob(base64String);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const arrayBuffer = bytes.buffer;
    
    // Convert raw PCM to AudioBuffer
    // Gemini sends 24kHz, 1 channel, 16-bit PCM (usually)
    // We need to manually construct the buffer because decodeAudioData expects file headers (wav/mp3)
    const int16 = new Int16Array(arrayBuffer);
    const float32 = new Float32Array(int16.length);
    for(let i=0; i<int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
    }

    const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
    audioBuffer.getChannelData(0).set(float32);
    return audioBuffer;
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="absolute inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-500"
      onClick={handleBackdropClick}
    >
      <div className="relative w-64 h-64 flex items-center justify-center">
        {/* Close Button - Top Right of the Orb Container area */}
        <button 
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all z-20 backdrop-blur-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Status Text */}
        <div className="absolute -top-4 w-full text-center z-20">
            <span className={`text-xs font-medium tracking-widest uppercase ${
                status === 'connected' ? 'text-emerald-400' : 
                status === 'error' ? 'text-red-400' : 'text-blue-300 animate-pulse'
            }`}>
                {status === 'connected' ? 'Listening' : status}
            </span>
        </div>

        {/* The Orb */}
        <div className="relative flex items-center justify-center">
            {/* Outer Glow 1 */}
            <div 
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 blur-2xl opacity-60 transition-all duration-100 ease-out"
                style={{ transform: `scale(${1 + volumeLevel * 1.5})` }}
            ></div>
            
            {/* Outer Glow 2 */}
            <div 
                className="absolute inset-0 rounded-full bg-cyan-400 blur-xl opacity-40 transition-all duration-150 ease-out"
                style={{ transform: `scale(${1 + volumeLevel * 0.8})` }}
            ></div>

            {/* Core Orb */}
            <div 
                className={`
                    w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
                    shadow-[0_0_50px_rgba(139,92,246,0.5)] border border-white/20
                    flex items-center justify-center z-10 transition-transform duration-100 relative overflow-hidden
                    ${status === 'connecting' ? 'animate-pulse' : ''}
                `}
                style={{ transform: `scale(${1 + volumeLevel * 0.2})` }}
            >
                {/* Shine effect */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-full"></div>
                
                {/* Icon inside orb */}
                {isMicOn ? (
                    <Mic className="w-8 h-8 text-white drop-shadow-md" />
                ) : (
                    <MicOff className="w-8 h-8 text-white/50 drop-shadow-md" />
                )}
            </div>
        </div>

        {/* Mic Toggle Control (Optional, visible below orb) */}
        <div className="absolute -bottom-16 flex gap-4">
             <button 
                onClick={() => setIsMicOn(!isMicOn)}
                className={`p-4 rounded-full transition-all ${
                    isMicOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500/80 text-white'
                }`}
             >
                {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
             </button>
        </div>

      </div>
    </div>
  );
};

export default LiveAudioOrb;