import React from 'react';
import { useState, useEffect } from 'react';
import { Home, Plus, Users } from 'lucide-react';

interface MobileBottomNavProps {
  onUploadEventClick: () => void;
  onFeedClick: () => void;
}

const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onUploadEventClick, onFeedClick }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Check if any modal is open by looking for modal elements in the DOM
  useEffect(() => {
    const checkForModals = () => {
      const modals = document.querySelectorAll('[class*="fixed"][class*="inset-0"][class*="z-50"]');
      setIsModalOpen(modals.length > 0);
    };

    // Check immediately
    checkForModals();

    // Set up observer to watch for modal changes
    const observer = new MutationObserver(checkForModals);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  const handleHomeClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  return (
    <>
      {/* Bottom Navigation */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ${
        isModalOpen ? 'translate-y-full' : 'translate-y-0'
      }`}>
      {/* Background with blur effect */}
      <div className="bg-[#0F0F1A]/95 backdrop-blur-md border-t border-white/10 shadow-2xl">
        <div className="flex items-center justify-around py-2 px-4">
          
          {/* Home */}
          <button
            onClick={handleHomeClick}
            className="flex flex-col items-center justify-center p-3 rounded-2xl hover:bg-white/5 transition-all duration-300 group"
          >
            <div className="p-2 rounded-xl bg-gradient-to-r from-[#7B2FFF] to-[#EB05CC] group-hover:from-[#EB05CC] group-hover:to-[#7B2FFF] transition-all duration-300 shadow-lg group-hover:shadow-xl transform group-hover:scale-110">
              <Home className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-white/70 mt-1 group-hover:text-[#EB05CC] transition-colors">
              Domov
            </span>
          </button>

          {/* Social Feed */}
          <button
            onClick={onFeedClick}
            className="flex flex-col items-center justify-center p-3 rounded-2xl hover:bg-white/5 transition-all duration-300 group"
          >
            <div className="p-2 rounded-xl bg-gradient-to-r from-[#00DDFA] to-[#7B2FFF] group-hover:from-[#7B2FFF] group-hover:to-[#00DDFA] transition-all duration-300 shadow-lg group-hover:shadow-xl transform group-hover:scale-110">
              <Users className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-white/70 mt-1 group-hover:text-[#00DDFA] transition-colors">
              Feed
            </span>
          </button>

          {/* Upload Events */}
          <button
            onClick={onUploadEventClick}
            className="flex flex-col items-center justify-center p-3 rounded-2xl hover:bg-white/5 transition-all duration-300 group"
          >
            <div className="p-2 rounded-xl bg-gradient-to-r from-[#EB05CC] to-[#00DDFA] group-hover:from-[#00DDFA] group-hover:to-[#EB05CC] transition-all duration-300 shadow-lg group-hover:shadow-xl transform group-hover:scale-110">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-white/70 mt-1 group-hover:text-[#EB05CC] transition-colors">
              Objavi
            </span>
          </button>

        </div>
      </div>
      
      {/* Safe area for phones with home indicator */}
      <div className="h-safe-area-inset-bottom bg-[#0F0F1A]/95 backdrop-blur-md"></div>
    </div>
    </>
  );
};

export default MobileBottomNav;