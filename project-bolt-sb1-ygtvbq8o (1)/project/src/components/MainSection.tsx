import React from 'react';
import SloveniaMap from './SloveniaMap';

interface MainSectionProps {
  onRegionClick: (region: string) => void;
  selectedRegion: string | null;
  regionEventCounts: { [key: string]: number };
}

const MainSection: React.FC<MainSectionProps> = ({ onRegionClick, selectedRegion, regionEventCounts }) => {
  return (
    <section className="relative min-h-[60vh] md:min-h-screen flex flex-col items-center justify-center py-4 md:py-20 px-2 md:px-8 overflow-hidden">
     <div className="absolute inset-0 bg-gradient-to-b from-[#373766] via-[#6334b5] to-[#242454] bg-gradient-animate"></div>

      <div className="absolute inset-0 opacity-20 md:opacity-30">
        <div className="absolute top-10 md:top-20 left-5 md:left-10 w-64 md:w-96 h-64 md:h-96 bg-[#00DDFA] rounded-full blur-[100px] md:blur-[120px] animate-float"></div>
        <div className="absolute bottom-10 md:bottom-20 right-5 md:right-10 w-64 md:w-96 h-64 md:h-96 bg-[#EB05CC] rounded-full blur-[100px] md:blur-[120px] animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-64 md:w-96 h-64 md:h-96 bg-[#7B2FFF] rounded-full blur-[100px] md:blur-[120px] animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative z-10 text-center mb-4 md:mb-12 w-full px-2">
        <h1 className="text-4xl md:text-7xl lg:text-8xl font-black leading-tight mb-3 md:mb-6">
          <span className="text-white">Kam gremo </span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00DDFA] via-[#7B2FFF] to-[#EB05CC]">
            Žurat
          </span>
          <span className="text-white">?</span>
        </h1>
        <p className="text-base md:text-2xl text-white/70 font-medium px-2">
          Izberi regijo in odkrij dogodke, žure in koncerte
        </p>
      </div>

      <div className="relative z-10 w-full px-0 md:px-4">
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl md:rounded-3xl p-3 md:p-8 border border-white/10 shadow-2xl">
          <SloveniaMap
            onRegionClick={onRegionClick}
            selectedRegion={selectedRegion}
            regionEventCounts={regionEventCounts}
          />
        </div>
      </div>
    </section>
  );
};

export default MainSection;
