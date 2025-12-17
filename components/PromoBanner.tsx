
import React from 'react';

const PromoBanner: React.FC = () => {
  const whatsappLink = "https://wa.me/254716175485";

  return (
    <div className="px-4 mt-1 mb-2">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-xl shadow-purple-200">
        
        {/* Subtle decorative elements */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-pink-500 opacity-10 rounded-full blur-2xl"></div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

        <div className="flex flex-row items-center justify-between px-5 py-4 relative z-10">
          
          {/* Left Side: Creative Playful Frame */}
          <div className="w-[35%] flex justify-center items-center relative">
             {/* Backing decorative blobs */}
             <div className="absolute w-20 h-20 bg-yellow-400/30 rounded-full blur-xl -left-2 top-0 animate-pulse"></div>
             <div className="absolute w-16 h-16 bg-blue-400/30 rounded-full blur-xl right-0 bottom-0"></div>
             
             {/* The "Playful" Blob Frame */}
             <div 
                className="relative w-20 h-20 bg-white/20 backdrop-blur-sm shadow-lg border-2 border-white/40 overflow-hidden flex items-center justify-center transition-transform hover:scale-105 duration-300"
                style={{ borderRadius: '46% 54% 39% 61% / 55% 36% 64% 45%' }}
             >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <img 
                  src="https://cdn-icons-png.flaticon.com/512/3426/3426653.png" 
                  alt="Student doing homework"
                  className="object-cover w-full h-full scale-110 drop-shadow-md"
                  onError={(e) => {
                    // Fallback
                    (e.target as HTMLImageElement).src = "https://cdn-icons-png.flaticon.com/512/3426/3426653.png"; 
                  }}
                />
             </div>
          </div>

          {/* Right Side: Text & Button */}
          <div className="flex-1 pl-4 flex flex-col items-center text-center">
            <h2 className="text-lg font-extrabold leading-tight mb-1 drop-shadow-sm font-sans">
              Homework is <span className="text-yellow-300">Fun!</span>
            </h2>
            <p className="text-xs font-medium text-purple-100 mb-2 opacity-90">
              Get help instantly with Kitabu AI
            </p>

            <a 
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-xl py-2 px-3 shadow-md flex flex-col items-center justify-center transition-transform active:scale-95 border-b-4 border-[#15803d] group"
            >
              <span className="text-[10px] font-bold uppercase tracking-wide opacity-90 group-hover:opacity-100">WhatsApp Tutor</span>
              <span className="text-sm font-black leading-none mt-0.5 tracking-wide">+254 716 175 485</span>
            </a>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PromoBanner;
