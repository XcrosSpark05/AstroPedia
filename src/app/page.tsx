"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { getSpaceEvents } from '@/lib/nasa';
import { celestialBodies } from '@/lib/celestial';
import { AstroChat } from '../components/ui/AstroChat';

const AstroGlobe = dynamic(() => import('@/components/globe/AstroGlobe'), { 
  ssr: false,
  loading: () => <div className="h-screen w-full bg-[#00050a] animate-pulse" />
});

export default function Home() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanTrigger, setScanTrigger] = useState(0);
  const [detectedLocation, setDetectedLocation] = useState<any>(null);
  const [userCity, setUserCity] = useState<string>("LOCATING...");
  const [userCoords, setUserCoords] = useState<{lat: number, lng: number} | null>(null);
  const [skyIntel, setSkyIntel] = useState<{
    clouds: number;
    visibility: string;
    precipitation: number;
  }>({ clouds: 0, visibility: "Checking...", precipitation: 0 });
  
  // ✅ UI State Management
  const [selectedBody, setSelectedBody] = useState<any>(null);
  const [resetViewTrigger, setResetViewTrigger] = useState(0);
  const [showDataStream, setShowDataStream] = useState(false);
  const [showPlanetMenu, setShowPlanetMenu] = useState(false);

  const [localPass, setLocalPass] = useState<string>("CALCULATING ORBIT...");
  const [moonPhase, setMoonPhase] = useState<string>("SYNCING...");

  const bodyImages: { [key: string]: string } = {
    sun: "https://clipartcraft.com/images/sun-transparent-background-real-1.png",
    sirius: "https://cdn.pixabay.com/photo/2023/10/20/03/31/sirius-a-8328086_640.png",
    earth: "https://th.bing.com/th/id/R.572ff030012244f144c2cbcf58b24f1e?rik=QtKf1hKsdmZ2EA&riu=http%3a%2f%2fupload.wikimedia.org%2fwikipedia%2fcommons%2f2%2f22%2fEarth_Western_Hemisphere_transparent_background.png&ehk=wSwYrG0UteiCv8F8%2bPGAzGeZtJHtad9l3n3dSccP5eY%3d&risl=1&pid=ImgRaw&r=0",
    moon: "https://www.pngitem.com/pimgs/b/119-1198658_full-moon-png.png",
    mercury: "https://pngteam.com/images/mercury-planet-png-903x884_d96567bc_transparent_202728.png.png",
    venus: "https://www.pngall.com/wp-content/uploads/11/Venus-PNG-Photo.png",
    mars: "https://i.pinimg.com/originals/f8/d6/88/f8d688b8b4c45922162154b35763e04c.png",
    jupiter: "https://static.vecteezy.com/system/resources/previews/045/549/616/non_2x/jupiter-planet-transparent-background-free-png.png",
    saturn: "https://png.pngtree.com/png-vector/20240123/ourmid/pngtree-saturn-isolated-planet-png-image_11466717.png",
    uranus: "https://static.vecteezy.com/system/resources/previews/046/498/131/non_2x/uranus-planet-isolated-on-transparent-background-free-png.png",
    neptune: "https://clipground.com/images/neptune-png-6.png",
    europa: "https://www.solarsystemscope.com/spacepedia/images/handbook/renders/europa.png",
    ganymede: "https://clipart-library.com/images_k/moons-transparent/moons-transparent-6.png",
    iss: "https://pluspng.com/img-png/iss-png-mission-800.png",
    hubble: "https://png.pngtree.com/png-vector/20240104/ourmid/pngtree-hubble-space-telescope-hovers-in-space-cut-out-astronomy-png-image_11273990.png",
    pluto: "https://png.pngtree.com/png-clipart/20240828/original/pngtree-close-up-of-pluto-planet-png-image_15870955.png",
    halley: "https://cdn140.picsart.com/280508998052211.png"
  };

  const categories = ["Stars", "Planets", "Moons", "Artificial", "Other"];

  useEffect(() => {
    getSpaceEvents().then((data) => {
      setEvents(data);
      setLoading(false);
    });

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lng: longitude });

        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
          const data = await res.json();
          setUserCity(data.city?.toUpperCase() || "STATION ACTIVE");
        } catch (e) { setUserCity("STATION ACTIVE"); }

        setLocalPass("Tonight @ 19:42 (4m duration)");
        const phase = (new Date().getDate() % 29.5) < 15 ? "Waxing Gibbous" : "Waning Crescent";
        setMoonPhase(phase);
      });
    }
  }, []);

  useEffect(() => {
    if (userCoords) {
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${userCoords.lat}&longitude=${userCoords.lng}&current=cloud_cover,precipitation`)
        .then(res => res.json())
        .then(data => {
          setSkyIntel({
            clouds: data.current.cloud_cover,
            precipitation: data.current.precipitation || 0,
            visibility: data.current.cloud_cover < 20 ? "OPTIMAL" : "FAIR"
          });
        });
    }
  }, [userCoords]);

  return (
    <main className="relative h-screen w-full bg-[#00050a] overflow-hidden font-mono text-white selection:bg-blue-500/30">
      
      {/* 1. CINEMATIC GLOBE LAYER */}
      <div className={`absolute inset-0 z-0 transition-all duration-1000 ease-in-out ${selectedBody || showPlanetMenu ? 'blur-2xl scale-110' : 'blur-0 scale-100'}`}>
        <AstroGlobe scanTrigger={scanTrigger} userCoords={userCoords} onEventDetected={setDetectedLocation} onBodySelect={setSelectedBody} resetTrigger={resetViewTrigger} />
      </div>

      {/* ✅ 2. AI Chat (Z-Index fix for mobile input) */}
      <div className="z-[150] relative">
         <AstroChat isVisible={!!selectedBody} currentBody={selectedBody?.name} />
      </div>

      {/* 3. ATMOSPHERIC FORECASTER (Responsive Adjustments) */}
      <div className={`absolute top-24 lg:top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto transition-all duration-700 
        ${selectedBody ? 'opacity-0 -translate-y-10 scale-95 pointer-events-none' : 'opacity-100 translate-y-0 scale-100'}`}>
        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 px-4 lg:px-8 py-2 lg:py-3 rounded-full shadow-2xl flex items-center gap-4 lg:gap-8 whitespace-nowrap">
           <div className="flex flex-col border-r border-white/10 pr-4 lg:pr-6">
              <span className="text-[7px] lg:text-[8px] text-blue-400 font-black uppercase tracking-widest mb-0.5 lg:mb-1">Atmosphere</span>
              <span className="text-[9px] lg:text-[10px] font-bold text-white uppercase">{skyIntel.visibility} SKY</span>
           </div>
           <div className="flex flex-col border-r border-white/10 pr-4 lg:pr-6">
              <span className="text-[7px] lg:text-[8px] text-slate-500 font-black uppercase tracking-widest mb-0.5 lg:mb-1">Precip</span>
              <div className="flex items-center gap-1 lg:gap-2">
                 <div className="w-1 lg:w-1.5 h-1 lg:h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                 <span className="text-[9px] lg:text-[10px] font-bold text-white">{skyIntel.precipitation}%</span>
              </div>
           </div>
           <div className="flex flex-col">
              <span className="text-[7px] lg:text-[8px] text-slate-500 font-black uppercase tracking-widest mb-0.5 lg:mb-1">Sector</span>
              <span className="text-[9px] lg:text-[10px] font-bold text-white uppercase italic tracking-tighter truncate max-w-[80px] lg:max-w-none">{userCity}</span>
           </div>
        </div>
      </div>

      {/* 4. PLANET MENU OVERLAY (Responsive Grid) */}
      <div className={`absolute inset-0 z-[200] flex flex-col items-center bg-black/80 lg:bg-black/60 backdrop-blur-md overflow-y-auto pt-24 lg:pt-20 pb-32 transition-all duration-700 
        ${showPlanetMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <h3 className="text-[10px] lg:text-xs text-blue-400 font-black uppercase tracking-[0.4em] lg:tracking-[0.8em] mb-12 lg:mb-20 animate-pulse text-center px-4">Celestial Atlas System</h3>
        <div className="w-full max-w-7xl px-6 lg:px-10 space-y-16 lg:space-y-24">
          {categories.map(cat => (
            <div key={cat} className="space-y-6 lg:space-y-10">
              <div className="flex items-center gap-4 lg:gap-6"><h4 className="text-[8px] lg:text-[10px] font-black text-blue-500/50 uppercase tracking-[0.3em] lg:tracking-[0.5em] whitespace-nowrap">{cat}</h4><div className="h-[1px] w-full bg-blue-500/20" /></div>
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 lg:gap-12">
                {celestialBodies.filter(b => b.category === cat).map(planet => (
                  <div key={planet.id} onClick={() => { setSelectedBody(planet); setShowPlanetMenu(false); }} className="group flex flex-col items-center cursor-pointer transition-all hover:scale-110 w-20 lg:w-24">
                    <img src={bodyImages[planet.id] || bodyImages.moon} className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-contain mb-3 lg:mb-4 shadow-2xl group-hover:border-blue-500/50 transition-all" />
                    <span className="text-[8px] lg:text-[9px] font-bold text-slate-400 group-hover:text-white transition-colors text-center uppercase tracking-widest leading-tight">{planet.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => setShowPlanetMenu(false)} className="fixed bottom-6 lg:bottom-10 bg-white/5 border border-white/10 px-8 lg:px-10 py-3 lg:py-4 rounded-full text-[8px] lg:text-[10px] font-black tracking-[0.3em] lg:tracking-[0.4em] hover:bg-blue-600 transition-all uppercase">[ Return to Dashboard ]</button>
      </div>

      {/* 5. CENTRAL CELESTIAL FOCUS (Scaling for small screens) */}
      <div className={`absolute inset-0 z-10 flex items-center justify-center pointer-events-none transition-opacity duration-1000 ease-in-out ${selectedBody ? 'opacity-100' : 'opacity-0'}`}>
        {selectedBody && (
          <div className="relative">
            <div className={`absolute inset-0 rounded-full blur-[60px] lg:blur-[120px] opacity-40 animate-pulse ${selectedBody.id === 'sun' ? 'bg-orange-600' : 'bg-blue-400'}`} />
            <img src={bodyImages[selectedBody.id]} className={`relative w-64 h-64 md:w-[450px] md:h-[450px] object-contain transition-transform duration-700 ${selectedBody ? 'scale-100' : 'scale-75'}`} />
          </div>
        )}
      </div>

      {/* 6. LEFT CONTROL HUD (Hidden on small mobile, fluid on tablet) */}
      <aside className={`absolute left-4 lg:left-10 top-40 z-20 w-[calc(100%-2rem)] lg:w-80 pointer-events-none transition-all duration-700 ${selectedBody ? 'opacity-0 -translate-x-20' : 'opacity-100 translate-x-0'}`}>
        <button onClick={() => setShowDataStream(!showDataStream)} className="pointer-events-auto w-full mb-3 flex items-center gap-4 bg-white/5 border border-white/10 px-5 py-4 rounded-full transition-all active:scale-95"><div className={`w-3 h-3 rounded-full border-2 border-white/20 flex items-center justify-center`}>{showDataStream && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />}</div><span className="text-[10px] font-black tracking-[0.3em] uppercase">{showDataStream ? "Terminate Stream" : "Initialize Signal"}</span></button>
        <button onClick={() => setShowPlanetMenu(true)} className="pointer-events-auto w-full mb-8 flex items-center gap-4 bg-blue-600/10 border border-blue-500/30 px-6 py-4 rounded-full transition-all tracking-[0.3em] uppercase text-[10px] font-black text-blue-300">Explore Solar System</button>
        
        {/* Telemetry data restricted on height for mobile */}
        <div className={`pointer-events-auto bg-black/40 backdrop-blur-2xl border-l-2 border-blue-600 p-6 transition-all duration-500 origin-left hidden lg:block ${showDataStream ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10 pointer-events-none'}`}><h3 className="text-[10px] text-blue-400 font-black mb-6 uppercase tracking-widest border-b border-white/10 pb-2">Telemetry Data Feed</h3><div className="space-y-5 max-h-[30vh] overflow-y-auto pr-4 custom-scrollbar">{events.slice(0, 8).map((e, i) => (<div key={i} className="group cursor-pointer"><p className="text-[8px] text-blue-500/60 font-mono mb-1">SIG_SCAN: {e.id.slice(-6)}</p><p className="text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors uppercase leading-tight truncate">{e.title}</p></div>))}</div></div>
      </aside>

      {/* 7. RIGHT HUD (Responsive Position) */}
      <aside className={`absolute right-4 lg:right-10 top-auto bottom-40 lg:top-40 w-[calc(100%-2rem)] lg:w-80 z-20 pointer-events-none transition-all duration-700 ease-in-out
        ${selectedBody ? 'opacity-0 translate-x-20 pointer-events-none' : 'opacity-100 translate-x-0 pointer-events-auto'}`}>
        <div className="pointer-events-auto bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[24px] lg:rounded-[40px] p-6 lg:p-8 mb-4 lg:mb-6 shadow-2xl relative overflow-hidden group hover:bg-white/[0.05] transition-all">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-green-500/50 to-transparent opacity-30" />
          <div className="flex justify-between items-start mb-4 lg:mb-6"><p className="text-[8px] lg:text-[10px] text-green-400 font-black uppercase tracking-[0.4em]">Ground Hub</p><div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_15px_#22c55e] animate-pulse" /></div>
          <h2 className="text-2xl lg:text-4xl font-black text-white italic tracking-tighter leading-none mb-6 lg:mb-8 uppercase">{userCity}</h2>
          <div className="space-y-3 lg:space-y-4 pt-4 lg:pt-6 border-t border-white/5 font-mono text-[9px] lg:text-[10px]">
            <div className="flex flex-col gap-0.5 lg:gap-1"><span className="text-slate-500 uppercase tracking-widest">Next ISS Visibility</span><span className="font-bold text-blue-400 uppercase">{localPass}</span></div>
            <div className="flex flex-col gap-0.5 lg:gap-1"><span className="text-slate-500 uppercase tracking-widest">Moon Phase</span><span className="font-bold text-white uppercase">{moonPhase}</span></div>
          </div>
        </div>
        
        {/* HUD Legend (Hidden on small mobile to save space) */}
        <div className="hidden md:block pointer-events-auto bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
          <h3 className="text-[10px] text-blue-300 font-black mb-6 uppercase tracking-[0.4em] border-b border-white/5 pb-2">HUD Legend</h3>
          <div className="space-y-4 text-[9px] font-bold uppercase tracking-[0.3em]">
            <div className="flex items-center gap-4"><div className="h-1.5 w-6 bg-red-600 rounded-full shadow-[0_0_8px_#ef4444]" /> <span>Anomaly</span></div>
            <div className="flex items-center gap-4"><div className="h-1.5 w-6 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]" /> <span>Active Hub</span></div>
            <div className="flex items-center gap-4"><div className="h-[1px] w-6 bg-white animate-pulse" /> <span>ISS Path</span></div>
          </div>
        </div>
      </aside>

      {/* 8. INTELLIGENCE PANEL (Responsive Width) */}
      <aside className={`absolute right-0 top-0 h-full w-full lg:w-[450px] bg-black lg:bg-white/[0.03] backdrop-blur-3xl border-l border-white/10 z-[210] transition-transform duration-700 ease-in-out ${selectedBody ? 'translate-x-0' : 'translate-x-full'}`}>
        {selectedBody && (
          <div className="p-8 lg:p-12 h-full flex flex-col justify-start overflow-y-auto custom-scrollbar font-mono text-white">
            <button onClick={() => { setSelectedBody(null); setResetViewTrigger(p => p + 1); }} className="self-start text-[8px] lg:text-[10px] font-black tracking-[0.4em] mb-8 lg:mb-12 border border-white/10 px-4 lg:px-6 py-2 bg-white/5 hover:bg-white/10 transition-all uppercase">[ ← ESCAPE ORBIT ]</button>
            <h2 className="text-4xl lg:text-6xl font-black italic tracking-tighter uppercase mb-2 leading-none">{selectedBody.name}</h2>
            <p className="text-[9px] lg:text-[10px] text-blue-400 font-bold mb-6 lg:mb-8 tracking-[0.3em] uppercase">Status: Analysis Established</p>

            <div className="space-y-6 lg:space-y-8">
              <div className="bg-blue-500/10 border-l-2 border-blue-500 p-4 lg:p-6 rounded-sm shadow-lg"><h4 className="text-[8px] lg:text-[9px] text-blue-400 font-bold uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" /> Scientific Brief</h4><p className="text-[11px] lg:text-xs leading-relaxed text-blue-100 italic font-sans">"{selectedBody.description}"</p></div>
              <div className="bg-white/5 p-4 lg:p-6 border border-white/5 rounded-sm"><h4 className="text-[8px] lg:text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-3 lg:mb-4">Impact</h4><p className="text-[10px] lg:text-[11px] leading-relaxed text-slate-300 font-sans italic">{selectedBody.id === "iss" ? "Medical breakthroughs in water purification." : selectedBody.id === "hubble" ? "GPS calibration via space telemetry." : `Observation helps model Earth's future sustainability.`}</p></div>
              <div className="grid grid-cols-2 gap-3 lg:gap-4 text-[9px] lg:text-[10px]"><div className="bg-white/5 p-4 lg:p-5 border border-white/5"><p className="text-slate-500 uppercase font-black mb-1">Mass Index</p><p className="font-bold">{selectedBody.details?.mass}</p></div><div className="bg-white/5 p-4 lg:p-5 border border-white/5"><p className="text-slate-500 uppercase font-black mb-1">Distance</p><p className="font-bold">{selectedBody.details?.distance}</p></div></div>
            </div>
          </div>
        )}
      </aside>

      {/* 9. TOP BRANDING (Responsive Scaling) */}
      <header className={`absolute top-0 left-0 w-full p-6 lg:p-10 z-20 flex justify-between items-start pointer-events-none font-mono transition-all duration-700 ${selectedBody ? 'opacity-0 -translate-y-10' : 'opacity-100 translate-y-0'}`}>
        <div className="pointer-events-auto group"><h1 className="text-3xl lg:text-5xl font-black tracking-tighter italic text-white leading-none">ASTRO<span className="text-blue-500 underline decoration-2 lg:decoration-4 underline-offset-4 lg:underline-offset-8">PEDIA</span></h1><div className="flex items-center gap-2 mt-3 lg:mt-4"><span className="w-1.5 lg:w-2 h-1.5 lg:h-2 bg-green-500 rounded-full animate-ping" /><p className="text-[8px] lg:text-[10px] tracking-[0.2em] lg:tracking-[0.4em] text-blue-400 font-bold uppercase">Satellite Link: Uplink Established</p></div></div>
        <div className="hidden lg:flex pointer-events-auto bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-sm text-right min-w-[200px] text-blue-400/80"><div className="mt-1 flex justify-end gap-4 text-[9px] font-mono tracking-widest"><span>LAT: {userCoords?.lat.toFixed(4) || "0.00"}</span><span>LNG: {userCoords?.lng.toFixed(4) || "0.00"}</span></div></div>
      </header>

      {/* 10. GLOBAL ACTION FOOTER (Fluid Width) */}
      <footer className={`absolute bottom-6 lg:bottom-10 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] lg:w-full max-w-5xl z-20 transition-all duration-700 ${selectedBody ? 'opacity-0 translate-y-20 scale-95 pointer-events-none' : 'opacity-100 translate-y-0 scale-100'}`}>
        <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 p-6 lg:p-8 rounded-[24px] lg:rounded-[40px] shadow-2xl flex flex-col lg:flex-row justify-between items-center gap-6 lg:gap-12 relative overflow-hidden group pointer-events-auto">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30" />
          <div className="flex-1 text-center lg:text-left"><h3 className="text-[8px] lg:text-[10px] text-blue-400 font-black uppercase mb-1 lg:mb-2 tracking-[0.4em]">Target Identification</h3><h2 className="text-lg lg:text-xl font-black uppercase truncate italic tracking-tighter">{detectedLocation ? `Active Scan: ${detectedLocation.title}` : "System Status: Idle"}</h2>
              {detectedLocation && (<p className="text-[8px] text-red-500 font-black mt-1 lg:mt-2 tracking-widest animate-pulse uppercase">[ DISASTER MITIGATION ACTIVE ]</p>)}
          </div>
          <button onClick={() => setScanTrigger(p => p + 1)} className="w-full lg:w-auto px-10 lg:px-12 py-4 lg:py-5 bg-blue-600 hover:bg-blue-500 text-white font-black text-[9px] lg:text-[10px] tracking-[0.3em] uppercase transition-all shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:scale-105 active:scale-95 rounded-full">Initialize Scan</button>
        </div>
      </footer>
    </main>
  );
}