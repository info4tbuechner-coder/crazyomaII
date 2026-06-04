
import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import Button from './ui/Button';

interface LoginScreenProps {
    onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
    const { loginWithEmailPassword, signUpWithEmailPassword, isConfigured, loginWithGoogle, isGoogleLoading, loginAsGuest } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [error, setError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setIsLoading(true);
        try {
            if (isSignUp) {
                await signUpWithEmailPassword(email, password);
            } else {
                await loginWithEmailPassword(email, password);
            }
            onLoginSuccess();
        } catch (err: any) {
            setError(true);
            setErrorMsg(err.message || 'Ein Fehler ist aufgetreten.');
            setTimeout(() => setError(false), 500);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleAuth = async () => {
        setErrorMsg('');
        try {
            await loginWithGoogle();
            onLoginSuccess();
        } catch (err: any) {
            setError(true);
            setErrorMsg(err.message || 'Google-Anmeldung fehlgeschlagen.');
            setTimeout(() => setError(false), 500);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center animate-fade-in p-4 relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-600/15 rounded-full blur-3xl animate-pulse"></div>
            </div>

            <div className={`max-w-md w-full p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-2xl ${error ? 'animate-shake' : ''} relative z-10`}>
                <div className="text-center mb-8">
                     <span className="text-5xl block mb-3 select-none filter drop-shadow">👵</span>
                     <h1 className="text-4xl font-black font-serif text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-pink-500 tracking-tight">
                        Crazy Oma
                    </h1>
                    <p className="text-slate-400 mt-2 text-sm italic">"Na, Kindchen? Zeig mal, ob du den Schlüssel zu Omas Stübchen hast."</p>
                    {!isConfigured && (
                        <div className="mt-3 inline-block bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs px-2.5 py-1 rounded-full font-medium shadow-sm">
                            🔒 Offlinespeicher-Modus (Keine Registrierung erforderlich, Passwort "crazyoma!!")
                        </div>
                    )}
                </div>

                {isConfigured && (
                    <div className="mb-6">
                        <button
                            type="button"
                            onClick={handleGoogleAuth}
                            disabled={isGoogleLoading || isLoading}
                            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-700 hover:border-slate-600 rounded-xl shadow-sm text-sm font-bold text-white bg-slate-800/50 hover:bg-slate-800 transition-all hover:scale-[1.01] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGoogleLoading ? (
                                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                            ) : (
                                <svg className="h-5 w-5" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                                    <g transform="matrix(1, 0, 0, 1, 0, 0)">
                                        <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.57h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.47c0,-0.3 -0.03,-0.6 -0.03,-0.9z" fill="#4285F4" />
                                        <path d="M12,20.6c2.43,0 4.47,-0.8 5.96,-2.19l-3.3,-2.57c-0.9,0.6 -2.07,0.97 -3.26,0.97c-2.34,0 -4.33,-1.58 -5.03,-3.7H2.88v2.6c1.5,3 4.58,5 8.12,5z" fill="#34A853" />
                                        <path d="M6.97,13.2c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7s0.1,-1.16 0.28,-1.7V7.2H2.88c-0.6,1.2 -0.93,2.57 -0.93,4c0,1.43 0.33,2.8 0.93,4l4.09,-2.6z" fill="#FBBC05" />
                                        <path d="M12,6.53c1.32,0 2.5,0.45 3.44,1.35l2.58,-2.58C16.46,3.84 14.42,3 12,3C8.46,3 5.38,5 3.88,8l4.09,2.6c0.7,-2.12 2.69,-3.7 5.03,-3.7z" fill="#EA4335" />
                                    </g>
                                </svg>
                            )}
                            {isGoogleLoading ? 'Verbinde...' : 'Mit Google anmelden (Empfohlen)'}
                        </button>
                        
                        <div className="relative my-6 select-none">
                            <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                <div className="w-full border-t border-slate-800"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-slate-900 px-3 text-slate-500 font-medium">oder mit E-Mail</span>
                            </div>
                        </div>
                    </div>
                )}

                <form onSubmit={handleAuth} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                            E-Mail-Adresse
                        </label>
                        <div>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="appearance-none block w-full px-3.5 py-2.5 border border-slate-750/90 rounded-xl shadow-inner placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm bg-slate-950/40 text-white transition-all duration-200"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                            Passwort
                        </label>
                        <div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="appearance-none block w-full px-3.5 py-2.5 border border-slate-750/90 rounded-xl shadow-inner placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm bg-slate-950/40 text-white transition-all duration-200"
                            />
                        </div>
                    </div>

                    {errorMsg && (
                        <div className="text-red-400 text-sm text-center bg-red-950/20 border border-red-900/40 p-4 rounded-lg space-y-3 animate-fade-in">
                            <p className="font-semibold">{errorMsg}</p>
                            {errorMsg.includes('operation-not-allowed') && (
                                <div className="text-xs text-slate-300 space-y-2 mt-2 pt-2 border-t border-red-900/40 text-left leading-relaxed">
                                    <p><strong>💡 Warum dieser Fehler?</strong></p>
                                    <p>Die gewählte Anmeldemethode ist in deinem Firebase-Projekt noch nicht aktiviert.</p>
                                    <p><strong>Wie du fortfahren kannst:</strong></p>
                                    <ul className="list-disc list-inside space-y-1.5 pl-1 text-purple-200">
                                        <li>Klicke ganz unten auf den <strong>lila Demo-Knopf</strong>, um das Tool direkt offline/lokal auszuprobieren!</li>
                                        <li>Oder aktiviere die gewünschten Methoden (z.B. Google oder E-Mail) in deiner <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-purple-400 underline hover:text-purple-300 font-semibold inline">Firebase-Konsole</a> unter <strong>Authentication &rarr; Sign-In Method</strong>.</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    <div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Lädt...' : (isSignUp ? 'Konto erstellen' : 'Stübchen betreten')}
                        </Button>
                    </div>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsSignUp(!isSignUp)}
                        className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                    >
                        {isSignUp ? 'Bereits ein Konto? Hier anmelden.' : 'Noch kein Konto? Hier registrieren.'}
                    </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/80 text-center space-y-3.5">
                    <button
                        type="button"
                        onClick={async () => {
                            await loginAsGuest();
                            onLoginSuccess();
                        }}
                        className="w-full py-3 px-4 bg-purple-500/10 hover:bg-purple-500/20 active:scale-[0.98] hover:scale-[1.01] border border-purple-500/35 hover:border-purple-500/60 rounded-xl text-sm font-bold text-purple-300 transition-all duration-150 cursor-pointer"
                    >
                        🚀 Im Demo-Modus fortfahren (Lokaler Speicher)
                    </button>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        Wenn die Firebase-Verbindung streikt oder du die App einfach direkt und unkompliziert ohne Account ausprobieren willst!
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginScreen;
