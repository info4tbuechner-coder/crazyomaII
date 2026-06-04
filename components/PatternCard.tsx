import React from 'react';
import type { NarcissisticPattern } from '../types';
import { LightBulbIcon } from './ui/Icons';

interface PatternCardProps {
    pattern: NarcissisticPattern;
}

const PatternCard: React.FC<PatternCardProps> = ({ pattern }) => {
    return (
        <div className="bg-slate-900/40 rounded-xl border-l-4 border-l-purple-500 border border-slate-800/70 p-5 transition-all duration-350 hover:border-r-purple-500 hover:shadow-lg hover:bg-slate-850/60 hover:scale-[1.01]">
            <div className="flex items-center gap-3.5">
                <div className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-sm">
                    <LightBulbIcon className="w-5 h-5"/>
                </div>
                <h4 className="text-base font-bold text-white tracking-tight">{pattern.muster_name}</h4>
            </div>
            <blockquote className="border-l-2 border-slate-700/80 pl-4 italic text-slate-400 my-4 text-xs leading-relaxed bg-slate-950/20 p-2.5 rounded-r-lg">
                "{pattern.zitat}"
            </blockquote>
            <div className="text-sm text-slate-300 pl-1">
                <p className="leading-relaxed"><strong className="text-pink-400 font-semibold bg-pink-500/10 border border-pink-500/20 rounded-md px-1.5 py-0.5 text-xs mr-1">Omas Deutung:</strong> {pattern.erklaerung}</p>
            </div>
        </div>
    );
};

export default PatternCard;