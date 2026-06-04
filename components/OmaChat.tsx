
import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage, generateOmaSpeech, playPcmAudio, stopCurrentSpeech } from '../services/geminiService';
import type { ChatMessage, AnalysisResult } from '../types';
import Button from './ui/Button';
import { SpeakerIcon, ChatIcon } from './ui/Icons';

interface OmaChatProps {
    result: AnalysisResult;
}

const OmaChat: React.FC<OmaChatProps> = ({ result }) => {
    const analysisId = result.id;
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [currentlySpeaking, setCurrentlySpeaking] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Initialise or change chat welcoming message based on context
    useEffect(() => {
        setMessages([
            {
                role: 'model',
                text: `Ach, mein liebes Kind, ich habe mir dieses Gespräch ganz genau angeschaut. Das Herz wird mir schwer bei so viel bösem Willen, aber hab keine Angst: Deine Oma steht fest an deiner Seite! ❤️

Hast du spezielle Fragen zu den gemeinen Taktiken, die wir im Bericht gefunden haben? Oder soll ich dir helfen, eine unaufgeregte Antwort im kühlen "Grey-Rock"-Stil für eine bestimmte Nachricht aufzusetzen? Frag mich einfach alles!`,
                timestamp: Date.now()
            }
        ]);
        setInput('');
    }, [analysisId]);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, isLoading]);

    useEffect(() => {
        // Stop speech when the chat is unmounted or analysisId changes
        return () => {
            stopCurrentSpeech().catch(() => {});
        };
    }, [analysisId]);

    const handleSendWithText = async (textToSend: string) => {
        if (!textToSend.trim() || isLoading) return;
        
        const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setIsLoading(true);

        try {
            const omaText = await sendChatMessage(analysisId, textToSend, result);
            const omaMsg: ChatMessage = { role: 'model', text: omaText, timestamp: Date.now() };
            setMessages(prev => [...prev, omaMsg]);
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, {
                role: 'model',
                text: "Hoppla, mein Kind! Da hat die Teekanne wohl kurz gezischt und die Verbindung zu Oma unterbrochen. Frag mich bitte einfach noch einmal!",
                timestamp: Date.now()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = () => {
        if (!input.trim()) return;
        handleSendWithText(input);
        setInput('');
    };

    const handleSpeak = async (text: string) => {
        if (currentlySpeaking === text) {
            await stopCurrentSpeech();
            setCurrentlySpeaking(null);
            return;
        }
        
        setCurrentlySpeaking(text);
        try {
            const pcm = await generateOmaSpeech(text);
            await playPcmAudio(pcm);
        } catch (err) {
            console.error(err);
            setCurrentlySpeaking(null);
        } finally {
            setCurrentlySpeaking(prev => prev === text ? null : prev);
        }
    };

    const getSuggestionChips = () => {
        const chips = [
            "Wie wende ich die 'Grey-Rock'-Methode hier konkret an?",
            "Warum verhält sich diese Person so manipulativ?",
            "Hilf mir, eine kühle Antwort zu formulieren."
        ];
        
        if (result.gaslighting_level && result.gaslighting_level !== "Keines") {
            chips.push("Glaube ich meiner eigenen Wahrnehmung nicht mehr?");
        } else {
            chips.push("Habe ich mich selbst falsch verhalten?");
        }
        return chips;
    };

    return (
        <div id="oma-chat-session" className="mt-8 border-t border-slate-800/80 pt-8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-pink-500/10 text-pink-400">
                        <ChatIcon className="h-5 w-5"/>
                    </div>
                    Omas interaktives Ratgeber-Stübchen
                </h3>
                <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase bg-slate-900 border border-slate-800 py-1 px-2.5 rounded-full">
                    👵 Live-Modus
                </span>
            </div>
            
            <div className="bg-slate-900/40 rounded-2xl border border-slate-805/80 p-4 sm:p-5 shadow-inner backdrop-blur-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/5 rounded-full blur-2xl pointer-events-none" />

                {/* Dialog Messages List */}
                <div ref={scrollRef} className="h-80 overflow-y-auto space-y-4 mb-4 pr-1 custom-scrollbar relative z-10">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-3 items-start ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            {/* Avatar */}
                            {msg.role === 'model' ? (
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm relative shrink-0 border border-purple-500/20 shadow-md ${
                                    currentlySpeaking === msg.text 
                                    ? 'bg-gradient-to-tr from-purple-600 to-pink-500 animate-pulse ring-2 ring-purple-400/40' 
                                    : 'bg-slate-850'
                                }`}>
                                    👵
                                    {currentlySpeaking === msg.text && (
                                        <span className="absolute -bottom-1 -right-1 flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500"></span>
                                        </span>
                                    )}
                                </div>
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs shrink-0 font-bold text-slate-400 shadow-md">
                                    👤
                                </div>
                            )}

                            {/* Message Bubble */}
                            <div className={`max-w-[80%] rounded-2xl p-3.5 text-sm shadow-sm leading-relaxed ${
                                msg.role === 'user' 
                                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-none border border-purple-500/20' 
                                : 'bg-slate-800/80 text-slate-200 border border-slate-750 rounded-tl-none relative group/msg'
                            }`}>
                                <div className="whitespace-pre-wrap">{msg.text}</div>
                                
                                {msg.role === 'model' && (
                                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-700/60 pt-2 text-[10px] text-slate-400">
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <span>👵 Oma sagt</span>
                                            {currentlySpeaking === msg.text && (
                                                <span className="flex items-center gap-0.5 inline-flex h-3 select-none">
                                                    <span className="w-0.5 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                                    <span className="w-0.5 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                                    <span className="w-0.5 h-1 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                                                </span>
                                            )}
                                        </div>
                                        <button 
                                            onClick={() => handleSpeak(msg.text)}
                                            className={`py-1 px-2.5 rounded-full flex items-center gap-1.5 transition-all text-[11px] font-bold ${
                                                currentlySpeaking === msg.text 
                                                    ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30 font-semibold' 
                                                    : 'bg-slate-900/60 hover:bg-pink-600/20 text-slate-300 hover:text-pink-400 border border-slate-700/50 hover:border-pink-500/30'
                                            }`}
                                            title={currentlySpeaking === msg.text ? "Vorlesen stoppen" : "Oma vorlesen lassen"}
                                        >
                                            <SpeakerIcon className={`h-3 w-3 ${currentlySpeaking === msg.text ? 'animate-pulse text-pink-400' : 'text-slate-400 group-hover/msg:text-pink-400'}`} />
                                            {currentlySpeaking === msg.text ? "Stoppen" : "Laut vorlesen"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-3 items-start flex-row animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-slate-850 border border-purple-500/10 flex items-center justify-center text-sm relative shrink-0">
                                👵
                            </div>
                            <div className="bg-slate-800/50 p-4 rounded-2xl rounded-tl-none border border-slate-750 text-slate-300 text-xs shadow-sm max-w-[200px]">
                                <p className="flex items-center gap-2 font-medium">
                                    <span className="flex h-2 w-2 relative">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                                    </span>
                                    Oma holt tief Luft...
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Selection / Recommendation Chips */}
                {!isLoading && (
                    <div className="mb-4 pt-2 border-t border-slate-800/40 relative z-10">
                        <p className="text-[10px] font-bold tracking-wider text-purple-400 uppercase mb-2 select-none">💡 Schnelle Rückfragen an Oma:</p>
                        <div className="flex flex-wrap gap-2">
                            {getSuggestionChips().map((chip, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleSendWithText(chip)}
                                    className="text-xs bg-slate-900/80 hover:bg-purple-950/20 hover:border-purple-500/30 border border-slate-800/90 rounded-xl py-1.5 px-3 text-slate-300 hover:text-purple-300 font-medium transition-all hover:scale-[1.01] active:scale-95 duration-150 text-left cursor-pointer flex items-center gap-1"
                                >
                                    <span>💭</span> {chip}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                
                {/* Text input area */}
                <div className="flex gap-2 relative z-10 mt-3 pt-2.5 border-t border-slate-800/40">
                    <input 
                        type="text" 
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder="Frag Oma: 'Wie antworte ich auf X?' oder 'Ist das schon Erpressung?'..."
                        className="flex-grow bg-slate-950/60 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-purple-500/30 transition-all outline-none placeholder:text-slate-500 text-slate-100 shadow-inner"
                        disabled={isLoading}
                    />
                    <Button 
                        onClick={handleSend} 
                        disabled={isLoading || !input.trim()}
                        className="bg-purple-600 hover:bg-purple-700 hover:scale-[1.01] border-0 font-bold px-6 py-3 rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center"
                    >
                        Fragen
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default OmaChat;
