import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Preloader({ onComplete, onFinish }) {
  const text = 'SevaDesk';
  const triggerFinish = onComplete || onFinish;

  const [displayedText, setDisplayedText] = useState('');
  const [showLogo, setShowLogo] = useState(false);

  useEffect(() => {
    let index = 0;

    const typing = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(typing);

        setTimeout(() => {
          setShowLogo(true);

          setTimeout(() => {
            if (triggerFinish) triggerFinish();
          }, 1000);
        }, 500);
      }
    }, 120);

    return () => clearInterval(typing);
  }, [triggerFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white dark:bg-slate-950 overflow-hidden select-none"
    >
      {/* Ambient background glows for rich aesthetics */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-gradient-to-br from-brand-400 to-transparent blur-[80px] dark:from-brand-500/10 opacity-30" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-tl from-sky-400 to-transparent blur-[100px] dark:from-sky-500/10 opacity-30" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center">
        {!showLogo ? (
          <motion.h1 
            initial={{ opacity: 0.9 }}
            className="text-4xl sm:text-5xl font-extrabold tracking-[0.22em] mr-[-0.22em] text-brand-500 dark:text-brand-400 uppercase select-none"
          >
            {displayedText}
            <span className="text-brand-500 animate-pulse font-normal ml-1">|</span>
          </motion.h1>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-5"
          >
            {/* Ambient Pulse Glow behind Logo */}
            <div className="relative">
              <div className="absolute inset-0 -m-5 rounded-full bg-gradient-to-tr from-brand-500 via-sky-400 to-sky-300 blur-xl dark:from-brand-500/30 opacity-80 animate-pulse" />
              <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-premium">
                <img
                  src="/logo1.png"
                  alt="SevaDesk"
                  className="h-24 w-auto object-contain select-none dark:brightness-110"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-brand-500 to-brand-600 bg-clip-text text-transparent filter drop-shadow-sm uppercase">
                SevaDesk
              </h1>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase mt-0.5">
                CRM Portal
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
