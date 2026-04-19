function BedahSoalSegitigaSembarang() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-rose-900 to-red-900 p-4 sm:p-6 rounded-3xl border-4 border-rose-500 shadow-xl w-full mt-8 text-white">
      <div className="flex items-center gap-3 mb-4 border-b-2 border-rose-700/50 pb-4">
        <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
        <div>
          <h4 className="font-black text-xl text-yellow-400">Bedah Soal Ujian (TO3 Soal 10)</h4>
          <p className="text-rose-200 text-sm">Tebak Bangun Datar Misterius</p>
        </div>
      </div>

      <div className="bg-black/30 p-4 rounded-2xl border border-rose-500/30 mb-6 text-sm sm:text-base text-rose-100 shadow-inner leading-relaxed">
        "Banu menggambar sebuah bangun datar: memiliki <b>tiga sisi berbeda panjang</b>, <b>ketiga sudutnya berbeda besar</b>, <b>TIDAK memiliki sumbu simetri</b> lipat, dan hanya memiliki <b>1 simetri putar</b>. Bangun apakah itu?"
      </div>

      <div className="flex flex-col gap-4 min-h-[200px]">
        <div className="flex flex-wrap gap-2 justify-center mb-2">
          <button onClick={() => setStep(1)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step >= 1 ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>🔍 Clue 1: Sisi & Sudut</button>
          <button onClick={() => setStep(2)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step >= 2 ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>🔄 Clue 2: Simetri</button>
          <button onClick={() => setStep(3)} className={`btn-3d px-4 py-2 rounded-xl font-black text-xs sm:text-sm ${step >= 3 ? 'bg-yellow-500 text-black border-yellow-400' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>🎯 Kesimpulan</button>
        </div>

        {step >= 1 && (
          <div className="bg-rose-950/50 p-4 rounded-xl border-l-4 border-rose-400 animate-popup-fast">
            <p className="font-bold text-rose-300 text-sm mb-2">🔍 Clue 1: Tiga Sisi Berbeda & Tiga Sudut Berbeda</p>
            <p className="text-sm text-rose-100">Karena sisinya 3, pasti keluarga <b>Segitiga</b>. Karena semua sisinya berbeda panjang, ini menyingkirkan Sama Sisi dan Sama Kaki.</p>
          </div>
        )}

        {step >= 2 && (
          <div className="bg-rose-950/50 p-4 rounded-xl border-l-4 border-rose-400 animate-popup-fast mt-2">
            <p className="font-bold text-rose-300 text-sm mb-2">🔄 Clue 2: 0 Simetri Lipat & 1 Simetri Putar</p>
            <p className="text-sm text-rose-100">Bentuknya yang tidak beraturan (berbeda sisi) membuatnya tidak bisa dilipat menjadi bentuk yang saling menutupi persis (<b>0 simetri lipat</b>). Hanya bisa diputar 360° untuk kembali ke bentuk awal (<b>orde 1</b>).</p>
          </div>
        )}

        {step >= 3 && (
          <div className="bg-gradient-to-r from-yellow-500 to-amber-600 p-5 rounded-xl text-black animate-pop mt-2 text-center shadow-lg border-2 border-yellow-300">
            <p className="font-black text-xl mb-1">🎉 JAWABAN: SEGITIGA SEMBARANG</p>
            <p className="font-bold text-sm text-amber-900">Bentuknya bebas, tidak ada sisi yang sama ukurannya.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function BedahSoalSudut() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-blue-900 to-indigo-900 p-4 sm:p-6 rounded-3xl border-4 border-blue-500 shadow-xl w-full mt-8 text-white">
      <div className="flex items-center gap-3 mb-4 border-b-2 border-blue-700/50 pb-4">
        <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
        <div>
          <h4 className="font-black text-xl text-yellow-400">Bedah Soal Ujian (Paket 1 Soal 20)</h4>
          <p className="text-blue-200 text-sm">Misteri Sudut Berpelurus</p>
        </div>
      </div>

      <div className="bg-black/30 p-4 rounded-2xl border border-blue-500/30 mb-6 text-sm sm:text-base text-blue-100 shadow-inner flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 leading-relaxed">
          "Diketahui sebuah garis lurus memiliki <b>sudut pelurus = 180°</b>. Terdapat dua sudut berdampingan yaitu <b>∠EDF</b> dan <b>∠CDF</b>. Jika ∠CDF = <b>120°</b>, apa jenis ∠EDF dan berapakah besarnya?"
        </div>
        <div className="w-40 h-24 bg-white rounded-xl relative overflow-hidden flex items-end justify-center pb-2 shrink-0 border-2 border-blue-300">
          <svg viewBox="0 -50 200 100" className="w-full h-full drop-shadow-md overflow-visible mt-6">
            {/* Garis Lurus (EDC) */}
            <line x1="20" y1="30" x2="180" y2="30" stroke="#1e3a8a" strokeWidth="4"/>
            {/* Titik D = 100, 30 */}
            <circle cx="100" cy="30" r="4" fill="#ef4444"/>
            <text x="100" y="48" fontSize="14" fill="#000" fontWeight="bold" textAnchor="middle">D</text>
            <text x="20" y="48" fontSize="14" fill="#000" fontWeight="bold" textAnchor="middle">E</text>
            <text x="180" y="48" fontSize="14" fill="#000" fontWeight="bold" textAnchor="middle">C</text>
            
            {/* Garis Miring (DF) */}
            {/* Angle 120 degree from positive X (C). That means 180-120 = 60 degree from negative X. */}
            <line x1="100" y1="30" x2="60" y2="-40" stroke="#1e3a8a" strokeWidth="4"/>
            <text x="50" y="-45" fontSize="14" fill="#000" fontWeight="bold" textAnchor="middle">F</text>

            {/* Arc CDF (120) */}
            <path d="M 130 30 A 30 30 0 0 0 83 0" fill="none" stroke="#ef4444" strokeWidth="3"/>
            <text x="135" y="15" fontSize="12" fill="#ef4444" fontWeight="bold">120°</text>

            {/* Arc EDF (?) */}
             <path d="M 70 30 A 30 30 0 0 1 83 0" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="3,3"/>
             <text x="55" y="20" fontSize="16" fill="#10b981" fontWeight="bold">?</text>
          </svg>
        </div>
      </div>

      <div className="space-y-3">
        <button onClick={() => setStep(s => s === 0 ? 1 : step)} className="w-full text-left bg-blue-950/50 hover:bg-blue-800/60 p-4 rounded-xl border border-blue-500/30 transition-all font-bold group">
          <span className="text-yellow-400 mr-2">1️⃣</span> Apa itu sudut berpelurus?
          {step >= 1 && (
            <p className="mt-2 text-sm text-blue-200 font-normal ml-6 animate-popup-fast">Garis lurus selalu membentuk sudut tepat <b>180°</b>. Jika dibagi menjadi dua bagian, jumlah keduanya pasti 180°. Maka, ∠EDF + ∠CDF = 180°.</p>
          )}
        </button>

        <button onClick={() => setStep(s => s >= 1 ? 2 : step)} className={`w-full text-left ${step >= 1 ? 'bg-blue-950/50 hover:bg-blue-800/60 border-blue-500/30' : 'bg-slate-800/50 border-slate-700 opacity-50 cursor-not-allowed'} p-4 rounded-xl border transition-all font-bold`}>
          <span className="text-yellow-400 mr-2">2️⃣</span> Hitung besar ∠EDF
          {step >= 2 && (
            <div className="mt-2 text-sm text-emerald-300 font-mono bg-black/40 p-3 rounded-lg ml-6 animate-popup-fast">
              ∠EDF = 180° - ∠CDF<br/>
              ∠EDF = 180° - 120° = <b className="text-yellow-300 text-lg">60°</b>
            </div>
          )}
        </button>

        <button onClick={() => setStep(s => s >= 2 ? 3 : step)} className={`w-full text-left ${step >= 2 ? 'bg-blue-950/50 hover:bg-blue-800/60 border-blue-500/30' : 'bg-slate-800/50 border-slate-700 opacity-50 cursor-not-allowed'} p-4 rounded-xl border transition-all font-bold`}>
          <span className="text-yellow-400 mr-2">3️⃣</span> Apa jenis ∠EDF?
          {step >= 3 && (
            <div className="mt-3 bg-gradient-to-r from-emerald-600 to-teal-500 p-3 rounded-xl ml-6 animate-pop text-white font-bold flex flex-col sm:flex-row items-center gap-3">
              <span className="text-4xl">🔪</span>
              <div>
                Karena 60° kurang dari 90°, maka ∠EDF disebut <b>Sudut Lancip</b>!
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

function BedahSoalUbin() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-teal-900 to-emerald-900 p-4 sm:p-6 rounded-3xl border-4 border-teal-500 shadow-xl w-full mt-8 text-white">
      <div className="flex items-center gap-3 mb-4 border-b-2 border-teal-700/50 pb-4">
        <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
        <div>
          <h4 className="font-black text-xl text-yellow-400">Bedah Soal Ujian (TO3 Soal 22)</h4>
          <p className="text-teal-200 text-sm">Menghitung Jumlah Ubin Lantai</p>
        </div>
      </div>

      <div className="bg-black/30 p-4 rounded-2xl border border-teal-500/30 mb-6 text-sm sm:text-base text-teal-100 shadow-inner flex flex-col md:flex-row gap-5 items-center">
        <div className="flex-1 leading-relaxed">
          "Ruang aula SD Ceria memiliki lantai berbentuk persegi dengan panjang sisi <b>18 meter</b>. Pihak sekolah berencana memasang ubin keramik berukuran <b>60 cm × 60 cm</b> menutupi seluruh lantai. Berapa jumlah ubin yang dibutuhkan?"
        </div>
        <div className="w-24 h-24 bg-teal-800/80 rounded-lg border-2 border-teal-400 flex flex-col items-center justify-center shrink-0 relative overflow-hidden">
           <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 gap-0.5 p-0.5 opacity-30">
              {Array.from({length: 16}).map((_, i) => <div key={i} className="bg-white"></div>)}
           </div>
           <span className="z-10 font-black text-xs text-center">AULA<br/>18m x 18m</span>
        </div>
      </div>

      <div className="bg-slate-900/50 rounded-2xl p-4 sm:p-5 border border-teal-500/30 flex flex-col gap-4">
        <button onClick={() => setStep(1)} className={`text-left p-3 rounded-xl border-l-4 transition-all ${step >= 1 ? 'bg-teal-900/60 border-teal-400 shadow-md' : 'bg-black/30 border-slate-600 hover:bg-slate-800'}`}>
          <p className="font-bold text-teal-300 text-sm">📏 Langkah 1: Samakan Satuan (Ubah m ke cm)</p>
          {step >= 1 && (
            <p className="mt-2 text-sm font-mono bg-black/40 p-2 rounded text-emerald-200 animate-popup-fast">Aula: 18 m = <b>1.800 cm</b></p>
          )}
        </button>

        <button onClick={() => setStep(s => s >= 1 ? 2 : step)} className={`text-left p-3 rounded-xl border-l-4 transition-all ${step >= 2 ? 'bg-teal-900/60 border-teal-400 shadow-md' : step >= 1 ? 'bg-black/30 border-slate-600 hover:bg-slate-800' : 'bg-black/20 border-slate-700 opacity-50'}`}>
          <p className="font-bold text-teal-300 text-sm">🧮 Langkah 2: Hitung Banyak Ubin ke Samping & Ke Bawah</p>
          {step >= 2 && (
             <div className="mt-2 text-sm text-emerald-100 animate-popup-fast space-y-2">
               <p className="flex items-center gap-2">↔️ Samping = Aula ÷ Ubin = 1.800 cm ÷ 60 cm = <b className="bg-emerald-800 px-2 rounded">30 buah</b></p>
               <p className="flex items-center gap-2">↕️ Bawah &nbsp;&nbsp;= Aula ÷ Ubin = 1.800 cm ÷ 60 cm = <b className="bg-emerald-800 px-2 rounded">30 buah</b></p>
             </div>
          )}
        </button>

        <button onClick={() => setStep(s => s >= 2 ? 3 : step)} className={`text-left p-3 rounded-xl border-l-4 transition-all ${step >= 3 ? 'bg-emerald-800 border-yellow-400 shadow-[0_0_15px_rgba(52,211,153,0.3)]' : step >= 2 ? 'bg-black/30 border-slate-600 hover:bg-slate-800' : 'bg-black/20 border-slate-700 opacity-50'}`}>
          <p className="font-bold text-yellow-400 text-sm">🎉 Langkah 3: Total Ubin KESELURUHAN</p>
          {step >= 3 && (
            <div className="mt-2 text-center bg-black/40 p-4 rounded-xl animate-pop border border-emerald-500/50">
               <p className="text-sm text-emerald-200 mb-1">Total Ubin = Banyak Samping × Banyak Bawah</p>
               <p className="font-black text-2xl sm:text-3xl text-emerald-400 tracking-wider font-mono">30 × 30 = <span className="text-yellow-300">900</span> <span className="text-lg">buah</span></p>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

function BedahSoalVolumeGabungan() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-purple-900 to-fuchsia-900 p-4 sm:p-6 rounded-3xl border-4 border-purple-500 shadow-xl w-full mt-8 text-white">
      <div className="flex items-center gap-3 mb-4 border-b-2 border-purple-700/50 pb-4">
        <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
        <div>
          <h4 className="font-black text-xl text-yellow-400">Bedah Soal Ujian (TO3 Soal 24)</h4>
          <p className="text-purple-200 text-sm">Volume Gabungan Balok & Kubus</p>
        </div>
      </div>

      <div className="bg-black/30 p-4 rounded-2xl border border-purple-500/30 mb-6 text-sm sm:text-base text-purple-100 shadow-inner flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 leading-relaxed">
          "Dika memiliki mainan kayu dua bagian. Bagian <b>Bawah</b> berbentuk <b>Balok</b> (panjang 50 cm, lebar 20 cm, tinggi 40 cm). Bagian <b>Atas</b> terdapat kotak <b>Kubus</b> (rusuk 20 cm). Berapa <b>Volume gabungan</b> kedua bangun ruang tersebut?"
        </div>
        <div className="w-32 h-32 relative shrink-0">
           {/* Balok bawah */}
           <div className="absolute bottom-0 w-32 h-16 bg-blue-500/80 rounded border-2 border-blue-300 shadow-lg flex items-center justify-center font-bold text-xs">Balok<br/>50x20x40</div>
           {/* Kubus atas */}
           <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-12 bg-green-500/80 rounded border-2 border-green-300 shadow flex items-center justify-center font-bold text-[10px]">Kubus<br/>20³</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Balok */}
        <div className="bg-blue-900/40 p-4 border-2 border-blue-500/50 rounded-2xl relative overflow-hidden group hover:bg-blue-900/60 transition-colors">
          <div className="absolute top-0 right-0 bg-blue-500 px-3 py-1 font-bold text-xs rounded-bl-xl shadow-sm">1</div>
          <h5 className="font-bold text-blue-300 mb-2">📦 Volume Balok Bawah</h5>
          <p className="text-sm text-blue-100/70 mb-3">V = p × l × t</p>
          {step >= 0 && (
             <button onClick={() => setStep(s => s < 1 ? 1 : Math.max(s,1))} className={`w-full py-2 rounded-lg font-bold text-sm ${step >= 1 ? 'bg-black/40 text-blue-200 cursor-default' : 'bg-blue-600 hover:bg-blue-500 shadow-md animate-pulse'}`}>
               {step >= 1 ? '50 x 20 x 40 = 40.000 cm³' : 'Hitung!'}
             </button>
          )}
        </div>

        {/* Kubus */}
        <div className="bg-emerald-900/40 p-4 border-2 border-emerald-500/50 rounded-2xl relative overflow-hidden group hover:bg-emerald-900/60 transition-colors">
          <div className="absolute top-0 right-0 bg-emerald-500 px-3 py-1 font-bold text-xs rounded-bl-xl shadow-sm">2</div>
          <h5 className="font-bold text-emerald-300 mb-2">🧊 Volume Kubus Atas</h5>
          <p className="text-sm text-emerald-100/70 mb-3">V = s × s × s</p>
          {step >= 1 && (
             <button onClick={() => setStep(s => s < 2 ? 2 : Math.max(s,2))} className={`w-full py-2 rounded-lg font-bold text-sm animate-popup-fast ${step >= 2 ? 'bg-black/40 text-emerald-200 cursor-default' : 'bg-emerald-600 hover:bg-emerald-500 shadow-md animate-pulse'}`}>
               {step >= 2 ? '20 x 20 x 20 = 8.000 cm³' : 'Hitung!'}
             </button>
          )}
        </div>
      </div>

      {step >= 2 && (
         <div className="mt-4 bg-gradient-to-r from-purple-800 to-fuchsia-800 p-5 border-2 border-yellow-400 rounded-2xl text-center animate-pop shadow-[0_0_20px_rgba(192,38,211,0.4)]">
            <p className="font-bold text-yellow-300 mb-2">✨ TOTAL VOLUME GABUNGAN ✨</p>
            <div className="flex items-center justify-center gap-3 font-mono">
              <span className="text-blue-300 font-bold bg-black/40 px-3 py-1 rounded-lg">40.000</span>
              <span className="text-fuchsia-300 text-xl font-black">+</span>
              <span className="text-emerald-300 font-bold bg-black/40 px-3 py-1 rounded-lg">8.000</span>
              <span className="text-yellow-400 text-xl font-black">=</span>
              <span className="bg-yellow-400 text-purple-900 font-black text-xl sm:text-2xl px-4 py-1.5 rounded-xl">48.000 cm³</span>
            </div>
         </div>
      )}
    </div>
  );
}
