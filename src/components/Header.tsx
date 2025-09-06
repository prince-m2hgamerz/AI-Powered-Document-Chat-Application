import React from 'react';
import { Brain, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="bg-gradient-to-br from-blue-600 to-emerald-600 p-2 rounded-xl">
              <Brain size={24} className="text-white" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Sparkles size={12} className="text-orange-500 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 via-emerald-600 to-blue-600 bg-clip-text text-transparent">
              DocuChat AI
            </h1>
            <p className="text-sm text-slate-600">
              Chat with your documents using AI
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};