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

      {/* ✅ AI Chat will appear ONLY on deep-dive */}
      <AstroChat isVisible={!!selectedBody} currentBody={selectedBody?.name} />

      {/* 3. ATMOSPHERIC FORECASTER (Auto-Hide) */}
      <div className={`absolute top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto transition-all duration-700 
        ${selectedBody ? 'opacity-0 -translate-y-10 scale-95 pointer-events-none' : 'opacity-100 translate-y-0 scale-100'}`}>
        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 px-8 py-3 rounded-full shadow-2xl flex items-center gap-8">
           <div className="flex flex-col border-r border-white/10 pr-6">
              <span className="text-[8px] text-blue-400 font-black uppercase tracking-widest mb-1">Atmosphere</span>
              <span className="text-[10px] font-bold text-white uppercase">{skyIntel.visibility} SKY</span>
           </div>
           <div className="flex flex-col border-r border-white/10 pr-6">
              <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Precipitation</span>
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
                 <span className="text-[10px] font-bold text-white">{skyIntel.precipitation}% Chance</span>
              </div>
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-1">Live Sector</span>
              <span className="text-[10px] font-bold text-white uppercase italic tracking-tighter">{userCity}</span>
           </div>
        </div>
      </div>

      {/* 4. PLANET MENU OVERLAY */}
      <div className={`absolute inset-0 z-[100] flex flex-col items-center bg-black/60 backdrop-blur-md overflow-y-auto pt-20 pb-32 transition-all duration-700 
        ${showPlanetMenu ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <h3 className="text-xs text-blue-400 font-black uppercase tracking-[0.8em] mb-20 animate-pulse text-center">Celestial Atlas System</h3>
        <div className="w-full max-w-7xl px-10 space-y-24">
          {categories.map(cat => (
            <div key={cat} className="space-y-10">
              <div className="flex items-center gap-6"><h4 className="text-[10px] font-black text-blue-500/50 uppercase tracking-[0.5em] whitespace-nowrap">{cat}</h4><div className="h-[1px] w-full bg-blue-500/20" /></div>
              <div className="flex flex-wrap gap-12">
                {celestialBodies.filter(b => b.category === cat).map(planet => (
                  <div key={planet.id} onClick={() => { setSelectedBody(planet); setShowPlanetMenu(false); }} className="group flex flex-col items-center cursor-pointer transition-all hover:scale-110 w-24">
                    <img src={bodyImages[planet.id] || bodyImages.moon} className="w-20 h-20 rounded-full object-contain mb-4 shadow-2xl group-hover:border-blue-500/50 transition-all" />
                    <span className="text-[9px] font-bold text-slate-400 group-hover:text-white transition-colors text-center uppercase tracking-widest leading-tight">{planet.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => setShowPlanetMenu(false)} className="fixed bottom-10 bg-white/5 border border-white/10 px-10 py-4 rounded-full text-[10px] font-black tracking-[0.4em] hover:bg-blue-600 transition-all uppercase">[ Return to Earth Dashboard ]</button>
      </div>

      {/* 5. CENTRAL CELESTIAL FOCUS */}
      <div className={`absolute inset-0 z-10 flex items-center justify-center pointer-events-none transition-opacity duration-1000 ease-in-out ${selectedBody ? 'opacity-100' : 'opacity-0'}`}>
        {selectedBody && (
          <div className="relative">
            <div className={`absolute inset-0 rounded-full blur-[120px] opacity-40 animate-pulse ${selectedBody.id === 'sun' ? 'bg-orange-600' : 'bg-blue-400'}`} />
            <img src={bodyImages[selectedBody.id] || "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Mallo_Planets.png/800px-Mallo_Planets.png"} className={`relative w-72 h-72 md:w-[450px] md:h-[450px] object-contain transition-transform duration-700 ${selectedBody ? 'scale-100' : 'scale-75'}`} />
          </div>
        )}
      </div>

      {/* 6. LEFT CONTROL HUD (Auto-Hide) */}
      <aside className={`absolute left-10 top-40 z-20 w-80 pointer-events-none transition-all duration-700 ${selectedBody ? 'opacity-0 -translate-x-20' : 'opacity-100 translate-x-0'}`}>
        <button onClick={() => setShowDataStream(!showDataStream)} className="pointer-events-auto w-full mb-3 flex items-center gap-4 bg-white/5 border border-white/10 px-5 py-4 rounded-full transition-all active:scale-95"><div className={`w-3 h-3 rounded-full border-2 border-white/20 flex items-center justify-center`}>{showDataStream && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />}</div><span className="text-[10px] font-black tracking-[0.3em] uppercase">{showDataStream ? "Terminate Stream" : "Initialize Signal"}</span></button>
        <button onClick={() => setShowPlanetMenu(true)} className="pointer-events-auto w-full mb-8 flex items-center gap-4 bg-blue-600/10 border border-blue-500/30 px-6 py-4 rounded-full transition-all tracking-[0.3em] uppercase text-[10px] font-black text-blue-300 font-mono">Explore Solar System</button>
        <div className={`pointer-events-auto bg-black/40 backdrop-blur-2xl border-l-2 border-blue-600 p-6 transition-all duration-500 origin-left ${showDataStream ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10 pointer-events-none'}`}><h3 className="text-[10px] text-blue-400 font-black mb-6 uppercase tracking-widest border-b border-white/10 pb-2">Telemetry Data Feed</h3><div className="space-y-5 max-h-[40vh] overflow-y-auto pr-4 custom-scrollbar">{events.slice(0, 8).map((e, i) => (<div key={i} className="group cursor-pointer"><p className="text-[8px] text-blue-500/60 font-mono mb-1">SIG_SCAN: {e.id.slice(-6)}</p><p className="text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors uppercase leading-tight">{e.title}</p></div>))}</div></div>
      </aside>

      {/* ✅ 7. RIGHT HUD FIX: Ground Hub Panel Auto-Hides on Deep-Dive */}
      <aside className={`absolute right-10 top-40 w-80 z-20 pointer-events-none transition-all duration-700 ease-in-out
        ${selectedBody ? 'opacity-0 translate-x-20 pointer-events-none' : 'opacity-100 translate-x-0 pointer-events-auto'}`}>
        <div className="pointer-events-auto bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[40px] p-8 mb-6 shadow-2xl relative overflow-hidden group hover:bg-white/[0.05] transition-all">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-green-500/50 to-transparent opacity-30" />
          <div className="flex justify-between items-start mb-6"><p className="text-[10px] text-green-400 font-black uppercase tracking-[0.4em]">Ground Hub</p><div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_15px_#22c55e] animate-pulse" /></div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter leading-none mb-8 uppercase">{userCity}</h2>
          <div className="space-y-4 pt-6 border-t border-white/5 font-mono text-[10px]">
            <div className="flex flex-col gap-1"><span className="text-slate-500 uppercase tracking-widest">Next ISS Visibility</span><span className="font-bold text-blue-400">{localPass}</span></div>
            <div className="flex flex-col gap-1"><span className="text-slate-500 uppercase tracking-widest">Moon Phase</span><span className="font-bold text-white uppercase">{moonPhase}</span></div>
          </div>
        </div>
        <div className="pointer-events-auto bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
          <h3 className="text-[10px] text-blue-300 font-black mb-6 uppercase tracking-[0.4em] border-b border-white/5 pb-2">HUD Legend</h3>
          <div className="space-y-4 text-[9px] font-bold uppercase tracking-[0.3em]">
            <div className="flex items-center gap-4"><div className="h-1.5 w-6 bg-red-600 rounded-full shadow-[0_0_8px_#ef4444]" /> <span>Anomaly</span></div>
            <div className="flex items-center gap-4"><div className="h-1.5 w-6 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]" /> <span>Active Hub</span></div>
            <div className="flex items-center gap-4"><div className="h-[1px] w-6 bg-white animate-pulse" /> <span>ISS Path</span></div>
          </div>
        </div>
      </aside>

      {/* 6. INTELLIGENCE PANEL (RIGHT) - UPDATED FOR PS COMPLIANCE */}
      <aside className={`absolute right-0 top-0 h-full w-[450px] bg-white/[0.03] backdrop-blur-3xl border-l border-white/10 z-[110] transition-transform duration-700 ease-in-out ${selectedBody ? 'translate-x-0' : 'translate-x-full'}`}>
        {selectedBody && (
          <div className="p-12 h-full flex flex-col justify-start overflow-y-auto custom-scrollbar font-mono text-white">
            <button 
              onClick={() => { setSelectedBody(null); setShowPlanetMenu(true); }} 
              className="self-start text-[10px] font-black tracking-[0.4em] mb-12 border border-white/10 px-6 py-2 bg-white/5 hover:bg-white/10 transition-all"
            > 
              [ SELECT_NEW_COORD ] 
            </button>
            
            <h2 className="text-6xl font-black italic tracking-tighter uppercase mb-2 leading-none">{selectedBody.name}</h2>
            <p className="text-[10px] text-blue-400 font-bold mb-8 tracking-[0.3em] uppercase">Status: Analysis Established</p>

            <div className="space-y-8">
              {/* Scientific Brief */}
              <div className="bg-blue-500/10 border-l-2 border-blue-500 p-6 rounded-sm shadow-lg">
                <h4 className="text-[9px] text-blue-400 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" /> Scientific Brief
                </h4>
                <p className="text-xs leading-relaxed text-blue-100 italic font-sans">"{selectedBody.description}"</p>
              </div>

              {/* ACTIONABLE DATA: Everyday Life Impact */}
              <div className="bg-white/5 p-6 border border-white/5 rounded-sm hover:bg-white/[0.07] transition-all">
                <h4 className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-4">Everyday Life Impact</h4>
                <p className="text-[11px] leading-relaxed text-slate-300 font-sans italic">
                  {selectedBody.id === "iss" && "Experiments in microgravity here directly lead to medical breakthroughs in water purification and advanced surgical equipment."}
                  {selectedBody.id === "hubble" && "Deep space data from Hubble calibrates the precise timing needed for the GPS systems in your smartphone."}
                  {selectedBody.id === "sun" && "Tracking solar wind activity is critical to preventing catastrophic failure of our global power grids and communication satellites."}
                  {selectedBody.category === "Planets" && `Observation of ${selectedBody.name} allows climatologists to create complex models for Earth's future atmospheric sustainability.`}
                  {selectedBody.id === "moon" && "Lunar gravitational data ensures precise navigation for global maritime routes and contributes to tidal energy planning."}
                </p>
              </div>

              {/* EDUCATIONAL LEGACY: History & Discovery */}
              <div className="bg-white/5 p-6 border border-white/5 rounded-sm hover:bg-white/[0.07] transition-all">
                <h4 className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-4 flex justify-between">
                  <span>Educational Mission Intel</span>
                  <span className="text-blue-500 text-[8px]">SOURCE: NASA</span>
                </h4>
                <p className="text-[11px] leading-relaxed text-slate-400 font-sans border-t border-white/5 pt-4">
                  {selectedBody.id === "sun" ? "Fun Fact: The Sun accounts for 99.86% of the total mass of the solar system." : 
                   selectedBody.id === "iss" ? "History: Continuously inhabited since 2000, it is the largest modular structure in space." :
                   `Discovery: First close-range telemetry of ${selectedBody.name} was provided by the Pioneer and Voyager deep-space missions.`}
                </p>
              </div>

              {/* Technical Telemetry */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-5 border border-white/5"><p className="text-[8px] text-slate-500 mb-2 uppercase tracking-widest font-black">Mass Index</p><p className="text-xs font-bold">{selectedBody.details?.mass}</p></div>
                <div className="bg-white/5 p-5 border border-white/5"><p className="text-[8px] text-slate-500 mb-2 uppercase tracking-widest font-black">Avg. Distance</p><p className="text-xs font-bold">{selectedBody.details?.distance}</p></div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* 9. TOP BRANDING (Auto-Hide) */}
      <header className={`absolute top-0 left-0 w-full p-10 z-20 flex justify-between items-start pointer-events-none font-mono transition-all duration-700 ${selectedBody ? 'opacity-0 -translate-y-10' : 'opacity-100 translate-y-0'}`}>
        <div className="pointer-events-auto group"><h1 className="text-5xl font-black tracking-tighter italic text-white leading-none">ASTRO<span className="text-blue-500 underline decoration-4 underline-offset-8">PEDIA</span></h1><div className="flex items-center gap-2 mt-4"><span className="w-2 h-2 bg-green-500 rounded-full animate-ping" /><p className="text-[10px] tracking-[0.4em] text-blue-400 font-bold uppercase">Satellite Link: Uplink Established</p></div></div>
      </header>

      {/* 10. GLOBAL ACTION FOOTER (Auto-Hide) */}
      <footer className={`absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-5xl px-8 z-20 transition-all duration-700 ${selectedBody ? 'opacity-0 translate-y-20 scale-95 pointer-events-none' : 'opacity-100 translate-y-0 scale-100'}`}>
        <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 p-8 rounded-[40px] shadow-2xl flex justify-between items-center gap-12 relative overflow-hidden group pointer-events-auto">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30" />
          <div className="flex-1"><h3 className="text-[10px] text-blue-400 font-black uppercase mb-2 tracking-[0.4em]">Target Identification</h3><h2 className="text-xl font-black uppercase truncate italic tracking-tighter">{detectedLocation ? `Active Scan: ${detectedLocation.title}` : "System Status: Idle"}</h2>
              {detectedLocation && (<p className="text-[9px] text-red-500 font-black mt-2 tracking-widest animate-pulse uppercase">[ Satellite detection enables 40% faster disaster mitigation ]</p>)}
          </div>
          <button onClick={() => setScanTrigger(p => p + 1)} className="px-12 py-5 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] tracking-[0.3em] uppercase transition-all shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:scale-105 active:scale-95 rounded-full">Initialize Scan</button>
        </div>
      </footer>
    </main>
  );
}