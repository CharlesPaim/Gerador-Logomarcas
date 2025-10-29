import { GoogleGenAI, Modality } from "@google/genai";

const getGeminiClient = () => {
    // API_KEY is automatically injected by the execution environment.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("A variável de ambiente API_KEY não foi definida");
    }
    return new GoogleGenAI({ apiKey });
};

export const generateLogos = async (prompt: string): Promise<string[]> => {
    const ai = getGeminiClient();
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `um logo moderno em estilo de vetor para: ${prompt}. O logo deve estar em um fundo limpo e sólido.`,
            config: {
                numberOfImages: 3,
                outputMimeType: 'image/png',
                aspectRatio: '1:1',
            },
        });

        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("A API não retornou nenhuma imagem.");
        }

        return response.generatedImages.map(img => img.image.imageBytes);

    } catch (error) {
        console.error("Erro ao gerar logos:", error);
        throw new Error("Falha ao gerar logos com a API Imagen.");
    }
};

// Fix: Add and export editImage function to resolve import error.
export const editImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    const ai = getGeminiClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData?.data) {
                return part.inlineData.data;
            }
        }

        throw new Error("A API não retornou uma imagem editada.");

    } catch (error) {
        console.error("Erro ao editar imagem:", error);
        throw new Error("Falha ao editar imagem com a API Gemini.");
    }
};
