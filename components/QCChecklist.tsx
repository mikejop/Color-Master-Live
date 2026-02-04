import React, { useState, useEffect } from 'react';

const ITEMS = [
    { id: '1', text: 'Black Levels (Legal Limits): Nenhum pixel abaixo de 0 ire / 64 video' },
    { id: '2', text: 'White Levels: Nenhum pixel clipado acima de 100 ire / 940 video (exceto especulares)' },
    { id: '3', text: 'Skin Tones: Verificação no Vetorscópio (Linha da pele)' },
    { id: '4', text: 'Color Gamut: Nada excedendo Rec.709 (para SDR)' },
    { id: '5', text: 'Noise Floor: Verificar ruído em sombras levantadas' },
    { id: '6', text: 'Flicker: Artefatos de Power Windows ou Deflicker mal aplicado' },
    { id: '7', text: 'Sharpness: Verificar halos de nitidez artificial' },
    { id: '8', text: 'Conformidade: Resolução e Frame Rate do projeto batem com a entrega' },
    { id: '9', text: 'Metadados: Nomenclatura do arquivo conforme padrão da equipe' },
];

const QCChecklist: React.FC = () => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({
        ...prev,
        [id]: !prev[id]
    }));
  };

  const progress = Math.round((Object.values(checkedItems).filter(Boolean).length / ITEMS.length) * 100);

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-xl">
        <div className="flex justify-between items-start mb-6">
            <div>
                 <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    QC & Protocolo de Entrega
                </h3>
                <p className="text-sm text-gray-400 mt-1">Checklist final antes da exportação (Session 4).</p>
            </div>
            <div className="text-right">
                <span className="text-2xl font-bold text-white">{progress}%</span>
                <p className="text-xs text-gray-500">Completo</p>
            </div>
        </div>

        <div className="space-y-3">
            {ITEMS.map(item => (
                <div 
                    key={item.id} 
                    onClick={() => toggleItem(item.id)}
                    className={`flex items-start gap-3 p-3 rounded cursor-pointer transition-all ${
                        checkedItems[item.id] ? 'bg-green-900/20 border border-green-800' : 'bg-gray-750 border border-gray-700 hover:bg-gray-700'
                    }`}
                >
                    <div className={`mt-1 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        checkedItems[item.id] ? 'bg-green-500 border-green-500' : 'border-gray-500'
                    }`}>
                        {checkedItems[item.id] && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                    </div>
                    <span className={`text-sm ${checkedItems[item.id] ? 'text-green-200 line-through decoration-green-500/50' : 'text-gray-300'}`}>
                        {item.text}
                    </span>
                </div>
            ))}
        </div>

        <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded text-sm text-yellow-200 flex gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <p>"Sempre verifique o material renderizado em um player externo, não apenas na timeline."</p>
        </div>
    </div>
  );
};

export default QCChecklist;
