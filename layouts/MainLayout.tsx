import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import AIAssistantButton from '../components/AIAssistantButton';
import AIAssistantModal from '../components/AIAssistantModal';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-aliant-grey-light dark:bg-aliant-blue-dark">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-aliant-grey-light dark:bg-aliant-blue-dark">
          <div className="container mx-auto px-6 py-8">
             <div className="animate-fadeIn">
              <Breadcrumbs />
              {children}
            </div>
          </div>
        </main>
      </div>

      <AIAssistantButton />
      <AIAssistantModal />
    </div>
  );
};

export default MainLayout;
