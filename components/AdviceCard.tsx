
import React from 'react';
import { Disclosure, Transition } from '@headlessui/react';
import type { Advice } from '../types';
import { ChevronDownIcon } from './ui/Icons';

interface AdviceCardProps {
    advice: Advice;
}

const AdviceCard: React.FC<AdviceCardProps> = ({ advice }) => {
    return (
        <Disclosure>
            {({ open }) => (
                <div className={`rounded-xl border transition-all duration-200 ${open ? 'bg-slate-900/60 border-purple-500/30 shadow-md shadow-purple-950/10' : 'bg-slate-900/30 border-slate-800/80 hover:bg-slate-900/50'}`}>
                    <Disclosure.Button className="flex justify-between w-full px-4 py-3.5 text-sm font-bold text-left text-slate-200 hover:text-white rounded-xl focus:outline-none focus-visible:ring focus-visible:ring-purple-500 focus-visible:ring-opacity-75">
                        <span className="text-sm sm:text-base">{advice.titel}</span>
                        <ChevronDownIcon className={`w-5 h-5 transform transition-transform text-purple-400 shrink-0 ${open ? 'rotate-180 text-pink-400' : ''}`} />
                    </Disclosure.Button>
                    <Transition
                        enter="transition duration-120 ease-out"
                        enterFrom="transform scale-98 opacity-0"
                        enterTo="transform scale-100 opacity-100"
                        leave="transition duration-80 ease-in"
                        leaveFrom="transform scale-100 opacity-100"
                        leaveTo="transform scale-98 opacity-0"
                    >
                        <Disclosure.Panel className="px-4 pt-1 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/40 mt-1">
                            <div className="pt-2 bg-slate-950/25 p-3 rounded-lg text-slate-300">
                                {advice.text}
                            </div>
                        </Disclosure.Panel>
                    </Transition>
                </div>
            )}
        </Disclosure>
    );
};

export default AdviceCard;