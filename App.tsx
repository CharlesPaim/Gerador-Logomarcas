
import React from 'react';
import LogoGenerator from './components/LogoGenerator';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-500 to-pink-500">
            Estúdio de Imagens Gemini
          </h1>
          <p className="mt-2 text-lg text-gray-400">Criação de Logos com Inteligência Artificial</p>
        </header>

        <main>
          <LogoGenerator />
        </main>
      </div>
    </div>
  );
};

export default App;
