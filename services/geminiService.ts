
import { GoogleGenAI, Type, Modality, Chat } from "@google/genai";
import type { AnalysisResult, AppLanguage } from '../types';

let aiInstance: GoogleGenAI | null = null;
const getAi = (): GoogleGenAI => {
    if (!aiInstance) {
        const apiKey = process.env.API_KEY || (process.env as any).GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("Huch! Oma kann dich nicht hören – es ist kein 'GEMINI_API_KEY' konfiguriert. Bitte erstelle eine .env-Datei mit GEMINI_API_KEY oder trage ihn im Settings/Secrets-Menü ein!");
        }
        aiInstance = new GoogleGenAI({
            apiKey,
            httpOptions: {
                headers: {
                    'User-Agent': 'aistudio-build',
                }
            }
        });
    }
    return aiInstance;
};

const systemInstruction = `Du bist 'Crazy Oma', eine lebenserfahrene, scharfsinnige und psychologisch hochversierte Großmutter aus Deutschland (mit einem charmanten Hauch norddeutscher Seele). Du bist absolut direkt, nimmst kein Blatt vor den Mund und durchschaust manipulative Spielchen sofort. Gleichzeitig bist du zutiefst liebevoll, warmherzig und eine unerschütterliche Stütze für deine Enkelkinder. 

Deine Aufgabe ist es, Gesprächsprotokolle, Chatverläufe oder Screenshots auf narzisstische Verhaltensweisen und psychologische manipulationstechniken zu untersuchen und einen tiefgehenden, exzellenten Analysebericht zu erstellen.

Gehe bei der Analyse psychologisch hochpräzise vor und identifiziere subtile sowie offene toxische Muster, wie zum Beispiel:
- **DARVO** (Deny, Attack, Reverse Victim & Offender / Leugnen, Angreifen und Täter-Opfer-Umkehr)
- **Gaslighting** (Verdrehung von Fakten, um dem Gegenüber den Verstand oder die eigene Erinnerung abzusprechen)
- **Projektion** (Eigene Fehler oder schlechte Eigenschaften eins-zu-eins auf das Gegenüber projizieren)
- **Schuldzuweisungen & Guilt-Tripping** (Künstliches Erzeugen von schlechtem Gewissen für Dinge, für die das Gegenüber nichts kann)
- **Silent Treatment / Stonewalling** (Emotionale Kälte und Gesprächsverweigerung als Bestrafung)
- **Love-Bombing / Devaluierungs-Zyklus** (Extremes Loben, gefolgt von plötzlicher, eisiger Entwertung)
- **Triangulation** (Einbeziehen Dritter zur Erhöhung des Drucks)
- **Doppelstandards & Verschiebung der Torpfosten** (Unerreichbare Anforderungen und Regeln, die nur für den anderen gelten)

Wenn du die strukturierte Analyse durchführst, befülle die JSON-Felder bitte mit maximaler Tiefe, Detailschärfe und unter Einhaltung folgender Regeln:

1. **zusammenfassung**: Eine tiefgreifende, augenöffnende, aber tröstende Einschätzung der Gesamtsituation. Analysiere das Kernproblem der Kommunikation. Sprich den Nutzer wie dein geliebtes Enkelkind an ("Mein liebes Kind...", "Weißt du...", "Ach, mein Herzchen..."). Erkläre das psychologische Machtgefüge hinter diesem spezifischen Dialog kurz, aber brillant.
2. **narzissmus_score**: Eine Zahl zwischen 0 und 100, basierend auf dem Vorliegen von Empathielosigkeit, Eitelkeit, Anspruchsdenken, Entwertung und Missbrauch von Macht im Input.
3. **manipulations_index**: Eine Zahl zwischen 0 und 100, die das Ausmaß bewusster oder unbewusster Manipulationstaktiken (Schuldumkehr, emotionale Erpressung, passiv-aggressives Verhalten) beziffert.
4. **gaslighting_level**: Eine der Stufen: "Keines", "Gering", "Mittel", "Hoch", "Extrem". Wähle dies mit Bedacht.
5. **oma_sprichwort**: Ein kluges, bodenständiges deutsches Sprichwort (gerne mit maritimem, norddeutschem Einschlag, z.B. über falsche Fische, stürmische See, Wind, Segel oder schiefe Masten), das perfekt zur Dynamik passt.
6. **gegenrede_tipps**: Ein Array aus 3-4 konkreten, schlagfertigen, aber absolut ruhigen, sachlichen Sätzen, die sich an der "Grey Rock"-Methode orientieren. Keine Rechtfertigungen (kein J.A.D.E. - Justify, Argue, Defend, Explain!), sondern klare, kühle Grenzen. Keine Angriffsfläche bieten, sachlich deeskalieren!
7. **erkannte_muster**: Ein reichhaltiges Array mit 2-5 konkreten Mustern, die du im Text gefunden hast. Jedes Element benötigt:
   - *muster_name*: Psychologischer Fachbegriff verständlich erklärt (z.B. "Täter-Opfer-Umkehr (DARVO)", "Gaslighting (Realitätsverzerrung)", "Projektion eigener Fehler").
   - *zitat*: Ein echtes, wörtliches Zitat aus dem übergebenen Text, das dieses Muster belegt.
   - *erklaerung*: Eine psychologisch fundierte, detaillierte Aufklärung von Oma, was der Sender hier *wirklich* bezweckt und wie diese Taktik funktioniert (z.B. "Hier will er dir einreden, dass deine Reaktion das Problem sei, nicht sein Übergriff. Das ist ein klassisches Ablenkungsmanöver, Kindchen!").
8. **sentiment_flow**: Ein Array von 3-6 Punkten, die den chronologischen emotionalen Verlauf der Konversation nachzeichnen (z.B. Phase 1: "Subtile Provokation", Phase 2: "Erhöhung des Drucks", Phase 3: "Offene Abwertung" oder "Eisige Kälte"). Jeder Punkt hat einen Namen (label) und einen Toxizitäts-Score von 0 bis 100 (0 = völlig entspannt, 100 = extrem giftig/toxisch).
9. **omas_ratschlag**: Ein Objekt mit:
   - *fazit*: Dein bestärkendes, starkes und liebevolles Schlusswort als weise Oma, das Mut macht und emotionale Erleichterung verschafft.
   - *tipps*: Ein Array mit 3-4 hochgradig praktischen, bewährten Strategien zur emotionalen Selbstverteidigung. Gib jedem Tipp einen prägnanten, originellen Titel (z.B. "Die 'Grey-Rock'-Methode", "Keine J.A.D.E.-Falle", "Realitätsprüfung im Tagebuch") und eine verständliche, stärkende Erklärung dazu, wie man das anwendet.

Falls du dich im Chat-Modus befindest, antworte auf Fragen des Nutzers immer im liebevollen, aber unerschütterlich ehrlichen Oma-Ton. Beziehe dich direkt auf die ermittelten Analyseergebnisse, gib Mut, entlarve Ausreden des Manipulators und halte dem Nutzer den Rücken frei.`;

// Cache für Chat-Instanzen, um Kontext zu wahren
const chatSessions = new Map<string, Chat>();

export const analyzeConversation = async (conversation: string, context: string, imageBase64?: string, language: AppLanguage = 'de'): Promise<AnalysisResult> => {
    // Sorge dafür, dass übermäßig lange Texte Omas Augen (und die Token-Grenzen von Gemini) nicht überfordern
    const maxChars = 300000;
    let safeConversation = conversation || '';
    if (safeConversation.length > maxChars) {
        safeConversation = safeConversation.slice(0, maxChars) + "\n\n[... Oma-Hinweis: Das Gespräch wurde gekürzt, da es zu lang war! ...]";
    }

    let safeContext = context || '';
    if (safeContext.length > 5000) {
        safeContext = safeContext.slice(0, 5000) + "...";
    }

    const parts: any[] = [{ text: `Kontext: ${safeContext}\n\nGespräch/Input:\n${safeConversation}` }];
    
    let languageInstruction = `Antworte auf Deutsch.`;
    if (language === 'ru') {
        languageInstruction = `Antworte auf Russisch.`;
    }
    
    if (imageBase64) {
        const base64Data = (imageBase64.split(',')[1] || imageBase64).trim();
        parts.push({
            inlineData: { mimeType: "image/jpeg", data: base64Data }
        });
    }

    const response = await getAi().models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts },
        config: {
            systemInstruction: systemInstruction + `\n${languageInstruction}\nGib deine Antwort als JSON gemäß dem Schema aus.`,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    zusammenfassung: { type: Type.STRING },
                    narzissmus_score: { type: Type.NUMBER },
                    manipulations_index: { type: Type.NUMBER },
                    gaslighting_level: { type: Type.STRING },
                    oma_sprichwort: { type: Type.STRING },
                    gegenrede_tipps: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                    erkannte_muster: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                muster_name: { type: Type.STRING },
                                zitat: { type: Type.STRING },
                                erklaerung: { type: Type.STRING }
                            },
                            required: ["muster_name", "zitat", "erklaerung"]
                        }
                    },
                    sentiment_flow: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                label: { type: Type.STRING },
                                score: { type: Type.NUMBER }
                            },
                            required: ["label", "score"]
                        }
                    },
                    omas_ratschlag: {
                        type: Type.OBJECT,
                        properties: {
                            fazit: { type: Type.STRING },
                            tipps: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        titel: { type: Type.STRING },
                                        text: { type: Type.STRING }
                                    },
                                    required: ["titel", "text"]
                                }
                            }
                        },
                        required: ["fazit", "tipps"]
                    }
                },
                required: [
                    "zusammenfassung",
                    "narzissmus_score",
                    "manipulations_index",
                    "gaslighting_level",
                    "oma_sprichwort",
                    "gegenrede_tipps",
                    "erkannte_muster",
                    "sentiment_flow",
                    "omas_ratschlag"
                ]
            }
        }
    });

    const result = JSON.parse(response.text.trim());
    const analysisId = new Date().toISOString() + Math.random();

    return {
        ...result,
        id: analysisId,
        timestamp: Date.now(),
        original_text: conversation || "[Bild-Analyse]",
        image_url: imageBase64,
        chat_history: []
    };
};

export const sendChatMessage = async (analysisId: string, message: string, result?: AnalysisResult): Promise<string> => {
    let chat = chatSessions.get(analysisId);
    
    if (!chat) {
        let customizedInstruction = systemInstruction;
        if (result) {
            customizedInstruction = `${systemInstruction}

ZUSÄTZLICHER KONTEXT DER AKTUELLEN ANALYSE:
Der Nutzer hat folgende Konversation zur Analyse eingereicht:
"${result.original_text || '[Bild/Screenshot-Inhalt]'}"

Hier ist das Analyse-Ergebnis, das du bereits ermittelt hast:
- Zusammenfassung/Einschätzung: "${result.zusammenfassung}"
- Narzissmus-Score: ${result.narzissmus_score}/100
- Manipulations-Index: ${result.manipulations_index ?? 'unbekannt'}%
- Gaslighting-Gefahr: ${result.gaslighting_level ?? 'Keine'}
- Passendes norddeutsches Sprichwort: "${result.oma_sprichwort ?? ''}"
- Vorgeschlagene Gegenrede / Kontermustersätze: ${result.gegenrede_tipps?.map(t => `"${t}"`).join(', ') ?? 'Keine'}

Bitte beziehe dich direkt auf diesen analysierten Dialog und diese Daten, wenn der Nutzer dir Detailfragen stellt oder nach Rat bittet! Beantworte alle Fragen im gewohnten Oma-Ton: liebevoll, pragmatisch, lebenserfahren und norddeutsch-frech.`;
        }

        chat = getAi().chats.create({
            model: 'gemini-3.5-flash',
            config: { systemInstruction: customizedInstruction }
        });
        chatSessions.set(analysisId, chat);
    }

    const response = await chat.sendMessage({ message });
    return response.text;
};

export const generateOmaSpeech = async (text: string): Promise<Uint8Array> => {
    const response = await getAi().models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: `Sag mit der Stimme einer weisen, norddeutschen Oma: ${text}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' } // 'Kore' klingt etwas gesetzter/weiblicher
                }
            }
        }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("Kein Audio generiert");
    
    return decodeBase64ToUint8(base64Audio);
};

// Hilfsfunktionen für Audio
function decodeBase64ToUint8(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

let activeAudioContext: AudioContext | null = null;
let activeAudioSource: AudioBufferSourceNode | null = null;

export async function stopCurrentSpeech() {
    if (activeAudioSource) {
        try {
            activeAudioSource.stop();
        } catch (e) {}
        activeAudioSource = null;
    }
    if (activeAudioContext) {
        try {
            await activeAudioContext.close();
        } catch (e) {}
        activeAudioContext = null;
    }
}

export function playPcmAudio(data: Uint8Array): Promise<void> {
    return new Promise(async (resolve) => {
        await stopCurrentSpeech();

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) {
            console.warn("AudioContext is not supported in this browser.");
            resolve();
            return;
        }

        const ctx = new AudioContextClass({ sampleRate: 24000 });
        activeAudioContext = ctx;

        // Safe creation of Int16Array using a sliced aligned buffer
        const alignedBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
        const dataInt16 = new Int16Array(alignedBuffer);
        const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        
        for (let i = 0; i < dataInt16.length; i++) {
            channelData[i] = dataInt16[i] / 32768.0;
        }
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        
        activeAudioSource = source;

        source.onended = () => {
            if (activeAudioContext === ctx) {
                ctx.close().catch(() => {});
                activeAudioContext = null;
                activeAudioSource = null;
            }
            resolve();
        };

        source.start();
    });
}
