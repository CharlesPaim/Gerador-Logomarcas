
import React, { useState, useCallback } from 'react';
import { generateLogos } from '../services/geminiService';
import { GeneratedImage } from '../types';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { IconDownload, IconShare, IconCopy, IconCheck } from './common/Icon';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';

const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
  const res = await fetch(dataUrl);
  return await res.blob();
};

const LogoCard: React.FC<{ image: GeneratedImage }> = ({ image }) => {
    const { isCopied, copy } = useCopyToClipboard();

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = image.src;
        link.download = `logo-${image.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleCopy = async () => {
        try {
            const blob = await dataUrlToBlob(image.src);
            await copy(blob);
        } catch (error) {
            console.error('Falha ao copiar imagem:', error);
            alert('Falha ao copiar imagem. Por favor, tente novamente.');
        }
    };

    const handleShare = async () => {
        try {
            const blob = await dataUrlToBlob(image.src);
            const file = new File([blob], `logo-${image.id}.png`, { type: blob.type });
            if (navigator.share && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: 'Veja este logo!',
                    text: 'Gerado com o Estúdio de Imagens Gemini.',
                    files: [file],
                });
            } else {
                alert('A API de Compartilhamento Web não é suportada no seu navegador, ou o compartilhamento de arquivos não é permitido.');
            }
        } catch (error) {
            console.error('Erro ao compartilhar:', error);
            alert('Não foi possível compartilhar a imagem.');
        }
    };
    
    const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; label: string }> = ({ onClick, children, label }) => (
        <button
            onClick={onClick}
            aria-label={label}
            className="p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-75 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
            {children}
        </button>
    );

    return (
        <div className="relative group aspect-square bg-gray-800 rounded-lg shadow-inner flex items-center justify-center overflow-hidden">
            <img src={image.src} alt="Logo Gerado" className="w-full h-full object-contain" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity duration-300 flex items-center justify-center">
                <div className="flex space-x-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {navigator.share && <ActionButton onClick={handleShare} label="Compartilhar"><IconShare /></ActionButton>}
                    <ActionButton onClick={handleDownload} label="Baixar"><IconDownload /></ActionButton>
                    <ActionButton onClick={handleCopy} label={isCopied ? "Copiado" : "Copiar"}>
                        {isCopied ? <IconCheck /> : <IconCopy />}
                    </ActionButton>
                </div>
            </div>
        </div>
    );
};


const LogoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [logos, setLogos] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) {
      setError("Por favor, insira um tema para o logo.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setLogos([]);

    try {
      const results = await generateLogos(prompt);
      const generatedImages: GeneratedImage[] = results.map((base64, index) => ({
        id: `${Date.now()}-${index}`,
        src: `data:image/png;base64,${base64}`,
      }));
      setLogos(generatedImages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro desconhecido.");
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col md:flex-row gap-4 items-center">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Digite um tema, ex: 'grupo '100 Fome' para distribuir alimentos'"
          className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-gray-400"
          disabled={isLoading}
        />
        <Button type="submit" disabled={isLoading || !prompt}>
          {isLoading ? <Spinner /> : 'Gerar Logos'}
        </Button>
      </form>
      
      {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-md text-center">{error}</div>}

      {isLoading && (
        <div className="text-center text-gray-400 flex flex-col items-center gap-4">
            <Spinner />
            <p>Gerando seus logos... Isso pode levar um momento.</p>
        </div>
      )}
      
      {logos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {logos.map((logo) => (
            <LogoCard key={logo.id} image={logo} />
          ))}
        </div>
      )}
    </div>
  );
};

export default LogoGenerator;
