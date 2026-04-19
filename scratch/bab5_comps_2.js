function AnimStatistikaMendalam() {
  const [tab, setTab] = useState('modus');
  const [step, setStep] = useState(0);
  
  // Data nilai misalnya: 70, 80, 80, 90, 100
  const rawData = [80, 70, 90, 80, 100];
  const sortedData = [...rawData].sort((a,b) => a-b); // 70, 80, 80, 90, 100

  // Animation cycle reset whenever tab changes
  useEffect(() => {
    setStep(0);
  }, [tab]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-3xl border-2 border-slate-200 shadow-sm w-full mt-8">
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setTab('modus')} className={\lex-1 py-3 px-4 rounded-xl font-black transition-all \\}>👑 Modus</button>
        <button onClick={() => setTab('median')} className={\lex-1 py-3 px-4 rounded-xl font-black transition-all \\}>📍 Median</button>
        <button onClick={() => setTab('mean')} className={\lex-1 py-3 px-4 rounded-xl font-black transition-all \\}>⚖️ Mean</button>
      </div>

      <div className="bg-white border-4 border-slate-200 rounded-2xl p-6 min-h-[300px] flex flex-col items-center">
         <p className="text-slate-500 font-bold mb-4">Diketahui Nilai Ulangan 5 Anak:</p>
         <div className="flex gap-3 mb-8">
            {rawData.map((n, i) => (
              <div key={i} className="w-12 h-12 bg-slate-100 border-2 border-slate-300 rounded-lg flex items-center justify-center font-black text-slate-700 text-lg shadow-sm">
                {n}
              </div>
            ))}
         </div>

         {/* MODUS SECTION */}
         {tab === 'modus' && (
           <div className="w-full animate-popup-fast flex flex-col items-center">
             <div className="bg-pink-100 text-pink-800 px-4 py-2 rounded-lg font-bold mb-6 text-center border-2 border-pink-200">
               Modus adalah "Nilai yang Paling Sering Muncul!"
             </div>
             {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-pink-500 text-white px-6 py-3 rounded-xl font-black">Cari Modusnya!</button>}
             {step >= 1 && (
               <div className="flex justify-center gap-8 animate-pop w-full max-w-md">
                 <div className="flex flex-col items-center gap-2">
                   <div className="flex gap-1"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">70</div></div>
                   <span className="text-xs font-bold text-slate-500">1 kali</span>
                 </div>
                 <div className="flex flex-col items-center gap-2 relative">
                   <div className="flex gap-1">
                     <div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">80</div>
                     <div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">80</div>
                   </div>
                   <span className="text-xs font-bold text-pink-600">2 kali</span>
                   <div className="absolute -top-6 text-2xl animate-bounce">👑</div>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                   <div className="flex gap-1"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">90</div></div>
                   <span className="text-xs font-bold text-slate-500">1 kali</span>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                   <div className="flex gap-1"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">100</div></div>
                   <span className="text-xs font-bold text-slate-500">1 kali</span>
                 </div>
               </div>
             )}
             {step >= 1 && (
               <p className="mt-8 font-black text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
                 Karena angka 80 muncul paling banyak (2 kali), maka Modus = 80.
               </p>
             )}
           </div>
         )}

         {/* MEDIAN SECTION */}
         {tab === 'median' && (
           <div className="w-full animate-popup-fast flex flex-col items-center">
             <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-bold mb-6 text-center border-2 border-purple-200">
               Median adalah "Nilai Tengah (setelah diurutkan)!"
             </div>
             {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-purple-500 text-white px-6 py-3 rounded-xl font-black">Urutkan Datanya!</button>}
             {step >= 1 && (
               <div className="flex flex-col items-center w-full animate-pop">
                 <p className="text-xs font-bold text-purple-600 mb-2">Telah diurutkan dari terkecil:</p>
                 <div className="flex gap-3 mb-6 relative">
                    {sortedData.map((n, i) => (
                      <div key={i} className={\w-12 h-12 rounded-lg flex items-center justify-center font-black text-lg transition-all duration-1000 \\}>
                        {n}
                      </div>
                    ))}
                    {step >= 2 && <div className="absolute top-14 left-[50%] -translate-x-[50%] animate-bounce text-2xl">📍</div>}
                 </div>
               </div>
             )}
             {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-amber-500 text-white px-6 py-3 rounded-xl font-black animate-pop mt-2">Cari Tengahnya!</button>}
             {step >= 2 && (
               <p className="mt-4 font-black text-purple-700 bg-purple-50 p-3 rounded-xl border border-purple-200 text-center animate-pop">
                 Nilai yang pas ada di tengah adalah 80.<br/>(Ada 2 angka di kiri, dan 2 angka di kanan). Maka Median = 80.
               </p>
             )}
           </div>
         )}

         {/* MEAN SECTION */}
         {tab === 'mean' && (
           <div className="w-full animate-popup-fast flex flex-col items-center">
             <div className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg font-bold mb-6 text-center border-2 border-emerald-200">
               Mean adalah "Rata-Rata (Semua dijumlah, lalu dibagi banyak data)!"
             </div>
             {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-emerald-500 text-white px-6 py-3 rounded-xl font-black">Jumlahkan Semua</button>}
             
             {step >= 1 && (
               <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 w-full max-w-md animate-pop flex flex-col items-center">
                 <div className="text-emerald-800 font-black font-mono text-lg mb-2">
                   80 + 70 + 90 + 80 + 100
                 </div>
                 <div className="border-b-4 border-emerald-300 w-full mb-2"></div>
                 <div className="text-emerald-700 font-bold mb-4">Total = <span className="bg-emerald-200 px-2 py-1 rounded">420</span></div>
                 
                 {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-teal-500 text-white px-6 py-2 rounded-xl font-black w-full">Bagi dengan Total Siswa (5)</button>}
                 
                 {step >= 2 && (
                   <div className="animate-pop text-center">
                     <p className="text-slate-500 text-sm mb-1">Membagi rata total nilai ke 5 anak:</p>
                     <p className="text-3xl font-black text-emerald-600 bg-white px-4 py-2 rounded-lg border-2 border-emerald-200 shadow-inner">
                       420  5 = 84
                     </p>
                   </div>
                 )}
               </div>
             )}
           </div>
         )}

      </div>
    </div>
  );
}
