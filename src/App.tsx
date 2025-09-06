import React, { useState } from 'react';
import { DocumentUpload } from './components/DocumentUpload';
import { ChatInterface } from './components/ChatInterface';
import { DocumentList } from './components/DocumentList';
import { Header } from './components/Header';
import { FileText, MessageSquare, Upload } from 'lucide-react';

type View = 'upload' | 'chat' | 'documents';

function App() {
  const [currentView, setCurrentView] = useState<View>('upload');
  const [chatSessionId, setChatSessionId] = useState<string>('');

  const handleDocumentUploaded = (sessionId: string) => {
    setChatSessionId(sessionId);
    setCurrentView('chat');
  };

  const renderView = () => {
    switch (currentView) {
      case 'upload':
        return <DocumentUpload onDocumentUploaded={handleDocumentUploaded} />;
      case 'chat':
        return <ChatInterface sessionId={chatSessionId} />;
      case 'documents':
        return <DocumentList />;
      default:
        return <DocumentUpload onDocumentUploaded={handleDocumentUploaded} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-2 mb-8 inline-flex">
          <button
            onClick={() => setCurrentView('upload')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
              currentView === 'upload'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <Upload size={16} />
            Upload
          </button>
          <button
            onClick={() => setCurrentView('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
              currentView === 'chat'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <MessageSquare size={16} />
            Chat
          </button>
          <button
            onClick={() => setCurrentView('documents')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
              currentView === 'documents'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <FileText size={16} />
            Documents
          </button>
        </div>

        {/* Main Content */}
        <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
          {renderView()}
        </div>
      </div>
    </div>
  );
}

export default App;