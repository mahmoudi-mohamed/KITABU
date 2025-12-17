import React, { useEffect, useRef } from 'react';

interface BackgroundMusicProps {
  shouldPlay: boolean;
  isMuted: boolean;
  volume: number;
}

const BackgroundMusic: React.FC<BackgroundMusicProps> = ({ shouldPlay, isMuted, volume }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.loop = true;

    const tryToPlay = () => {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.log("Autoplay blocked. Waiting for interaction.");
          // Add a one-time listener to the document to unlock audio on first click/tap
          const unlock = () => {
            if (shouldPlay && !isMuted) {
               audio.play().catch(e => console.error("Unlock failed", e));
            }
            document.removeEventListener('click', unlock);
            document.removeEventListener('touchstart', unlock);
          };
          document.addEventListener('click', unlock);
          document.addEventListener('touchstart', unlock);
        });
      }
    };

    if (shouldPlay) {
      if (isMuted) {
        audio.pause();
      } else {
        tryToPlay();
      }
    } else {
      audio.pause();
      audio.currentTime = 0; // Reset track when leaving the authorized views
    }

    return () => {
      // Cleanup happens naturally via effect dependencies
    };
  }, [shouldPlay, isMuted, volume]);

  return (
    <audio ref={audioRef} preload="auto">
      <source src="https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3" type="audio/mpeg" />
    </audio>
  );
};

export default BackgroundMusic;