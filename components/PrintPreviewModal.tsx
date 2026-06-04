import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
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
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const offscreenPdfRef = useRef<HTMLDivElement>(null);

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

    const handleDirectPdfExport = async () => {
        if (!offscreenPdfRef.current) return;
        setIsGeneratingPdf(true);
        try {
            const element = offscreenPdfRef.current;
            
            // Wait brief moment for layout/paint to settle
            await new Promise((resolve) => setTimeout(resolve, 100));

            const canvas = await html2canvas(element, {
                scale: 2, // Retain crystal clear text & graphics
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                windowWidth: 800
            });

            const imgData = canvas.toDataURL('image/png');
            
            // Initialise PDF in A4 format: 210mm x 297mm
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgWidth = 210;
            const pageHeight = 297;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;

            // Page 1
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
            heightLeft -= pageHeight;

            // Multi-page layout
            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
                heightLeft -= pageHeight;
            }

            const filename = `omas-analysebericht-${result.id.slice(0, 8)}.pdf`;
            pdf.save(filename);
        } catch (err) {
            console.error("Direct PDF export failed:", err);
            // Display friendly fallback warning
            alert("Hoppla! Beim direkten PDF-Export gab es ein Problem. Oma empfiehlt: Klicke unten einfach auf 'Drucken / PDF speichern' und wähle dort deinen Drucker oder 'Als PDF speichern' aus!");
        } finally {
            setIsGeneratingPdf(false);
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
                            <p className="font-semibold text-purple-300 mb-0.5">Omas Tipp für deinen Analyse-Bericht:</p>
                            <p className="leading-relaxed opacity-90">
                                Du kannst den Bericht jetzt entweder direkt als fertig formatierte <strong>PDF-Datei herunterladen</strong> oder den klassischen <strong>Ausdruck starten</strong>. Wähle einfach deine bevorzugte Methode unten aus!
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
                    
                    <div className="flex justify-between items-center gap-2 pt-2 border-t border-slate-800/40">
                        <p className="text-xs text-slate-500 italic max-w-md hidden sm:block">
                            * Oma hat extra feines Papier für den Druckbericht herausgelegt.
                        </p>
                        <div className="flex justify-end gap-2.5 w-full sm:w-auto">
                            <Button variant="secondary" onClick={onClose} className="px-5">Schließen</Button>
                            
                            <Button
                                onClick={handleDirectPdfExport}
                                disabled={isGeneratingPdf}
                                className="bg-purple-600 hover:bg-purple-700 border-0 font-bold px-5 shadow-md flex items-center gap-1.5 transition-all text-white"
                            >
                                {isGeneratingPdf ? (
                                    <>
                                        <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white mr-1.5" />
                                        PDF wird erstellt...
                                    </>
                                ) : (
                                    <>
                                        📥 PDF direkt laden
                                    </>
                                )}
                            </Button>

                            <Button 
                                onClick={handlePrint} 
                                disabled={isGeneratingPdf}
                                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 border-0 font-bold px-6 shadow-md"
                            >
                                🖨️ Drucken / PDF speichern
                            </Button>
                        </div>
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
            
            {/* Portaled print view for standard printer trigger */}
            {printRoot && createPortal(<PrintableView result={result} />, printRoot)}

            {/* Completely unclipped offscreen element for high-fidelity canvas generation */}
            <div 
                ref={offscreenPdfRef}
                style={{
                    position: 'fixed',
                    left: '-2000px', // high negative offset to stay hidden
                    top: '0',
                    width: '794px', // Standard pixels corresponding to ~210mm A4 width at standard DPI
                    backgroundColor: '#ffffff',
                    zIndex: -9999,
                    pointerEvents: 'none'
                }}
            >
                <PrintableView result={result} />
            </div>
        </>
    );
};

export default PrintPreviewModal;
