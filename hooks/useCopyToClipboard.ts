
import { useState, useCallback, useEffect } from 'react';

export const useCopyToClipboard = () => {
    const [isCopied, setIsCopied] = useState(false);

    const copy = useCallback(async (blob: Blob) => {
        if (!navigator.clipboard?.write) {
            console.warn("API da área de transferência não disponível");
            return;
        }

        try {
            await navigator.clipboard.write([
                new ClipboardItem({
                    [blob.type]: blob
                })
            ]);
            setIsCopied(true);
        } catch (error) {
            console.error("Falha ao copiar imagem para a área de transferência", error);
            setIsCopied(false);
        }
    }, []);

    useEffect(() => {
        if (isCopied) {
            const timer = setTimeout(() => {
                setIsCopied(false);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [isCopied]);

    return { isCopied, copy };
};
