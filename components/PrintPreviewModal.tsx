import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Modal from './ui/Modal';
import Button from './ui/Button';
import PrintableView from './PrintableView';
import type { AnalysisResult } from '../types';

interface PrintPreviewModalProps {
    result: AnalysisResult;
    onClose: () => void;
}

const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({ result, onClose }) => {
    const printRoot = document.getElementById('print-root');
    const [iframeRoot, setIframeRoot] = useState<HTMLElement | null>(null);

    const handlePrint = () => {
        const iframe = document.querySelector('iframe[title="Druckvorschau"]') as HTMLIFrameElement;
        if (iframe && iframe.contentWindow) {
            try {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
            } catch (err) {
                console.error("Iframe-Drucken fehlgeschlagen, wechsle zu Standard-Druck:", err);
                window.print();
            }
        } else {
            window.print();
        }
    };

    return (
        <>
            <Modal isOpen={true} onClose={onClose} title="Druckvorschau / PDF-Export" size="full">
                <div className="space-y-4">
                    {/* PDF Guide Callout */}
                    <div className="flex items-start gap-3 bg-purple-950/20 border border-purple-800/40 p-3.5 rounded-xl text-xs text-purple-200">
                        <span className="text-lg leading-none select-none">💡</span>
                        <div>
                            <p className="font-semibold text-purple-300 mb-0.5">Omas Tipp für den PDF-Export:</p>
                            <p className="leading-relaxed opacity-90">
                                Du kannst dieses Dokument ganz einfach als digitale <strong>PDF-Datei speichern</strong>! Klicke unten auf <strong>"Drucken / PDF speichern"</strong> und wähle im sich öffnenden Druckmenü deines Browsers bei Drucker/Ziel einfach <strong>"Als PDF speichern"</strong> (oder "In PDF drucken") aus.
                            </p>
                        </div>
                    </div>

                    {/* Paper Mockup Container */}
                    <div 
                        className="bg-slate-900 border border-slate-800/80 h-[62vh] overflow-y-auto p-4 md:p-8 rounded-xl shadow-inner flex justify-center items-start"
                    >
                         {/* The iframe provides an isolated preview that won't be affected by the main page's styles */}
                        <iframe 
                            srcDoc={`
                                <html>
                                    <head>
                                        <title>Druckvorschau</title>
                                        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Poppins:wght@400;600&display=swap" rel="stylesheet">
                                        <style>
                                            @media print { body { -webkit-print-color-adjust: exact; } }
                                            body { margin: 0; background-color: #ffffff; }
                                        </style>
                                    </head>
                                    <body>
                                        <div id="iframe-print-root"></div>
                                    </body>
                                </html>
                            `}
                            className="w-full max-w-3xl h-full bg-white rounded-lg shadow-2xl overflow-hidden border border-slate-700/50"
                            title="Druckvorschau"
                            onLoad={(e) => {
                                const iframe = e.target as HTMLIFrameElement;
                                const iframeDoc = iframe.contentDocument;
                                if (iframeDoc) {
                                    const iframeRootEl = iframeDoc.getElementById('iframe-print-root');
                                    if (iframeRootEl) {
                                        setIframeRoot(iframeRootEl);
                                    }
                                }
                            }}
                        />
                        {iframeRoot && createPortal(<PrintableView result={result} />, iframeRoot)}
                    </div>
                    <div className="flex justify-end gap-2.5 pt-2">
                        <Button variant="secondary" onClick={onClose} className="px-5">Schließen</Button>
                        <Button 
                            onClick={handlePrint} 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 border-0 font-bold px-6 shadow-md"
                        >
                            🖨️ Drucken / PDF speichern
                        </Button>
                    </div>
                </div>
                {/* The actual print content is hidden and prepared for the browser's print function */}
                <style>
                    {`
                        @media print {
                            body > #root {
                                display: none !important;
                            }
                            #print-root {
                                display: block !important;
                            }
                        }
                    `}
                </style>
            </Modal>
            {printRoot && createPortal(<PrintableView result={result} />, printRoot)}
        </>
    );
};

export default PrintPreviewModal;
