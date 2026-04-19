function BedahSoalEsTehJeruk() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-gradient-to-br from-indigo-900 to-violet-900 p-4 sm:p-6 rounded-3xl border-4 border-indigo-500 shadow-xl w-full mt-8 text-white">
      <div className="flex items-center gap-3 mb-4 border-b-2 border-indigo-700/50 pb-4">
        <span className="text-3xl animate-bounce">??</span>
        <div>
          <h4 className="font-black text-xl text-yellow-400">Bedah Soal Ujian (TO3 Soal 28)</h4>
          <p className="text-indigo-200 text-sm">Menghitung Selisih dari Diagram</p>
        </div>
      </div>
      <div className="bg-black/30 p-4 rounded-2xl border border-indigo-500/30 mb-6 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 leading-relaxed text-sm sm:text-base text-indigo-100">
          "Disajikan diagram minuman favorit dari 120 siswa. Es Teh: 40%, Susu: 20%, Air Putih: 10%, Es Jeruk: 30%. Berapakah <b>selisih</b> banyak siswa yang menyukai <b>Es Teh</b> dan <b>Es Jeruk</b>?"
        </div>
        <div className="w-32 h-32 shrink-0 relative rounded-full border-4 border-indigo-300 shadow-lg flex items-center justify-center overflow-hidden" style={{ background: 'conic-gradient(#3b82f6 0% 40%, #10b981 40% 70%, #f59e0b 70% 80%, #a855f7 80% 100%)' }}>
           <div className="absolute inset-0 bg-black/20 w-16 h-16 m-auto rounded-full z-10 flex items-center justify-center font-black">120</div>
           {/* Labels */}
        </div>
      </div>
      
      <div className="grid sm:grid-cols-2 gap-4">
        <button onClick={() => setStep(1)} className={p-4 rounded-xl text-left border-l-4 transition-all }>
           <span className="font-bold text-blue-300">?? Cara 1: Hitung Satu per Satu</span>
           {step >= 1 && (
             <ul className="mt-2 text-xs text-indigo-100 space-y-1 animate-popup-fast">
               <li>Es Teh: 40% × 120 = <b>48 anak</b></li>
               <li>Es Jeruk: 30% × 120 = <b>36 anak</b></li>
               <li>Selisih: 48 - 36 = <b className="text-yellow-400 text-base">12 anak</b></li>
             </ul>
           )}
        </button>
        <button onClick={() => setStep(s => step >= 1 ? 2 : s)} className={p-4 rounded-xl text-left border-l-4 transition-all }>
           <span className="font-bold text-emerald-300">? Cara 2: Trik Super Cepat!</span>
           {step >= 2 && (
             <div className="mt-2 text-xs text-indigo-100 space-y-1 animate-popup-fast">
               <p>Hitung selisih <b>Persennya</b> dulu!</p>
               <p className="bg-black/40 p-1 rounded font-mono">40% - 30% = <b>10%</b></p>
               <p className="mt-1">Lalu kalikan total: 10% × 120 = <b className="text-yellow-400 text-base">12 anak</b></p>
             </div>
           )}
        </button>
      </div>
      {step >= 2 && (
        <div className="mt-4 bg-emerald-900/50 border border-emerald-500 p-3 rounded-xl text-center text-sm font-bold text-emerald-300 animate-pop">Lebih cepat Cara 2 kan? Sama-sama ketemu jawaban 12 Siswa!</div>
      )}
    </div>
  )
}
