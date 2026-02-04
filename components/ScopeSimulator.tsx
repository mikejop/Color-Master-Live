import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';

// --- BMD FALSE COLOR UTILS ---
const interpolateColor = (color1: number[], color2: number[], t: number) => {
    return color1.map((c, i) => Math.round(c + (color2[i] - c) * t));
};

const generateBMDLUT = () => {
    const keyPoints = [
        { ire: 0, rgb: [20, 0, 30] },     // Deep Purple/Black
        { ire: 10, rgb: [0, 0, 255] },    // Blue
        { ire: 35, rgb: [0, 255, 255] },  // Cyan
        { ire: 50, rgb: [0, 255, 0] },    // Green
        { ire: 70, rgb: [255, 0, 255] },  // PINK (Skin)
        { ire: 85, rgb: [255, 165, 0] },  // Orange
        { ire: 100, rgb: [255, 0, 0] }    // Red
    ];

    const lut = new Uint8ClampedArray(256 * 3);
    let startIdx = 0;

    for (let i = 0; i < 256; i++) {
        const currentIre = (i / 255.0) * 100;
        
        // Find current segment
        if (currentIre > keyPoints[keyPoints.length - 1].ire) {
            const rgb = keyPoints[keyPoints.length - 1].rgb;
            lut[i * 3] = rgb[0];
            lut[i * 3 + 1] = rgb[1];
            lut[i * 3 + 2] = rgb[2];
            continue;
        }

        for (let k = 0; k < keyPoints.length - 1; k++) {
            const p1 = keyPoints[k];
            const p2 = keyPoints[k + 1];
            
            if (currentIre >= p1.ire && currentIre <= p2.ire) {
                const range = p2.ire - p1.ire;
                const t = range === 0 ? 0 : (currentIre - p1.ire) / range;
                const rgb = interpolateColor(p1.rgb, p2.rgb, t);
                
                lut[i * 3] = rgb[0];
                lut[i * 3 + 1] = rgb[1];
                lut[i * 3 + 2] = rgb[2];
                break;
            }
        }
    }
    return lut;
};

const ScopeSimulator: React.FC = () => {
  // --- EXPOSURE & FALSE COLOR STATE ---
  const [exposure, setExposure] = useState(0); // Stops (-3.0 to +3.0)
  const [isFalseColor, setIsFalseColor] = useState(false);
  const [isProcessing, setIsProcessing] = useState(true);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);
  const lutRef = useRef<Uint8ClampedArray>(generateBMDLUT());

  // --- WHITE BALANCE STATE ---
  const [wbTemp, setWbTemp] = useState(0); 
  const [wbTint, setWbTint] = useState(0); 
  const MAX_OPACITY = 0.6; 

  // --- IMAGE LOADING ---
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = "https://i.imgur.com/1JQ184J.png"; // Base Log Image
    img.onload = () => {
        sourceImageRef.current = img;
        processImage();
    };
  }, []);

  // --- CORE PROCESSING ENGINE ---
  const processImage = useCallback(() => {
    const canvas = canvasRef.current;
    const img = sourceImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // 1. Draw original to get pixel data
    // We limit resolution slightly for performance if needed, but modern JS is fast.
    if (canvas.width !== img.naturalWidth) {
        canvas.width = 640; // Render at lower res for smooth slider performance
        canvas.height = (img.naturalHeight / img.naturalWidth) * 640;
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const lut = lutRef.current;

    // Pre-calculate exposure factor (Linear Math: 2^stops)
    const factor = Math.pow(2.0, exposure);
    const invGamma = 1.0 / 2.2;

    for (let i = 0; i < data.length; i += 4) {
        // --- STEP 1: LINEAR EXPOSURE ---
        // Convert to 0-1 float
        let r = data[i] / 255.0;
        let g = data[i + 1] / 255.0;
        let b = data[i + 2] / 255.0;

        // Linearize (Remove Gamma 2.2)
        r = Math.pow(r, 2.2);
        g = Math.pow(g, 2.2);
        b = Math.pow(b, 2.2);

        // Apply Exposure
        r = r * factor;
        g = g * factor;
        b = b * factor;

        // Clip
        r = r > 1.0 ? 1.0 : r;
        g = g > 1.0 ? 1.0 : g;
        b = b > 1.0 ? 1.0 : b;

        // Re-apply Gamma (Encode)
        r = Math.pow(r, invGamma) * 255;
        g = Math.pow(g, invGamma) * 255;
        b = Math.pow(b, invGamma) * 255;

        // --- STEP 2: FALSE COLOR (Optional) ---
        if (isFalseColor) {
            // Calculate Luma (Rec709 coefficients)
            // Or simple average approximation since FC often uses simple luma on monitors
            const luma = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
            
            // Map to LUT
            const lutIdx = luma * 3;
            data[i] = lut[lutIdx];
            data[i + 1] = lut[lutIdx + 1];
            data[i + 2] = lut[lutIdx + 2];
        } else {
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
        }
        // Alpha stays 255
    }

    ctx.putImageData(imageData, 0, 0);
    setIsProcessing(false);
  }, [exposure, isFalseColor]);

  // Trigger processing on state change
  useEffect(() => {
    // Debounce slightly for performance or run immediately
    requestAnimationFrame(processImage);
  }, [processImage]);


  // --- WHITE BALANCE HELPERS ---
  const getOpacity = (val: number) => (Math.abs(val) / 100) * MAX_OPACITY;

  return (
    <div className="space-y-8">
        {/* ==========================================
            TOOL 1: EXPOSURE & FALSE COLOR LAB
           ========================================== */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-700 flex flex-col md:flex-row justify-between items-center bg-gray-900/50 gap-4">
                <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-500"><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/><path d="M12 4v1M12 19v1M4 12H3M21 12h-1M5.6 5.6l.7.7M18.4 5.6l-.7.7M17.7 17.7l.7.7M6.3 17.7l-.7.7"/></svg>
                    <h3 className="font-bold text-white">Laboratório de Exposição</h3>
                </div>

                {/* Toggle Switch */}
                <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold ${!isFalseColor ? 'text-white' : 'text-gray-500'}`}>Monitor</span>
                    <button 
                        onClick={() => setIsFalseColor(!isFalseColor)}
                        className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out focus:outline-none ${isFalseColor ? 'bg-pink-600' : 'bg-gray-600'}`}
                    >
                        <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${isFalseColor ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                    <span className={`text-xs font-bold ${isFalseColor ? 'text-pink-400' : 'text-gray-500'}`}>False Color</span>
                </div>
            </div>

            {/* Viewer Area */}
            <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
                <canvas 
                    ref={canvasRef} 
                    className="w-full h-full object-contain"
                />
                
                {/* HUD Overlay */}
                <div className="absolute top-4 right-4 bg-black/70 backdrop-blur px-3 py-1.5 rounded border border-white/10 text-right">
                     <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">Exposure</p>
                     <p className={`text-lg font-mono font-bold ${exposure > 0 ? 'text-yellow-400' : exposure < 0 ? 'text-blue-400' : 'text-white'}`}>
                        {exposure > 0 ? '+' : ''}{exposure.toFixed(1)}
                     </p>
                     <p className="text-[10px] text-gray-500">Stops</p>
                </div>

                {/* False Color Legend (Only when active) */}
                {isFalseColor && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/80 backdrop-blur p-2 rounded border border-gray-700 flex flex-col gap-1 shadow-2xl">
                        <div className="flex items-center gap-2 text-[10px] text-gray-300"><div className="w-3 h-3 bg-[#FF0000]"></div> 100 (Clip)</div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-300"><div className="w-3 h-3 bg-[#FFA500]"></div> 85 (High)</div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-pink-400"><div className="w-3 h-3 bg-[#FF00FF]"></div> 70 (Skin)</div>
                        <div className="flex items-center gap-2 text-[10px] text-green-400"><div className="w-3 h-3 bg-[#00FF00]"></div> 50 (Mid)</div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400"><div className="w-3 h-3 bg-[#0000FF]"></div> 10 (Shadow)</div>
                        <div className="flex items-center gap-2 text-[10px] text-purple-400"><div className="w-3 h-3 bg-[#14001E]"></div> 0 (Black)</div>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="p-6 bg-gray-900/50 border-t border-gray-700">
                <div className="mb-4 flex justify-between items-end">
                    <label className="text-sm text-gray-300 font-medium">Exposição (Espaço Linear)</label>
                    <button 
                        onClick={() => setExposure(0)} 
                        className="text-xs text-indigo-400 hover:text-indigo-300 underline"
                    >
                        Resetar
                    </button>
                </div>
                
                <div className="relative flex items-center h-8">
                     {/* Track marks */}
                     <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-700 -translate-y-1/2"></div>
                     <div className="absolute top-1/2 left-1/2 w-0.5 h-3 bg-gray-500 -translate-y-1/2 -translate-x-1/2"></div>
                     <div className="absolute top-1/2 left-1/4 w-px h-2 bg-gray-700 -translate-y-1/2"></div>
                     <div className="absolute top-1/2 left-3/4 w-px h-2 bg-gray-700 -translate-y-1/2"></div>

                     <input 
                        type="range" 
                        min="-3" 
                        max="3" 
                        step="0.1"
                        value={exposure}
                        onChange={(e) => setExposure(Number(e.target.value))}
                        className="w-full h-8 appearance-none bg-transparent cursor-pointer z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-gray-900 [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:scale-110 transition-transform"
                     />
                </div>
                
                <div className="flex justify-between text-xs text-gray-500 font-mono mt-1 px-1">
                    <span>-3.0</span>
                    <span>0.0</span>
                    <span>+3.0</span>
                </div>

                <div className="mt-4 p-3 bg-gray-800 rounded border border-gray-700 text-xs text-gray-400 leading-relaxed">
                    <strong className="text-gray-300 block mb-1">Como funciona:</strong>
                    Este simulador utiliza matemática linear de luz (2^stops) antes de aplicar o Gamma 2.2, replicando o comportamento de sensores reais.
                    <br/>
                    Ative o <span className="text-pink-400 font-bold">False Color</span> e ajuste a exposição até que a pele da modelo fique <span className="text-pink-400 font-bold">Rosa (Pink)</span> e os tons médios fiquem <span className="text-green-500 font-bold">Verdes</span>.
                </div>
            </div>
        </div>

        {/* ==========================================
            TOOL 2: WHITE BALANCE MIXER 
           ========================================== */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-gray-700 bg-gray-900/50 flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-400"><circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.2 4.2l1.4 1.4"/><path d="M18.4 18.4l1.4 1.4"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.2 19.8l1.4-1.4"/><path d="M18.4 5.6l1.4-1.4"/></svg>
                    <h3 className="font-bold text-white">White Balance Mixer</h3>
                </div>
                <button 
                    onClick={() => { setWbTemp(0); setWbTint(0); }}
                    className="text-xs text-gray-400 hover:text-white px-2 py-1 bg-gray-800 rounded border border-gray-700 hover:border-gray-500 transition-all"
                >
                    Resetar
                </button>
            </div>

            {/* Mixer Visualizer */}
            <div className="relative w-full aspect-video bg-black overflow-hidden">
                {/* 1. Base Image (Always visible) */}
                <img 
                    src="https://i.imgur.com/1JQ184J.png" 
                    alt="Base" 
                    className="absolute inset-0 w-full h-full object-cover z-0" 
                />

                {/* 2. Blue Overlay (-4000K) */}
                <img 
                    src="https://i.imgur.com/hSLyCSV.png" 
                    alt="Blue WB" 
                    className="absolute inset-0 w-full h-full object-cover z-10 mix-blend-color transition-opacity duration-100 ease-linear"
                    style={{ opacity: wbTemp < 0 ? getOpacity(wbTemp) : 0 }}
                />

                {/* 3. Yellow Overlay (+4000K) */}
                <img 
                    src="https://i.imgur.com/IqAMl6i.png" 
                    alt="Yellow WB" 
                    className="absolute inset-0 w-full h-full object-cover z-10 mix-blend-color transition-opacity duration-100 ease-linear"
                    style={{ opacity: wbTemp > 0 ? getOpacity(wbTemp) : 0 }}
                />

                {/* 4. Green Overlay (Tint -100) */}
                <img 
                    src="https://i.imgur.com/bQfkDdh.png" 
                    alt="Green Tint" 
                    className="absolute inset-0 w-full h-full object-cover z-10 mix-blend-color transition-opacity duration-100 ease-linear"
                    style={{ opacity: wbTint < 0 ? getOpacity(wbTint) : 0 }}
                />

                {/* 5. Magenta Overlay (Tint +100) */}
                <img 
                    src="https://i.imgur.com/CDnW3JQ.png" 
                    alt="Magenta Tint" 
                    className="absolute inset-0 w-full h-full object-cover z-10 mix-blend-color transition-opacity duration-100 ease-linear"
                    style={{ opacity: wbTint > 0 ? getOpacity(wbTint) : 0 }}
                />
                
                {/* Visual Feedback on Image */}
                <div className="absolute top-4 right-4 z-20 flex flex-col gap-1 items-end">
                    {(wbTemp !== 0 || wbTint !== 0) && (
                        <span className="bg-black/60 backdrop-blur-md text-white text-xs px-2 py-1 rounded border border-white/10 font-mono">
                            Modo: Color Mix
                        </span>
                    )}
                </div>
            </div>

            {/* Controls */}
            <div className="p-6 bg-gray-900/30 border-t border-gray-700 space-y-6">
                
                {/* Temperature Slider */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                        <span className="text-blue-400">Frio (Azul)</span>
                        <span className="text-gray-400">Temperatura (K)</span>
                        <span className="text-yellow-400">Quente (Amarelo)</span>
                    </div>
                    <div className="relative flex items-center h-6">
                        <div className="absolute w-full h-2 rounded-full bg-gradient-to-r from-blue-600 via-gray-600 to-yellow-600 opacity-50"></div>
                        <input 
                            type="range" min="-100" max="100" value={wbTemp}
                            onChange={(e) => setWbTemp(Number(e.target.value))}
                            className="w-full h-2 appearance-none bg-transparent cursor-pointer z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gray-200 [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:bg-white transition-all"
                        />
                    </div>
                </div>

                {/* Tint Slider */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                        <span className="text-green-500">Verde</span>
                        <span className="text-gray-400">Tint (Matiz)</span>
                        <span className="text-purple-500">Magenta</span>
                    </div>
                    <div className="relative flex items-center h-6">
                        <div className="absolute w-full h-2 rounded-full bg-gradient-to-r from-green-600 via-gray-600 to-fuchsia-600 opacity-50"></div>
                        <input 
                            type="range" min="-100" max="100" value={wbTint}
                            onChange={(e) => setWbTint(Number(e.target.value))}
                            className="w-full h-2 appearance-none bg-transparent cursor-pointer z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gray-200 [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:bg-white transition-all"
                        />
                    </div>
                </div>

                <div className="pt-2 text-xs text-gray-500 italic text-center">
                    "A correção de Kelvin afeta o eixo Azul/Amarelo, enquanto o Tint afeta o eixo Verde/Magenta."
                </div>

            </div>
        </div>
    </div>
  );
};

export default ScopeSimulator;