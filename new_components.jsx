function BedahSoalRuteMRT() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Jarak Rute MRT</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Jarak Stasiun A ke Stasiun B adalah 15 km. Sebuah kereta sudah melaju sejauh 5.000 meter. Berapa kilometer (km) lagi sisa perjalanan kereta tersebut?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Samakan satuan! 5.000 meter dikonversi menjadi kilometer. Karena naik 3 tangga (dibagi 1.000), maka 5.000 m = 5 km.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Jarak sisa = Total jarak dikurangi jarak tempuh. Berarti 15 km - 5 km = 10 km lagi!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalObatSirup() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Dosis Obat Sirup</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Dokter meresepkan adik obat batuk sirup sebanyak 2 cl setiap 8 jam. Berapa ml obat yang diminum adik dalam 1 hari penuh?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Hitung total diminum sehari: Karena 1 hari 24 jam, adik minum (24/8 = 3) kali sehari. Total = 2 cl x 3 = 6 cl.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Ubah ke ml! Dari cl ke ml turun 1 tangga, jadi dikali 10. Maka 6 cl x 10 = 60 ml sehari!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalBeratBayi() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Kenaikan Berat Bayi</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Saat lahir bayi Dina seberat 3 kg. Bulan berikutnya timbangan menunjukkan berat 4.200 gram. Berapa gram kenaikan berat bayi Dina?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Karena ditanyakan dalam gram, ubah berat lahir ke gram. Dari kg ke g turun 3 tangga (kali 1.000), jadi 3 kg = 3.000 gram.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Hitung selisihnya: 4.200 gram - 3.000 gram = 1.200 gram!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalOperasiBerat() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Muatan Truk Kargo</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Gudang memindahkan 1,5 ton beras, 3 kuintal gandum, dan 500 kg jagung ke dalam truk. Berapa kg total muatannya?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Ubah semuanya ke kg! 1 ton = 1.000 kg (jadi 1,5 x 1.000 = 1.500 kg). 1 kuintal = 100 kg (jadi 3 x 100 = 300 kg).</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Jumlahkan semuanya: 1.500 kg + 300 kg + 500 kg = 2.300 kg muatan total!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalPerjalananWaktu() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Waktu Sampai Tujuan</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Ayah berangkat kerja naik bus pukul 06:45 dengan durasi perjalanan 1 jam 20 menit. Pukul berapa ayah tiba di kantor?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Tambahkan menit dan jam secara terpisah: 06 jam + 1 jam = 7 jam. 45 menit + 20 menit = 65 menit.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Kelebihan menit! 65 menit = 1 jam 5 menit. Jadi totalnya (7 jam + 1 jam) dan lebih 5 menit = Pukul 08:05!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalKecepatanPapasan() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Kecepatan Susul/Berpapasan</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Budi dari kota A (kecepatan 60km/jam) dan Doni dari kota B (40km/jam) melaju saling berhadapan. Jarak kota A ke B 200 km. Berapa jam mereka bertemu di jalan?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Karena berhadapan, kecepatan jembatan pertemuan mereka harus dijumlahkan! Kecepatan gabungan = 60 + 40 = 100 km/jam.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Bagi Jarak dengan Kecepatan Gabungan: Waktu = 200 km / 100 km/jam = Mereka akan bertemu 2 jam kemudian!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalSegitigaSembarang() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Keliling Segitiga Lahan</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Pak Tani punya tanah berbentuk segitiga dengan sisi 15 m, 20 m, dan 25 m. Berapa panjang pagar yang dibutuhkan?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Ini adalah Segitiga Sembarang. Untuk mencari Keliling (panjang pagar luarnya), tambahkan panjang ketiga sisinya langsung!</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Keliling = 15 + 20 + 25 = 60 meter panjang pagar!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalSudut() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Mencari Sudut Pelurus</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Diketahui ada sebuah garis lurus yang dipisah menjadi dua sudut, yaitu sudut 120 derajat dan sudut P. Berapakah nilai sudut P?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Ingat konsep klinik sudut: Gabungan dua sudut pada SATU GARIS LURUS pastilah bernilai 180 derajat!</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Kurangkan saja! Sudut P = 180 - 120 = 60 derajat!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalUbin() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Menghitung Jumlah Ubin</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Lantai ruang tamu ukuran 4m x 4m akan dipasang keramik ukuran 40cm x 40cm. Berapa keramik yang dibutuhkan?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Hitung Luas lantai dan ubah ke cm: Ruang tamu 4m = 400cm. Luas ruangan = 400cm x 400cm = 160.000 cm2.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Luas 1 keramik = 40 x 40 = 1.600 cm2. Jumlah = 160.000 / 1.600 = 100 keramik!</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

function BedahSoalVolumeGabungan() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-200 shadow-sm mt-4 hover:shadow-md transition-shadow">
       <h4 className="font-black text-slate-700 text-lg flex items-center gap-2 mb-3">?? Bedah Soal: Volume Gabungan Bangun</h4>
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4 text-slate-600 font-medium leading-relaxed">
          Sebuah tugu terdiri dari balok beton bagian bawah (2m x 2m x 3m) dan di atasnya kubus besi (2m x 2m x 2m). Berapa total volumenya?
       </div>
       <div className="flex flex-col gap-3">
          {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-blue-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start shadow-[0_4px_0_0_#1d4ed8]">?? Mulai Pembahasan</button>}
          {step >= 1 && (
             <div className="animate-popup-fast p-3 sm:p-4 bg-blue-50 text-blue-800 border-l-4 border-blue-500 rounded-r-xl shadow-sm">
               <p><b className="text-blue-600 uppercase text-xs tracking-wider">Langkah 1</b></p>
               <p className="mt-1 text-sm sm:text-base">Hitung 2 volume terpisah: Volume Balok = PxLxT = 2x2x3 = 12 m3. Volume Kubus = SxSxS = 2x2x2 = 8 m3.</p>
             </div>
          )}
          {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-emerald-500 text-white py-2 px-5 rounded-xl font-bold w-full md:w-auto self-start animate-pop shadow-[0_4px_0_0_#047857]">? Lanjut</button>}
          {step >= 2 && (
             <div className="animate-popup-fast p-4 sm:p-5 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm border-y border-r border-y-emerald-100 border-r-emerald-100">
               <div>
                 <p><b className="text-emerald-600 uppercase text-xs tracking-wider">Hasil Akhir</b></p>
                 <p className="mt-1 font-bold text-sm sm:text-base">Jumlahkan keduanya! 12 m3 + 8 m3 = 20 meter kubik (m3)</p>
               </div>
               <span className="text-3xl sm:text-4xl animate-bounce shrink-0 mt-2 sm:mt-0">??</span>
             </div>
          )}
          {step >= 2 && <button onClick={() => setStep(0)} className="text-xs text-slate-400 font-bold hover:text-slate-600 self-start mt-2 py-1 px-2 border-b-2 border-transparent hover:border-slate-300 transition-colors">Ulangi Simulasi</button>}
       </div>
    </div>
  )
}

