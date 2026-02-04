import React, { useState } from 'react';

const MoodBuilder: React.FC = () => {
  const [baseHue, setBaseHue] = useState(0);

  // Calculate Opponent/Complementary color (180 deg shift)
  const opponentHue = (baseHue + 180) % 360;
  
  // Calculate Split Complements for diversity
  const split1 = (baseHue + 150) % 360;
  const split2 = (baseHue + 210) % 360;

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-xl">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-500"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m12 12 4 4"/><path d="M12 12v-8"/><path d="M12 12H4"/></svg>
        Gerador de Contraste Oponente
      </h3>
      <p className="text-sm text-gray-400 mb-6">
        Baseado na Teoria Oponente (Malacara, Cap. 1). Use isso para separar o protagonista (Skin Tone) do fundo (Teal/Blue, etc).
      </p>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-300 mb-2">Matiz Principal (Protagonista)</label>
        <input 
            type="range" min="0" max="360" value={baseHue} 
            onChange={(e) => setBaseHue(Number(e.target.value))}
            className="w-full h-3 rounded-lg appearance-none cursor-pointer"
            style={{
                background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)'
            }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Visualizer */}
        <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden relative shadow-2xl flex items-center justify-center">
            {/* Background (Opponent) */}
            <div 
                className="absolute inset-0 transition-colors duration-300"
                style={{ backgroundColor: `hsl(${opponentHue}, 40%, 20%)` }}
            ></div>
            
            {/* Split Complements accents */}
             <div 
                className="absolute top-0 right-0 w-1/3 h-full opacity-30 blur-2xl transition-colors duration-300"
                style={{ backgroundColor: `hsl(${split1}, 60%, 30%)` }}
            ></div>

            {/* Foreground Subject (Base) */}
            <div className="relative z-10 flex flex-col items-center">
                <div 
                    className="w-24 h-24 rounded-full shadow-2xl border-4 border-white/10 transition-colors duration-100"
                    style={{ backgroundColor: `hsl(${baseHue}, 60%, 60%)` }}
                ></div>
                <span className="mt-2 text-xs font-bold text-white/80 uppercase tracking-widest bg-black/20 px-2 rounded">
                    Protagonista
                </span>
            </div>
        </div>

        {/* Info */}
        <div className="space-y-4">
            <div className="bg-gray-700/50 p-3 rounded border-l-4 border-white">
                <h4 className="text-xs font-bold text-gray-400 uppercase">Cor Principal</h4>
                <div className="flex items-center gap-2 mt-1">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${baseHue}, 60%, 60%)` }}></div>
                    <span className="text-white">Hue {baseHue}°</span>
                </div>
            </div>

            <div className="bg-gray-700/50 p-3 rounded border-l-4 border-gray-500">
                <h4 className="text-xs font-bold text-gray-400 uppercase">Cor Oponente (Separação)</h4>
                <div className="flex items-center gap-2 mt-1">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${opponentHue}, 40%, 40%)` }}></div>
                    <span className="text-white">Hue {opponentHue}°</span>
                </div>
            </div>

            <div className="text-xs text-gray-400 italic mt-4 p-2 bg-black/20 rounded">
                "O olho busca o contraste. Ao colocar o protagonista em {baseHue}° e o fundo em {opponentHue}°, criamos profundidade visual imediata."
            </div>
        </div>
      </div>
    </div>
  );
};

export default MoodBuilder;
