function Bab1Detailed() {
  return (
    <div className="space-y-10 pb-8">
      {/* HEADER BAB */}
      <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row gap-6 items-center md:items-start relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10"><PieChart className="w-48 h-48" /></div>
        <div className="bg-white/20 w-20 h-20 flex items-center justify-center rounded-2xl border-2 border-white/30 backdrop-blur-sm shrink-0 z-10">
          <span className="text-5xl">🍕</span>
        </div>
        <div className="z-10 text-center md:text-left">
          <h3 className="font-black text-3xl mb-3 drop-shadow-md">Masterclass: Pecahan & Persen</h3>
          <p className="text-blue-50 text-sm sm:text-base leading-relaxed">
            Selamat datang di kelas paling detail! Di sini kita tidak hanya menghafal, tapi membongkar rahasia pecahan. Bagaimana 0,75 bisa menjadi 75%? Bagaimana cara mengerjakan soal tanah Pak Ardi? Semua kita kupas tuntas beserta perhitungannya!
          </p>
        </div>
      </div>

      {/* SUB-BAB 1.1 */}
      <div className="border-4 border-sky-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-sky-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🟩</span> 1.1 Pecahan Senilai</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          <b className="text-sky-600">Konsep Dasar:</b> Pecahan senilai adalah pecahan yang bentuk angkanya berbeda, tapi memiliki <b>nilai atau porsi yang persis sama</b>. Bayangkan pizza yang dipotong 2 lalu kamu makan 1 potong (1/2), rasanya akan sama kenyangnya jika pizza itu dipotong 4 lalu kamu makan 2 potong (2/4).
        </p>
        <AnimVisualPecahan />
        <div className="grid md:grid-cols-2 gap-6 mt-6"><AnimPecahanKali /><AnimPecahanBagi /></div>
      </div>

      {/* SUB-BAB 1.2 */}
      <div className="border-4 border-emerald-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-emerald-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🧮</span> 1.2 Mengubah Wujud Angka</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Di ujian, angka sering menyamar! Kadang jadi Desimal (pakai koma), kadang jadi Persen (%). Kita harus tahu cara membuka topeng mereka. Mari kita bedah rahasia di balik angka 0,75 dan soal TO3.
        </p>
        <div className="flex flex-col gap-6 mt-4">
          <AnimDesimalPersenDetail />
          <AnimDesimalKePecahan />
        </div>
      </div>

      {/* SUB-BAB 1.3 */}
      <div className="border-4 border-amber-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-amber-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">⚖️</span> 1.3 Membandingkan & Mengurutkan</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Untuk membandingkan pecahan, desimal, dan persen secara bersamaan, <b className="text-amber-600">aturan emasnya adalah: Ubah semuanya menjadi Persen (%)</b>. Kenapa? Karena persen ibarat bahasa universal yang paling mudah dibaca. Mari kita terapkan aturan ini untuk membedah Soal Lahan Pak Ardi dari TO3!
        </p>
        <BedahSoalTanah />
        <div className="flex flex-col gap-6 mt-8">
           <AnimPerbandingan />
           <AnimUrutkanTrik />
        </div>
      </div>

      {/* SUB-BAB 1.4 */}
      <div className="border-4 border-slate-700 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-slate-800 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">⚔️</span> 1.4 Operasi Hitung Campuran (Level Boss)</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Di level ini, kita akan menggabungkan semua trik yang sudah dipelajari. Ingat aturan <b>KABATAKU</b> (Kali Bagi Tambah Kurang) jika bertemu soal campuran. Sebagai latihan pamungkas, mari kita kerjakan soal TO3 dan pecahkan rekor soal HOTS tentang Parcel Buah yang memiliki banyak jebakan satuan!
        </p>
        <AnimOperasiCampuran />
        <BedahSoalParcel />
      </div>
    </div>
  );
}

function AnimTanggaSatuan() {
  const [mode, setMode] = useState('massa');
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4); 

  const units = {
    panjang: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
    massa: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'],
    luas: ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'],
    volume: ['km³', 'hm³', 'dam³', 'm³', 'dm³', 'cm³', 'mm³']
  };

  const secondaryUnits = {
    luas: ['ka', 'ha', 'daa', 'a', 'da', 'ca', 'ma'],
    volume: ['kL', 'hL', 'daL', 'L', 'dL', 'cL', 'mL']
  };

  const data = {
    panjang: { soalPre: "1,2 dm =", unit: "cm", startIdx: 4, endIdx: 5, dir: "Turun 1 Tangga", math: "1,2 x 10", res: "12", ruleText: "x 10", divText: ": 10" },
    massa: { soalPre: "4.500 g =", unit: "kg", startIdx: 3, endIdx: 0, dir: "Naik 3 Tangga", math: "4.500 : 1.000", res: "4,5", ruleText: "x 10", divText: ": 10" },
    luas: { soalPre: "2 ha =", unit: "m²", startIdx: 1, endIdx: 3, dir: "Turun 2 Tangga", math: "2 x 10.000", res: "20.000", ruleText: "x 100", divText: ": 100" },
    volume: { soalPre: "5 L =", unit: "cc", startIdx: 4, endIdx: 5, dir: "Turun 1 Tangga", math: "5 x 1.000", res: "5.000", ruleText: "x 1.000", divText: ": 1.000" }
  };

  const currentData = data[mode];
  const currentUnits = units[mode];

  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 2500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying, mode]);

  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl border-2 border-amber-200 shadow-sm w-full mt-4">
      <div className="flex flex-wrap gap-2 sm:gap-3 mb-6 justify-center">
        <button onClick={() => setMode('panjang')} className={`px-3 py-2 sm:px-5 sm:py-3 rounded-xl font-black text-sm sm:text-base btn-3d transition-all ${mode === 'panjang' ? 'bg-sky-500 text-white shadow-[0_4px_0_0_#0284c7] scale-105' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>📏 Panjang</button>
        <button onClick={() => setMode('massa')} className={`px-3 py-2 sm:px-5 sm:py-3 rounded-xl font-black text-sm sm:text-base btn-3d transition-all ${mode === 'massa' ? 'bg-emerald-500 text-white shadow-[0_4px_0_0_#047857] scale-105' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>⚖️ Massa</button>
        <button onClick={() => setMode('luas')} className={`px-3 py-2 sm:px-5 sm:py-3 rounded-xl font-black text-sm sm:text-base btn-3d transition-all ${mode === 'luas' ? 'bg-amber-500 text-white shadow-[0_4px_0_0_#d97706] scale-105' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>🌳 Luas (Are)</button>
        <button onClick={() => setMode('volume')} className={`px-3 py-2 sm:px-5 sm:py-3 rounded-xl font-black text-sm sm:text-base btn-3d transition-all ${mode === 'volume' ? 'bg-purple-500 text-white shadow-[0_4px_0_0_#7e22ce] scale-105' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>💧 Volume (Liter)</button>
      </div>

      <div className="bg-amber-50 rounded-2xl p-4 sm:p-6 border-2 border-amber-100 overflow-hidden flex flex-col items-center">
        <div className="text-xl sm:text-3xl font-black text-slate-700 flex items-center gap-2 sm:gap-3 justify-center bg-white p-4 rounded-2xl border-4 border-slate-200 shadow-sm w-full max-w-lg mb-8">
          <span>{currentData.soalPre}</span>
          <span className={`inline-block min-w-[3rem] sm:min-w-[4rem] text-center border-b-4 px-2 pb-1 transition-all duration-500 ${step >= 4 ? 'text-emerald-600 border-emerald-500 scale-110' : 'text-slate-300 border-slate-300'}`}>
            {step >= 4 ? currentData.res : '?'}
          </span>
          <span>{currentData.unit}</span>
        </div>

        <div className="flex flex-col xl:flex-row gap-6 items-center w-full max-w-5xl justify-center">
          <div className="relative w-full max-w-[280px] sm:max-w-[320px] h-[300px] sm:h-[340px] flex flex-col pt-4 bg-white rounded-2xl border-2 border-amber-200 shadow-inner p-2 sm:p-4 shrink-0">
            <div className="absolute top-2 right-2 bg-emerald-100 text-emerald-800 font-bold px-2 py-1 rounded-lg border border-emerald-300 text-[10px] flex items-center gap-1 z-10">
               <ArrowRight className="w-3 h-3 transform rotate-45"/> Turun ({currentData.ruleText})
            </div>
            <div className="absolute bottom-2 left-2 bg-rose-100 text-rose-800 font-bold px-2 py-1 rounded-lg border border-rose-300 text-[10px] flex items-center gap-1 z-10">
               <ArrowLeft className="w-3 h-3 transform rotate-45"/> Naik ({currentData.divText})
            </div>

            {currentUnits.map((unit, idx) => (
              <div key={idx} className={`h-8 sm:h-10 border-b-4 border-r-4 flex items-center justify-center font-black text-[9px] sm:text-[11px] shadow-sm w-[70px] sm:w-[85px] transition-colors duration-500 ${idx === currentData.startIdx ? 'bg-amber-300 border-amber-500 text-amber-900' : (idx === currentData.endIdx && step >= 1 ? 'bg-emerald-300 border-emerald-500 text-emerald-900' : 'bg-amber-100 border-amber-300 text-amber-800')}`} style={{ marginLeft: `${idx * 12}%` }}>
                {unit}
              </div>
            ))}
            
            <div 
              className="absolute w-7 h-7 sm:w-10 sm:h-10 bg-blue-500 rounded-full border-4 border-white shadow-xl transition-all duration-[1500ms] ease-in-out z-20 flex items-center justify-center text-white text-sm sm:text-lg"
              style={{
                left: `calc(0.5rem + ${(step >= 1 ? currentData.endIdx : currentData.startIdx) * 12}% + 1.5rem)`,
                top: `calc(1rem + ${(step >= 1 ? currentData.endIdx : currentData.startIdx) * (window.innerWidth < 640 ? 32 : 40)}px - 15px)`
              }}
            >
              🧑‍🚀
            </div>
          </div>

          {(mode === 'luas' || mode === 'volume') && (
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-slate-100 rounded-2xl border-2 border-slate-200 border-dashed shrink-0 max-w-[500px]">
              <div className="flex flex-col gap-2 font-black text-xs sm:text-sm text-center bg-white p-3 rounded-xl border border-slate-200 shadow-sm shrink-0">
                <div className="bg-slate-700 text-white p-1 rounded mb-1 text-[10px] uppercase tracking-widest">Jembatan Setara</div>
                {mode === 'luas' ? (
                  <>
                    <div className="text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded border border-emerald-200">hm² = ha <span className="font-normal text-xs">(Hektare)</span></div>
                    <div className="text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded border border-emerald-200">dam² = a <span className="font-normal text-xs">(Are)</span></div>
                  </>
                ) : (
                  <>
                    <div className="text-blue-700 bg-blue-100 px-3 py-1.5 rounded border border-blue-200">m³ = kL</div>
                    <div className="text-blue-700 bg-blue-100 px-3 py-1.5 rounded border border-blue-200">dm³ = Liter <span className="font-normal text-xs">(L)</span></div>
                    <div className="text-blue-700 bg-blue-100 px-3 py-1.5 rounded border border-blue-200">cm³ = mL / cc</div>
                  </>
                )}
              </div>

              <div className="relative w-full sm:w-[220px] h-[260px] sm:h-[300px] flex flex-col pt-4 bg-white rounded-2xl border-2 border-slate-200 shadow-inner p-2 shrink-0 opacity-90">
                <div className="absolute top-1 right-1 bg-slate-200 text-slate-600 font-bold px-2 py-1 rounded text-[9px] z-10">Tangga {mode === 'luas' ? 'Are' : 'Liter'} (x10)</div>
                {secondaryUnits[mode].map((unit, idx) => (
                  <div key={idx} className="h-7 sm:h-8 border-b-4 border-r-4 flex items-center justify-center font-black text-[9px] sm:text-[10px] shadow-sm w-[55px] sm:w-[65px] bg-slate-100 border-slate-300 text-slate-500" style={{ marginLeft: `${idx * 12}%` }}>
                    {unit}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 w-full max-w-sm bg-white p-5 rounded-2xl border-4 border-slate-100 shadow-sm flex flex-col justify-center min-h-[180px]">
            {step >= 1 ? (
              <div className="animate-popup-fast flex flex-col gap-3">
                <div className="bg-amber-100 text-amber-800 p-2 rounded-xl font-black text-center text-base sm:text-lg border-2 border-amber-200">{currentData.dir}</div>
                {step >= 2 && <div className="text-center font-bold text-slate-500 text-xs sm:text-sm animate-popup-fast">Maka angkanya dihitung:</div>}
                {step >= 3 && (
                  <div className="bg-slate-800 text-white p-3 sm:p-4 rounded-xl font-mono text-xl sm:text-2xl font-black text-center border-4 border-slate-700 animate-popup-fast shadow-inner flex flex-col gap-2">
                     <span className="text-blue-400">{currentData.math}</span>
                     {step >= 4 && <span className="text-emerald-400 border-t-2 border-slate-600 pt-2 animate-pop">= {currentData.res} {currentData.unit}</span>}
                  </div>
                )}
              </div>
            ) : <div className="h-full flex items-center justify-center text-slate-400 font-bold text-center italic text-sm">Tekan "Putar Animasi"<br/>untuk melihat cara hitung!</div>}
          </div>
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-amber-500 text-white hover:bg-amber-400 shadow-[0_6px_0_0_#f59e0b]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Putar Animasi Tangga</>}
      </button>
    </div>
  );
}

function BedahSoalSatuanBerat() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-emerald-900 to-teal-900 p-4 sm:p-6 rounded-3xl border-4 border-emerald-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-emerald-700/50 pb-4">
         <Target className="w-8 h-8 text-amber-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-amber-400">Bedah Soal Ujian (Operasi Satuan Berat)</h4>
           <p className="text-emerald-200 text-sm">Menyelesaikan Operasi Campuran Beda Satuan</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-emerald-500/30 mb-6 text-sm sm:text-base text-emerald-100 leading-relaxed shadow-inner font-mono text-center">
         Hasil dari: <b className="text-white text-lg block mt-2">3 ton + 1.200 kg - 15.000 g = ... kg</b>
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-emerald-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Target</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Ubah Ton</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>3. Ubah Gram</button>
           <button onClick={() => setStep(3)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 3 ? 'bg-yellow-500 text-emerald-900' : 'bg-slate-700 text-slate-400'}`}>4. Hitung Akhir</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-emerald-500/20 border-2 border-emerald-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-emerald-200">Fokus pada Tujuan!</p>
                   <p className="text-base leading-relaxed">
                     Soal meminta hasil akhirnya dalam satuan <b className="text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded">kg (Kilogram)</b>.
                     <br/><br/>Tugas kita: Ubah semua angka yang belum menjadi <b className="text-white">kg</b>! Angka 1.200 kg sudah aman, biarkan saja.
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-sky-900/40 border-2 border-sky-500 p-6 rounded-3xl">
                   <p className="text-sky-300 font-bold mb-2 text-xl border-b border-sky-700/50 pb-2">Ubah: 3 Ton ➡️ kg</p>
                   <p className="text-slate-300 mb-4 text-sm mt-2">Kamus berat: <b>1 Ton = 1.000 kg</b></p>
                   <div className="font-mono text-xl sm:text-2xl text-white bg-black/40 p-4 rounded-xl border border-sky-500/50 shadow-inner flex flex-wrap justify-center items-center gap-3">
                     <span className="bg-slate-800 px-3 py-1 rounded-lg">3</span>
                     <span className="text-sky-400">×</span>
                     <span className="bg-slate-800 px-3 py-1 rounded-lg">1.000</span>
                     <span className="text-sky-400">=</span>
                     <span className="text-sky-400 font-black text-2xl sm:text-3xl bg-sky-900 px-4 py-1 rounded-xl shadow">3.000 kg</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-rose-900/40 border-2 border-rose-500 p-6 rounded-3xl">
                   <p className="text-rose-300 font-bold mb-2 text-xl border-b border-rose-700/50 pb-2">Ubah: 15.000 g ➡️ kg</p>
                   <p className="text-slate-300 mb-4 text-sm mt-2">Dari Gram (g) ke Kilogram (kg) <b>naik 3 tangga</b>. Jika naik, maka harus <b>dibagi</b>. Naik 3 artinya dibagi 1.000 (coret 3 angka nolnya).</p>
                   <div className="font-mono text-xl sm:text-2xl text-white bg-black/40 p-4 rounded-xl border border-rose-500/50 shadow-inner flex flex-col items-center gap-3">
                     <div className="flex items-center gap-2 text-3xl font-black tracking-widest bg-slate-800 px-4 py-2 rounded-xl">
                        <span className="text-slate-200">15.</span>
                        <span className="relative text-rose-500">000<span className="strike-diagonal animate-pop" style={{width: '120%', left: '-10%', height: '4px'}}></span></span>
                     </div>
                     <span className="text-sm text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-600 shadow-sm mt-1">÷ 1.000</span>
                     <span className="text-rose-400 font-black text-3xl sm:text-4xl mt-2 bg-rose-900 px-6 py-2 rounded-xl shadow-lg border border-rose-700">= 15 kg</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 3 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Semua sudah menjadi "kg". Mari kita hitung operasinya:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-emerald-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex flex-col gap-3 text-slate-300 bg-black/30 p-4 rounded-xl border border-slate-700 mb-4">
                      <div className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-sky-500 text-xs flex items-center justify-center font-bold">1</div> <span className="text-sky-300">3 Ton</span> <ArrowRight className="w-4 h-4"/> <span className="font-black text-white">3.000 kg</span></div>
                      <div className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-slate-500 text-xs flex items-center justify-center font-bold">2</div> <span className="text-slate-400">Tetap</span> <ArrowRight className="w-4 h-4 opacity-0"/> <span className="font-black text-white">1.200 kg</span></div>
                      <div className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-rose-500 text-xs flex items-center justify-center font-bold">3</div> <span className="text-rose-300">15.000 g</span> <ArrowRight className="w-4 h-4"/> <span className="font-black text-white">15 kg</span></div>
                    </div>

                    <div className="flex justify-between items-center mb-4 border-b border-slate-600 pb-4 text-slate-300 font-black px-2">
                      <span className="text-sky-400">3.000</span> <span className="text-slate-500">+</span> <span className="text-white">1.200</span> <span className="text-slate-500">-</span> <span className="text-rose-400">15</span>
                    </div>
                    <div className="flex justify-between items-center text-emerald-400 font-black px-2 sm:px-4">
                      <span>4.200</span> <span className="text-slate-500">-</span> <span>15</span> <span className="text-slate-500">=</span> <span className="bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-[0_4px_0_0_#047857] border border-emerald-400 transform rotate-2">4.185 kg</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}

function AnimKonversiWaktu() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 4000); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-2xl border-4 border-sky-500 shadow-xl w-full mt-4 text-white">
      <div className="flex items-center gap-3 mb-6 border-b-2 border-slate-600 pb-4">
        <Timer className="w-8 h-8 text-sky-400" />
        <div>
          <h4 className="font-black text-xl text-sky-400">Fokus Detail: Pecahan Jam ke Menit</h4>
          <p className="text-slate-400 text-sm">Trik cepat mengubah waktu agar tidak keliru di ujian!</p>
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-6">
         <div className="bg-sky-900/50 px-6 py-2 rounded-xl border-2 border-sky-500 shadow-inner text-sky-300 font-black text-lg">Kunci Utama: 1 Jam = 60 Menit</div>
         
         <div className="w-full max-w-2xl bg-slate-900 p-4 sm:p-6 rounded-2xl border-2 border-slate-600 shadow-lg">
            <p className="text-center text-lg sm:text-xl font-bold mb-6 text-slate-300 flex items-center justify-center gap-2 border-b border-slate-700 pb-4">
              Contoh Kasus: Ubah <span className="flex items-center text-amber-400 font-black text-3xl mx-2 bg-slate-800 px-3 py-1 rounded-xl shadow-sm">2 <Fraction num="1" den="4" className="text-2xl ml-1"/></span> Jam menjadi Menit!
            </p>

            <div className="flex flex-col gap-4">
               <div className={`p-4 rounded-xl border-l-4 transition-all ${step >= 1 ? 'bg-slate-800 border-amber-500 shadow-md' : 'bg-slate-800/30 border-slate-700 opacity-50'}`}>
                 <p className="font-bold text-amber-400 text-sm sm:text-base mb-2"><span className="w-6 h-6 rounded-full bg-amber-500/20 flex justify-center items-center text-amber-500 text-xs inline-flex">1</span> Tahap 1: Pisahkan Bilangannya</p>
                 {step >= 1 && <p className="font-mono text-white text-sm sm:text-base leading-relaxed bg-black/20 p-3 rounded-lg border border-slate-700">Pisahkan angka utuh dan pecahannya. <br/><span className="text-amber-300 font-black text-lg">2 ¼ Jam</span> = <b className="text-sky-300">2 Jam</b> ditambah <b className="text-emerald-300">¼ Jam</b>.</p>}
               </div>

               <div className={`p-4 rounded-xl border-l-4 transition-all ${step >= 2 ? 'bg-slate-800 border-sky-500 shadow-md' : 'bg-slate-800/30 border-slate-700 opacity-50'}`}>
                 <p className="font-bold text-sky-400 text-sm sm:text-base mb-2"><span className="w-6 h-6 rounded-full bg-sky-500/20 flex justify-center items-center text-sky-500 text-xs inline-flex">2</span> Tahap 2: Ubah 2 Jam ke Menit</p>
                 {step >= 2 && <p className="font-mono text-white text-sm sm:text-base flex items-center flex-wrap gap-2 bg-black/20 p-3 rounded-lg border border-slate-700">Kalikan dengan 60. <ArrowRight className="w-4 h-4 text-slate-500"/> <span className="bg-sky-900/50 px-2 py-1 rounded border border-sky-700">2 × 60</span> = <span className="bg-sky-600 px-3 py-1 rounded text-white font-black shadow-[0_2px_0_0_#0284c7]">120 Menit</span></p>}
               </div>

               <div className={`p-4 rounded-xl border-l-4 transition-all ${step >= 3 ? 'bg-slate-800 border-emerald-500 shadow-md' : 'bg-slate-800/30 border-slate-700 opacity-50'}`}>
                 <p className="font-bold text-emerald-400 text-sm sm:text-base mb-2"><span className="w-6 h-6 rounded-full bg-emerald-500/20 flex justify-center items-center text-emerald-500 text-xs inline-flex">3</span> Tahap 3: Ubah Pecahan (¼ Jam) ke Menit</p>
                 {step >= 3 && (
                   <div className="font-mono text-white text-sm sm:text-base flex flex-col gap-2 mt-1 bg-black/20 p-3 rounded-lg border border-slate-700">
                     <div className="text-slate-300 text-xs mb-1">Kalikan juga dengan 60. Angka 60 dibagi dengan penyebut (4).</div>
                     <div className="flex items-center flex-wrap gap-2">
                       <Fraction num="1" den="4" className="text-lg text-emerald-300"/> × 60 <ArrowRight className="w-4 h-4 text-slate-500"/> 
                       <span className="bg-slate-700 px-2 py-1 rounded flex items-center gap-1 border border-slate-600"><Fraction num="60" den="4" className="text-emerald-200"/> <span className="text-xs text-slate-400">(60 ÷ 4)</span></span> <ArrowRight className="w-4 h-4 text-slate-500"/>
                       <span className="bg-emerald-600 px-3 py-1 rounded text-white font-black shadow-[0_2px_0_0_#047857]">15 Menit</span>
                     </div>
                   </div>
                 )}
               </div>

               <div className={`p-5 rounded-2xl border-4 transition-all ${step >= 4 ? 'bg-amber-900/40 border-amber-400 scale-[1.03] shadow-[0_10px_30px_rgba(251,191,36,0.2)]' : 'bg-slate-800/30 border-transparent opacity-50'}`}>
                 <p className="font-bold text-amber-300 text-sm sm:text-base mb-2 text-center uppercase tracking-widest">Tahap Akhir: Jumlahkan!</p>
                 {step >= 4 && (
                   <div className="font-mono text-2xl sm:text-3xl text-white font-black animate-pop flex justify-center items-center gap-4 bg-black/40 p-4 rounded-xl border border-amber-500/30">
                     <span className="text-sky-300">120</span> <span className="text-slate-500 text-xl">+</span> <span className="text-emerald-300">15</span> <span className="text-slate-500 text-xl">=</span> 
                     <span className="text-amber-400 border-b-4 border-amber-500 pb-1 flex items-center gap-2">135 Menit <span className="text-2xl animate-pulse">🎉</span></span>
                   </div>
                 )}
               </div>
            </div>
         </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-8 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-600 text-slate-400 hover:bg-slate-500' : 'bg-sky-500 text-white hover:bg-sky-400 shadow-[0_6px_0_0_#0ea5e9]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Jabarkan Konversi Jam!</>}
      </button>
    </div>
  );
}

function AnimWaktuKhusus() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(6);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 5 ? 6 : s + 1)), 2500); } else setStep(6);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-2xl border-4 border-slate-700 shadow-xl w-full mt-4 text-white relative overflow-hidden">
      <div className="absolute -right-4 -top-4 text-6xl opacity-10">⏳</div>
      <div className="mb-8 relative z-10">
        <p className="text-center text-slate-400 font-bold mb-4 tracking-widest uppercase text-sm border-b-2 border-slate-700 pb-2">Kamus Waktu Khusus</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-sm font-black">
          <div className={`p-3 rounded-xl border-2 transition-all ${step === 1 && isPlaying ? 'bg-sky-500 border-sky-400 scale-110 shadow-[0_0_15px_#38bdf8] z-20' : 'bg-slate-900 border-slate-600 text-slate-300'}`}>1 Windu<br/><span className={step === 1 && isPlaying ? 'text-white' : 'text-sky-400'}>8 Tahun</span></div>
          <div className={`p-3 rounded-xl border-2 transition-all ${step === 1 && isPlaying ? 'bg-emerald-500 border-emerald-400 scale-110 shadow-[0_0_15px_#34d399] z-20' : 'bg-slate-900 border-slate-600 text-slate-300'}`}>1 Lustrum<br/><span className={step === 1 && isPlaying ? 'text-white' : 'text-emerald-400'}>5 Tahun</span></div>
          <div className="p-3 rounded-xl border-2 bg-slate-900 border-slate-600 text-slate-300">1 Dasawarsa<br/><span className="text-amber-400">10 Tahun</span></div>
          <div className="p-3 rounded-xl border-2 bg-slate-900 border-slate-600 text-slate-300">1 Abad<br/><span className="text-purple-400">100 Tahun</span></div>
        </div>
      </div>
      <div className="bg-slate-900/80 p-4 sm:p-6 rounded-2xl border-2 border-slate-600 shadow-inner relative z-10">
        <p className="font-bold text-slate-300 mb-6 text-center text-sm sm:text-base border-b border-slate-700 pb-4">
          Soal Ujian: Bu Ratna mengajar <b className="text-sky-400">2 windu</b> di SD A dan <b className="text-emerald-400">3 lustrum</b> di SD B. Total mengajar = ... tahun?
        </p>
        <div className="flex flex-col justify-center min-h-[220px] gap-6 w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <div className="bg-slate-900/50 p-4 rounded-2xl border-2 border-sky-900/50">
               <div className="text-sky-400 font-black text-lg mb-3 flex items-center gap-2"><span>🌬️</span> 2 Windu</div>
               <div className="flex gap-2 min-h-[60px] justify-center items-center">
                 {step >= 2 ? (
                   <>
                     <div className="animate-pop bg-sky-500 text-white font-black px-4 py-3 rounded-xl border-b-4 border-sky-700 shadow-md">8</div>
                     <div className="text-slate-400 font-black">+</div>
                     <div className="animate-pop bg-sky-500 text-white font-black px-4 py-3 rounded-xl border-b-4 border-sky-700 shadow-md" style={{animationDelay: '0.2s'}}>8</div>
                     <div className="text-slate-400 font-black">=</div>
                     <div className="animate-popup-fast bg-sky-900 text-sky-300 font-black px-4 py-3 rounded-xl" style={{animationDelay: '0.4s'}}>16</div>
                   </>
                 ) : <span className="text-slate-600 text-xs">Menunggu Kamus...</span>}
               </div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border-2 border-emerald-900/50">
               <div className="text-emerald-400 font-black text-lg mb-3 flex items-center gap-2"><span>✨</span> 3 Lustrum</div>
               <div className="flex gap-2 min-h-[60px] justify-center items-center flex-wrap">
                 {step >= 3 ? (
                   <>
                     <div className="animate-pop bg-emerald-500 text-white font-black px-3 py-3 rounded-xl border-b-4 border-emerald-700 shadow-md">5</div>
                     <div className="text-slate-400 font-black">+</div>
                     <div className="animate-pop bg-emerald-500 text-white font-black px-3 py-3 rounded-xl border-b-4 border-emerald-700 shadow-md" style={{animationDelay: '0.1s'}}>5</div>
                     <div className="text-slate-400 font-black">+</div>
                     <div className="animate-pop bg-emerald-500 text-white font-black px-3 py-3 rounded-xl border-b-4 border-emerald-700 shadow-md" style={{animationDelay: '0.2s'}}>5</div>
                     <div className="text-slate-400 font-black">=</div>
                     <div className="animate-popup-fast bg-emerald-900 text-emerald-300 font-black px-4 py-3 rounded-xl" style={{animationDelay: '0.3s'}}>15</div>
                   </>
                 ) : <span className="text-slate-600 text-xs">Menunggu Kamus...</span>}
               </div>
            </div>
          </div>
          {step >= 4 && (
            <div className="w-full flex justify-center animate-pop mt-2">
              <div className="bg-slate-900 p-5 rounded-2xl border-4 border-rose-500 font-black flex flex-col items-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.3)] w-full max-w-sm">
                <span className="text-rose-400 text-sm mb-1 uppercase tracking-widest">Total Masa Mengajar</span>
                <div className="text-2xl sm:text-3xl text-white flex items-center gap-3">
                  <span className="text-sky-300">16</span> <span className="text-slate-500">+</span> <span className="text-emerald-300">15</span>
                </div>
                {step >= 5 && (
                  <div className="text-4xl sm:text-5xl text-rose-500 bg-white px-6 py-2 rounded-xl mt-3 shadow-inner animate-pop border-b-4 border-rose-200">
                    31 <span className="text-xl sm:text-2xl text-slate-400">tahun</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-600 text-slate-300 hover:bg-slate-500' : 'bg-sky-500 text-white hover:bg-sky-400 shadow-[0_6px_0_0_#0284c7]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan</> : <><Play className="w-6 h-6"/> Lihat Pembahasan</>}
      </button>
    </div>
  );
}

function AnimSegitigaJKW() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4);
  const [activeVar, setActiveVar] = useState('W'); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); setActiveVar('W'); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 3500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl border-2 border-orange-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-orange-50 p-3 rounded-xl border border-orange-100 inline-block text-sm sm:text-base">
        Soal Dasar: Jarak rumah ke lapangan 3 km. Kecepatan sepeda 6 km/jam. Berapa lama <b className="text-orange-700 bg-orange-200 px-1 rounded">waktu</b> yang diperlukan?
      </p>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 min-h-[220px]">
        <div className="relative shrink-0">
          <div className="absolute -top-4 -left-4 text-[10px] sm:text-xs font-bold text-orange-600 bg-orange-100 px-2 py-1 rounded-lg animate-pulse shadow-sm z-10 border border-orange-300">Tutup Hurufnya! 👇</div>
          <svg viewBox="0 0 100 100" className="w-40 h-40 sm:w-48 sm:h-48 drop-shadow-md">
            <polygon points="50,10 10,90 90,90" fill="#ffedd5" stroke="#ea580c" strokeWidth="4" strokeLinejoin="round"/>
            <line x1="26" y1="55" x2="74" y2="55" stroke="#ea580c" strokeWidth="4"/>
            <line x1="50" y1="55" x2="50" y2="90" stroke="#ea580c" strokeWidth="4"/>
            <g className="cursor-pointer transition-transform hover:scale-110" onClick={() => !isPlaying && setActiveVar('J')} style={{transformOrigin: '50px 35px'}}>
              {activeVar === 'J' && <circle cx="50" cy="38" r="16" fill="#f97316" className="animate-pop" />}
              <text x="50" y="45" textAnchor="middle" fontSize="22" fontWeight="900" fill={activeVar === 'J' ? 'white' : '#9a3412'}>J</text>
            </g>
            <g className="cursor-pointer transition-transform hover:scale-110" onClick={() => !isPlaying && setActiveVar('K')} style={{transformOrigin: '30px 75px'}}>
               {activeVar === 'K' && <circle cx="34" cy="74" r="14" fill="#f97316" className="animate-pop" />}
               <text x="34" y="81" textAnchor="middle" fontSize="20" fontWeight="900" fill={activeVar === 'K' ? 'white' : '#9a3412'}>K</text>
            </g>
            <g className="cursor-pointer transition-transform hover:scale-110" onClick={() => !isPlaying && setActiveVar('W')} style={{transformOrigin: '70px 75px'}}>
               {activeVar === 'W' && <circle cx="66" cy="74" r="14" fill="#f97316" className="animate-pop" />}
               <text x="66" y="81" textAnchor="middle" fontSize="20" fontWeight="900" fill={activeVar === 'W' ? 'white' : '#9a3412'}>W</text>
            </g>
          </svg>
          <div className="flex justify-center gap-2 mt-4 text-xs font-bold">
            <button onClick={() => !isPlaying && setActiveVar('J')} className={`px-2 py-1 rounded-md border btn-3d ${activeVar === 'J' ? 'bg-orange-500 text-white border-orange-600 shadow-[0_2px_0_0_#ea580c]' : 'bg-slate-100 text-slate-500 shadow-sm'}`}>Tutup J</button>
            <button onClick={() => !isPlaying && setActiveVar('K')} className={`px-2 py-1 rounded-md border btn-3d ${activeVar === 'K' ? 'bg-orange-500 text-white border-orange-600 shadow-[0_2px_0_0_#ea580c]' : 'bg-slate-100 text-slate-500 shadow-sm'}`}>Tutup K</button>
            <button onClick={() => !isPlaying && setActiveVar('W')} className={`px-2 py-1 rounded-md border btn-3d ${activeVar === 'W' ? 'bg-orange-500 text-white border-orange-600 shadow-[0_2px_0_0_#ea580c]' : 'bg-slate-100 text-slate-500 shadow-sm'}`}>Tutup W</button>
          </div>
        </div>
        <div className="flex-1 w-full flex flex-col gap-4 min-h-[220px]">
          <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-4 flex items-center justify-center shadow-inner h-[80px]">
            {activeVar === 'J' && <div className="text-2xl sm:text-3xl font-black text-slate-700 flex items-center gap-3 animate-popup-fast"><span className="text-orange-600 bg-orange-100 px-3 py-1 rounded-lg border border-orange-300">J</span> = <span className="bg-white px-4 py-2 rounded-xl border-2 shadow-sm">K <span className="text-rose-500 mx-1">x</span> W</span></div>}
            {activeVar === 'K' && <div className="text-2xl sm:text-3xl font-black text-slate-700 flex items-center gap-3 animate-popup-fast"><span className="text-orange-600 bg-orange-100 px-3 py-1 rounded-lg border border-orange-300">K</span> = <div className="bg-white px-4 py-1 rounded-xl border-2 shadow-sm flex flex-col items-center leading-none"><span className="border-b-4 border-slate-300 w-full text-center pb-1">J</span><span className="pt-1">W</span></div></div>}
            {activeVar === 'W' && <div className="text-2xl sm:text-3xl font-black text-slate-700 flex items-center gap-3 animate-popup-fast"><span className="text-orange-600 bg-orange-100 px-3 py-1 rounded-lg border border-orange-300">W</span> = <div className="bg-white px-4 py-1 rounded-xl border-2 shadow-sm flex flex-col items-center leading-none"><span className="border-b-4 border-slate-300 w-full text-center pb-1">J</span><span className="pt-1">K</span></div></div>}
          </div>
          {activeVar === 'W' && (
             <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200 shadow-sm flex-1">
               <div className="space-y-3 text-sm sm:text-base font-bold text-slate-700">
                 <div className={`transition-all duration-300 ${step >= 1 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>Jarak (J) = <span className="text-blue-600 bg-blue-100 px-2 py-0.5 rounded border border-blue-200">3 km</span></div>
                 <div className={`transition-all duration-300 ${step >= 1 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>Kecepatan (K) = <span className="text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">6 km/jam</span></div>
                 <div className={`border-t-2 border-orange-200 pt-3 transition-all duration-300 ${step >= 2 ? 'opacity-100' : 'opacity-0'} flex flex-wrap items-center gap-3`}>
                   <span>Waktu (W) =</span>
                   <Fraction num={<span className="relative text-blue-600">3{step >= 3 && <span className="strike-diagonal animate-popup-fast" style={{width: '150%', left: '-25%', height: '4px'}}></span>}</span>} den={<span className="relative text-emerald-600">6{step >= 3 && <span className="strike-diagonal animate-popup-fast" style={{width: '150%', left: '-25%', height: '4px'}}></span>}</span>} className="text-2xl bg-white p-2 rounded-xl border shadow-sm" />
                   {step >= 3 && <div className="flex flex-col text-xs sm:text-sm text-rose-500 font-black animate-popup-fast gap-1"><span className="bg-rose-100 px-2 py-0.5 rounded border border-rose-200 shadow-sm">: 3</span><span className="bg-rose-100 px-2 py-0.5 rounded border border-rose-200 shadow-sm">: 3</span></div>}
                   {step >= 3 && <><span className="font-black text-slate-400 text-xl animate-pop">=</span><Fraction num="1" den="2" className="text-2xl text-purple-600 animate-pop font-black bg-purple-50 p-2 rounded-xl border-2 border-purple-200"/><span className="text-purple-600 font-black animate-pop">jam</span></>}
                 </div>
                 <div className={`transition-all duration-300 ${step >= 4 ? 'opacity-100 animate-pop' : 'opacity-0'} mt-4 flex flex-col items-center bg-white p-4 rounded-xl border-2 border-orange-200 shadow-sm`}>
                   <p className="text-slate-600 font-bold mb-3 text-sm sm:text-base text-center flex items-center gap-2"><Info className="w-5 h-5 text-orange-500"/> Tunggu, <Fraction num="1" den="2"/> jam itu berapa menit? Kalikan dengan 60!</p>
                   <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-lg sm:text-xl font-black text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 w-full">
                     <Fraction num="1" den="2" className="text-purple-600"/> <span className="text-rose-500">×</span> 60 <ArrowRight className="w-5 h-5 text-slate-400 hidden sm:block"/> <span className="hidden sm:inline"><Fraction num="60" den="2" className="text-blue-600"/></span> <span className="text-slate-400">=</span>
                     <span className="text-xl sm:text-2xl font-black text-rose-600 bg-rose-50 px-4 py-2 rounded-xl border-2 border-rose-200 shadow-inner flex items-center gap-2 animate-pop"><span className="text-2xl">🎉</span> 30 menit</span>
                   </div>
                 </div>
               </div>
             </div>
          )}
          {activeVar !== 'W' && (
             <div className="bg-slate-100 rounded-xl p-4 border-2 border-slate-200 border-dashed text-center flex flex-col items-center justify-center text-slate-400 font-bold h-full">Tekan "Tutup W" atau "Putar Animasi"<br/>untuk melihat pembahasan contoh soal!</div>
          )}
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-orange-500 text-white hover:bg-orange-400 shadow-[0_6px_0_0_#f97316]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Kerjakan (Putar Animasi Kecepatan)</>}
      </button>
    </div>
  );
}

function BedahSoalKecepatanMobil() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-orange-900 to-red-900 p-4 sm:p-6 rounded-3xl border-4 border-orange-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-orange-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal HOTS (Kunci Jawaban PDF)</h4>
           <p className="text-orange-200 text-sm">Menghitung Kecepatan Bertingkat & Konversi Menit</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-orange-500/30 mb-6 text-sm sm:text-base text-orange-100 leading-relaxed shadow-inner">
         "Sebuah mobil menempuh <b>120 km</b> dalam <b>2,5 jam</b>. Jika mobil melaju dengan kecepatan yang sama, berapa waktu yang diperlukan untuk menempuh <b className="text-white">300 km</b>?"
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-orange-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Target</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Cari Kecepatan</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-400'}`}>3. Waktu Baru</button>
           <button onClick={() => setStep(3)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 3 ? 'bg-yellow-500 text-orange-900' : 'bg-slate-700 text-slate-400'}`}>4. Desimal ke Menit</button>
         </div>

         <div className="min-h-[300px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-orange-500/20 border-2 border-orange-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-orange-200">Soal Dua Tahap!</p>
                   <p className="text-lg leading-relaxed">
                     Kita tidak bisa langsung mencari waktu untuk 300 km. Kita harus mencari tahu dulu <b className="text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded">Kecepatan (K)</b> aslinya dari data perjalanan pertama (120 km dan 2,5 jam).
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-lg animate-popup-fast text-center">
                 <div className="bg-blue-900/40 border-2 border-blue-500 p-6 rounded-3xl">
                   <p className="text-blue-300 font-bold mb-4 text-xl border-b border-blue-700/50 pb-2">Tahap 1: Cari Kecepatan (K = J ÷ W)</p>
                   <div className="font-mono text-xl text-white bg-black/40 p-4 rounded-xl border border-blue-500/50 shadow-inner flex flex-col items-center gap-2">
                     <Fraction num="120 km" den="2,5 jam" className="text-2xl mb-2" />
                     <p className="text-slate-400 text-sm">Trik: Hilangkan koma dengan mengalikan 10 atas bawah</p>
                     <Fraction num="1.200" den="25" className="text-2xl text-amber-400 my-2" />
                     <span className="text-emerald-400 font-black text-3xl mt-2">= 48 km/jam</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full max-w-lg animate-popup-fast text-center">
                 <div className="bg-rose-900/40 border-2 border-rose-500 p-6 rounded-3xl">
                   <p className="text-rose-300 font-bold mb-4 text-xl border-b border-rose-700/50 pb-2">Tahap 2: Waktu Jarak Baru (W = J ÷ K)</p>
                   <div className="font-mono text-xl text-white bg-black/40 p-4 rounded-xl border border-rose-500/50 shadow-inner flex flex-col items-center gap-2">
                     <p className="text-slate-300 mb-2">Jarak Baru = 300 km. Kecepatan = 48 km/jam.</p>
                     <Fraction num="300" den="48" className="text-3xl text-amber-400 mb-2" />
                     <p className="text-slate-400 text-sm">Sederhanakan: Bagi 12 atas bawah</p>
                     <Fraction num="25" den="4" className="text-2xl text-sky-400 my-2" />
                     <span className="text-rose-400 font-black text-3xl mt-2">= 6,25 Jam</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 3 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-xl flex items-center justify-center gap-2">⚠️ Peringatan HOTS: Pecah Desimal Waktu!</p>
                 <div className="bg-slate-800 p-5 sm:p-6 rounded-3xl border-2 border-orange-500 font-mono shadow-inner inline-block w-full max-w-xl">
                    <p className="text-white text-lg bg-rose-900/50 p-3 rounded-xl border border-rose-500/50 mb-6">Ingat! <b>6,25 jam</b> itu BUKAN 6 jam 25 menit!</p>
                    
                    <div className="flex flex-col gap-4 text-slate-300 bg-black/40 p-4 sm:p-6 rounded-xl border border-slate-600 text-left text-sm sm:text-base">
                      <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                         <span className="bg-sky-600 text-white w-6 h-6 rounded-full flex justify-center items-center font-black text-xs shrink-0">1</span> 
                         <span>Pisahkan angka depan koma:</span> 
                         <b className="text-sky-400 text-xl ml-auto bg-sky-900/30 px-3 py-1 rounded border border-sky-800/50">6 Jam</b>
                      </div>
                      
                      <div className="flex items-start gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                         <span className="bg-rose-600 text-white w-6 h-6 rounded-full flex justify-center items-center font-black text-xs shrink-0 mt-1">2</span> 
                         <div className="flex flex-col gap-2 w-full">
                            <span>Ambil angka di belakang koma: <b className="text-rose-400">0,25 Jam</b></span>
                            <div className="mt-2 border-t border-slate-600 pt-3">
                              <p className="text-xs sm:text-sm font-bold text-amber-300 mb-2">Detail Konversi: 0,25 Jam ke Menit (× 60)</p>
                              <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 flex flex-col gap-2 text-sm sm:text-base shadow-inner">
                                <p className="flex items-center gap-2">0,25 × 60 = <Fraction num="25" den="100" className="text-emerald-400"/> × 60</p>
                                <p className="ml-[88px] sm:ml-[100px] flex items-center gap-2">= <Fraction num="1.500" den="100" className="text-emerald-400"/></p>
                                <p className="ml-[88px] sm:ml-[100px] flex items-center gap-2">= <b className="text-emerald-400 text-lg sm:text-xl bg-emerald-900/50 px-2 py-1 rounded shadow-sm border border-emerald-700">15 Menit</b></p>
                              </div>
                            </div>
                         </div>
                      </div>
                    </div>

                    <div className="mt-8 text-2xl sm:text-3xl font-black text-indigo-900 bg-yellow-500 py-4 px-6 rounded-2xl border-4 border-yellow-300 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(234,179,8,0.5)] animate-pop transform rotate-1">
                      <Timer className="w-8 h-8 animate-pulse"/> 6 Jam 15 Menit
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}

function AnimSegitiga() {
  const [type, setType] = useState('siku');
  const data = {
    'siku': { title: 'Siku-Siku', pts: '20,90 90,90 20,20', desc: 'Satu sudut 90°. Bentuknya seperti ujung meja atau tembok!', color: 'blue' },
    'samasisi': { title: 'Sama Sisi', pts: '55,20 90,90 20,90', desc: 'Sangat adil! Ketiga sisinya sama panjang, sudutnya persis 60°.', color: 'emerald' },
    'samakaki': { title: 'Sama Kaki', pts: '55,20 80,90 30,90', desc: 'Dua sisi kakinya sama panjang. Seperti atap rumah.', color: 'purple' },
    'sembarang': { title: 'Sembarang', pts: '20,90 90,80 60,30', desc: 'Bebas! Panjang sisi dan sudutnya berbeda-beda.', color: 'rose' }
  };
  const curr = data[type];
  const colorMap = {
    'blue': { fill: '#bfdbfe', stroke: '#3b82f6', bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-900', btn: 'bg-blue-500' },
    'emerald': { fill: '#a7f3d0', stroke: '#10b981', bg: 'bg-emerald-50', border: 'border-emerald-500', text: 'text-emerald-900', btn: 'bg-emerald-500' },
    'purple': { fill: '#e9d5ff', stroke: '#a855f7', bg: 'bg-purple-50', border: 'border-purple-500', text: 'text-purple-900', btn: 'bg-purple-500' },
    'rose': { fill: '#fecdd3', stroke: '#f43f5e', bg: 'bg-rose-50', border: 'border-rose-500', text: 'text-rose-900', btn: 'bg-rose-500' }
  };

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <div className="flex flex-wrap gap-2 sm:gap-3 justify-center mb-6">
        {Object.keys(data).map(k => (
           <button key={k} onClick={() => setType(k)} className={`px-3 py-2 sm:px-4 sm:py-2 font-bold rounded-xl btn-3d text-xs sm:text-sm ${type === k ? `${colorMap[data[k].color].btn} text-white shadow-[0_4px_0_0_#00000030] scale-105` : 'bg-white border-2 border-slate-200 text-slate-500'}`}>{data[k].title}</button>
        ))}
      </div>
      <div className="flex flex-col md:flex-row items-center gap-6 bg-white p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-inner">
         <div className="w-48 h-48 sm:w-56 sm:h-56 bg-slate-100 rounded-xl flex items-center justify-center p-4 border-2 border-dashed border-slate-300 shrink-0">
           <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md overflow-visible">
             <polygon points={curr.pts} fill={colorMap[curr.color].fill} stroke={colorMap[curr.color].stroke} strokeWidth="4" strokeLinejoin="round" className="transition-all duration-500 ease-in-out" />
             {type === 'siku' && <polyline points="20,75 35,75 35,90" fill="none" stroke="#1e3a8a" strokeWidth="4" className="animate-pop"/>}
             {type === 'samasisi' && (
               <g className="animate-pop" stroke="#064e3b" strokeWidth="5" strokeLinecap="round">
                 <line x1="28" y1="55" x2="47" y2="55" transform="rotate(-26 37.5 55)" /><line x1="63" y1="55" x2="82" y2="55" transform="rotate(26 72.5 55)" /><line x1="55" y1="81" x2="55" y2="99" />
               </g>
             )}
             {type === 'samakaki' && (
               <g className="animate-pop" stroke="#4c1d95" strokeWidth="5" strokeLinecap="round">
                 <line x1="33" y1="55" x2="52" y2="55" transform="rotate(-20 42.5 55)" /><line x1="58" y1="55" x2="77" y2="55" transform="rotate(20 67.5 55)" />
               </g>
             )}
           </svg>
         </div>
         <div className={`flex-1 p-5 rounded-2xl border-l-4 ${colorMap[curr.color].bg} ${colorMap[curr.color].border} animate-popup-fast min-h-[140px] flex items-center`}>
           <p className={`${colorMap[curr.color].text} font-bold text-base sm:text-lg leading-relaxed`}>💡 {curr.desc}</p>
         </div>
      </div>
    </div>
  );
}

function AnimJajarGenjang() {
  const [step, setStep] = useState(0); 
  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
        Sifat Jajar Genjang: Tahukah kamu bahwa Persegi Panjang adalah bentuk khusus dari Jajar Genjang?
      </p>
      <div className="flex flex-col xl:flex-row items-center justify-center gap-8 min-h-[220px]">
        <div className="relative w-full max-w-[320px] h-48 sm:h-56 bg-white border-4 border-dashed border-slate-300 rounded-xl flex items-center justify-center shrink-0">
           <svg viewBox="0 0 240 120" className="w-full h-full drop-shadow-md p-4 overflow-visible">
             <polygon points={step === 0 ? "40,20 200,20 200,100 40,100" : "70,20 230,20 170,100 10,100"} fill="#c7d2fe" stroke="#4f46e5" strokeWidth="4" strokeLinejoin="round" className="transition-all duration-700 ease-in-out"/>
             {step === 2 && ( <g className="animate-pop"><line x1="70" y1="20" x2="170" y2="100" stroke="#4f46e5" strokeWidth="2" strokeDasharray="4" /><line x1="230" y1="20" x2="10" y2="100" stroke="#4f46e5" strokeWidth="2" strokeDasharray="4" /></g> )}
             {step === 2 && (
               <g className="animate-pop">
                 <path d="M 30,100 A 20,20 0 0,0 42,80" fill="none" stroke="#e11d48" strokeWidth="4" /><text x="5" y="80" fontSize="14" fill="#e11d48" fontWeight="bold">60°</text>
                 <path d="M 150,100 A 20,20 0 0,1 170,80" fill="none" stroke="#059669" strokeWidth="4" /><text x="175" y="80" fontSize="14" fill="#059669" fontWeight="bold">120°</text>
               </g>
             )}
           </svg>
        </div>
        <div className="flex-1 w-full bg-white p-5 rounded-2xl border-4 border-slate-100 shadow-sm flex flex-col gap-4">
           <div className="flex flex-wrap gap-2 justify-center border-b-2 border-slate-100 pb-4">
             <button onClick={() => setStep(0)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 0 ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'}`}>1. Persegi Panjang</button>
             <button onClick={() => setStep(1)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1 ${step === 1 ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'}`}>2. Dorong (Miringkan) <ArrowRight className="w-4 h-4"/></button>
             <button onClick={() => setStep(2)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 2 ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'}`}>3. Cek Sifat Sudut</button>
           </div>
           <div className="flex items-center min-h-[80px]">
             {step === 0 && <p className="text-slate-600 text-sm font-bold animate-popup-fast">Ini adalah persegi panjang biasa. Sudutnya 90°. Mari kita dorong sisi atasnya ke kanan!</p>}
             {step === 1 && <p className="text-indigo-700 text-sm font-bold animate-popup-fast">Wush! Berubah menjadi <b>Jajar Genjang</b>. Sisi yang berhadapan tetap <b>sejajar dan sama panjang</b>.</p>}
             {step === 2 && (
               <div className="animate-popup-fast w-full">
                 <p className="text-rose-700 text-sm font-bold mb-2">Lihat sudutnya! Dua sudut yang berdekatan jika dijumlahkan pasti <b>180°</b>.</p>
                 <div className="bg-rose-50 border border-rose-200 rounded p-2 text-center font-mono text-lg font-black text-rose-800">60° + 120° = 180°</div>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}

function AnimLuasPermukaan() {
  const [isOpen, setIsOpen] = useState(false);
  const baseClass = "absolute inset-0 bg-emerald-400 border-2 border-emerald-600 shadow-md flex items-center justify-center text-white font-black text-[10px] sm:text-xs transition-all duration-[800ms] ease-in-out opacity-90";

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
        Rumus Luas Permukaan Kubus adalah <b className="text-emerald-600">6 × (s × s)</b>. Dari mana asalnya angka 6?
      </p>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 min-h-[250px]">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 bg-slate-100 border-4 border-dashed border-slate-300 rounded-xl flex items-center justify-center shrink-0">
           <div className="relative w-12 h-12 sm:w-16 sm:h-16">
             <div className={`${baseClass} z-30`}>1</div>
             <div className={`${baseClass} z-20 ${isOpen ? '-translate-x-[110%] sm:-translate-x-[115%]' : ''}`}>2</div>
             <div className={`${baseClass} z-20 ${isOpen ? 'translate-x-[110%] sm:translate-x-[115%]' : ''}`}>3</div>
             <div className={`${baseClass} z-20 ${isOpen ? '-translate-y-[110%] sm:-translate-y-[115%]' : ''}`}>4</div>
             <div className={`${baseClass} z-20 ${isOpen ? 'translate-y-[110%] sm:translate-y-[115%]' : ''}`}>5</div>
             <div className={`${baseClass} z-10 ${isOpen ? 'translate-x-[220%] sm:translate-x-[230%]' : ''}`}>6</div>
           </div>
        </div>
        <div className="flex-1 w-full bg-white p-5 rounded-2xl border-4 border-slate-100 shadow-sm flex flex-col gap-4">
           <button onClick={() => setIsOpen(!isOpen)} className={`btn-3d w-full py-4 rounded-xl font-black text-base flex items-center justify-center gap-2 ${isOpen ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-emerald-500 text-white hover:bg-emerald-400 shadow-[0_6px_0_0_#047857]'}`}>
             {isOpen ? <><RotateCcw className="w-5 h-5"/> Tutup Kembali</> : <><Sparkles className="w-5 h-5"/> Buka Jaring-Jaring</>}
           </button>
           <div className="min-h-[100px] flex items-center justify-center">
             {isOpen ? (
               <div className="animate-popup-fast w-full">
                 <p className="text-emerald-700 text-sm font-bold text-center mb-2">Terbukti! Jika kubus dibentangkan, ia terdiri dari <b>6 buah persegi</b> yang sama persis.</p>
                 <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-3 text-center font-mono text-lg font-black text-emerald-800 shadow-inner">LP = 6 × Luas Persegi<br/><span className="text-emerald-500 text-sm">= 6 × (s × s)</span></div>
               </div>
             ) : (
               <p className="text-slate-400 text-sm font-bold text-center italic">Tekan tombol di atas untuk membongkar kubusnya!</p>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}

function AnimCatDinding() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(3);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 3 ? 0 : s + 1)), 3500); } else setStep(3);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
        Soal Ujian: Dinding 10m × 5m. 1 kaleng cat untuk 2m². Harga 1 kaleng Rp125.000. Berapa total biayanya?
      </p>
      <div className="flex flex-col xl:flex-row items-start justify-center gap-8 min-h-[300px]">
        <div className="relative bg-amber-50 border-4 border-amber-800 w-full max-w-[320px] h-48 sm:h-56 mx-auto shrink-0 shadow-lg overflow-hidden flex items-center justify-center rounded-sm">
           <div className="absolute top-2 right-1/2 translate-x-1/2 font-black text-amber-800/30 text-2xl tracking-widest z-0">DINDING</div>
           <div className="absolute top-1/2 -left-3 -translate-y-1/2 -rotate-90 font-bold text-amber-900 bg-white/90 px-2 py-0.5 rounded text-xs shadow-sm z-20 border border-amber-200">5 m</div>
           <div className="absolute bottom-1 left-1/2 -translate-x-1/2 font-bold text-amber-900 bg-white/90 px-2 py-0.5 rounded text-xs shadow-sm z-20 border border-amber-200">10 m</div>
           <div className={`absolute bottom-0 left-0 h-full bg-emerald-400/90 transition-all duration-[2000ms] ease-in-out border-r-4 border-emerald-600 z-10 ${step >= 1 ? 'w-full' : 'w-0'}`}></div>
           <div className={`absolute inset-0 flex flex-wrap gap-1 p-3 content-start transition-opacity duration-500 z-20 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
             {Array.from({length: 25}).map((_, i) => (
               <div key={i} className="w-5 h-6 sm:w-6 sm:h-7 bg-rose-500 rounded-sm border-2 border-rose-700 shadow-md flex items-center justify-center text-[10px] sm:text-xs animate-pop" style={{animationDelay: `${i * 0.05}s`}}>🥫</div>
             ))}
           </div>
        </div>
        <div className="flex-1 w-full bg-white p-5 rounded-2xl border-4 border-slate-100 shadow-sm flex flex-col gap-4">
           <div className={`p-3 rounded-xl border-l-4 transition-all ${step >= 1 ? 'bg-emerald-50 border-emerald-500' : 'bg-slate-50 border-slate-300'}`}>
             <p className="font-bold text-slate-700 text-sm mb-1">Tahap 1: Hitung Luas Permukaan</p>
             {step >= 1 ? <p className="font-mono font-black text-emerald-700 animate-popup-fast text-lg sm:text-xl">L = 10 × 5 = <span className="bg-emerald-200 px-2 rounded">50 m²</span></p> : <p className="text-slate-400">...</p>}
           </div>
           <div className={`p-3 rounded-xl border-l-4 transition-all ${step >= 2 ? 'bg-rose-50 border-rose-500' : 'bg-slate-50 border-slate-300'}`}>
             <p className="font-bold text-slate-700 text-sm mb-1 flex items-center gap-1">Tahap 2: Butuh Berapa Kaleng? <span className="font-normal text-xs text-slate-400">(1 Kaleng = 2 m²)</span></p>
             {step >= 2 ? <p className="font-mono font-black text-rose-700 animate-popup-fast text-lg sm:text-xl">50 ÷ 2 = <span className="bg-rose-200 px-2 rounded">25 Kaleng</span></p> : <p className="text-slate-400">...</p>}
           </div>
           <div className={`p-3 rounded-xl border-l-4 transition-all ${step >= 3 ? 'bg-amber-50 border-amber-500 scale-105 shadow-md' : 'bg-slate-50 border-slate-300'}`}>
             <p className="font-bold text-slate-700 text-sm mb-1 flex items-center gap-1">Tahap 3: Total Biaya <span className="font-normal text-xs text-slate-400">(Harga = 125.000)</span></p>
             {step >= 3 ? <p className="font-mono font-black text-amber-700 animate-pop text-lg sm:text-xl">25 × 125.000 = <span className="bg-amber-200 px-2 rounded block sm:inline mt-1 sm:mt-0 text-amber-900 border-2 border-amber-400">Rp 3.125.000</span></p> : <p className="text-slate-400">...</p>}
           </div>
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-8 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-amber-500 text-white hover:bg-amber-400 shadow-[0_6px_0_0_#d97706]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Mulai Pengecatan!</>}
      </button>
    </div>
  );
}

function AnimBangunRuang() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 3500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
        Soal Ujian: Balok (p=50, l=20, t=40) ditumpuk dengan Kubus (rusuk=20). Berapa volume gabungannya?
      </p>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 min-h-[250px]">
        <div className="relative flex flex-col items-center justify-end h-56 w-full sm:w-64 border-b-4 border-slate-300 pb-2 shrink-0">
           <div className={`relative w-20 h-20 transition-all duration-500 z-10 flex items-center justify-center font-black text-sm sm:text-base ${step === 1 || step >= 3 ? 'bg-emerald-400 border-4 border-emerald-600 text-emerald-900 shadow-[0_0_20px_rgba(52,211,153,0.6)] scale-110' : 'bg-slate-300 border-4 border-slate-400 text-slate-500'} ${step === 0 ? '-translate-y-10 opacity-0' : 'translate-y-0 opacity-100'}`}>
             KUBUS<div className="absolute -right-10 top-1/2 -translate-y-1/2 text-[10px] bg-white px-1 rounded border">s=20</div>
           </div>
           <div className={`relative w-40 sm:w-48 h-24 transition-all duration-500 z-0 flex items-center justify-center font-black text-sm sm:text-base -mt-2 ${step === 2 || step >= 3 ? 'bg-blue-400 border-4 border-blue-600 text-blue-900 shadow-[0_0_20px_rgba(96,165,250,0.6)] scale-105' : 'bg-slate-400 border-4 border-slate-500 text-slate-700'}`}>
             BALOK
             <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] bg-white px-1 rounded border">p=50</div>
             <div className="absolute -right-10 top-1/2 -translate-y-1/2 text-[10px] bg-white px-1 rounded border">t=40</div>
             <div className="absolute -left-10 top-1/2 -translate-y-1/2 text-[10px] bg-white px-1 rounded border">l=20</div>
           </div>
        </div>
        <div className="flex-1 w-full max-w-sm flex flex-col gap-3">
           <div className={`p-4 rounded-xl border-2 transition-all ${step === 1 ? 'bg-emerald-50 border-emerald-300 shadow-md' : 'bg-white border-slate-200'}`}>
             <div className="font-black text-emerald-700 flex justify-between"><span>📦 Vol. Kubus</span> <span className="text-xs font-bold text-slate-400">(s × s × s)</span></div>
             {step >= 1 ? <div className="mt-2 font-mono text-lg sm:text-xl font-black text-slate-700 animate-popup-fast">20 × 20 × 20 = <span className="text-emerald-600">8.000</span></div> : <div className="mt-2 text-slate-300">...</div>}
           </div>
           <div className={`p-4 rounded-xl border-2 transition-all ${step === 2 ? 'bg-blue-50 border-blue-300 shadow-md' : 'bg-white border-slate-200'}`}>
             <div className="font-black text-blue-700 flex justify-between"><span>🧊 Vol. Balok</span> <span className="text-xs font-bold text-slate-400">(p × l × t)</span></div>
             {step >= 2 ? <div className="mt-2 font-mono text-lg sm:text-xl font-black text-slate-700 animate-popup-fast">50 × 20 × 40 = <span className="text-blue-600">40.000</span></div> : <div className="mt-2 text-slate-300">...</div>}
           </div>
           <div className={`p-4 rounded-xl border-4 transition-all ${step >= 3 ? 'bg-amber-100 border-amber-400 shadow-lg scale-105' : 'bg-slate-100 border-slate-300'}`}>
             <div className="font-black text-amber-800 text-sm sm:text-base">Total Gabungan</div>
             {step >= 3 ? (
               <div className="mt-2 font-mono text-xl sm:text-2xl font-black text-slate-800 animate-pop flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
                 <span>8.000 + 40.000</span><span className="text-rose-600 border-t-2 sm:border-none border-rose-200 pt-1 sm:pt-0 w-full sm:w-auto text-right sm:text-left">= 48.000</span>
               </div>
             ) : <div className="mt-2 text-slate-300">...</div>}
           </div>
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-[0_6px_0_0_#1e3a8a]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Hitung Bersama Ciko</>}
      </button>
    </div>
  );
}

function AnimTabelFrekuensi() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(3);
  const rawData = [39, 36, 37, 39, 40, 36, 38, 39, 36, 39, 37, 39];
  const frekuensi = [{ berat: 36, jumlah: 3 }, { berat: 37, jumlah: 2 }, { berat: 38, jumlah: 1 }, { berat: 39, jumlah: 5 }, { berat: 40, jumlah: 1 }];
  
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 3 ? 0 : s + 1)), 3500); } else setStep(3);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
        Soal Ujian: Diketahui data berat badan (kg) siswa: 39, 36, 37, 39, 40, 36, 38, 39, 36, 39, 37, 39. Berapa selisih jumlah anak yang beratnya 39 kg dan 36 kg?
      </p>
      <div className="flex flex-col md:flex-row gap-6 min-h-[250px]">
        <div className="relative flex-1 w-full bg-white border-4 border-dashed border-slate-300 rounded-xl p-4 overflow-hidden flex flex-col items-center justify-center min-h-[200px] transition-all">
          {step === 0 ? (
            <div className="flex flex-wrap gap-3 justify-center items-center animate-pop">
              {rawData.map((num, i) => (
                <div key={i} className={`w-10 h-10 flex items-center justify-center font-black text-white rounded-lg shadow-md ${num === 39 ? 'bg-rose-500' : (num === 36 ? 'bg-blue-500' : 'bg-slate-400')}`} style={{transform: `rotate(${Math.random() * 20 - 10}deg)`}}>{num}</div>
              ))}
            </div>
          ) : (
            <div className="w-full animate-pop">
              <table className="w-full text-center border-collapse">
                 <thead><tr className="bg-slate-800 text-white font-black text-sm"><th className="p-2 rounded-tl-lg">Berat (kg)</th><th className="p-2">Turus</th><th className="p-2 rounded-tr-lg">Frekuensi (Anak)</th></tr></thead>
                 <tbody className="text-sm font-bold text-slate-700 bg-slate-100">
                   {frekuensi.map((f, i) => (
                      <tr key={i} className={`border-b border-slate-300 transition-colors duration-500 ${(step >= 2 && f.berat === 39) ? 'bg-rose-100 text-rose-800 border-2 border-rose-400 scale-105 shadow-md' : ((step >= 2 && f.berat === 36) ? 'bg-blue-100 text-blue-800 border-2 border-blue-400 scale-105 shadow-md' : '')}`}>
                         <td className="p-2">{f.berat}</td>
                         <td className="p-2 tracking-widest text-emerald-600 font-black">{Array(f.jumlah).fill('|').join(' ')}</td>
                         <td className="p-2 text-lg">{f.jumlah}</td>
                      </tr>
                   ))}
                 </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="w-full md:w-64 bg-white p-5 rounded-xl border-4 border-slate-100 shadow-sm flex flex-col justify-center">
           {step === 0 && <p className="text-slate-500 font-bold text-center animate-popup-fast">Duh, angkanya berantakan sekali! Kita buat Tabel Frekuensi dulu yuk.</p>}
           {step === 1 && <p className="text-emerald-600 font-bold text-center animate-popup-fast text-lg">Nah, kalau pakai tabel jadi rapi dan mudah dibaca kan?</p>}
           {step >= 2 && (
             <div className="animate-popup-fast flex flex-col gap-3">
               <div className="bg-rose-50 border border-rose-200 p-2 rounded-lg text-center"><span className="text-xs text-rose-500 font-bold block">Berat 39 kg =</span><span className="font-black text-rose-700 text-xl">5 Anak</span></div>
               <div className="bg-blue-50 border border-blue-200 p-2 rounded-lg text-center"><span className="text-xs text-blue-500 font-bold block">Berat 36 kg =</span><span className="font-black text-blue-700 text-xl">3 Anak</span></div>
               {step >= 3 && <div className="bg-slate-800 text-white p-3 rounded-xl border-b-4 border-amber-500 shadow-lg text-center animate-pop"><span className="text-xs text-amber-400 font-bold block uppercase tracking-widest mb-1">Selisih (Dikurang)</span><span className="font-black text-2xl">5 - 3 = 2</span></div>}
             </div>
           )}
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-emerald-500 text-white hover:bg-emerald-400 shadow-[0_6px_0_0_#047857]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Susun Data!</>}
      </button>
    </div>
  );
}

function AnimDiagramBatang() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4);
  const panen = [
    { name: 'Cabai', val: 40, color: 'bg-rose-500', tColor: 'text-rose-600' },
    { name: 'Padi', val: 60, color: 'bg-amber-400', tColor: 'text-amber-600' },
    { name: 'Kedelai', val: 15, color: 'bg-emerald-600', tColor: 'text-emerald-700' },
    { name: 'Jagung', val: 30, color: 'bg-yellow-400', tColor: 'text-yellow-600' },
    { name: 'Singkong', val: 45, color: 'bg-orange-500', tColor: 'text-orange-600' },
    { name: 'Bawang', val: 25, color: 'bg-purple-500', tColor: 'text-purple-600' }
  ];

  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 4000); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
        Soal Ujian: Diagram panen Desa Makmur. Carilah <b>Jumlah</b> Singkong & Jagung, <b>Selisih</b> Cabai & Bawang, dan <b>Total Panen</b>!
      </p>
      <div className="flex flex-col xl:flex-row items-center gap-8 min-h-[250px]">
        <div className="w-full max-w-[400px] h-64 bg-white p-4 rounded-xl border-4 border-slate-300 shadow-inner flex items-end gap-1 sm:gap-2 relative shrink-0">
          <div className="absolute left-0 top-0 h-full w-full pointer-events-none flex flex-col justify-between pt-4 pb-8 border-l-2 border-slate-400 opacity-20">
             <div className="border-t-2 border-slate-400 w-full"></div><div className="border-t-2 border-slate-400 w-full"></div><div className="border-t-2 border-slate-400 w-full"></div><div className="border-t-2 border-slate-400 w-full"></div>
          </div>
          {panen.map((p) => {
             const isHighlighted = (step === 2 && (p.name === 'Singkong' || p.name === 'Jagung')) || (step === 3 && (p.name === 'Cabai' || p.name === 'Bawang')) || step === 4;
             const isFaded = step > 1 && !isHighlighted;
             return (
               <div key={p.name} className={`flex-1 flex flex-col items-center justify-end h-[85%] z-10 transition-opacity duration-500 ${isFaded ? 'opacity-30 grayscale' : 'opacity-100'}`}>
                 <span className={`font-black text-[10px] sm:text-xs mb-1 transition-all duration-1000 ${step >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${p.tColor}`}>{p.val}</span>
                 <div className={`w-full ${p.color} rounded-t-sm transition-all duration-1000 shadow-md ${isHighlighted && step < 4 ? 'animate-pulse border-x-2 border-t-2 border-white' : ''}`} style={{ height: step >= 1 ? `${(p.val/60)*100}%` : '0%' }}></div>
                 <span className="text-[9px] sm:text-[10px] font-black text-slate-600 mt-2 truncate w-full text-center">{p.name}</span>
               </div>
             )
          })}
        </div>
        <div className="flex-1 w-full flex flex-col gap-3">
           <div className={`p-3 rounded-xl border-2 transition-all ${step >= 1 ? 'bg-white border-slate-300 shadow-sm' : 'bg-slate-100 border-transparent opacity-50'}`}>
             <p className="font-bold text-slate-500 text-xs uppercase">Berapa ton tiap panen?</p>
             <p className="font-black text-slate-700 text-sm">Lihat angka di atas tiap warna batang!</p>
           </div>
           <div className={`p-3 rounded-xl border-2 transition-all ${step >= 2 ? 'bg-orange-50 border-orange-400 shadow-md scale-[1.02]' : 'bg-slate-100 border-transparent opacity-50'}`}>
             <p className="font-bold text-orange-800 text-xs uppercase mb-1">JUMLAH (Singkong + Jagung)</p>
             {step >= 2 && <p className="font-mono font-black text-orange-600 text-lg animate-popup-fast">45 + 30 = <span className="bg-orange-200 px-2 rounded">75 Ton</span></p>}
           </div>
           <div className={`p-3 rounded-xl border-2 transition-all ${step >= 3 ? 'bg-purple-50 border-purple-400 shadow-md scale-[1.02]' : 'bg-slate-100 border-transparent opacity-50'}`}>
             <p className="font-bold text-purple-800 text-xs uppercase mb-1">SELISIH (Cabai - Bawang)</p>
             {step >= 3 && <p className="font-mono font-black text-purple-600 text-lg animate-popup-fast">40 - 25 = <span className="bg-purple-200 px-2 rounded">15 Ton</span></p>}
           </div>
           <div className={`p-3 rounded-xl border-4 transition-all ${step >= 4 ? 'bg-slate-800 border-emerald-500 shadow-lg scale-105' : 'bg-slate-100 border-transparent opacity-50'}`}>
             <p className="font-bold text-emerald-400 text-xs uppercase mb-1">TOTAL SELURUH PANEN</p>
             {step >= 4 && <p className="font-mono font-black text-white text-base sm:text-lg animate-pop leading-tight">40+60+15+30+45+25<br/><span className="text-emerald-400 text-2xl mt-1 block">= 215 Ton</span></p>}
           </div>
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-blue-500 text-white hover:bg-blue-400 shadow-[0_6px_0_0_#3b82f6]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Analisis Diagram</>}
      </button>
    </div>
  );
}

function AnimDiagramLingkaran() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4);
  
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 3500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const items = [
    { label: '⚽ Olahraga', val: 20, c: { b: 'border-blue-500', bg: 'bg-blue-50', t: 'text-blue-800', hi: 'bg-blue-200 text-blue-700' } },
    { label: '📚 Membaca', val: 15, c: { b: 'border-emerald-500', bg: 'bg-emerald-50', t: 'text-emerald-800', hi: 'bg-emerald-200 text-emerald-700' } },
    { label: '🎵 Musik', val: 10, c: { b: 'border-amber-500', bg: 'bg-amber-50', t: 'text-amber-800', hi: 'bg-amber-200 text-amber-700' } },
    { label: '🎨 Seni', val: 5, c: { b: 'border-rose-500', bg: 'bg-rose-50', t: 'text-rose-800', hi: 'bg-rose-200 text-rose-700' } }
  ];

  return (
     <div className="bg-white p-4 sm:p-6 rounded-2xl border-2 border-slate-200 shadow-sm w-full mt-4">
        <p className="font-bold text-slate-600 mb-6 bg-slate-50 p-3 rounded-xl border border-slate-200 inline-block text-sm sm:text-base shadow-sm leading-relaxed">
          Soal Ujian: Terdapat total <b>50 siswa</b>. Hobi Olahraga (20), Membaca (15), Musik (10), Seni (5). Ubah data ini menjadi bentuk <b>Persen (%)</b> untuk Diagram Lingkaran!
        </p>
        
        <div className="flex flex-col md:flex-row items-center gap-8 justify-center min-h-[300px]">
           <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full shadow-lg border-4 border-slate-100 flex items-center justify-center shrink-0 transition-all duration-1000" style={{ background: step >= 4 ? 'conic-gradient(#3b82f6 0% 40%, #10b981 40% 70%, #f59e0b 70% 90%, #ef4444 90% 100%)' : 'conic-gradient(#cbd5e1 0% 100%)' }}>
             <div className="absolute inset-0 m-auto w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full shadow-inner flex flex-col items-center justify-center font-black text-slate-500 z-10 border-2 border-slate-100">
               <span className="text-xs">Total</span><span className="text-sm">50 Anak</span>
             </div>
             {step >= 4 && (
               <div className="absolute inset-0 pointer-events-none animate-pop">
                 <span className="absolute top-10 right-8 font-black text-white drop-shadow-md">40%</span>
                 <span className="absolute bottom-6 right-12 font-black text-white drop-shadow-md">30%</span>
                 <span className="absolute bottom-10 left-8 font-black text-white drop-shadow-md">20%</span>
                 <span className="absolute top-12 left-14 font-black text-white drop-shadow-md text-xs">10%</span>
               </div>
             )}
           </div>
           
           <div className="flex flex-col gap-3 flex-1 w-full max-w-md">
              {items.map((item, idx) => (
                <div key={idx} className={`p-3 rounded-xl border-l-4 ${item.c.b} ${item.c.bg} transition-all duration-500 ${step >= 0 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`} style={{transitionDelay: `${idx * 100}ms`}}>
                   <p className={`font-bold ${item.c.t} text-sm flex justify-between`}>
                      <span>{item.label}</span>
                      {step === 0 && <span className="bg-white px-2 rounded">{item.val} Siswa</span>}
                   </p>
                   {step >= 1 && (
                     <div className="flex items-center gap-2 mt-2 text-xs sm:text-sm font-black font-mono animate-popup-fast overflow-x-auto custom-scrollbar pb-1">
                        <Fraction num={item.val} den={<span className="relative">50{step >= 2 && <span className="strike-diagonal animate-pop" style={{width: '130%', left: '-15%', height: '3px'}}></span>}</span>} className="text-slate-600" />
                        <span className="text-slate-400">x</span>
                        <span className="relative text-slate-600">100%{step >= 2 && <span className="strike-diagonal animate-pop" style={{width: '110%', left: '-5%', height: '3px'}}></span>}{step >= 2 && <span className="absolute -top-4 right-0 text-rose-600 animate-popup-fast drop-shadow-sm text-base">2</span>}</span>
                        {step >= 3 && <span className="animate-pop text-slate-500 mx-1">= {item.val} x 2%</span>}
                        {step >= 4 && <span className={`animate-pop text-sm sm:text-base ${item.c.hi} px-2 py-0.5 rounded shadow-sm border border-black/10 ml-auto`}>= {item.val * 2}%</span>}
                     </div>
                   )}
                </div>
              ))}
           </div>
        </div>

        <div className="w-full mt-6 border-t-2 border-slate-200 pt-5">
          <p className="font-bold text-slate-700 mb-3 text-base flex items-center gap-2">💡 Penjabaran Langkah:</p>
          <ul className="text-sm sm:text-base space-y-2 text-slate-600 list-decimal pl-5">
            <li className={step === 0 && isPlaying ? 'text-blue-600 font-bold bg-blue-50 p-1 rounded -ml-1 transition-all' : ''}>Kumpulkan data jumlah siswa tiap hobi.</li>
            <li className={step === 1 && isPlaying ? 'text-blue-600 font-bold bg-blue-50 p-1 rounded -ml-1 transition-all' : ''}>Rumus Persen: <b>(Jumlah Hobi / Total Siswa) x 100%</b>. Susun seperti pecahan!</li>
            <li className={step === 2 && isPlaying ? 'text-rose-600 font-bold bg-rose-50 p-2 rounded-lg -ml-1 transition-all border border-rose-200' : ''}><b>Trik Mencoret:</b> Jangan kalikan dulu! Coret silang angka 100 dengan 50. (100 dibagi 50 hasilnya <b>2</b>). Letakkan angka 2 di atas.</li>
            <li className={step === 3 && isPlaying ? 'text-amber-600 font-bold bg-amber-50 p-1 rounded -ml-1 transition-all' : ''}>Sekarang hitungannya jauh lebih gampang. Tinggal kalikan jumlah siswa dengan 2%.</li>
            <li className={step >= 4 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}>Hasil persen sudah didapat, Diagram Lingkaran siap diwarnai!</li>
          </ul>
        </div>
        <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-indigo-500 text-white hover:bg-indigo-400 shadow-[0_6px_0_0_#4f46e5]'}`}>
          {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Tonton Cara Menghitungnya</>}
        </button>
     </div>
  );
}

function AnimRataRata() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(3);
  const sepeda = [10, 20, 30, 10, 30]; 

  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 3 ? 0 : s + 1)), 4000); } else setStep(3);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-2xl border-4 border-slate-700 shadow-xl w-full mt-4 text-white">
      <h4 className="font-black text-xl mb-2 text-center text-amber-400">💡 Rahasia "Rata-Rata"</h4>
      <p className="text-center text-slate-300 text-sm mb-6 max-w-xl mx-auto leading-relaxed">
        Soal Ujian: Data penjualan sepeda 5 tahun berturut-turut adalah 10, 20, 30, 10, 30. Berapa <b>rata-rata</b> penjualan tiap tahunnya?
      </p>

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 min-h-[220px]">
        <div className="relative w-full max-w-[300px] h-48 bg-slate-900 border-b-4 border-slate-500 rounded-xl flex items-end justify-center gap-2 sm:gap-4 p-4 shadow-inner shrink-0 overflow-hidden">
           {step === 1 && (
             <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20 animate-pop">
                <span className="bg-rose-500 text-white px-4 py-2 rounded-xl font-black text-2xl shadow-lg border-2 border-rose-300">TOTAL: 100</span>
             </div>
           )}

           {sepeda.map((val, idx) => {
              let currentVal = val;
              if (step === 1) currentVal = 0;
              if (step >= 2) currentVal = 20;

              return (
                 <div key={idx} className="flex flex-col items-center justify-end h-full z-10 w-10 sm:w-12">
                    <span className={`font-black text-xs mb-1 transition-all duration-500 ${step === 1 ? 'opacity-0' : 'opacity-100'} ${step >= 2 ? 'text-emerald-400' : 'text-sky-300'}`}>{currentVal}</span>
                    <div className={`w-full rounded-t-md transition-all duration-[1500ms] shadow-md border-x border-t ${step >= 2 ? 'bg-emerald-500 border-emerald-400' : 'bg-sky-500 border-sky-400'}`} style={{ height: `${(currentVal/40)*100}%` }}></div>
                    <span className="text-[10px] font-bold text-slate-400 mt-2">Thn {idx+1}</span>
                 </div>
              )
           })}
        </div>

        <div className="flex-1 w-full max-w-sm flex flex-col gap-4">
           <div className={`p-4 rounded-xl border-l-4 transition-all ${step === 0 ? 'bg-sky-900/50 border-sky-500 scale-105' : 'bg-slate-700 border-slate-600'}`}>
             <p className="font-bold text-sky-400 text-sm">Tahap 1: Data Asli</p>
             <p className="text-slate-300 text-xs mt-1">Penjualan grafiknya naik turun tidak beraturan.</p>
           </div>
           <div className={`p-4 rounded-xl border-l-4 transition-all ${step === 1 ? 'bg-rose-900/50 border-rose-500 scale-105' : 'bg-slate-700 border-slate-600'}`}>
             <p className="font-bold text-rose-400 text-sm">Tahap 2: Jumlahkan Semua!</p>
             {step >= 1 && <p className="font-mono font-black text-rose-300 mt-1 text-sm animate-popup-fast">10+20+30+10+30 = 100</p>}
           </div>
           <div className={`p-4 rounded-xl border-l-4 transition-all ${step >= 2 ? 'bg-emerald-900/50 border-emerald-500 scale-105' : 'bg-slate-700 border-slate-600'}`}>
             <p className="font-bold text-emerald-400 text-sm">Tahap 3: Bagi Sama Rata</p>
             {step >= 2 && (
               <div className="mt-2 animate-popup-fast">
                 <p className="text-slate-300 text-xs mb-1">Ada 5 tahun data, maka 100 dibagi 5.</p>
                 <p className="font-mono font-black text-emerald-300 text-lg">100 ÷ 5 = <span className="bg-emerald-500 text-white px-2 py-0.5 rounded">20</span></p>
               </div>
             )}
           </div>
        </div>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-8 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-600 text-slate-400 hover:bg-slate-500' : 'bg-amber-500 text-amber-900 hover:bg-amber-400 shadow-[0_6px_0_0_#d97706]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Tunjukkan Rahasianya</>}
      </button>
    </div>
  );
}

