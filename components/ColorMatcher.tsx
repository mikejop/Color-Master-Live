import React, { useState, useEffect } from 'react';

const ColorMatcher: React.FC = () => {
  const [targetColor, setTargetColor] = useState({ r: 100, g: 100, b: 100 });
  const [userColor, setUserColor] = useState({ r: 128, g: 128, b: 128 });
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);

  const generateTarget = () => {
    setTargetColor({
      r: Math.floor(Math.random() * 200) + 20, // Avoid pure black/white
      g: Math.floor(Math.random() * 200) + 20,
      b: Math.floor(Math.random() * 200) + 20,
    });
    setRevealed(false);
    setUserColor({ r: 128, g: 128, b: 128 });
    setScore(0);
  };

  useEffect(() => {
    generateTarget();
  }, []);

  const calculateScore = () => {
    const rDiff = Math.abs(targetColor.r - userColor.r);
    const gDiff = Math.abs(targetColor.g - userColor.g);
    const bDiff = Math.abs(targetColor.b - userColor.b);
    
    // Max difference per channel is 255. Total max is 765.
    const totalDiff = rDiff + gDiff + bDiff;
    const accuracy = Math.max(0, 100 - (totalDiff / 3)); // Approximate percentage
    setScore(Math.round(accuracy));
    setRevealed(true);
  };

  const handleSliderChange = (channel: 'r' | 'g' | 'b', val: number) => {
    if (revealed) return;
    setUserColor(prev => ({ ...prev, [channel]: val }));
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-xl">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
            Desafio de Matching
        </h3>
        <button 
            onClick={generateTarget}
            className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded transition-colors text-gray-300"
        >
            Nova Cor
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 h-48 mb-6">
        <div 
            className="rounded-lg shadow-inner flex items-center justify-center text-gray-400 text-sm font-semibold relative overflow-hidden group"
            style={{ backgroundColor: `rgb(${targetColor.r}, ${targetColor.g}, ${targetColor.b})` }}
        >
            <span className="bg-black/50 px-2 py-1 rounded backdrop-blur-sm z-10">Referência</span>
            {revealed && (
                 <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xs">
                    R:{targetColor.r} G:{targetColor.g} B:{targetColor.b}
                </div>
            )}
        </div>
        <div 
            className="rounded-lg shadow-inner flex items-center justify-center text-gray-400 text-sm font-semibold border-2 border-dashed border-gray-600"
            style={{ backgroundColor: `rgb(${userColor.r}, ${userColor.g}, ${userColor.b})` }}
        >
            <span className="bg-black/50 px-2 py-1 rounded backdrop-blur-sm">Seu Grade</span>
        </div>
      </div>

      <div className="space-y-4">
        {['r', 'g', 'b'].map((channel) => (
            <div key={channel} className="flex items-center gap-4">
                <span className={`uppercase font-bold w-4 ${
                    channel === 'r' ? 'text-red-500' : channel === 'g' ? 'text-green-500' : 'text-blue-500'
                }`}>{channel}</span>
                <input 
                    type="range" min="0" max="255"
                    value={userColor[channel as keyof typeof userColor]}
                    onChange={(e) => handleSliderChange(channel as any, Number(e.target.value))}
                    disabled={revealed}
                    className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer ${
                        channel === 'r' ? 'bg-red-900/50 accent-red-500' : channel === 'g' ? 'bg-green-900/50 accent-green-500' : 'bg-blue-900/50 accent-blue-500'
                    }`}
                />
                <span className="w-8 text-right text-gray-400 font-mono text-sm">
                    {userColor[channel as keyof typeof userColor]}
                </span>
            </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between">
          {!revealed ? (
            <button 
                onClick={calculateScore}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-indigo-900/20"
            >
                Verificar Matching
            </button>
          ) : (
            <div className="w-full text-center animate-fade-in">
                <p className="text-gray-400 text-sm uppercase tracking-wider mb-1">Precisão</p>
                <div className="text-4xl font-black text-white mb-2">{score}%</div>
                <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-1000 ${score > 90 ? 'bg-green-500' : score > 70 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                        style={{ width: `${score}%` }}
                    ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    {score > 90 ? "Excelente! Olho calibrado." : score > 70 ? "Bom trabalho, ajuste fino necessário." : "Precisa treinar mais o olhar."}
                </p>
            </div>
          )}
      </div>
    </div>
  );
};

export default ColorMatcher;
