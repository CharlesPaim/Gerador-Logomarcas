
import React, { useState, useCallback } from 'react';
import { editImage } from '../services/geminiService';
import Button from './common/Button';
import Spinner from './common/Spinner';

const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [originalImage, setOriginalImage] = useState<{ data: string; mimeType: string; name: string; } | null>({ data: 'https://picsum.photos/id/1018/1024/768', mimeType: 'image/jpeg', name: 'Placeholder Image' });
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setOriginalImage({ data: `data:${file.type};base64,${base64String}`, mimeType: file.type, name: file.name });
        setEditedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalImage || !prompt) {
      setError("Please upload an image and enter a prompt.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
      const base64Data = originalImage.data.startsWith('data:') 
        ? originalImage.data.split(',')[1]
        : originalImage.data;
        
      if (!base64Data) {
        throw new Error("Could not extract base64 data from original image.");
      }
      
      const resultBase64 = await editImage(base64Data, originalImage.mimeType, prompt);
      setEditedImage(`data:image/png;base64,${resultBase64}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [prompt, originalImage]);

  const ImageDisplay = ({ title, src, name }: { title: string; src: string | null; name?: string; }) => (
    <div className="w-full bg-gray-800 rounded-lg shadow-inner p-4 flex flex-col items-center justify-center min-h-[300px] md:min-h-[400px]">
      <h3 className="text-lg font-semibold text-gray-300 mb-4">{title}</h3>
      <div className="w-full h-full flex items-center justify-center">
        {src ? (
          <img src={src} alt={title} className="max-w-full max-h-full object-contain rounded-md" />
        ) : (
          <div className="text-gray-500">Your image will appear here.</div>
        )}
      </div>
      {name && <p className="text-xs text-gray-500 mt-2 truncate max-w-full">{name}</p>}
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col md:flex-row gap-4 items-center">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Add a retro filter, make it black and white..."
          className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-gray-400"
          disabled={isLoading}
        />
        <Button type="submit" disabled={isLoading || !prompt || !originalImage}>
          {isLoading ? <Spinner /> : 'Apply Edit'}
        </Button>
      </form>
      
      {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-md text-center">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <ImageDisplay title="Original Image" src={originalImage?.data || null} name={originalImage?.name}/>
          <div className="mt-4">
             <label htmlFor="file-upload" className="w-full cursor-pointer bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition duration-300 text-center block">
                Upload New Image
              </label>
              <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
          </div>
        </div>
        <ImageDisplay title="Edited Image" src={editedImage} />
      </div>
    </div>
  );
};

export default ImageEditor;
