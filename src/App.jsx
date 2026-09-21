import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { LanguageProvider, AutoTranslate, LanguageToggle, useLang } from './i18n';
import { generate, hasGeminiKey } from './lib/gemini';
import { BookOpen, Gamepad2, ArrowRight, CheckCircle2, XCircle, RotateCcw, Home, Play, Info, ArrowLeft, Star, Trophy, Sparkles, Bot, MessageCircle, X, Send, Loader2, Target, Lightbulb, PieChart, Timer } from 'lucide-react';

const customStyles = `@keyframes bounce-in{0%{transform:scale(0.8);opacity:0}60%{transform:scale(1.05);opacity:1}100%{transform:scale(1)}}@keyframes float-smooth{0%,100%{transform:translateY(0px)}50%{transform:translateY(-8px)}}@keyframes bot-enter{0%{transform:translateY(50px) scale(0.5);opacity:0}100%{transform:translateY(0) scale(1);opacity:1}}@keyframes pop-up{0%{transform:scale(0) translateY(10px);opacity:0}100%{transform:scale(1) translateY(0);opacity:1}}@keyframes drive-right{0%{transform:translateX(-120%)}100%{transform:translateX(120%)}}@keyframes drive-left{0%{transform:translateX(120%)}100%{transform:translateX(-120%)}}@keyframes road-dash{0%{transform:translateX(0)}100%{transform:translateX(-48px)}}@keyframes spin-wheel{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}@keyframes pulse-glow{0%,100%{box-shadow:0 0 5px rgba(251,146,60,0.3)}50%{box-shadow:0 0 20px rgba(251,146,60,0.6)}}.animate-pop{animation:bounce-in 0.5s cubic-bezier(0.175,0.885,0.32,1.275) forwards}.animate-float{animation:float-smooth 3s ease-in-out infinite}.animate-bot{animation:bot-enter 0.5s cubic-bezier(0.175,0.885,0.32,1.275) forwards}.animate-popup-fast{animation:pop-up 0.3s cubic-bezier(0.175,0.885,0.32,1.275) forwards}.animate-drive-right{animation:drive-right 4s linear infinite}.animate-drive-left{animation:drive-left 3.5s linear infinite}.animate-road-dash{animation:road-dash 0.8s linear infinite}.animate-spin-wheel{animation:spin-wheel 0.5s linear infinite}.animate-pulse-glow{animation:pulse-glow 2s ease-in-out infinite}.btn-3d{transition:all 0.1s ease}.btn-3d:active:not(:disabled){transform:translateY(6px);box-shadow:0 0px 0 0 transparent !important}.custom-scrollbar::-webkit-scrollbar{width:8px}.custom-scrollbar::-webkit-scrollbar-track{background:rgba(0,0,0,0.1);border-radius:10px}.custom-scrollbar::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.3);border-radius:10px}.fraction{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;vertical-align:middle;margin:0 0.3rem;font-weight:900;line-height:1}.fraction-line{border-top:2px solid currentColor;width:110%;margin:2px 0;border-radius:2px}.strike-diagonal{position:absolute;top:50%;left:-10%;right:-10%;height:3px;background-color:#ef4444;transform:rotate(-25deg);border-radius:2px;z-index:10}`;

const Fraction = ({ num, den, className = "" }) => (<span className={`fraction ${className}`}><span>{num}</span><span className="fraction-line"></span><span>{den}</span></span>);

const to3QuizData = [
  // Soal 1 - Pilihan Ganda
  { type: 'pilgan', no: 1, question: "Perhatikan gambar berikut! Sebuah kotak terdiri dari 10 bagian sama besar, 4 di antaranya diarsir. Pecahan senilai dari bagian yang diarsir adalah ...", options: ["2/3", "6/10", "3/5", "2/5"], correctAnswer: "2/5", explanation: "Bagian yang diarsir = 4/10. Disederhanakan dengan membagi 2: 4÷2 = 2 dan 10÷2 = 5. Jadi pecahan senilai = 2/5." },
  // Soal 2 - Multi Jawab
  { type: 'multiJawab', no: 2, question: "Pak Ardi mempunyai lahan kosong yang akan dibangun. Sebanyak 3/5 bagian untuk rumah, 25% untuk kolam, dan 0,15 untuk taman. Pilihlah jawaban yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Luas lahan yang digunakan untuk membangun rumah adalah bagian yang paling besar.", correct: true },
    { text: "Lahan yang digunakan untuk membuat taman lebih luas dibandingkan lahan untuk kolam.", correct: false },
    { text: "Gabungan luas lahan untuk kolam dan taman adalah 40% dari total luas lahan.", correct: true }
  ], explanation: "Rumah = 3/5 = 60% (terbesar). Kolam = 25%. Taman = 0,15 = 15%. Taman (15%) < Kolam (25%). Kolam + Taman = 25% + 15% = 40%. Jadi pernyataan 1 dan 3 benar." },
  // Soal 3 - Pilihan Ganda
  { type: 'pilgan', no: 3, question: "Bentuk pecahan sederhana dari 0,875 adalah ...", options: ["18/24", "20/24", "21/24", "22/24"], correctAnswer: "21/24", explanation: "0,875 = 875/1000. Dibagi FPB 125: 875÷125 = 7 dan 1000÷125 = 8. Jadi 0,875 = 7/8. Pecahan 7/8 senilai dengan 21/24 (dikalikan 3)." },
  // Soal 4 - Benar/Salah
  { type: 'benarSalah', no: 4, question: "Rina menabung uang dengan jumlah yang sama setiap hari. Jumlah tabungan Rina setelah enam hari adalah Rp108.000. Pada hari ketujuh, Rina menggunakan Rp42.000 untuk membeli buku dan pulpen. Tentukan Benar atau Salah!", statements: [
    { text: "Jumlah uang yang ditabung Rina setiap harinya adalah Rp18.000.", correct: true },
    { text: "Jika sisa uang Rina dibagi rata kepada 4 orang, setiap orang menerima kurang dari Rp15.000.", correct: false },
    { text: "Sisa uang tabungan Rina setelah membeli perlengkapan alat tulis adalah Rp66.000.", correct: true }
  ], explanation: "Tabungan per hari = 108.000 ÷ 6 = Rp18.000 (Benar). Sisa uang = 108.000 − 42.000 = Rp66.000 (Benar). Jika dibagi 4, tiap orang dapat 66.000 ÷ 4 = 16.500, jadi bukan kurang dari 15.000 (Salah)." },
  // Soal 5 - Multi Jawab
  { type: 'multiJawab', no: 5, question: "Pak Budi memanen 15 peti mangga (tiap peti 40 buah). Pak Budi menyisihkan 60 buah untuk keluarga. Sisa mangga dibagikan kepada 54 tetangga sama banyak. Pilihlah jawaban yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Total mangga yang dipanen Pak Budi adalah 600 buah.", correct: true },
    { text: "Setiap tetangga menerima 9 buah mangga dari Pak Budi.", correct: false },
    { text: "Satu peti mangga cukup untuk dibagikan kepada empat orang tetangga.", correct: true }
  ], explanation: "Total = 15 × 40 = 600 (Benar). Sisa = 600 - 60 = 540. Per tetangga = 540 ÷ 54 = 10 buah (bukan 9 → Salah). Satu peti = 40 buah, 40 ÷ 10 = 4 tetangga (Benar)." },
  // Soal 6 - Pilihan Ganda
  { type: 'pilgan', no: 6, question: "Hasil dari 12 - 4/5 + 3 × 20% adalah ....", options: ["11 1/5", "11 4/5", "12 1/5", "12 4/5"], correctAnswer: "11 4/5", explanation: "Kerjakan perkalian dulu (KABATAKU): 3 × 20% = 3 × 1/5 = 3/5. Lalu: 12 - 4/5 + 3/5. Ubah 12 = 11 5/5. → 11 5/5 - 4/5 + 3/5 = 11 4/5." },
  // Soal 7 - Benar/Salah
  { type: 'benarSalah', no: 7, question: "Sebuah tim pengembang menata taman kota seluas 40 petak area. Tiap petak butuh: 2/5 kuintal pupuk organik, 1/4 kuintal bibit rumput, dan 1 3/8 kuintal batu kerikil hias. Tentukan Benar atau Salah!", statements: [
    { text: "Tim memerlukan total 16 kuintal pupuk organik untuk seluruh area taman.", correct: true },
    { text: "Untuk menata setengah petak area (20 petak), tim memerlukan 1/10 kuintal bibit rumput.", correct: false },
    { text: "Total batu kerikil hias yang dibutuhkan untuk 40 petak area adalah 55 kuintal.", correct: true }
  ], explanation: "Pupuk: 2/5 × 40 = 16 kuintal (Benar). Bibit: 1/4 × 20 = 5 kuintal (bukan 1/10 → Salah). Batu kerikil: 1 3/8 × 40 = 11/8 × 40 = 440/8 = 55 kuintal (Benar)." },
  // Soal 8 - Pilihan Ganda
  { type: 'pilgan', no: 8, question: "FPB dari 64, 80, dan 96 adalah ...", options: ["12", "16", "24", "32"], correctAnswer: "16", explanation: "64 = 2⁶, 80 = 2⁴ × 5, 96 = 2⁵ × 3. Faktor prima yang sama = 2. Pangkat terkecil = 2⁴ = 16." },
  // Soal 9 - Multi Jawab
  { type: 'multiJawab', no: 9, question: "Bus Anugrah Jaya berangkat tiap 30 menit, Bus Karunia tiap 45 menit. Keduanya berangkat bersama pukul 06.45. Pilihlah jawaban yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Pada pukul 12.15, hanya Bus Anugrah Jaya yang berangkat dari terminal.", correct: true },
    { text: "Kedua bus akan berangkat bersama-sama kembali setiap 90 menit sekali.", correct: true },
    { text: "Pada pukul 09.00, kedua bus tersebut berangkat bersama-sama dari terminal.", correct: false }
  ], explanation: "KPK 30 dan 45 = 90 menit, jadi bersama tiap 90 menit (Benar). Jadwal bersama: 06.45, 08.15, 09.45, 11.15, 12.45. Pukul 12.15: Bus A berangkat (06.45+330min=12.15, 330÷30=11✓) tapi Bus B tidak (330÷45=7.33✗), jadi hanya Bus A (Benar). Pukul 09.00 tidak sesuai jadwal dari 06.45 (Salah)." },
  // Soal 10 - Pilihan Ganda
  { type: 'pilgan', no: 10, question: "Banu menggambar bangun datar dengan tiga sisi berbeda panjang, tiga sudut berbeda besar, tidak punya sumbu simetri dan punya satu simetri putar. Bangun tersebut adalah ...", options: ["Segitiga sama sisi", "Segitiga sama kaki", "Segitiga siku-siku", "Segitiga sembarang"], correctAnswer: "Segitiga sembarang", explanation: "Segitiga sembarang memiliki semua sisi berbeda, semua sudut berbeda, tidak punya simetri lipat, dan memiliki 1 simetri putar (orde 1)." },
  // Soal 11 - Pilihan Ganda
  { type: 'pilgan', no: 11, question: "Perhatikan gambar pola ubin! Bangun datar yang menjadi bentuk dasar pada ubin tersebut adalah ...", options: ["Persegi panjang", "Belah ketupat", "Trapesium", "Jajar genjang"], correctAnswer: "Jajar genjang", explanation: "Ubin tersusun membentuk pola jajar genjang. Jajar genjang = bangun datar dengan 2 pasang sisi sejajar dan sama panjang." },
  // Soal 12 - Benar/Salah
  { type: 'benarSalah', no: 12, question: "Sebuah dadu standar jatuh ke lantai dan menunjukkan angka 2 di atas. Pasangan sisi berlawanan: (1-6), (2-5), (3-4). Tentukan Benar atau Salah!", statements: [
    { text: "Sisi bawah menunjukkan angka 5.", correct: true },
    { text: "Sisi samping mungkin menunjukkan angka 1 atau 3.", correct: true },
    { text: "Angka 4 tidak mungkin berada di sisi samping.", correct: false }
  ], explanation: "Sisi atas = 2, maka sisi bawah = 5 (karena pasangan 2-5) → Benar. Sisi samping bisa 1, 3, 4, atau 6 (selain 2 dan 5). Jadi 1 atau 3 → Benar. Angka 4 BISA di samping → Salah." },
  // Soal 13 - Pilihan Ganda
  { type: 'pilgan', no: 13, question: "Dara memiliki kain 4,5 meter, Farah memiliki kain 300 cm. Masing-masing membuat kemeja yang butuh 1,5 meter. Berapakah panjang kain yang tersisa?", options: ["5 meter", "4,5 meter", "4 meter", "3,5 meter"], correctAnswer: "4,5 meter", explanation: "Dara: 4,5 - 1,5 = 3 m sisa. Farah: 300 cm = 3 m, 3 - 1,5 = 1,5 m sisa. Total sisa = 3 + 1,5 = 4,5 m." },
  // Soal 14 - Benar/Salah
  { type: 'benarSalah', no: 14, question: "Data jarak MRT: Stasiun Pusat ke Utara = 2,4 km. Utara ke Timur = 650 m. Pusat ke Selatan = 30 hm. Tentukan Benar atau Salah!", statements: [
    { text: "Jarak dari Stasiun Utara ke Stasiun Selatan adalah 2.350 meter.", correct: false },
    { text: "Jika Rina naik dari Stasiun Timur dan turun di Stasiun Pusat, maka jarak yang ditempuh adalah 3,05 km.", correct: true },
    { text: "Jarak Stasiun Pusat ke Stasiun Utara lebih pendek dibandingkan jarak Stasiun Utara ke Stasiun Selatan.", correct: true }
  ], explanation: "30 hm = 3 km = 3.000 m. Utara ke Selatan = Pusat-Selatan + Pusat-Utara = 3.000 + 2.400 = 5.400 m (bukan 2.350→Salah). Timur ke Pusat = Timur-Utara + Utara-Pusat = 650 m + 2.400 m = 3.050 m = 3,05 km (Benar). Pusat-Utara = 2,4 km < Utara-Selatan = 5,4 km (Benar)." },
  // Soal 15 - Pilihan Ganda
  { type: 'pilgan', no: 15, question: "Ibu membeli sebotol obat sirup isi 12 cl untuk adik. Dokter menyarankan minum 3 kali sehari dengan takaran 5 ml setiap kali minum. Obat akan habis dalam waktu ...", options: ["4 hari", "6 hari", "8 hari", "12 hari"], correctAnswer: "8 hari", explanation: "12 cl = 120 ml. Per hari minum = 3 × 5 ml = 15 ml. Lama habis = 120 ÷ 15 = 8 hari." },
  // Soal 16 - Benar/Salah
  { type: 'benarSalah', no: 16, question: "Rina mencatat air yang diminum: Pagi 600 ml, Siang 8 dl, Malam 50 cl. Anjuran minum minimal 2 Liter/hari. Tentukan Benar atau Salah!", statements: [
    { text: "Jumlah air yang diminum Rina pada siang hari lebih sedikit daripada malam hari.", correct: false },
    { text: "Total air yang diminum Rina hari ini adalah 1.900 ml.", correct: true },
    { text: "Rina sudah memenuhi anjuran minum air putih hari ini.", correct: false }
  ], explanation: "Pagi = 600 ml. Siang = 8 dl = 800 ml. Malam = 50 cl = 500 ml. Siang (800 ml) > Malam (500 ml) → Salah. Total = 600 + 800 + 500 = 1.900 ml (Benar). 1.900 ml < 2.000 ml, belum memenuhi anjuran (Salah)." },
  // Soal 17 - Pilihan Ganda
  { type: 'pilgan', no: 17, question: "Ayah membeli 3,2 kg gula pasir, 4.500 gram beras, dan 38,5 ons jagung giling. Total berat belanjaan Ayah adalah ...", options: ["11,55 kg", "11,85 kg", "12,05 kg", "12,35 kg"], correctAnswer: "11,55 kg", explanation: "Gula = 3,2 kg. Beras = 4.500 g = 4,5 kg. Jagung = 38,5 ons = 38,5 × 100 g = 3.850 g = 3,85 kg. Total = 3,2 + 4,5 + 3,85 = 11,55 kg." },
  // Soal 18 - Multi Jawab
  { type: 'multiJawab', no: 18, question: "Berat badan tiga balita: Bayi A = 6,5 kg, Bayi B = 60 hg, Bayi C = 7.200 g. Pilihlah jawaban yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Bayi B lebih berat daripada Bayi A.", correct: false },
    { text: "Bayi C adalah balita dengan berat badan paling besar.", correct: true },
    { text: "Selisih berat badan Bayi A dan Bayi B adalah 500 gram.", correct: true }
  ], explanation: "Bayi B = 60 hg = 6 kg. Bayi C = 7.200 g = 7,2 kg. Bayi B (6 kg) < Bayi A (6,5 kg) → Salah. Bayi C (7,2 kg) paling berat → Benar. Selisih A-B = 6,5 - 6 = 0,5 kg = 500 g → Benar." },
  // Soal 19 - Pilihan Ganda
  { type: 'pilgan', no: 19, question: "Bu Ratna mengajar di SD A selama 2 windu. Setelah itu, mengajar di SD B selama 3 lustrum. Total masa pengabdian Bu Ratna adalah ...", options: ["25 tahun", "30 tahun", "31 tahun", "35 tahun"], correctAnswer: "31 tahun", explanation: "1 windu = 8 tahun → 2 windu = 16 tahun. 1 lustrum = 5 tahun → 3 lustrum = 15 tahun. Total = 16 + 15 = 31 tahun." },
  // Soal 20 - Benar/Salah
  { type: 'benarSalah', no: 20, question: "Ali sekeluarga perjalanan mobil Jakarta–Bandung 2,5 jam, lalu Bandung–Tasikmalaya 100 menit. Berangkat pukul 08.00 WIB. Tentukan Benar atau Salah!", statements: [
    { text: "Ali dan keluarganya tiba di Bandung pada pukul 10.30 WIB.", correct: true },
    { text: "Waktu tempuh dari Bandung ke Tasikmalaya adalah 1 jam 40 menit.", correct: true },
    { text: "Ali dan keluarganya tiba di Tasikmalaya pada pukul 12.10 WIB.", correct: true }
  ], explanation: "Tiba Bandung: 08.00 + 2.30 = 10.30 (Benar). 100 menit = 1 jam 40 menit (Benar). Tiba Tasik: 10.30 + 1.40 = 12.10 (Benar)." },
  // Soal 21 - Multi Jawab
  { type: 'multiJawab', no: 21, question: "Nusa bersepeda ke lapangan sejauh 3 km dengan kecepatan 6 km/jam. Pilihlah jawaban yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Waktu yang diperlukan Nusa untuk sampai ke lapangan adalah 0,5 jam.", correct: true },
    { text: "Nusa menempuh jarak 300 meter setiap 3 menit.", correct: true },
    { text: "Jika Nusa menggandakan kecepatannya, ia akan sampai dalam waktu 10 menit.", correct: false }
  ], explanation: "Waktu = 3÷6 = 0,5 jam = 30 menit (Benar). Per menit = 3.000÷30 = 100 m. 3 menit = 300 m (Benar). Kecepatan ganda = 12 km/jam. Waktu = 3÷12 = 0,25 jam = 15 menit (bukan 10 → Salah)." },
  // Soal 22 - Pilihan Ganda
  { type: 'pilgan', no: 22, question: "Ruang aula lantai persegi sisi 18 m. Akan dipasang ubin keramik persegi 60 cm × 60 cm. Jumlah ubin yang dibutuhkan ...", options: ["324 buah", "900 buah", "1.080 buah", "3.600 buah"], correctAnswer: "900 buah", explanation: "Sisi aula = 18 m = 1.800 cm. Jumlah ubin per baris = 1.800 ÷ 60 = 30. Total ubin = 30 × 30 = 900 buah." },
  // Soal 23 - Benar/Salah
  { type: 'benarSalah', no: 23, question: "Pak Satrio mengecat dinding persegi panjang 10 m × 5 m. 1 kaleng cat untuk 2 m². Harga 1 kaleng Rp125.000. Tentukan Benar atau Salah!", statements: [
    { text: "Keliling tembok ruang tamu Pak Satrio adalah 30 meter.", correct: true },
    { text: "Cat yang dibutuhkan Pak Satrio adalah 20 kaleng.", correct: false },
    { text: "Uang yang harus dikeluarkan untuk membeli cat Rp3.125.000.", correct: true }
  ], explanation: "Keliling = 2(10+5) = 30 m (Benar). Luas = 10×5 = 50 m². Cat = 50÷2 = 25 kaleng (bukan 20→Salah). Biaya = 25 × 125.000 = Rp3.125.000 (Benar)." },
  // Soal 24 - Pilihan Ganda
  { type: 'pilgan', no: 24, question: "Tempat mainan: bagian bawah balok 50×20×40 cm, di atasnya kubus rusuk 20 cm. Volume gabungan kedua bangun ruang adalah ...", options: ["8.000 cm³", "40.000 cm³", "48.000 cm³", "800.000 cm³"], correctAnswer: "48.000 cm³", explanation: "Volume balok = 50×20×40 = 40.000 cm³. Volume kubus = 20³ = 8.000 cm³. Total = 40.000 + 8.000 = 48.000 cm³." },
  // Soal 25 - Pilihan Ganda
  { type: 'pilgan', no: 25, question: "Besar sudut FHG pada gambar tersebut adalah ....", options: ["35°", "55°", "125°", "180°"], correctAnswer: "55°", explanation: "Dari gambar, sudut FHG = 55° (sudut yang terbentuk antara garis FH dan HG)." },
  // Soal 26 - Pilihan Ganda
  { type: 'pilgan', no: 26, question: "Berdasarkan tabel nilai matematika kelas 6, pernyataan yang benar adalah ...", options: [
    "Nilai matematika yang paling banyak diraih murid kelas 6 adalah 70",
    "Jumlah murid kelas 6 pada data tersebut adalah 49 orang",
    "Selisih nilai matematika tertinggi dan terendah adalah 60",
    "Jumlah murid yang mendapatkan nilai tertinggi dan terendah adalah 16 orang"
  ], correctAnswer: "Jumlah murid yang mendapatkan nilai tertinggi dan terendah adalah 16 orang", explanation: "Berdasarkan tabel data, jumlah murid yang mendapat nilai tertinggi dan terendah berjumlah 16 orang." },
  // Soal 27 - Multi Jawab
  { type: 'multiJawab', no: 27, question: "Data berat badan siswa (kg): 39, 37, 40, 36, 37, 38, 36, 39, 37, 38, 37, 39, 37, 38, 37, 39, 40, 36, 38, 39. Pilihlah jawaban yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Selisih jumlah siswa yang berat badannya 39 kg dan 36 kg adalah 3.", correct: false },
    { text: "Banyak siswa yang berat badannya 38 kg adalah 4.", correct: true },
    { text: "Total berat badan siswa tersebut adalah 757 kg.", correct: true }
  ], explanation: "Frekuensi: 36 kg = 3 siswa, 37 kg = 6 siswa, 38 kg = 4 siswa (Benar), 39 kg = 5 siswa, 40 kg = 2 siswa. Selisih 39 dan 36: 5 − 3 = 2 (bukan 3 → Salah). Total = 3(36)+6(37)+4(38)+5(39)+2(40) = 108+222+152+195+80 = 757 kg (Benar)." },
  // Soal 28 - Pilihan Ganda
  { type: 'pilgan', no: 28, question: "Selisih banyak siswa yang menyukai es teh dan es jeruk sesuai data pada diagram adalah ...", options: ["2 siswa", "8 siswa", "12 siswa", "48 siswa"], correctAnswer: "8 siswa", explanation: "Berdasarkan diagram, selisih siswa yang menyukai es teh dan es jeruk adalah 8 siswa." },
  // Soal 29 - Multi Jawab
  { type: 'multiJawab', no: 29, question: "Data penjualan sepeda Toko Cepat selama lima tahun (2021-2025). Berilah tanda centang pada pernyataan yang BENAR! (Jawaban lebih dari satu)", statements: [
    { text: "Penjualan sepeda terbanyak terjadi pada tahun 2025.", correct: true },
    { text: "Penjualan sepeda pada tahun 2023 mengalami peningkatan sebanyak 25 unit.", correct: false },
    { text: "Rata-rata penjualan sepeda selama lima tahun adalah 195 unit.", correct: true }
  ], explanation: "Penjualan: 2021=150, 2022=200, 2023=175, 2024=200, 2025=250. Terbanyak di 2025 (Benar). Tahun 2023 justru turun 25 unit dari 2022, bukan naik (Salah). Rata-rata = (150+200+175+200+250) ÷ 5 = 975 ÷ 5 = 195 unit (Benar)." },
  // Soal 30 - Benar/Salah
  { type: 'benarSalah', no: 30, question: "Data hasil panen Desa Makmur: Cabai 40 ton, Kedelai 60 ton, Kacang tanah 15 ton, Jagung 30 ton, Singkong 45 ton, Bawang Merah 25 ton. Tentukan Benar atau Salah!", statements: [
    { text: "Jumlah hasil panen singkong dan jagung adalah 70 ton.", correct: false },
    { text: "Selisih banyak hasil panen cabai dan bawang merah adalah 15 ton.", correct: true },
    { text: "Berat seluruh hasil panen Desa Makmur adalah 215 ton.", correct: true }
  ], explanation: "Singkong (45) + Jagung (30) = 75 ton (bukan 70→Salah). Cabai (40) - Bawang Merah (25) = 15 ton (Benar). Total = 40+60+15+30+45+25 = 215 ton (Benar)." }
];

const quizPengembanganData = [
  { question: "Bentuk pecahan sederhana dari 0,625 adalah....", options: ["3/8", "4/8", "5/8", "6/8"], correctAnswer: "5/8", explanation: "0,625 = 625/1000. Bagi dengan 125, hasilnya 5/8." },
  { question: "Hasil dari 2 ton + 1.500 kg - 20.000 g adalah...", options: ["3.480 kg", "3.500 kg", "3.520 kg", "3.680 kg"], correctAnswer: "3.480 kg", explanation: "2.000 kg + 1.500 kg - 20 kg = 3.480 kg." },
  { question: "Lampu A menyala setiap 15 detik, B setiap 20 detik. Kapan menyala bersama?", options: ["30", "45", "60", "120"], correctAnswer: "60", explanation: "KPK dari 15 dan 20 adalah 60." }
];

function GuideBot({ emotion = 'neutral', message, visible = true }) {
  if (!visible) return null;
  const config = {
    neutral: { bg: 'bg-blue-500', icon: '🤖', border: 'border-blue-200' },
    happy: { bg: 'bg-emerald-500', icon: '🤖', border: 'border-emerald-200' },
    thinking: { bg: 'bg-purple-500', icon: '🤖', border: 'border-purple-200' }
  }[emotion];

  return (
    <div className="flex items-end gap-3 animate-bot max-w-lg mx-auto mb-6">
      <div className={`relative bg-white p-4 rounded-2xl rounded-bl-none shadow-xl border-4 ${config.border} flex-1`}>
        <div className="text-slate-700 font-bold text-sm md:text-base leading-relaxed">{message}</div>
        <div className="absolute -bottom-4 left-0 w-6 h-6 bg-white border-b-4 border-l-4 border-transparent" style={{ borderLeftColor: 'inherit', borderBottomColor: 'inherit', clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
      </div>
      <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 border-white shadow-lg z-10 shrink-0 ${config.bg} text-2xl ${emotion === 'happy' ? 'animate-bounce' : ''}`}>{config.icon}</div>
    </div>
  );
}

// ==========================================
// --- BAB 1: PECAHAN ---
// ==========================================
function AnimVisualPecahan() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(2); 

  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 2 ? 0 : s + 1)), 4000); } else setStep(2); 
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-white p-5 rounded-2xl border-2 border-sky-200 shadow-sm h-full flex flex-col items-center w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-sky-50 p-3 rounded-xl border border-sky-100 inline-block text-sm sm:text-base shadow-sm text-center">
        Kenapa <b className="text-sky-700">4/10</b> senilai dengan <b className="text-emerald-600">2/5</b>? (Seperti Soal 1 TO 3)
      </p>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full min-h-[160px]">
        <div className="grid grid-cols-5 gap-1 p-2 bg-slate-100 rounded-xl border-4 border-slate-300 relative shrink-0">
          {step >= 1 && (
             <div className="absolute inset-0 pointer-events-none flex">
                <div className="w-1/5 h-full border-4 border-emerald-500 rounded-l animate-pop z-10"></div>
                <div className="w-1/5 h-full border-4 border-emerald-500 animate-pop z-10" style={{animationDelay: '100ms'}}></div>
                <div className="w-1/5 h-full border-4 border-emerald-500 animate-pop z-10" style={{animationDelay: '200ms'}}></div>
                <div className="w-1/5 h-full border-4 border-emerald-500 animate-pop z-10" style={{animationDelay: '300ms'}}></div>
                <div className="w-1/5 h-full border-4 border-emerald-500 rounded-r animate-pop z-10" style={{animationDelay: '400ms'}}></div>
             </div>
          )}
          {Array.from({length: 10}).map((_, i) => {
            const isColored = i === 0 || i === 1 || i === 5 || i === 6; 
            return <div key={i} className={`w-8 h-8 sm:w-10 sm:h-10 border-2 rounded-md transition-colors duration-700 ${isColored ? (step >= 1 ? 'bg-emerald-400 border-emerald-500' : 'bg-sky-400 border-sky-500') : 'bg-white border-slate-300'}`}></div>
          })}
        </div>

        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm">
          <div className="flex items-center gap-3 sm:gap-4 text-2xl sm:text-3xl font-black">
             <div className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${step === 0 ? 'bg-sky-100 border-sky-300 scale-110 shadow-md' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
                <Fraction num="4" den="10" className="text-sky-700"/>
             </div>
             {step >= 1 ? (
               <div className="flex flex-col items-center animate-popup-fast text-rose-500 text-xs sm:text-sm font-bold bg-rose-50 p-1 sm:p-2 rounded-lg border border-rose-200">
                 <span className="mb-1">: 2</span><ArrowRight className="w-5 h-5 text-rose-400"/><span className="mt-1">: 2</span>
               </div>
             ) : <span className="text-slate-400">=</span>}
             <div className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${step >= 1 ? 'bg-emerald-100 border-emerald-400 scale-110 shadow-md' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
                <Fraction num="2" den="5" className="text-emerald-700"/>
             </div>
          </div>
          <div className="mt-6 min-h-[5rem] flex flex-col items-center text-center font-bold text-sm sm:text-base text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 w-full">
             {step === 0 && <span className="animate-popup-fast">Gambar memiliki <b>10 kotak</b> total. Ada <b>4 kotak</b> yang diarsir biru. (Pecahan = 4/10)</span>}
             {step === 1 && <span className="animate-popup-fast text-emerald-700">Kita kelompokkan tiap 2 kotak menjadi 1 bagian besar. Matematikanya: <b>Atas dan bawah sama-sama dibagi 2!</b></span>}
             {step === 2 && <span className="animate-pop text-emerald-700">Lihat! Sekarang ada <b>5 tiang</b> besar, dan <b>2 tiang</b> terarsir penuh. Hasilnya <b>2/5</b>. Terbukti senilai!</span>}
          </div>
        </div>
      </div>

      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-3 rounded-xl font-black flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-sky-500 text-white hover:bg-sky-400 shadow-[0_4px_0_0_#0ea5e9]'}`}>
        {isPlaying ? <><RotateCcw className="w-5 h-5"/> Hentikan Bukti</> : <><Play className="w-5 h-5"/> Tonton Buktinya</>}
      </button>
    </div>
  );
}

function AnimPecahanKali() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(2); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 2 ? 0 : s + 1)), 1500); } else setStep(2); 
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="flex flex-col items-center bg-white p-5 rounded-2xl border-2 border-sky-200 shadow-sm h-full w-full">
      <div className="flex items-center justify-center text-4xl text-slate-700 min-h-[100px] w-full">
        <Fraction num="1" den="2" className={`text-sky-900 ${step >= 1 ? 'text-sky-500' : ''}`} />
        <div className={`flex flex-col text-sm font-bold text-sky-500 mx-6 transition-opacity duration-300 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
          <span className="mb-1 bg-sky-100 px-3 py-1 rounded-md">x 2</span>
          <ArrowRight className="w-6 h-6 mx-auto text-sky-400"/>
          <span className="mt-1 bg-sky-100 px-3 py-1 rounded-md">x 2</span>
        </div>
        <Fraction num="2" den="4" className={`text-emerald-600 transition-all duration-500 ${step >= 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} />
      </div>
      <div className="w-full mt-4 border-t-2 border-sky-100 pt-4 flex-1">
        <p className="font-bold text-slate-700 mb-2 text-sm">Penjabaran (Perkalian):</p>
        <ul className="text-sm space-y-1 text-slate-600 list-disc pl-5">
          <li className={step === 0 && isPlaying ? 'text-sky-600 font-bold' : ''}>Pecahan awal adalah <Fraction num="1" den="2"/></li>
          <li className={step === 1 && isPlaying ? 'text-sky-600 font-bold' : ''}>Kalikan angka atas dan bawah dengan angka yang sama (misal x2).</li>
          <li className={step === 2 && isPlaying ? 'text-emerald-600 font-bold' : ''}>Hasilnya <Fraction num="2" den="4"/>. Keduanya bernilai sama!</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-4 btn-3d w-full py-3 rounded-xl font-black flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-sky-500 text-white hover:bg-sky-400 shadow-[0_4px_0_0_#0ea5e9]'}`}>
        {isPlaying ? <><RotateCcw className="w-5 h-5"/> Hentikan</> : <><Play className="w-5 h-5"/> Kerjakan</>}
      </button>
    </div>
  );
}

function AnimPecahanBagi() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(2); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 2 ? 0 : s + 1)), 1500); } else setStep(2);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="flex flex-col items-center bg-white p-5 rounded-2xl border-2 border-amber-200 shadow-sm h-full w-full">
      <div className="flex items-center justify-center text-4xl text-slate-700 min-h-[100px] w-full">
        <Fraction num="20" den="24" className={`text-amber-900 ${step >= 1 ? 'text-amber-500' : ''}`} />
        <div className={`flex flex-col text-sm font-bold text-amber-500 mx-6 transition-opacity duration-300 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
          <span className="mb-1 bg-amber-100 px-3 py-1 rounded-md">: 4</span>
          <ArrowRight className="w-6 h-6 mx-auto text-amber-400"/>
          <span className="mt-1 bg-amber-100 px-3 py-1 rounded-md">: 4</span>
        </div>
        <Fraction num="5" den="6" className={`text-emerald-600 transition-all duration-500 ${step >= 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} />
      </div>
      <div className="w-full mt-4 border-t-2 border-amber-100 pt-4 flex-1">
        <p className="font-bold text-slate-700 mb-2 text-sm">Penjabaran (Pembagian):</p>
        <ul className="text-sm space-y-1 text-slate-600 list-disc pl-5">
          <li className={step === 0 && isPlaying ? 'text-amber-600 font-bold' : ''}>Pecahan awal adalah <Fraction num="20" den="24"/></li>
          <li className={step === 1 && isPlaying ? 'text-amber-600 font-bold' : ''}>Bagi angka atas dan bawah dengan FPB mereka (dibagi 4).</li>
          <li className={step === 2 && isPlaying ? 'text-emerald-600 font-bold' : ''}>Didapat bentuk paling sederhana <Fraction num="5" den="6"/>.</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-4 btn-3d w-full py-3 rounded-xl font-black flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-amber-500 text-white hover:bg-amber-400 shadow-[0_4px_0_0_#f59e0b]'}`}>
        {isPlaying ? <><RotateCcw className="w-5 h-5"/> Hentikan</> : <><Play className="w-5 h-5"/> Kerjakan</>}
      </button>
    </div>
  );
}

function AnimDesimalKePecahan() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(3); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 3 ? 0 : s + 1)), 3000); } else setStep(3);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-white p-6 rounded-2xl border-2 border-emerald-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-emerald-50 p-2 rounded-lg border border-emerald-100 inline-block">Misteri 0,875 (Soal 3 TO3): Ubah 0,875 jadi pecahan paling sederhana!</p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-3xl sm:text-4xl font-black text-slate-700 min-h-[140px]">
        <span className="text-emerald-700">0,875</span>
        {step >= 1 && <ArrowRight className="w-6 h-6 text-emerald-300 animate-popup-fast"/>}
        {step >= 1 && <Fraction num="875" den="1000" className="text-slate-600 animate-popup-fast" />}
        {step >= 2 && (
          <div className="flex flex-col text-xs sm:text-sm font-bold text-amber-500 mx-2 animate-popup-fast">
            <span className="mb-1 bg-amber-100 px-3 py-1 rounded-md text-center">Dibagi FPB<br/>: 125</span>
            <span className="mt-1 bg-amber-100 px-3 py-1 rounded-md text-center">Dibagi FPB<br/>: 125</span>
          </div>
        )}
        {step >= 3 && <Fraction num="7" den="8" className="text-blue-600 bg-blue-50 p-3 rounded-xl border-2 border-blue-200 animate-pop" />}
      </div>
      <div className="w-full mt-6 border-t-2 border-emerald-100 pt-5">
        <p className="font-bold text-slate-700 mb-3 text-base flex items-center gap-2">💡 Penjabaran Langkah (Kunci Jawaban):</p>
        <ul className="text-sm sm:text-base space-y-3 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}>Desimal awalnya adalah <b>0,875</b>.</li>
          <li className={step === 1 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}>Perhatikan komanya! Ada <b>3 angka</b> di belakang koma (8, 7, 5). Matematikanya, ini berarti dibagi 1000 (karena nol-nya 3). Ditulis <Fraction num="875" den="1000"/>.</li>
          <li className={step === 2 && isPlaying ? 'text-amber-600 font-bold bg-amber-50 p-2 rounded -ml-1 transition-all' : ''}>
            Sederhanakan angka besar ini dengan membagi angka atas dan bawah dengan FPB (Faktor Persekutuan Terbesar) yaitu <b>125</b>. <br/>
            <span className={`font-normal text-sm block mt-1 ${step === 2 && isPlaying ? 'text-slate-700' : 'text-slate-500'}`}>
              (Trik: Jika pusing dibagi 125 langsung, bagilah dengan 5 secara berulang-ulang sampai tidak bisa dibagi lagi!)
            </span>
          </li>
          <li className={step === 3 && isPlaying ? 'text-blue-600 font-bold bg-blue-50 p-1 rounded -ml-1 transition-all' : ''}>
            875 : 125 = 7. Dan 1000 : 125 = 8. <br/>
            Hasil akhirnya adalah <Fraction num="7" den="8"/>. Di opsi jawaban TO3, nilai ini senilai dengan <b className="text-rose-500"><Fraction num="21" den="24"/></b> (karena sama-sama dikalikan 3).
          </li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_6px_0_0_#047857]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Penjabaran</> : <><Play className="w-6 h-6"/> Lihat Penjabaran 0,875</>}
      </button>
    </div>
  );
}

function AnimDesimalPersenDetail() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 3500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-white p-6 rounded-2xl border-2 border-purple-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-purple-50 p-2 rounded-lg border border-purple-100 inline-block">Rahasia Konversi: Bagaimana 0,75 bisa menjadi 75%?</p>
      
      <div className="flex flex-col items-center justify-center min-h-[200px] gap-6">
        <div className="flex items-center gap-6 text-4xl sm:text-5xl font-black">
           <div className={`transition-all duration-700 ${step === 0 && isPlaying ? 'scale-125 text-purple-700' : 'text-slate-400'}`}>0,75</div>
           {step >= 1 && <ArrowRight className="w-8 h-8 text-purple-300 animate-popup-fast" />}
           {step >= 1 && (
             <div className="animate-popup-fast flex flex-col items-center">
               <Fraction num="75" den={<span className={`transition-all duration-1000 ${step >= 2 ? 'text-rose-500 bg-rose-100 px-2 rounded-lg' : 'text-slate-600'}`}>100</span>} className={`transition-all duration-500 ${step === 1 && isPlaying ? 'scale-125 text-blue-600' : 'text-slate-600'}`} />
             </div>
           )}
           {step >= 3 && <ArrowRight className="w-8 h-8 text-rose-300 animate-popup-fast" />}
           {step >= 3 && (
             <div className={`animate-pop text-rose-600 bg-rose-50 border-4 border-rose-200 px-6 py-3 rounded-2xl shadow-lg flex items-center gap-2 ${step >= 4 ? 'scale-110' : ''}`}>
               75<span className="text-rose-500 font-bold text-5xl">%</span>
             </div>
           )}
        </div>
        
        {step >= 2 && (
          <div className="bg-rose-50 border-2 border-rose-200 rounded-xl p-4 w-full max-w-md animate-popup-fast text-center">
             <p className="text-rose-800 font-bold text-sm leading-relaxed">
               Tahukah kamu?<br/>
               Kata <b className="text-rose-600 text-lg">Persen</b> berasal dari bahasa latin <i>"Per Centum"</i> yang artinya <b className="text-rose-600 text-lg">Per Seratus</b>.
             </p>
          </div>
        )}
      </div>

      <div className="w-full mt-6 border-t-2 border-purple-100 pt-5">
        <p className="font-bold text-slate-700 mb-3 text-base flex items-center gap-2">💡 Penjabaran Langkah Demi Langkah:</p>
        <ul className="text-sm sm:text-base space-y-3 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-purple-600 font-bold bg-purple-50 p-1 rounded -ml-1 transition-all' : ''}>
            Kita punya angka desimal <b>0,75</b> (dibaca: nol koma tujuh lima).
          </li>
          <li className={step === 1 && isPlaying ? 'text-blue-600 font-bold bg-blue-50 p-1 rounded -ml-1 transition-all' : ''}>
            Ada <b>DUA angka</b> di belakang koma, yaitu 7 dan 5. Aturan matematikanya: jika ada dua angka di belakang koma, berarti dibagi 100. Kita tulis bentuk pecahannya menjadi <Fraction num="75" den="100"/>.
          </li>
          <li className={step === 2 && isPlaying ? 'text-rose-600 font-bold bg-rose-50 p-2 rounded -ml-1 transition-all border border-rose-200' : ''}>
            Sekarang perhatikan penyebutnya (angka yang di bawah). Angkanya adalah <b>100</b>.
          </li>
          <li className={step >= 3 && isPlaying ? 'text-rose-600 font-bold bg-rose-50 p-2 rounded -ml-1 transition-all border border-rose-200' : ''}>
            Karena "Persen" artinya "Per Seratus", maka pecahan apapun yang bawahnya 100 <b>bisa langsung diubah lambangnya menjadi %</b>. <br/>
            Sehingga <Fraction num="75" den="100"/> langsung berubah wujud menjadi <b className="text-rose-600 text-xl">75%</b>. <br/>
            <i>(Contoh lain di soal TO3: 0,15 = 15/100 = 15%)</i>
          </li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-purple-600 text-white hover:bg-purple-500 shadow-[0_6px_0_0_#9333ea]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Penjabaran</> : <><Play className="w-6 h-6"/> Tonton Rahasia Persen</>}
      </button>
    </div>
  );
}

function BedahSoalTanah() {
  const [step, setStep] = useState(0);
  
  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-3xl border-4 border-slate-700 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-slate-600 pb-4">
         <Target className="w-8 h-8 text-rose-400" />
         <div>
           <h4 className="font-black text-xl text-rose-400">Bedah Soal Ujian (Mirip TO3 Soal 2)</h4>
           <p className="text-slate-400 text-sm">Strategi Membandingkan Pecahan Beda Wujud</p>
         </div>
       </div>

       <div className="bg-slate-900 p-4 rounded-2xl border-2 border-slate-600 mb-6 text-sm sm:text-base text-slate-300 leading-relaxed shadow-inner">
         "Pak Ardi punya lahan. <b className="text-sky-400 bg-sky-900/50 px-1 rounded">3/5 bagian</b> untuk Rumah, <b className="text-emerald-400 bg-emerald-900/50 px-1 rounded">25%</b> untuk Kolam, dan <b className="text-amber-400 bg-amber-900/50 px-1 rounded">0,15</b> untuk Taman. Manakah lahan yang paling luas dan paling sempit?"
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-slate-600 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Petakan Soal</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Samakan Wujud</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-400'}`}>3. Bandingkan!</button>
         </div>

         <div className="min-h-[250px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full flex justify-center gap-4 sm:gap-8 animate-pop flex-wrap">
                 <div className="bg-sky-900/40 border-2 border-sky-500 p-4 rounded-2xl flex flex-col items-center w-32 shadow-lg">
                   <span className="text-sky-300 font-bold mb-2">🏠 Rumah</span>
                   <Fraction num="3" den="5" className="text-3xl text-white font-black" />
                 </div>
                 <div className="bg-emerald-900/40 border-2 border-emerald-500 p-4 rounded-2xl flex flex-col items-center w-32 shadow-lg">
                   <span className="text-emerald-300 font-bold mb-2">🏊 Kolam</span>
                   <span className="text-3xl text-white font-black mt-2">25%</span>
                 </div>
                 <div className="bg-amber-900/40 border-2 border-amber-500 p-4 rounded-2xl flex flex-col items-center w-32 shadow-lg">
                   <span className="text-amber-300 font-bold mb-2">🌳 Taman</span>
                   <span className="text-3xl text-white font-black mt-2">0,15</span>
                 </div>
                 <div className="w-full mt-4 text-center text-slate-400 italic text-sm">Wujud angkanya beda semua! Susah dibandingkan. Kita harus membawanya ke wujud yang sama.</div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full flex flex-col gap-4 animate-popup-fast">
                 <div className="bg-slate-700/50 p-4 rounded-2xl border border-slate-600">
                    <p className="text-sky-300 font-bold mb-2 flex items-center gap-2">🏠 Rumah: Ubah 3/5 menjadi Persen</p>
                    <p className="text-slate-300 text-sm font-mono flex items-center flex-wrap gap-2">
                      <Fraction num="3" den="5" /> <span className="text-rose-400">dikali</span> 100% 
                      <ArrowRight className="w-4 h-4 text-slate-500"/> (100 : 5 = 20) 
                      <ArrowRight className="w-4 h-4 text-slate-500"/> 3 x 20% = <b className="text-white text-lg bg-sky-600 px-2 rounded">60%</b>
                    </p>
                 </div>
                 <div className="bg-slate-700/50 p-4 rounded-2xl border border-slate-600">
                    <p className="text-emerald-300 font-bold mb-2 flex items-center gap-2">🏊 Kolam: Tetap Persen</p>
                    <p className="text-slate-300 text-sm font-mono flex items-center gap-2">
                      Sudah berbentuk persen <ArrowRight className="w-4 h-4 text-slate-500"/> <b className="text-white text-lg bg-emerald-600 px-2 rounded">25%</b>
                    </p>
                 </div>
                 <div className="bg-slate-700/50 p-4 rounded-2xl border border-slate-600">
                    <p className="text-amber-300 font-bold mb-2 flex items-center gap-2">🌳 Taman: Ubah 0,15 menjadi Persen</p>
                    <p className="text-slate-300 text-sm font-mono flex items-center gap-2">
                      Dua angka di belakang koma = per seratus <ArrowRight className="w-4 h-4 text-slate-500"/> <b className="text-white text-lg bg-amber-600 px-2 rounded">15%</b>
                    </p>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full flex flex-col items-center animate-pop">
                 <div className="flex flex-wrap justify-center gap-4 text-center">
                    <div className="bg-amber-900/80 border-4 border-amber-500 p-4 rounded-2xl w-32 opacity-70">
                       <span className="text-amber-300 font-bold text-sm block">Terkecil (Taman)</span>
                       <span className="text-3xl text-white font-black block mt-1">15%</span>
                    </div>
                    <div className="text-slate-500 flex items-center text-3xl font-black">&lt;</div>
                    <div className="bg-emerald-900/80 border-4 border-emerald-500 p-4 rounded-2xl w-32 opacity-90">
                       <span className="text-emerald-300 font-bold text-sm block">Tengah (Kolam)</span>
                       <span className="text-3xl text-white font-black block mt-1">25%</span>
                    </div>
                    <div className="text-slate-500 flex items-center text-3xl font-black">&lt;</div>
                    <div className="bg-sky-600 border-4 border-sky-300 p-4 rounded-2xl w-32 shadow-[0_0_20px_rgba(56,189,248,0.5)] scale-110">
                       <span className="text-sky-100 font-bold text-sm block">Terbesar (Rumah)</span>
                       <span className="text-3xl text-white font-black block mt-1">60%</span>
                    </div>
                 </div>
                 <div className="mt-8 bg-rose-500 text-white p-4 rounded-xl border-2 border-rose-300 shadow-md max-w-lg text-sm leading-relaxed text-center font-bold">
                    Jawaban: Lahan untuk <b className="text-sky-200">Rumah</b> adalah bagian yang paling besar. Dan tebak? Jika dijumlahkan 60% + 25% + 15% = 100%. Artinya seluruh lahan Pak Ardi habis terpakai tanpa sisa!
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}

function BedahSoalParcel() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-4 sm:p-6 rounded-3xl border-4 border-indigo-500 shadow-[0_10px_30px_rgba(99,102,241,0.3)] w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-indigo-700/50 pb-4">
         <Lightbulb className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal HOTS (Paket 1 Soal 3)</h4>
           <p className="text-indigo-200 text-sm">Menghitung Berat dalam Satuan Berbeda</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-indigo-500/30 mb-6 text-sm sm:text-base text-indigo-100 leading-relaxed shadow-inner">
         "Parcel buah seberat <b className="text-white">3 kg</b>. Berisi <b>25%</b> Apel, <b>5/20 kg</b> Anggur, <b>12/25 kg</b> Jambu, <b>0,74 kg</b> Mangga, sisanya Jeruk. Urutkan berat buah dari yang paling besar!"
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-indigo-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 0 ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Kunci Utama</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 1 ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Hitung Apel & Mangga</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 2 ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>3. Hitung Anggur & Jambu</button>
           <button onClick={() => setStep(3)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 3 ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>4. Hitung Jeruk (Sisa)</button>
           <button onClick={() => setStep(4)} className={`btn-3d px-3 py-2 rounded-xl font-bold text-xs sm:text-sm ${step === 4 ? 'bg-yellow-500 text-indigo-900' : 'bg-slate-700 text-slate-400'}`}>5. Hasil Akhir</button>
         </div>

         <div className="min-h-[280px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-indigo-500/20 border-2 border-indigo-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-indigo-200">Rahasia Soal Ini:</p>
                   <p className="text-lg leading-relaxed">
                     Ubah semua satuan menjadi <b className="text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded">Gram (g)</b> agar lebih mudah dihitung tanpa pusing memikirkan koma!
                   </p>
                   <div className="mt-6 bg-indigo-900 border-2 border-indigo-500 p-4 rounded-xl font-mono text-2xl font-black text-white shadow-inner">
                     Total Parcel = 3 kg = <span className="text-emerald-400">3.000 g</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full flex flex-col sm:flex-row gap-4 justify-center animate-popup-fast">
                 <div className="bg-rose-900/40 border-2 border-rose-500 p-5 rounded-2xl flex-1 max-w-[250px]">
                    <p className="text-rose-300 font-bold mb-3 border-b border-rose-700 pb-2 flex items-center justify-between"><span>🍎 Apel</span> <span>25%</span></p>
                    <p className="text-sm font-mono text-slate-300">25% dari total 3.000 g</p>
                    <p className="text-sm font-mono text-slate-300 mt-2"><Fraction num="25" den="100"/> x 3.000 = 25 x 30</p>
                    <p className="font-black text-2xl text-rose-400 mt-3 bg-rose-950 p-2 rounded-lg text-center">750 g</p>
                 </div>
                 <div className="bg-amber-900/40 border-2 border-amber-500 p-5 rounded-2xl flex-1 max-w-[250px]">
                    <p className="text-amber-300 font-bold mb-3 border-b border-amber-700 pb-2 flex items-center justify-between"><span>🥭 Mangga</span> <span>0,74 kg</span></p>
                    <p className="text-sm font-mono text-slate-300">Ubah ke gram (kali 1.000)</p>
                    <p className="text-sm font-mono text-slate-300 mt-2">0,74 x 1.000</p>
                    <p className="font-black text-2xl text-amber-400 mt-3 bg-amber-950 p-2 rounded-lg text-center">740 g</p>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full flex flex-col sm:flex-row gap-4 justify-center animate-popup-fast">
                 <div className="bg-purple-900/40 border-2 border-purple-500 p-5 rounded-2xl flex-1 max-w-[250px]">
                    <p className="text-purple-300 font-bold mb-3 border-b border-purple-700 pb-2 flex items-center justify-between"><span>🍇 Anggur</span> <span>5/20 kg</span></p>
                    <p className="text-sm font-mono text-slate-300">Ubah ke gram (kali 1.000)</p>
                    <p className="text-sm font-mono text-slate-300 mt-2"><Fraction num="5" den="20"/> x 1.000 = 5 x 50</p>
                    <p className="font-black text-2xl text-purple-400 mt-3 bg-purple-950 p-2 rounded-lg text-center">250 g</p>
                 </div>
                 <div className="bg-emerald-900/40 border-2 border-emerald-500 p-5 rounded-2xl flex-1 max-w-[250px]">
                    <p className="text-emerald-300 font-bold mb-3 border-b border-emerald-700 pb-2 flex items-center justify-between"><span>🍐 Jambu</span> <span>12/25 kg</span></p>
                    <p className="text-sm font-mono text-slate-300">Ubah ke gram (kali 1.000)</p>
                    <p className="text-sm font-mono text-slate-300 mt-2"><Fraction num="12" den="25"/> x 1.000 = 12 x 40</p>
                    <p className="font-black text-2xl text-emerald-400 mt-3 bg-emerald-950 p-2 rounded-lg text-center">480 g</p>
                 </div>
              </div>
            )}

            {step === 3 && (
              <div className="w-full max-w-md animate-popup-fast">
                 <div className="bg-orange-900/40 border-2 border-orange-500 p-6 rounded-3xl">
                    <p className="text-orange-300 font-bold mb-4 flex items-center gap-2 text-lg"><span>🍊 Jeruk (Sisa Parcel)</span></p>
                    <div className="text-sm font-mono text-slate-300 space-y-2 bg-black/40 p-4 rounded-xl border border-orange-500/30">
                       <p>Jumlah buah lain:</p>
                       <p className="text-rose-300">Apel (750) + Mangga (740) + Anggur (250) + Jambu (480)</p>
                       <p className="border-b border-slate-600 pb-2">= <b className="text-white">2.220 g</b></p>
                       <p className="pt-2">Berat Jeruk = Total (3.000) - Jumlah (2.220)</p>
                    </div>
                    <p className="font-black text-4xl text-orange-400 mt-4 text-center drop-shadow-md">780 g</p>
                 </div>
              </div>
            )}

            {step === 4 && (
              <div className="w-full flex flex-col items-center animate-pop w-full max-w-2xl">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Urutan Berat dari yang PALING BESAR:</p>
                 <div className="flex flex-col w-full gap-2 font-mono font-black text-sm sm:text-base">
                    <div className="flex justify-between items-center bg-orange-900/60 border border-orange-500 p-3 rounded-xl"><span className="flex items-center gap-2"><span>1.</span> 🍊 Jeruk</span> <span className="text-orange-300">780 g</span></div>
                    <div className="flex justify-between items-center bg-rose-900/60 border border-rose-500 p-3 rounded-xl"><span className="flex items-center gap-2"><span>2.</span> 🍎 Apel</span> <span className="text-rose-300">750 g</span></div>
                    <div className="flex justify-between items-center bg-amber-900/60 border border-amber-500 p-3 rounded-xl"><span className="flex items-center gap-2"><span>3.</span> 🥭 Mangga</span> <span className="text-amber-300">740 g</span></div>
                    <div className="flex justify-between items-center bg-emerald-900/60 border border-emerald-500 p-3 rounded-xl"><span className="flex items-center gap-2"><span>4.</span> 🍐 Jambu</span> <span className="text-emerald-300">480 g</span></div>
                    <div className="flex justify-between items-center bg-purple-900/60 border border-purple-500 p-3 rounded-xl"><span className="flex items-center gap-2"><span>5.</span> 🍇 Anggur</span> <span className="text-purple-300">250 g</span></div>
                 </div>
                 <div className="mt-6 bg-yellow-500 text-indigo-900 px-6 py-3 rounded-2xl font-black shadow-[0_0_20px_rgba(234,179,8,0.4)] text-center w-full">
                    Jawaban: Jeruk, Apel, Mangga, Jambu, Anggur
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}

function AnimOperasiCampuran() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 5000); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-2xl border-4 border-slate-700 shadow-xl w-full mt-6 text-white overflow-hidden">
      <h4 className="font-black text-xl mb-2 text-center text-amber-400 flex items-center justify-center gap-2">⚔️ Operasi Hitung Campuran (KABATAKU)</h4>
      <p className="text-center text-slate-300 text-sm mb-6 max-w-xl mx-auto leading-relaxed">
        Soal Ujian (TO3 Soal 6): <span className="font-mono bg-slate-900 px-2 py-1 rounded border border-slate-600 text-amber-300">12 - 4/5 + 3 × 20%</span>
      </p>
      
      <div className="flex flex-col xl:flex-row items-start justify-center gap-6 min-h-[300px] w-full">
         <div className="bg-slate-900 p-4 sm:p-6 rounded-2xl border-2 border-slate-600 shadow-inner w-full flex flex-col gap-6 max-w-2xl font-mono text-lg sm:text-2xl font-black">
            <div className={`flex items-center gap-3 transition-all duration-500 ${step === 0 ? 'opacity-100 scale-105' : 'opacity-40 grayscale'}`}>
               <span className="text-slate-300">12 - <Fraction num="4" den="5"/> +</span>
               <span className={`px-2 py-1 rounded-xl transition-all ${step === 0 ? 'bg-rose-900/80 border-2 border-rose-500 text-rose-300 shadow-[0_0_15px_#f43f5e]' : 'text-slate-300'}`}>3 × 20%</span>
            </div>

            {step >= 1 && (
              <div className={`flex flex-col gap-3 transition-all duration-500 animate-popup-fast ${step === 1 ? 'opacity-100 scale-105' : 'opacity-40 grayscale'}`}>
                 <div className="flex items-center gap-2 text-sm text-blue-300 bg-blue-900/40 p-2 rounded-lg border border-blue-800/50 font-sans shadow-inner">
                   <Info className="w-5 h-5 shrink-0 text-blue-400"/>
                   <span className="leading-relaxed">Ubah Persen: <b>20%</b> = <Fraction num="20" den="100"/>.<br/>Sederhanakan dengan <b>membagi 20</b> atas & bawah <ArrowRight className="w-4 h-4 inline mx-1"/> Hasilnya <b className="text-emerald-400 bg-emerald-900/50 px-1 rounded">1/5</b>.</span>
                 </div>
                 <div className="flex flex-wrap items-center gap-3">
                     <span className="text-slate-300">12 - <Fraction num="4" den="5"/> +</span>
                     <span className={`px-3 py-2 rounded-xl transition-all flex items-center gap-2 bg-blue-900/80 border-2 border-blue-500 text-blue-300 shadow-[0_0_15px_#3b82f6]`}>
                       (3 × <Fraction num="1" den="5"/>)
                       <span className="text-emerald-400 border-l-2 border-blue-400 pl-3 ml-2 animate-pop">→ <Fraction num="3" den="5"/></span>
                     </span>
                 </div>
              </div>
            )}

            {step >= 2 && (
              <div className={`flex flex-col gap-3 transition-all duration-500 animate-popup-fast ${step === 2 ? 'opacity-100 scale-105' : 'opacity-40 grayscale'}`}>
                 <div className="flex items-center gap-2 text-sm text-amber-300 bg-amber-900/40 p-2 rounded-lg border border-amber-800/50 font-sans shadow-inner">
                   <Info className="w-5 h-5 shrink-0 text-amber-400"/>
                   <span className="leading-relaxed">Ubah Angka 12: Pinjam nilai <b>1</b> (12 menjadi 11 + 1).<br/>Ubah angka 1 menjadi pecahan <Fraction num="5" den="5"/> <ArrowRight className="w-4 h-4 inline mx-1"/> Digabung menjadi <b className="text-amber-400 bg-amber-900/50 px-1 rounded">11 5/5</b>.</span>
                 </div>
                 <div className="flex items-center gap-3">
                     <span className={`px-3 py-2 rounded-xl transition-all flex items-center gap-2 bg-amber-900/80 border-2 border-amber-500 text-amber-300 shadow-[0_0_15px_#f59e0b]`}>
                       11<Fraction num="5" den="5"/> - <Fraction num="4" den="5"/>
                     </span>
                     <span className="text-slate-300">+ <Fraction num="3" den="5"/></span>
                 </div>
              </div>
            )}

            {step >= 3 && (
              <div className={`flex items-center gap-3 transition-all duration-500 animate-popup-fast ${step >= 3 ? 'opacity-100 scale-105' : 'opacity-40 grayscale'}`}>
                 <span className="text-slate-300">11<Fraction num="1" den="5"/> + <Fraction num="3" den="5"/> = </span>
                 {step >= 4 && (
                    <span className="bg-emerald-500 text-white px-5 py-3 rounded-xl shadow-[0_0_20px_#10b981] border-2 border-white animate-pop ml-2">11<Fraction num="4" den="5"/></span>
                 )}
              </div>
            )}
         </div>

         <div className="w-full xl:w-72 bg-slate-700 p-5 rounded-xl border border-slate-600 flex flex-col justify-center min-h-[250px] shrink-0 sticky top-4">
            {step === 0 && (
              <div className="animate-popup-fast">
                <p className="text-rose-400 font-bold mb-2 text-lg">Tahap 1: KABATAKU</p>
                <p className="text-slate-300 text-sm leading-relaxed">Kerjakan Perkalian terlebih dahulu!<br/><br/>Kita harus selesaikan operasi kali <b>3 × 20%</b> sebelum yang lain.</p>
              </div>
            )}
            {step === 1 && (
              <div className="animate-popup-fast">
                <p className="text-blue-400 font-bold mb-2 text-lg">Tahap 2: Hitung Perkalian</p>
                <p className="text-slate-300 text-sm leading-relaxed">Persen selalu berpenyebut 100. Jadi 20% adalah <b>20/100</b>.<br/><br/>Sederhanakan dengan <b>membagi 20</b> jadi <b>1/5</b>.<br/><br/>Hitung: 3 × 1/5 = <b>3/5</b>.</p>
              </div>
            )}
            {step === 2 && (
              <div className="animate-popup-fast">
                <p className="text-amber-400 font-bold mb-2 text-lg">Tahap 3: Trik Meminjam</p>
                <p className="text-slate-300 text-sm leading-relaxed">Kita pecah 12 menjadi <b>11 + 1</b>. Lalu angka 1 diubah menjadi <b>5/5</b> (karena penyebut temannya adalah 5). Jadilah <b>11 5/5</b>!</p>
              </div>
            )}
            {step >= 3 && (
              <div className="animate-popup-fast">
                <p className="text-emerald-400 font-bold mb-2 text-lg">Tahap 4: Hasil Akhir</p>
                <p className="text-slate-300 text-sm leading-relaxed">Tinggal dihitung dari kiri ke kanan.<br/><br/>11 5/5 dikurang 4/5 menjadi <b>11 1/5</b>.<br/><br/>Lalu ditambah 3/5. Totalnya menjadi <b className="text-white text-base">11 4/5</b>. <b>Selesai!</b></p>
              </div>
            )}
         </div>
      </div>

      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-8 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-slate-600 text-slate-400 hover:bg-slate-500' : 'bg-amber-500 text-amber-900 hover:bg-amber-400 shadow-[0_6px_0_0_#d97706]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Tonton Cara Hitungnya</>}
      </button>
    </div>
  );
}

function AnimPerbandingan() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(3);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 3 ? 0 : s + 1)), 2500); } else setStep(3);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-white p-6 rounded-2xl border-2 border-amber-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-amber-50 p-2 rounded-lg border border-amber-100 inline-block">Bandingkan: <Fraction num="1" den="2"/> ... 0,25. Manakah yang lebih besar?</p>
      <div className="flex flex-col items-center justify-center min-h-[160px] gap-6">
        <div className="flex justify-center items-center gap-4 sm:gap-12 w-full">
          <div className={`flex flex-col items-center p-3 sm:px-6 rounded-xl border-2 ${step >= 1 ? 'border-emerald-200 bg-emerald-50' : 'border-slate-100'}`}>
            <Fraction num="1" den="2" className="text-3xl text-slate-700 mb-2"/>
            {step >= 1 ? <span className="text-emerald-600 font-black text-xl animate-popup-fast">50%</span> : <span className="text-slate-300">...</span>}
          </div>
          <div className="text-5xl font-black text-amber-500 w-16 text-center">
            {step >= 2 ? <span className="animate-pop inline-block text-6xl text-rose-500">&gt;</span> : <span className="text-slate-300">...</span>}
          </div>
          <div className={`flex flex-col items-center p-3 sm:px-6 rounded-xl border-2 ${step >= 1 ? 'border-emerald-200 bg-emerald-50' : 'border-slate-100'}`}>
            <span className="text-3xl text-slate-700 mb-2 font-black mt-1">0,25</span>
            {step >= 1 ? <span className="text-emerald-600 font-black text-xl animate-popup-fast mt-1">25%</span> : <span className="text-slate-300 mt-1">...</span>}
          </div>
        </div>
        {step >= 3 && (
           <div className="animate-pop text-2xl sm:text-3xl font-black bg-rose-50 p-4 rounded-xl border-2 border-rose-100 text-blue-800">
             <Fraction num="1" den="2" className="text-3xl"/> <span className="text-rose-500 mx-2">&gt;</span> 0,25
           </div>
        )}
      </div>
      <div className="w-full mt-6 border-t-2 border-amber-100 pt-5">
        <p className="font-bold text-slate-700 mb-3 text-base flex items-center gap-2">💡 Penjabaran Langkah:</p>
        <ul className="text-sm sm:text-base space-y-2 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-slate-800 font-bold bg-slate-100 p-1 rounded -ml-1 transition-all' : ''}>Ubah dulu semua ke Persen agar mudah!</li>
          <li className={step === 1 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}><Fraction num="1" den="2"/> = <b>50%</b>. Dan 0,25 = <b>25%</b>.</li>
          <li className={step === 2 && isPlaying ? 'text-rose-600 font-bold bg-rose-50 p-1 rounded -ml-1 transition-all' : ''}>50% lebih besar dari 25%. Maka mulut buaya mangap ke arah 50% (<b className="text-xl">&gt;</b>).</li>
          <li className={step === 3 && isPlaying ? 'text-blue-600 font-bold bg-blue-50 p-1 rounded -ml-1 transition-all' : ''}>Jadi, hasil aslinya adalah <Fraction num="1" den="2"/> <b className="text-rose-500 text-xl">&gt;</b> 0,25.</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-amber-500 text-white hover:bg-amber-400 shadow-[0_6px_0_0_#f59e0b]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan</> : <><Play className="w-6 h-6"/> Kerjakan</>}
      </button>
    </div>
  );
}

function AnimUrutkanTrik() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 2500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-white p-6 rounded-2xl border-2 border-rose-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-rose-50 p-2 rounded-lg border border-rose-100 inline-block">Soal Latihan: Urutkan <Fraction num="1" den="2"/> ; 0,75 ; 20% dari yang terkecil!</p>
      <div className="flex flex-col items-center justify-center min-h-[160px] gap-6">
        <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
          <div className={`flex flex-col items-center p-3 sm:px-6 rounded-xl border-2 ${step === 1 && isPlaying ? 'border-blue-400 bg-blue-50 scale-110 transition-all' : 'border-slate-100'}`}>
            <Fraction num="1" den="2" className="text-2xl sm:text-3xl text-blue-600 mb-2"/>
            {step >= 1 ? <span className="text-emerald-600 font-black text-xl sm:text-2xl animate-popup-fast">50%</span> : <span className="text-slate-300">...</span>}
          </div>
          <div className={`flex flex-col items-center p-3 sm:px-6 rounded-xl border-2 ${step === 2 && isPlaying ? 'border-blue-400 bg-blue-50 scale-110 transition-all' : 'border-slate-100'}`}>
            <span className="text-2xl sm:text-3xl text-blue-600 mb-2 font-black mt-2">0,75</span>
            {step >= 2 ? <span className="text-emerald-600 font-black text-xl sm:text-2xl animate-popup-fast mt-2">75%</span> : <span className="text-slate-300 mt-2">...</span>}
          </div>
          <div className={`flex flex-col items-center p-3 sm:px-6 rounded-xl border-2 ${step >= 0 ? 'border-slate-100' : ''}`}>
            <span className="text-2xl sm:text-3xl text-blue-600 mb-2 font-black mt-2">20%</span>
            <span className="text-emerald-600 font-black text-xl sm:text-2xl mt-2">20%</span>
          </div>
        </div>
        <div className={`w-full mt-2 transition-all duration-500 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>
           <div className="flex flex-wrap items-center justify-center gap-3 text-2xl sm:text-3xl font-black bg-rose-50 p-4 rounded-xl border-2 border-rose-100">
             {step >= 3 && step < 4 && (
               <span className="animate-popup-fast flex items-center gap-3 text-emerald-700">
                 20% <span className="text-rose-400">&lt;</span> 50% <span className="text-rose-400">&lt;</span> 75%
               </span>
             )}
             {step >= 4 && (
               <span className="animate-pop flex items-center gap-3 text-blue-800">
                 20% <span className="text-rose-400">&lt;</span> <Fraction num="1" den="2" className="text-3xl text-blue-800"/> <span className="text-rose-400">&lt;</span> 0,75
               </span>
             )}
           </div>
        </div>
      </div>
      <div className="w-full mt-6 border-t-2 border-rose-100 pt-5">
        <p className="font-bold text-slate-700 mb-3 text-base flex items-center gap-2">💡 Penjabaran Langkah (Trik Mengurutkan):</p>
        <ul className="text-sm sm:text-base space-y-2 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-slate-800 font-bold bg-slate-100 p-1 rounded -ml-1 transition-all' : ''}>Ubah semuanya ke Persen (%)!</li>
          <li className={step === 1 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}><Fraction num="1" den="2"/> = <b>50%</b>.</li>
          <li className={step === 2 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}>0,75 = <b>75%</b>.</li>
          <li className={step === 3 && isPlaying ? 'text-emerald-600 font-bold bg-emerald-50 p-1 rounded -ml-1 transition-all' : ''}>Urutkan persennya: <b>20% &lt; 50% &lt; 75%</b>.</li>
          <li className={step === 4 && isPlaying ? 'text-blue-600 font-bold bg-blue-50 p-1 rounded -ml-1 transition-all' : ''}>Kembalikan ke bentuk asal: <b>20% &lt; <Fraction num="1" den="2"/> &lt; 0,75</b>.</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-rose-500 text-white hover:bg-rose-400 shadow-[0_6px_0_0_#e11d48]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan</> : <><Play className="w-6 h-6"/> Kerjakan</>}
      </button>
    </div>
  );
}

// ==========================================
// --- ANIMASI BAB 2 (KPK & FPB) ---
// ==========================================
const MiniTreeNode = ({ val, isPrime, left, right }) => (
  <div className="flex flex-col items-center">
    <div className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center font-bold text-xs z-10 shadow-sm ${isPrime ? 'border-emerald-500 bg-emerald-100 text-emerald-700' : 'border-slate-400 bg-white text-slate-600'}`}>{val}</div>
    {(left || right) && (
      <>
        <div className="flex w-[72px] h-5 -mt-[10px] z-0"><div className="w-1/2 border-t-2 border-l-2 border-slate-300 rounded-tl-xl"></div><div className="w-1/2 border-t-2 border-r-2 border-slate-300 rounded-tr-xl"></div></div>
        <div className="flex w-[104px] justify-between -mt-2 z-10">{left}{right}</div>
      </>
    )}
  </div>
);



// ==========================================
// --- ANIMASI BAB 2 (KPK & FPB) ---
// ==========================================

function BedahKonsepKPKFPB() {
  const [tab, setTab] = useState('kpk');
  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-3xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <div className="flex bg-slate-200 p-1 rounded-2xl mb-6 shadow-inner w-full max-w-sm mx-auto">
        <button onClick={() => setTab('kpk')} className={`flex-1 py-3 px-4 rounded-xl font-black text-sm sm:text-base transition-all ${tab === 'kpk' ? 'bg-blue-500 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-700'}`}>KPK (Kelipatan)</button>
        <button onClick={() => setTab('fpb')} className={`flex-1 py-3 px-4 rounded-xl font-black text-sm sm:text-base transition-all ${tab === 'fpb' ? 'bg-purple-500 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-700'}`}>FPB (Faktor)</button>
      </div>
      
      {tab === 'kpk' && (
        <div className="animate-pop flex flex-col items-center text-center">
           <div className="w-16 h-16 bg-blue-100 border-4 border-blue-500 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm animate-bounce">🏃</div>
           <h4 className="font-black text-2xl text-blue-700 mb-2">KPK: "Maju Terus Sampai Ketemu"</h4>
           <div className="bg-white border-2 border-blue-200 p-4 rounded-xl text-slate-600 mb-4 text-left w-full max-w-lg shadow-sm">
             <p className="font-bold text-blue-800 mb-2">📌 Kata Kunci Soal Ujian:</p>
             <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base">
               <li>"Setiap ... sekali"</li>
               <li>"Bersama-sama"</li>
               <li>"Bertemu kembali"</li>
               <li>"Jadwal menyala / berangkat"</li>
             </ul>
           </div>
           <p className="text-sm text-slate-500 max-w-lg bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
             <b>Aturan Sakti KPK (Si Rakus):</b> Masukkan <b className="text-rose-500">SEMUA</b> angka prima. Jika ada yang sama, ambil yang PANGKATNYA <b className="text-emerald-600">TERBESAR</b>!
           </p>
        </div>
      )}

      {tab === 'fpb' && (
        <div className="animate-pop flex flex-col items-center text-center">
           <div className="w-16 h-16 bg-purple-100 border-4 border-purple-500 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm animate-bounce">📦</div>
           <h4 className="font-black text-2xl text-purple-700 mb-2">FPB: "Bagi Rata Kotaknya"</h4>
           <div className="bg-white border-2 border-purple-200 p-4 rounded-xl text-slate-600 mb-4 text-left w-full max-w-lg shadow-sm">
             <p className="font-bold text-purple-800 mb-2">📌 Kata Kunci Soal Ujian:</p>
             <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base">
               <li>"Dibagi sama banyak"</li>
               <li>"Paling banyak"</li>
               <li>"Jumlah maksimal"</li>
               <li>"Kantong/kotak yang dibutuhkan"</li>
             </ul>
           </div>
           <p className="text-sm text-slate-500 max-w-lg bg-purple-50 px-4 py-2 rounded-lg border border-purple-100">
             <b>Aturan Sakti FPB (Si Pemilih):</b> HANYA ambil angka prima yang <b className="text-rose-500">ADA DI SEMUA BILANGAN</b>. Lalu pilih yang PANGKATNYA <b className="text-emerald-600">TERKECIL</b>!
           </p>
        </div>
      )}
    </div>
  )
}



function AnimPohonFaktor() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(8); 
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 8 ? 0 : s + 1)), 2000); } else setStep(8);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-indigo-200 shadow-sm w-full mt-4">
      <p className="font-bold text-slate-600 mb-6 bg-indigo-100 p-3 rounded-lg border border-indigo-200 inline-block text-sm">
        Sebelum mencari KPK/FPB, pecah angka besar menjadi <b>Angka Prima</b> menggunakan Pohon Faktor!
      </p>
      <div className="flex flex-col md:flex-row items-start justify-center gap-10 sm:gap-20 min-h-[220px]">
        <div className="flex flex-col items-center w-full md:w-auto">
          <div className={`w-14 h-14 shrink-0 rounded-full border-4 flex items-center justify-center font-black text-2xl z-10 bg-white ${step >= 0 ? 'border-blue-500 text-blue-700' : 'opacity-0'}`}>30</div>
          {step >= 1 && (
            <div className="animate-popup-fast flex flex-col items-center w-full">
              <div className="flex w-[88px] h-6 -mt-2 z-0"><div className="w-1/2 border-t-4 border-l-4 border-slate-300 rounded-tl-xl"></div><div className="w-1/2 border-t-4 border-r-4 border-slate-300 rounded-tr-xl"></div></div>
              <div className="flex w-36 justify-between -mt-3 z-10 px-1">
                <div className="w-14 h-14 shrink-0 rounded-full border-4 border-emerald-500 bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xl shadow-md">2</div>
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 shrink-0 rounded-full border-4 border-slate-400 bg-white text-slate-600 flex items-center justify-center font-black text-xl">15</div>
                  {step >= 2 && (
                    <div className="animate-popup-fast flex flex-col items-center w-full">
                      <div className="flex w-[88px] h-6 -mt-2 z-0"><div className="w-1/2 border-t-4 border-l-4 border-slate-300 rounded-tl-xl"></div><div className="w-1/2 border-t-4 border-r-4 border-slate-300 rounded-tr-xl"></div></div>
                      <div className="flex w-36 justify-between -mt-3 z-10 px-1">
                        <div className="w-14 h-14 shrink-0 rounded-full border-4 border-emerald-500 bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xl shadow-md">3</div>
                        <div className="w-14 h-14 shrink-0 rounded-full border-4 border-emerald-500 bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xl shadow-md">5</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {step >= 3 && <div className="mt-6 bg-blue-100 border-2 border-blue-300 px-4 py-2 rounded-xl font-mono font-black text-blue-800 animate-pop text-lg shadow-sm">30 = 2 × 3 × 5</div>}
        </div>

        <div className="flex flex-col items-center w-full md:w-auto mt-10 md:mt-0">
          <div className={`w-14 h-14 shrink-0 rounded-full border-4 flex items-center justify-center font-black text-2xl z-10 bg-white ${step >= 4 ? 'border-purple-500 text-purple-700 animate-pop' : 'opacity-0'}`}>45</div>
          {step >= 5 && (
            <div className="animate-popup-fast flex flex-col items-center w-full">
              <div className="flex w-[88px] h-6 -mt-2 z-0"><div className="w-1/2 border-t-4 border-l-4 border-slate-300 rounded-tl-xl"></div><div className="w-1/2 border-t-4 border-r-4 border-slate-300 rounded-tr-xl"></div></div>
              <div className="flex w-36 justify-between -mt-3 z-10 px-1">
                <div className="w-14 h-14 shrink-0 rounded-full border-4 border-emerald-500 bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xl shadow-md">3</div>
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 shrink-0 rounded-full border-4 border-slate-400 bg-white text-slate-600 flex items-center justify-center font-black text-xl">15</div>
                  {step >= 6 && (
                    <div className="animate-popup-fast flex flex-col items-center w-full">
                      <div className="flex w-[88px] h-6 -mt-2 z-0"><div className="w-1/2 border-t-4 border-l-4 border-slate-300 rounded-tl-xl"></div><div className="w-1/2 border-t-4 border-r-4 border-slate-300 rounded-tr-xl"></div></div>
                      <div className="flex w-36 justify-between -mt-3 z-10 px-1">
                        <div className="w-14 h-14 shrink-0 rounded-full border-4 border-emerald-500 bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xl shadow-md">3</div>
                        <div className="w-14 h-14 shrink-0 rounded-full border-4 border-emerald-500 bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xl shadow-md">5</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {step >= 7 && <div className="mt-6 bg-purple-100 border-2 border-purple-300 px-4 py-2 rounded-xl font-mono font-black text-purple-800 animate-pop text-lg shadow-sm">45 = 3² × 5</div>}
        </div>
      </div>
      
      <div className="w-full mt-8 border-t-2 border-indigo-200 pt-5 bg-white p-4 rounded-xl">
        <p className="font-black text-slate-800 mb-3 text-base flex items-center gap-2">💡 Penjelasan Cara Pohon Faktor:</p>
        <ul className="text-sm sm:text-base space-y-2 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-blue-700 font-bold bg-blue-50 p-1 rounded transition-all' : ''}>Tulis angka besarnya di atas (misal 30).</li>
          <li className={step === 1 && isPlaying ? 'text-emerald-700 font-bold bg-emerald-50 p-1 rounded transition-all' : ''}>Bagi dengan angka prima terkecil (dibagi 2). Hasilnya 15. Lingkari angka primanya <b className="text-emerald-800">(2)</b>!</li>
          <li className={step === 2 && isPlaying ? 'text-emerald-700 font-bold bg-emerald-50 p-1 rounded transition-all' : ''}>Angka 15 tak bisa dibagi 2. Coba bagi prima selanjutnya (dibagi 3). Hasilnya 5. Lingkari <b className="text-emerald-800">(3)</b> dan <b className="text-emerald-800">(5)</b>!</li>
          <li className={step === 3 && isPlaying ? 'text-blue-700 font-bold bg-blue-50 p-1 rounded transition-all' : ''}>Tulis semua yang dilingkari hijau: <b className="text-blue-900 bg-white px-1 border border-blue-200">30 = 2 × 3 × 5</b>.</li>
          <li className={step === 4 && isPlaying ? 'text-purple-700 font-bold bg-purple-50 p-1 rounded transition-all' : ''}>Sekarang kita coba untuk angka 45.</li>
          <li className={step === 5 && isPlaying ? 'text-emerald-700 font-bold bg-emerald-50 p-1 rounded transition-all' : ''}>45 ganjil (tak bisa bagi 2). Langsung bagi 3, hasilnya 15. Lingkari primanya <b className="text-emerald-800">(3)</b>.</li>
          <li className={step === 6 && isPlaying ? 'text-emerald-700 font-bold bg-emerald-50 p-1 rounded transition-all' : ''}>15 dibagi 3 hasilnya 5. Lingkari primanya <b className="text-emerald-800">(3)</b> dan <b className="text-emerald-800">(5)</b>.</li>
          <li className={step >= 7 && isPlaying ? 'text-purple-700 font-bold bg-purple-50 p-1 rounded transition-all' : ''}>Tulis angka hijau: 3 × 3 × 5. Karena ada dua angka 3, persingkat menjadi <b className="text-purple-900 bg-white px-1 border border-purple-200">3² × 5</b>!</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 border-rose-300' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_6px_0_0_#4338ca]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Simulasi</> : <><Play className="w-6 h-6"/> Tonton Animasi Pohon Faktor</>}
      </button>
    </div>
  );
}

function AnimKPK() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(4);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 4 ? 0 : s + 1)), 3500); } else setStep(4);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-blue-200 shadow-sm w-full mt-4">
      <div className="flex items-center gap-3 mb-4">
         <span className="text-4xl animate-bounce">🚌</span>
         <div>
           <h4 className="font-black text-xl text-blue-800">Bedah Soal Ujian (TO3 Soal 9)</h4>
           <p className="text-blue-600 text-sm">Menghitung Jadwal Bertemu (KPK)</p>
         </div>
      </div>
      <p className="font-bold text-slate-800 mb-6 bg-white p-4 rounded-xl border border-blue-200 shadow-sm inline-block text-sm sm:text-base leading-relaxed">
        Soal: "Bus A berangkat tiap <b>30 menit</b>. Bus B berangkat tiap <b>45 menit</b>.<br/>Jika mereka sama-sama berangkat pukul <b className="text-rose-600">06.45</b>, pukul berapa mereka berangkat bersama lagi?"
      </p>
      
      <div className="flex flex-col items-center justify-center min-h-[220px] gap-6 bg-white p-4 sm:p-6 rounded-2xl border-2 border-slate-100">
        <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 w-full text-lg sm:text-xl font-black font-mono">
          <div className={`p-4 rounded-xl border-2 transition-all ${step >= 1 ? 'border-blue-200 bg-blue-50' : 'border-transparent text-transparent bg-transparent'}`}>
            <div className="text-center text-blue-600 mb-2 font-sans flex items-center gap-2 justify-center border-b border-blue-200 pb-2"><span className="text-2xl">A</span> Bus A (30)</div>
            <div className="text-slate-700">30 = <span className={step >= 2 ? 'bg-emerald-300 px-2 py-1 rounded shadow-sm text-emerald-900 transition-all' : ''}>2</span> × <span className={step === 2 && isPlaying ? 'opacity-30 grayscale line-through decoration-rose-500 decoration-4 transition-all' : ''}>3</span> × <span className={step >= 2 ? 'bg-emerald-300 px-2 py-1 rounded shadow-sm text-emerald-900 transition-all' : ''}>5</span></div>
          </div>
          <div className={`p-4 rounded-xl border-2 transition-all ${step >= 1 ? 'border-purple-200 bg-purple-50' : 'border-transparent text-transparent bg-transparent'}`}>
            <div className="text-center text-purple-600 mb-2 font-sans flex items-center gap-2 justify-center border-b border-purple-200 pb-2"><span className="text-2xl">B</span> Bus B (45)</div>
            <div className="text-slate-700">45 = <span className={step >= 2 ? 'bg-emerald-300 px-2 py-1 rounded shadow-sm text-emerald-900 transition-all' : ''}>3²</span> × <span className={step === 2 && isPlaying ? 'opacity-30 grayscale line-through decoration-rose-500 decoration-4 transition-all' : ''}>5</span></div>
          </div>
        </div>
        
        <div className={`w-full text-center transition-all duration-500 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
          <div className="bg-amber-100 p-4 rounded-2xl border-2 border-amber-300 font-black text-amber-900 flex items-center justify-center gap-3 text-xl sm:text-2xl shadow-inner max-w-lg mx-auto">
            KPK = {step >= 2 && <span className="animate-popup-fast text-emerald-700 bg-white px-3 py-1 rounded-xl">2 × 3² × 5</span>} {step >= 3 && <span className="animate-popup-fast text-blue-700">= 90 menit</span>}
          </div>
        </div>
        
        <div className={`w-full transition-all duration-500 ${step >= 4 ? 'opacity-100' : 'opacity-0'}`}>
          <div className="bg-emerald-100 p-5 rounded-2xl border-4 border-emerald-400 font-black text-emerald-900 flex flex-col items-center justify-center gap-3 shadow-lg max-w-xl mx-auto">
            <div className="bg-white px-6 py-2 rounded-full border-2 border-emerald-200 mb-2">Penjumlahan Waktu</div>
            <div className="flex items-center gap-3 sm:gap-4 text-xl sm:text-3xl">
              <span className="text-4xl animate-pulse">⏰</span> 06.45 + <span className="text-emerald-600">90 mnt</span>
            </div>
            <div className="mt-4 bg-white p-4 sm:p-5 rounded-2xl border-2 border-slate-200 w-full shadow-inner animate-popup-fast">
              <div className="flex justify-between border-b-2 border-slate-100 pb-2 px-2 text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 mb-2">
                 <span>Jam</span><span>Menit</span>
              </div>
              <div className="font-mono text-xl sm:text-2xl text-slate-700 space-y-1">
                <div className="flex justify-between px-4"><span>06</span><span>.</span><span>45</span></div>
                <div className="flex justify-between px-4 text-blue-600">
                  <span>01</span><span>.</span><span className="flex items-center gap-2">30 <span className="text-xs font-bold text-slate-400 font-sans whitespace-nowrap bg-blue-50/50 px-2 rounded-lg">+ 90 mnt</span></span>
                </div>
                <div className="border-t-4 border-slate-800 my-2 mx-2"></div>
                <div className="flex justify-between px-4 text-rose-500"><span>07</span><span>.</span><span>75</span></div>
              </div>
              <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl mt-4 text-xs sm:text-sm font-bold text-rose-700 text-left leading-relaxed shadow-sm">
                ⚠️ Menit tidak boleh lewat dari 60!<br/>
                <hr className="my-1 border-rose-200"/>
                Kurangi <span className="bg-white px-1">75 - 60</span> = Sisa <b className="text-xl">15</b> Menit.<br/>
                Jamnya ditambah 1 (<span className="bg-white px-1">07 + 1</span> = <b className="text-xl">08</b> Jam).
              </div>
              <div className="font-mono text-2xl sm:text-4xl text-emerald-600 mt-4 font-black flex justify-center gap-3 items-center bg-emerald-50 border-2 border-emerald-500 p-3 rounded-xl shadow-lg">
                <ArrowRight className="w-8 h-8"/> 08 . 15
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="w-full mt-6 bg-white p-4 sm:p-6 rounded-2xl border-t-4 border-blue-500 shadow-sm">
        <p className="font-black text-slate-800 mb-3 text-lg flex items-center gap-2">💡 Penjabaran Langkah (KPK):</p>
        <ul className="text-sm sm:text-base space-y-3 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-blue-700 font-bold bg-blue-50 p-2 rounded-lg transition-all' : ''}>Kata <b>"berangkat tiap..."</b> dan <b>"bersama lagi"</b> adalah sinyal kuat kita harus pakai <b>KPK</b>.</li>
          <li className={step === 1 && isPlaying ? 'text-blue-700 font-bold bg-blue-50 p-2 rounded-lg transition-all' : ''}>Ambil hasil Pohon Faktor sebelumnya: (30 = 2 × 3 × 5) dan (45 = 3² × 5).</li>
          <li className={step === 2 && isPlaying ? 'text-amber-700 font-bold bg-amber-50 border border-amber-200 p-3 rounded-lg transition-all shadow-sm' : ''}><b>Aturan Sakti KPK (Si Rakus):</b> <br/>Ambil <span className="underline">SEMUA</span> jenis angka (2, 3, 5). Jika ada angka yang beririsan (3 dan 3²), KPK memilih pangkat ter-RAKUS yaitu <span className="underline font-black text-rose-600 bg-white px-1">PALING BESAR</span> (3²).</li>
          <li className={step === 3 && isPlaying ? 'text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg transition-all' : ''}>Hitung KPK: 2 × 9 × 5 = <b className="text-xl">90 menit</b>. Artinya bus berangkat bareng 90 menit lagi.</li>
          <li className={step === 4 && isPlaying ? 'text-rose-700 font-bold bg-rose-50 p-2 rounded-lg transition-all' : ''}>Tambahkan pada jam awal (06.45). Ingat aturan waktu: jika menit berjumlah lebih dari 60, pindahkan menjadi 1 jam!</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-[0_6px_0_0_#2563eb]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Tonton Simulasi Menghitung Jadwal (KPK)</>}
      </button>
    </div>
  );
}

function AnimFPB() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(5);
  useEffect(() => {
    let timer;
    if (isPlaying) { setStep(0); timer = setInterval(() => setStep(s => (s >= 5 ? 0 : s + 1)), 4000); } else setStep(5);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-purple-200 shadow-sm w-full mt-4">
      <div className="flex items-center gap-3 mb-4">
         <span className="text-4xl animate-bounce">🎁</span>
         <div>
           <h4 className="font-black text-xl text-purple-800">Bedah Soal Ujian (TO3 Soal 8)</h4>
           <p className="text-purple-600 text-sm">Mencari FPB Bilangan Besar</p>
         </div>
      </div>
      <p className="font-bold text-slate-800 mb-6 bg-white p-4 rounded-xl border border-purple-200 shadow-sm inline-block text-sm sm:text-base leading-relaxed">
        Soal: Tentukan <b>FPB dari 64, 80, dan 96!</b>
      </p>

      <div className="flex flex-col items-center justify-center min-h-[220px] gap-6 w-full bg-white p-4 rounded-2xl border-2 border-slate-100 relative">
        <span className="absolute top-2 right-4 text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-1 rounded-full uppercase tracking-widest">Workspace</span>
        
        {/* POHON FAKTOR FPB */}
        <div className={`flex w-full justify-start gap-8 sm:gap-16 overflow-x-auto pb-6 pt-4 px-8 sm:px-16 custom-scrollbar transition-all duration-1000 ${step >= 1 ? 'opacity-100 max-h-[1000px]' : 'opacity-0 max-h-0 overflow-hidden m-0 p-0'}`}>
          <div className="shrink-0 bg-slate-50 p-4 pb-6 rounded-2xl border border-slate-200 shadow-inner overflow-visible w-[340px]">
             <div className="text-center font-bold text-slate-500 border-b-2 border-slate-200 pb-2 mb-6 bg-white mx-[-16px] mt-[-16px] pt-4 rounded-t-xl text-lg">Pohon 64</div>
             <div className="mt-2 w-[104px]"><MiniTreeNode val="64" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="32" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="16" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="8" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="4" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="2" isPrime />} />} />} />} />} /></div>
          </div>
          <div className="shrink-0 bg-slate-50 p-4 pb-6 rounded-2xl border border-slate-200 shadow-inner overflow-visible w-[290px]">
             <div className="text-center font-bold text-slate-500 border-b-2 border-slate-200 pb-2 mb-6 bg-white mx-[-16px] mt-[-16px] pt-4 rounded-t-xl text-lg">Pohon 80</div>
             <div className="mt-2 w-[104px]"><MiniTreeNode val="80" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="40" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="20" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="10" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="5" isPrime />} />} />} />} /></div>
          </div>
          <div className="shrink-0 bg-slate-50 p-4 pb-6 rounded-2xl border border-slate-200 shadow-inner overflow-visible w-[340px]">
             <div className="text-center font-bold text-slate-500 border-b-2 border-slate-200 pb-2 mb-6 bg-white mx-[-16px] mt-[-16px] pt-4 rounded-t-xl text-lg">Pohon 96</div>
             <div className="mt-2 w-[104px]"><MiniTreeNode val="96" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="48" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="24" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="12" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="6" left={<MiniTreeNode val="2" isPrime />} right={<MiniTreeNode val="3" isPrime />} />} />} />} />} /></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 w-full text-base sm:text-xl font-black font-mono">
          <div className={`p-4 sm:p-6 rounded-2xl border-4 text-center bg-white ${step >= 2 ? 'border-sky-300 shadow-md transform hover:scale-105 transition-all' : 'border-transparent text-transparent bg-transparent'}`}>
            <div className={`text-sky-700 mb-4 font-sans font-black border-b-4 pb-2 border-dashed ${step >= 2 ? 'border-sky-200' : 'border-transparent'}`}>64</div>
            <div className="text-slate-800 text-2xl sm:text-3xl bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-inner">
               <span className={step >= 3 ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400 px-3 py-1 rounded shadow-sm transition-all' : 'opacity-0'}>2⁶</span>
            </div>
          </div>
          <div className={`p-4 sm:p-6 rounded-2xl border-4 text-center bg-white ${step >= 2 ? 'border-indigo-300 shadow-md transform hover:scale-105 transition-all' : 'border-transparent text-transparent bg-transparent'}`}>
            <div className={`text-indigo-700 mb-4 font-sans font-black border-b-4 pb-2 border-dashed ${step >= 2 ? 'border-indigo-200' : 'border-transparent'}`}>80</div>
            <div className="text-slate-800 text-2xl sm:text-3xl bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-inner flex justify-center items-center gap-2">
               <span className={step >= 3 ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400 px-3 py-1 rounded shadow-sm transition-all' : 'opacity-0'}>2⁴</span>
               <span className={`text-sm text-slate-400 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>×</span>
               <span className={`transition-all duration-700 ${step >= 3 ? 'opacity-100 bg-white p-1 rounded border border-slate-300' : 'opacity-0'} ${step >= 4 ? 'opacity-50 grayscale line-through decoration-rose-500 decoration-4 text-rose-800 bg-rose-50 border-rose-300' : ''}`}>5</span>
            </div>
          </div>
          <div className={`p-4 sm:p-6 rounded-2xl border-4 text-center bg-white ${step >= 2 ? 'border-purple-300 shadow-md transform hover:scale-105 transition-all' : 'border-transparent text-transparent bg-transparent'}`}>
            <div className={`text-purple-700 mb-4 font-sans font-black border-b-4 pb-2 border-dashed ${step >= 2 ? 'border-purple-200' : 'border-transparent'}`}>96</div>
            <div className="text-slate-800 text-2xl sm:text-3xl bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-inner flex justify-center items-center gap-2">
               <span className={step >= 3 ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400 px-3 py-1 rounded shadow-sm transition-all' : 'opacity-0'}>2⁵</span>
               <span className={`text-sm text-slate-400 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>×</span>
               <span className={`transition-all duration-700 ${step >= 3 ? 'opacity-100 bg-white p-1 rounded border border-slate-300' : 'opacity-0'} ${step >= 4 ? 'opacity-50 grayscale line-through decoration-rose-500 decoration-4 text-rose-800 bg-rose-50 border-rose-300' : ''}`}>3</span>
            </div>
          </div>
        </div>
        
        <div className={`w-full text-center transition-all duration-500 mt-4 ${step >= 4 ? 'opacity-100' : 'opacity-0'}`}>
           <div className="flex flex-col items-center justify-center gap-4 text-slate-600 font-bold font-mono bg-amber-50 p-6 rounded-3xl border-4 border-amber-300 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 bg-amber-300 px-4 py-1 rounded-bl-xl font-sans text-xs text-amber-900">Pemilihan FPB</div>
             <p className="font-sans text-amber-900 text-sm mb-2">Angka 2 ada di ketiga kotak, pertarungan PANGKAT TERKECIL!</p>
             <div className="flex items-center gap-4 sm:gap-8 flex-wrap justify-center">
               <span className={step >= 4 && step < 5 ? 'bg-rose-100 px-4 py-2 rounded-xl border border-rose-300 line-through decoration-rose-600 decoration-4 text-rose-800 opacity-60 scale-90 transition-all' : 'text-2xl sm:text-3xl'}>2⁶</span>
               <span className="text-slate-300 hidden sm:block text-2xl">VS</span>
               <span className={`px-6 py-3 rounded-2xl text-3xl sm:text-5xl font-black border-4 ${step >= 5 ? 'bg-purple-600 text-white border-purple-800 shadow-[0_0_30px_rgba(147,51,234,0.6)] scale-[1.2] -translate-y-2' : 'bg-yellow-100 text-yellow-900 border-yellow-400'} transition-all duration-500`}>2⁴</span>
               <span className="text-slate-300 hidden sm:block text-2xl">VS</span>
               <span className={step >= 4 && step < 5 ? 'bg-rose-100 px-4 py-2 rounded-xl border border-rose-300 line-through decoration-rose-600 decoration-4 text-rose-800 opacity-60 scale-90 transition-all' : 'text-2xl sm:text-3xl'}>2⁵</span>
             </div>
           </div>
        </div>
        
        <div className={`w-full text-center transition-all duration-500 mt-2 ${step >= 5 ? 'opacity-100' : 'opacity-0'}`}>
          <div className="bg-purple-900 p-8 rounded-3xl border-4 border-purple-500 font-black text-white text-3xl sm:text-5xl flex flex-col sm:flex-row items-center justify-center gap-6 shadow-xl animate-pop relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent opacity-50"></div>
            <div className="z-10">FPB =</div>
            <div className="z-10 text-yellow-400 bg-black/40 px-6 py-3 rounded-2xl border-2 border-purple-400 shadow-[0_0_20px_#facc15] animate-pop delay-300">
              {step >= 5 ? '16' : '?'}
            </div>
            <div className="z-10 text-base max-w-[150px] text-left text-purple-200 mt-2 sm:mt-0 font-sans hidden sm:block border-l-2 border-purple-600 pl-4">Karena 2⁴ <br/> = 2×2×2×2 = 16.</div>
          </div>
        </div>
      </div>
      
      <div className="w-full mt-8 bg-white p-4 sm:p-6 rounded-2xl border-t-4 border-purple-500 shadow-sm relative">
        <p className="font-black text-slate-800 mb-4 text-lg flex items-center gap-2">💡 Penjabaran Langkah (FPB):</p>
        <ul className="text-sm sm:text-base space-y-3 text-slate-600 list-decimal pl-5">
          <li className={step === 0 && isPlaying ? 'text-purple-700 font-bold bg-purple-50 p-2 rounded-lg transition-all' : ''}>Pecah angka besar 64, 80, dan 96 sampai habis.</li>
          <li className={step === 1 && isPlaying ? 'text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg transition-all' : ''}>Gunakan <b>Pohon Faktor</b>. Hati-hati jangan sampai salah bagi!</li>
          <li className={step === 2 && isPlaying ? 'text-indigo-700 font-bold bg-indigo-50 p-2 rounded-lg transition-all' : ''}>Rekap hasilnya ke dalam kotak: 64 = 2⁶, 80 = 2⁴ × 5, 96 = 2⁵ × 3.</li>
          <li className={step === 3 && isPlaying ? 'text-rose-700 font-bold bg-rose-50 border border-rose-200 p-3 rounded-lg transition-all shadow-sm' : ''}><b>Aturan Sakti FPB (Si Pemilih):</b> <br/>Hanya pilih angka yang <span className="text-rose-900 bg-white font-black px-1 border border-rose-200">ADA DI SEMUA KOTAK</span>. Angka 5 dan 3 tidak ada di kotak 64, jadi langsung <b>dicoret tanpa ampun</b>!</li>
          <li className={step === 4 && isPlaying ? 'text-amber-700 font-bold bg-amber-50 p-2 rounded-lg transition-all' : ''}>Pilih pangkat yang <span className="underline font-black text-amber-900 bg-white px-1">PALING KECIL</span>. Antara 2⁶, 2⁴, dan 2⁵, yang terkecil dan terlemah adalah <b>2⁴</b>! Dialah FPB-nya!</li>
          <li className={step >= 5 && isPlaying ? 'text-purple-700 font-bold bg-purple-50 p-2 rounded-lg shadow-sm transition-all' : ''}>Ubah 2⁴ menjadi angka asli: (2 × 2 × 2 × 2) = <b className="text-purple-800 bg-white px-2 py-1 rounded text-xl border border-purple-200 shadow-sm ml-1">16</b>. Selesai!</li>
        </ul>
      </div>
      <button onClick={() => setIsPlaying(!isPlaying)} className={`mt-6 btn-3d w-full py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${isPlaying ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-purple-600 text-white hover:bg-purple-500 shadow-[0_6px_0_0_#9333ea]'}`}>
        {isPlaying ? <><RotateCcw className="w-6 h-6"/> Hentikan Animasi</> : <><Play className="w-6 h-6"/> Tonton Simulasi Algoritma Super FPB</>}
      </button>
    </div>
  );
}

function Bab2Detailed() {
  return (
    <div className="space-y-10 pb-8">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row gap-6 items-center md:items-start relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10"><span className="text-[10rem]">🎯</span></div>
        <div className="z-10 text-center md:text-left">
          <h3 className="font-black text-3xl mb-3 drop-shadow-md">Masterclass: Menaklukkan KPK & FPB</h3>
          <p className="text-purple-50 text-sm sm:text-base leading-relaxed">
            Selamat tinggal kebingungan! Di sini kita akan membongkar "kata kunci" rahasia soal cerita ujian, belajar membelah ratusan dengan Pohon Faktor, menentukan jadwal Bus (KPK), hingga membagi rata kotak parcel (FPB) dengan gaya visual interaktif 100% tervalidasi soal TO3!
          </p>
        </div>
      </div>

      <div className="border-4 border-indigo-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-indigo-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2">💭 2.1 Konsep Sakti: Beda KPK & FPB</div>
        <BedahKonsepKPKFPB />
      </div>

      <div className="border-4 border-emerald-200 rounded-3xl p-5 sm:p-8 relative mt-16 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-emerald-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2">🌲 2.2 Pohon Faktor Interaktif</div>
        <AnimPohonFaktor />
      </div>

      <div className="border-4 border-blue-300 rounded-3xl p-5 sm:p-8 relative mt-16 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-blue-600 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2">⏰ 2.3 Memecahkan Soal Waktu (KPK)</div>
        <AnimKPK />
      </div>

      <div className="border-4 border-purple-300 rounded-3xl p-5 sm:p-8 relative mt-16 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-purple-600 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2">🎁 2.4 Memecahkan Soal Maksimal (FPB)</div>
        <AnimFPB />
      </div>
    </div>
  );
}

function Bab3Detailed() {
  return (
    <div className="space-y-10 pb-8">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row gap-6 items-center md:items-start relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10"><Timer className="w-48 h-48" /></div>
        <div className="z-10 text-center md:text-left">
          <h3 className="font-black text-3xl mb-3 drop-shadow-md">Masterclass: Satuan & Kecepatan</h3>
          <p className="text-amber-50 text-sm sm:text-base leading-relaxed">
            Kelas super lengkap! Tangga Satuan Ajaib, konversi satuan panjang-volume-massa, operasi hitung beda satuan, waktu khusus (windu/lustrum), hingga rumus kecepatan berpapasan!
          </p>
        </div>
      </div>

      {/* SUB-BAB 3.1: Konversi Satuan (Tangga Ajaib) */}
      <div className="border-4 border-amber-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-amber-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📏</span> 3.1 Tangga Satuan Ajaib</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          <b className="text-amber-600">Aturan Emas:</b> Turun tangga = kali 10/100/1000. Naik tangga = bagi 10/100/1000. Tangga ini berlaku untuk satuan panjang, massa, luas, dan volume!
        </p>
        <AnimTanggaSatuan />
        <BedahSoalRuteMRT />
      </div>

      {/* SUB-BAB 3.2: Satuan Volume & Kapasitas */}
      <div className="border-4 border-teal-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-teal-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🧪</span> 3.2 Satuan Volume & Kapasitas</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Ingat: <b className="text-teal-600">1 L = 1.000 ml</b>, <b className="text-teal-600">1 cl = 10 ml</b>, <b className="text-teal-600">1 dl = 100 ml</b>. Soal volume sering muncul dalam bentuk soal cerita obat, air minum, atau bak mandi!
        </p>
        <BedahSoalObatSirup />
      </div>

      {/* SUB-BAB 3.3: Satuan Massa & Berat */}
      <div className="border-4 border-emerald-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-emerald-600 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">⚖️</span> 3.3 Satuan Massa & Berat</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Kunci konversi: <b className="text-emerald-700">1 ton = 1.000 kg</b>, <b className="text-emerald-700">1 kg = 1.000 g</b>, <b className="text-emerald-700">1 hg = 100 g</b>, <b className="text-emerald-700">1 ons = 100 g</b>. Samakan satuan dulu sebelum menjumlahkan!
        </p>
        <BedahSoalSatuanBerat />
        <BedahSoalBeratBayi />
        <BedahSoalOperasiBerat />
      </div>

      {/* SUB-BAB 3.4: Satuan Waktu */}
      <div className="border-4 border-indigo-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-indigo-600 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">⏰</span> 3.4 Satuan Waktu</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Selain jam-menit-detik, hafalkan juga: <b className="text-indigo-600">1 Windu = 8 tahun</b> dan <b className="text-indigo-600">1 Lustrum = 5 tahun</b>. Soal waktu perjalanan sering perlu konversi menit ke jam!
        </p>
        <AnimKonversiWaktu />
        <AnimWaktuKhusus />
        <BedahSoalPerjalananWaktu />
      </div>

      {/* SUB-BAB 3.5: Kecepatan, Jarak & Waktu */}
      <div className="border-4 border-rose-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-rose-600 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🚗</span> 3.5 Kecepatan, Jarak & Waktu</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Rumus segitiga JKW: <b className="text-rose-600">J = K × W</b>, <b className="text-rose-600">K = J ÷ W</b>, <b className="text-rose-600">W = J ÷ K</b>. Untuk soal berpapasan, ingat: kecepatan gabungan = v₁ + v₂!
        </p>
        <AnimSegitigaJKW />
        <BedahSoalKecepatanMobil />
        <BedahSoalKecepatanPapasan />
      </div>
    </div>
  );
}


function Bab4Detailed() {
  return (
    <div className="space-y-10 pb-8">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row gap-6 items-center md:items-start relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10"><span className="text-[10rem]">📐</span></div>
        <div className="z-10 text-center md:text-left">
          <h3 className="font-black text-3xl mb-3 drop-shadow-md">Masterclass: Geometri Bangun!</h3>
          <p className="text-emerald-50 text-sm sm:text-base leading-relaxed">
            Menyingkap sifat-sifat ajaib segitiga, membongkar teka-teki sudut pelurus, trik cepat menghitung jumlah ubin lantai, hingga menguasai rahasia volume gabungan bangun ruang!
          </p>
        </div>
      </div>

      {/* SUB-BAB 4.1: Keluarga Segitiga */}
      <div className="border-4 border-emerald-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-emerald-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🔺</span> 4.1 Sifat-Sifat Segitiga</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Setiap segitiga punya <b className="text-emerald-600">SIDIQ JARI</b> sendiri! Ada yang simetris sempurna, ada yang siku, ada juga yang bebas tanpa aturan. Mari kita selidiki!
        </p>
        <AnimSegitiga />
        <BedahSoalSegitigaSembarang />
      </div>

      {/* SUB-BAB 4.2: Jajar Genjang & Sudut */}
      <div className="border-4 border-indigo-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-indigo-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🔷</span> 4.2 Bangun Datar & Hubungan Sudut</div>
        <AnimJajarGenjang />
        <BedahSoalSudut />
      </div>

      {/* SUB-BAB 4.3: Luas Permukaan & Aplikasinya */}
      <div className="border-4 border-amber-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-amber-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🎉</span> 4.3 Penerapan Luas Permukaan</div>
        <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
          Dunia nyata penuh dengan <b>Luas Permukaan</b>! Dari menghitung kaleng cat untuk dinding ruang tamu, sampai menghitung berapa dus ubin untuk menutupi lantai aula.
        </p>
        <div className="space-y-6">
          <AnimLuasPermukaan />
          <AnimCatDinding />
          <BedahSoalUbin />
        </div>
      </div>

      {/* SUB-BAB 4.4: Bangun Ruang & Volume */}
      <div className="border-4 border-blue-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-blue-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🎉</span> 4.4 Volume Gabungan Bangun Ruang</div>
        <div className="space-y-6">
          <AnimBangunRuang />
          <BedahSoalVolumeGabungan />
        </div>
      </div>
    </div>
  );
}

function BedahSoalEsTehJeruk() {
  const [step, setStep] = useState(0);
  return (
    <div className="bg-gradient-to-br from-indigo-900 to-violet-900 p-4 sm:p-6 rounded-3xl border-4 border-indigo-500 shadow-xl w-full mt-8 text-white">
      <div className="flex items-center gap-3 mb-4 border-b-2 border-indigo-700/50 pb-4">
        <span className="text-3xl animate-bounce">🍹</span>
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
        </div>
      </div>
      
      <div className="grid sm:grid-cols-2 gap-4">
        <button onClick={() => setStep(1)} className={`p-4 rounded-xl text-left border-l-4 transition-all ${step >= 1 ? 'bg-indigo-800/80 border-blue-400 shadow-md' : 'bg-black/30 border-slate-600 hover:bg-slate-800'}`}>
           <span className="font-bold text-blue-300">🧊 Cara 1: Hitung Satu per Satu</span>
           {step >= 1 && (
             <ul className="mt-2 text-xs text-indigo-100 space-y-1 animate-popup-fast">
               <li>Es Teh: 40% x 120 = <b>48 anak</b></li>
               <li>Es Jeruk: 30% x 120 = <b>36 anak</b></li>
               <li>Selisih: 48 - 36 = <b className="text-yellow-400 text-base">12 anak</b></li>
             </ul>
           )}
        </button>
        <button onClick={() => setStep(s => step >= 1 ? 2 : s)} className={`p-4 rounded-xl text-left border-l-4 transition-all ${step >= 2 ? 'bg-indigo-800/80 border-emerald-400 shadow-md' : step >= 1 ? 'bg-black/30 border-slate-600 hover:bg-slate-800' : 'opacity-50 cursor-not-allowed bg-black/20'}`}>
           <span className="font-bold text-emerald-300">⚡ Cara 2: Trik Super Cepat!</span>
           {step >= 2 && (
             <div className="mt-2 text-xs text-indigo-100 space-y-1 animate-popup-fast">
               <p>Hitung selisih <b>Persennya</b> dulu!</p>
               <p className="bg-black/40 p-1 rounded font-mono">40% - 30% = <b>10%</b></p>
               <p className="mt-1">Lalu kalikan total: 10% x 120 = <b className="text-yellow-400 text-base">12 anak</b></p>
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



function AnimStatistikaMendalam() {
  const [tab, setTab] = useState('median');
  const [step, setStep] = useState(0);
  const [isEven, setIsEven] = useState(true);
  
  const rawDataGanjil = [80, 70, 90, 80, 100]; 
  const rawDataGenap = [80, 70, 90, 100, 70, 70]; 
  
  const rawData = isEven ? rawDataGenap : rawDataGanjil;
  const sortedData = [...rawData].sort((a,b) => a-b); 

  useEffect(() => {
    setStep(0);
  }, [tab, isEven]);

  return (
    <div className="bg-slate-50 p-4 sm:p-6 rounded-3xl border-2 border-slate-200 shadow-sm w-full mt-4">
      <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center justify-between bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
         <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
            <button onClick={() => setIsEven(false)} className={`flex-1 sm:w-32 py-2 px-3 rounded-lg text-sm font-bold transition-all ${!isEven ? 'bg-sky-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'}`}>5 Anak (Ganjil)</button>
            <button onClick={() => setIsEven(true)} className={`flex-1 sm:w-32 py-2 px-3 rounded-lg text-sm font-bold transition-all ${isEven ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'}`}>6 Anak (Genap)</button>
         </div>
         <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button onClick={() => setTab('modus')} className={`flex-1 sm:flex-none py-2 px-4 rounded-xl font-black transition-all ${tab === 'modus' ? 'bg-pink-500 text-white shadow-lg scale-105' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}>👑 Modus</button>
            <button onClick={() => setTab('median')} className={`flex-1 sm:flex-none py-2 px-4 rounded-xl font-black transition-all ${tab === 'median' ? 'bg-purple-500 text-white shadow-lg scale-105' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}>📍 Median</button>
            <button onClick={() => setTab('mean')} className={`flex-1 sm:flex-none py-2 px-4 rounded-xl font-black transition-all ${tab === 'mean' ? 'bg-emerald-500 text-white shadow-lg scale-105' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}>⚖️ Mean</button>
         </div>
      </div>

      <div className="bg-white border-4 border-slate-200 rounded-2xl p-6 min-h-[300px] flex flex-col items-center">
         <p className="text-slate-500 font-bold mb-4">Diketahui Nilai Ulangan {isEven ? '6' : '5'} Anak:</p>
         <div className="flex flex-wrap justify-center gap-3 mb-8">
            {rawData.map((n, i) => (
              <div key={i} className="w-12 h-12 bg-slate-100 border-2 border-slate-300 rounded-lg flex items-center justify-center font-black text-slate-700 text-lg shadow-sm">
                {n}
              </div>
            ))}
         </div>

         {tab === 'modus' && (
           <div className="w-full animate-popup-fast flex flex-col items-center">
             <div className="bg-pink-100 text-pink-800 px-4 py-2 rounded-lg font-bold mb-6 text-center border-2 border-pink-200 w-full max-w-lg">
               Modus adalah "Nilai yang Paling Sering Muncul!"
             </div>
             {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-pink-500 text-white px-6 py-3 rounded-xl font-black">Cari Modusnya!</button>}
             {step >= 1 && !isEven && (
               <div className="flex flex-wrap justify-center gap-4 sm:gap-8 animate-pop w-full max-w-md">
                 <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">70</div><span className="text-xs font-bold text-slate-500">1 kali</span></div>
                 <div className="flex flex-col items-center gap-2 relative"><div className="flex gap-1"><div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">80</div><div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">80</div></div><span className="text-xs font-bold text-pink-600">2 kali</span><div className="absolute -top-6 text-2xl animate-bounce">👑</div></div>
                 <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">90</div><span className="text-xs font-bold text-slate-500">1 kali</span></div>
                 <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">100</div><span className="text-xs font-bold text-slate-500">1 kali</span></div>
               </div>
             )}
             {step >= 1 && isEven && (
               <div className="flex flex-wrap justify-center gap-4 sm:gap-8 animate-pop w-full max-w-md">
                 <div className="flex flex-col items-center gap-2 relative"><div className="flex gap-1"><div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">70</div><div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">70</div><div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)]">70</div></div><span className="text-xs font-bold text-pink-600">3 kali</span><div className="absolute -top-6 text-2xl animate-bounce">👑</div></div>
                 <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">80</div><span className="text-xs font-bold text-slate-500">1 kali</span></div>
                 <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">90</div><span className="text-xs font-bold text-slate-500">1 kali</span></div>
                 <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 bg-slate-400 text-white flex items-center justify-center rounded font-bold">100</div><span className="text-xs font-bold text-slate-500">1 kali</span></div>
               </div>
             )}
             {step >= 1 && (
               <p className="mt-8 font-black text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200 text-center">
                 Karena angka {!isEven ? '80' : '70'} muncul paling banyak ({!isEven ? '2' : '3'} kali), maka Modusnya adalah {!isEven ? '80' : '70'}.
               </p>
             )}
           </div>
         )}

         {tab === 'median' && (
           <div className="w-full animate-popup-fast flex flex-col items-center">
             <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-bold mb-6 text-center border-2 border-purple-200 w-full max-w-lg">
               Median adalah "Nilai Tengah (setelah diurutkan)!"
             </div>
             {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-purple-500 text-white px-6 py-3 rounded-xl font-black">1. Urutkan dari Terkecil</button>}
             {step >= 1 && (
               <div className="flex flex-col items-center w-full animate-pop">
                 <p className="text-xs font-bold text-purple-600 mb-2">Telah diurutkan dari terkecil:</p>
                 <div className="flex flex-wrap justify-center gap-3 mb-6 relative">
                    {sortedData.map((n, i) => {
                      const isMiddleOdd = !isEven && i === 2;
                      const isMiddleEven = isEven && (i === 2 || i === 3);
                      const highlight = step >= 2 && (isMiddleOdd || isMiddleEven);
                      return (
                        <div key={i} className={`w-12 h-12 rounded-lg flex items-center justify-center font-black text-lg transition-all duration-1000 ${highlight ? 'bg-purple-500 text-white scale-110 shadow-xl' : step >= 2 ? 'bg-slate-200 text-slate-400 opacity-50' : 'bg-purple-100 text-purple-900 border-2 border-purple-300'}`}>
                          {n}
                        </div>
                      )
                    })}
                    {step >= 2 && !isEven && <div className="absolute top-14 left-[50%] -translate-x-[50%] animate-bounce text-2xl">📍</div>}
                    {step >= 2 && isEven && (
                       <div className="absolute top-14 w-full flex justify-center gap-12">
                         <div className="animate-bounce text-2xl">📍</div>
                         <div className="animate-bounce text-2xl delay-100">📍</div>
                       </div>
                    )}
                 </div>
               </div>
             )}
             {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-amber-500 text-white px-6 py-3 rounded-xl font-black animate-pop mt-2">2. Temukan Titik Tengah</button>}
             {step >= 2 && (
               <div className="mt-4 font-black text-purple-700 bg-purple-50 p-4 rounded-xl border border-purple-200 text-center animate-pop max-w-sm">
                 {!isEven ? (
                    <p>Karena total datanya <b>GANJIL (5)</b>, titik tengahnya pasti tersisa tepat <b>1 angka</b> saja.<br/>Maka Median = <span className="bg-purple-200 px-2 py-0.5 rounded text-xl ml-1">80</span>.</p>
                 ) : (
                    <div className="flex flex-col items-center">
                       <p className="mb-3 text-sm">Karena total datanya <b>GENAP (6)</b>, titik tengahnya terjepit di antara <b>2 angka</b>.<br/>Maka jumlahkan <b>keduanya</b> lalu dibagi 2!</p>
                       <div className="flex items-center justify-center gap-2 sm:gap-3 text-base sm:text-lg bg-white px-2 sm:px-4 py-2 rounded-xl shadow-sm border border-purple-100 w-full flex-wrap">
                          <span>(</span>
                          <span className="bg-purple-500 text-white px-2 py-1 rounded">70</span>
                          <span className="text-slate-400">+</span>
                          <span className="bg-purple-500 text-white px-2 py-1 rounded">80</span>
                          <span>)</span>
                          <span className="text-slate-400 text-base sm:text-2xl mt-1">÷</span>
                          <span className="bg-slate-200 text-slate-700 px-3 py-1 rounded">2</span>
                          <span className="text-slate-400">=</span>
                          <span className="text-purple-600 text-2xl font-black bg-purple-100 px-2 rounded">75</span>
                       </div>
                    </div>
                 )}
               </div>
             )}
           </div>
         )}

         {tab === 'mean' && (
           <div className="w-full animate-popup-fast flex flex-col items-center">
             <div className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg font-bold mb-6 text-center border-2 border-emerald-200 w-full max-w-lg">
               Mean (Rata-Rata) = Total Jumlah Nilai ÷ Total Banyak Anak
             </div>
             {step === 0 && <button onClick={() => setStep(1)} className="btn-3d bg-emerald-500 text-white px-6 py-3 rounded-xl font-black">1. Jumlahkan Semua Nilainya</button>}
             
             {step >= 1 && (
               <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 w-full max-w-md animate-pop flex flex-col items-center">
                 <div className="text-emerald-800 font-black font-mono text-base sm:text-lg mb-2">
                   {rawData.join(' + ')}
                 </div>
                 <div className="border-b-4 border-emerald-300 w-full mb-2"></div>
                 <div className="text-emerald-700 font-bold mb-4 text-center">Total Nilai Gabungan = <br/><span className="bg-emerald-200 px-3 py-1 rounded text-2xl mt-1 inline-block">{!isEven ? '420' : '480'}</span></div>
                 
                 {step === 1 && <button onClick={() => setStep(2)} className="btn-3d bg-teal-500 text-white px-6 py-2 rounded-xl font-black w-full mt-2">2. Bagi Rata ke {isEven ? '6' : '5'} Anak</button>}
                 
                 {step >= 2 && (
                   <div className="animate-pop text-center mt-4 w-full">
                     <p className="text-slate-500 text-sm mb-2">Membagi rata total nilai ke {isEven ? '6' : '5'} anak:</p>
                     <p className="text-3xl font-black text-emerald-600 bg-white px-4 sm:px-6 py-3 rounded-xl border-2 border-emerald-200 shadow-inner flex flex-wrap justify-center items-center gap-3 w-full">
                       {!isEven ? '420 ÷ 5' : '480 ÷ 6'} <span className="text-slate-300">=</span> <span className="underline decoration-4 underline-offset-4">{!isEven ? '84' : '80'}</span>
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
function Bab5Detailed() {
  return (
    <div className="space-y-10 pb-8">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-500 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row gap-6 items-center md:items-start relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10"><span className="text-[10rem]">📊</span></div>
        <div className="z-10 text-center md:text-left">
          <h3 className="font-black text-3xl mb-3 drop-shadow-md">Masterclass: Pengolahan Data!</h3>
          <p className="text-rose-50 text-sm sm:text-base leading-relaxed">
            Menjadi detektif data! Mari kita rapikan data acak ke dalam Tabel, membaca rahasia Diagram Batang & Lingkaran, mencari selisih hitungan diagram, dan memecahkan misteri Rata-Rata (Mean).
          </p>
        </div>
      </div>

      <div className="border-4 border-rose-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-rose-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📋</span> 5.1 Tabel & Frekuensi Data</div>
        <AnimTabelFrekuensi />
      </div>

      <div className="border-4 border-amber-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-amber-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📈</span> 5.2 Diagram Batang & Selisih</div>
        <AnimDiagramBatang />
      </div>

      <div className="border-4 border-indigo-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-indigo-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🍕</span> 5.3 Diagram Lingkaran (Persen)</div>
        <AnimDiagramLingkaran />
        <BedahSoalEsTehJeruk />
      </div>

      <div className="border-4 border-emerald-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-emerald-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">⚖️</span> 5.4 Misteri Rata-Rata (Mean)</div>
        <AnimRataRata />
      </div>

      <div className="border-4 border-sky-200 rounded-3xl p-5 sm:p-8 relative mt-12 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-sky-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🎓</span> 5.5 Modus, Median, & Mean Mendalam</div>
        <AnimStatistikaMendalam />
      </div>
    </div>
  );
}

// --- PEMBUNGKUS MENU BELAJAR ---
function LearningView({ setView }) {
  const [activeBab, setActiveBab] = useState(null);

// ==========================================
// --- ANIMASI BAB 6 (ENSIKLOPEDIA GEOMETRI) ---
// ==========================================

function AnimEnsiklopediaGeometri() {
  const [tab, setTab] = useState('2d'); // 2d, 3d, sudut
  const [activeShape, setActiveShape] = useState(null);

  const data2D = [
    { id: 'persegi', name: 'Persegi', luas: 's × s', keliling: '4 × s', sifat: ['Semua 4 sisi sama panjang', 'Keempat sudut siku-siku (90°)', 'Memiliki 4 simetri lipat & putar'], icon: '⬜' },
    { id: 'persegipanjang', name: 'Persegi Panjang', luas: 'p × l', keliling: '2 × (p + l)', sifat: ['Sisi berhadapan sejajar saling sama panjang', 'Keempat sudut siku-siku (90°)', 'Memiliki 2 simetri lipat'], icon: '▭' },
    { id: 'segitiga', name: 'Segitiga', luas: '½ × a × t', keliling: 'a + b + c', sifat: ['Jumlah ketiga sudut selalu 180°', 'Punya 3 titik sudut dan 3 sisi'], icon: '△' },
    { id: 'jajargenjang', name: 'Jajar Genjang', luas: 'a × t', keliling: '2 × (a + b)', sifat: ['Sisi yang berhadapan sama panjang & sejajar', 'Sudut berhadapan sama besar', 'Tidak punya simetri lipat'], icon: '▱' },
    { id: 'trapesium', name: 'Trapesium', luas: '½ × (a + b) × t', keliling: 'Sisi 1 + 2 + 3 + 4', sifat: ['Punya tepat sepasang sisi yang sejajar', 'Bentuk bisa sama kaki atau siku-siku'], icon: '⏢' },
    { id: 'belahketupat', name: 'Belah Ketupat', luas: '½ × d1 × d2', keliling: '4 × s', sifat: ['Semua 4 sisi sama panjang', 'Sudut yang berhadapan sama besar', 'Kedua diagonal berpotongan tegak lurus'], icon: '◇' },
    { id: 'layanglayang', name: 'Layang-Layang', luas: '½ × d1 × d2', keliling: '2 × (a + b)', sifat: ['Punya 2 pasang sisi pendek dan panjang', 'Sepasang sudut berhadapan sama besar', 'Diagonalnya saling tegak lurus'], icon: '🪀' },
    { id: 'lingkaran', name: 'Lingkaran', luas: 'π × r × r', keliling: '2 × π × r atau π × d', sifat: ['Tidak punya titik sudut', 'Jarak pusat ke tepi selalu sama (Jari-jari)', 'Punya simetri lipat & putar tak terhingga'], icon: '◯' },
  ];

  const data3D = [
    { id: 'kubus', name: 'Kubus', volume: 's × s × s', luas: '6 × s²', jaring: true, sifat: ['Punya 6 sisi berbentuk persegi yang SAMA BESAR', 'Punya 12 rusuk sama panjang', 'Punya 8 titik sudut'], icon: '🧊' },
    { id: 'balok', name: 'Balok', volume: 'p × l × t', luas: '2 × (pl + pt + lt)', jaring: true, sifat: ['Punya 6 sisi persegi panjang', 'Punya 12 rusuk (4p, 4l, 4t)', 'Punya 8 titik sudut'], icon: '🧱' },
    { id: 'tabung', name: 'Tabung', volume: 'π × r² × t', luas: '2 × π × r × (r + t)', jaring: false, sifat: ['Alas dan Atap berbentuk Lingkaran kongruen', 'Punya 2 rusuk lengkung, nol titik sudut', 'Punya sisi dinding yang melekung (Selimut)'], icon: '🛢️' },
    { id: 'kerucut', name: 'Kerucut', volume: '⅓ × π × r² × t', luas: 'π × r × (r + s)', jaring: false, sifat: ['Alas bentuk lingkaran', 'Punya 1 titik sudut (Puncak)', 'Punya 1 rusuk lengkung'], icon: '🍦' },
    { id: 'prisma', name: 'Prisma Segitiga', volume: 'Luas Alas × t', luas: '(2 × L.alas) + (K.alas × t)', jaring: false, sifat: ['Alas dan Atap berbentuk Segitiga', 'Punya 5 sisi, 9 rusuk, 6 titik sudut'], icon: '⛺' },
    { id: 'limas', name: 'Limas Segiempat', volume: '⅓ × Luas Alas × t', luas: 'L.alas + Luas Selimut', jaring: false, sifat: ['Alas Segiempat', 'Titik puncak menyatukan 4 sisi tegak segitiga', 'Punya 5 sisi, 8 rusuk, 5 titik sudut'], icon: '🏔️' },
    { id: 'bola', name: 'Bola', volume: '⁴/₃ × π × r³', luas: '4 × π × r²', jaring: false, sifat: ['Bulat utuh, hanya punya 1 sisi lengkung tertutup', 'TIDAK punya titik sudut maupun rusuk'], icon: '⚽' },
  ];

  const dataSudut = [
    { id: 'lancip', name: 'Sudut Lancip', rentang: '0° hingga 89°', desc: 'Sangat tajam, mirip moncong burung pelatuk atau ujung potongan pizza. Nilainya di bawah 90 derajat!', icon: '📐', color: 'orange' },
    { id: 'siku', name: 'Sudut Siku-Siku', rentang: 'Tepat 90°', desc: 'Tegak lurus sempurna, sering digambarkan kotak persegi di pojokannya. Seperti huruf L tegak.', icon: '📏', color: 'rose' },
    { id: 'tumpul', name: 'Sudut Tumpul', rentang: '91° hingga 179°', desc: 'Melebar dan santai. Mirip mulut buaya saat menguap lebar, atau kursi malas yang direbahkan.', icon: '💺', color: 'fuchsia' },
    { id: 'lurus', name: 'Sudut Lurus', rentang: 'Tepat 180°', desc: 'Datar sepenuhnya, seperti penggaris rata atau garis lurus jembatan merentang.', icon: '➖', color: 'sky' },
    { id: 'refleks', name: 'Sudut Refleks', rentang: '181° hingga 359°', desc: 'Sudut yang bungkuk terbalik ke belakang! Mengelilingi lebih dari setengah area putaran.', icon: '🔄', color: 'emerald' },
    { id: 'penuh', name: 'Sudut 1 Putaran Penuh', rentang: 'Tepat 360°', desc: 'Satu putaran penuh hingga balik ke titik awal, seperti roda sepeda ban bulat (O).', icon: '🎡', color: 'blue' }
  ];

  const toggleTab = (t) => { setTab(t); setActiveShape(null); };

  const currentDataset = tab === '2d' ? data2D : tab === '3d' ? data3D : dataSudut;

  const renderJaringJaring = (type) => {
    if (type === 'kubus' || type === 'balok') {
      const bColor = type === 'kubus' ? 'bg-amber-300' : 'bg-emerald-300';
      const w = type === 'kubus' ? 'w-8 h-8' : 'w-12 h-6';
      return (
        <div className="flex flex-col items-center justify-center p-4 bg-slate-100 rounded-xl mt-4 border-2 border-slate-200 border-dashed animate-pop">
           <h4 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-3">Simulasi Jaring-Jaring</h4>
           <div className="grid grid-cols-4 gap-1">
              <div></div>
              <div className={"border-2 border-slate-600 rounded-sm "+w+" "+bColor}></div>
              <div></div>
              <div></div>

              <div className={"border-2 border-slate-600 rounded-sm "+w+" "+bColor}></div>
              <div className={"border-2 border-slate-600 rounded-sm "+w+" bg-white"}></div>
              <div className={"border-2 border-slate-600 rounded-sm "+w+" "+bColor}></div>
              <div className={"border-2 border-slate-600 rounded-sm "+w+" "+bColor}></div>

              <div></div>
              <div className={"border-2 border-slate-600 rounded-sm "+w+" "+bColor}></div>
              <div></div>
              <div></div>
           </div>
        </div>
      )
    }
    return null;
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border-4 border-indigo-100 animate-pop">
      <div className="flex bg-slate-100 p-1 rounded-2xl mb-6 overflow-x-auto min-w-max md:min-w-0">
        <button onClick={()=>toggleTab('2d')} className={`flex-1 p-3 font-bold rounded-xl whitespace-nowrap ${tab==='2d' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'} transition-all text-sm sm:text-base`}>Dataran 2D</button>
        <button onClick={()=>toggleTab('3d')} className={`flex-1 p-3 font-bold rounded-xl whitespace-nowrap ${tab==='3d' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'} transition-all text-sm sm:text-base`}>Ruangan 3D</button>
        <button onClick={()=>toggleTab('sudut')} className={`flex-1 p-3 font-bold rounded-xl whitespace-nowrap ${tab==='sudut' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'} transition-all text-sm sm:text-base`}>Klinik Sudut</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {currentDataset.map((item) => (
          <button 
             key={item.id} 
             onClick={() => setActiveShape(activeShape?.id === item.id ? null : item)}
             className={`btn-3d flex flex-col items-center justify-center p-3 sm:p-5 rounded-2xl border-4 transition-all ${activeShape?.id === item.id ? 'bg-indigo-50 border-indigo-500 shadow-[0_4px_0_0_#6366f1] scale-[1.03]' : 'bg-white border-slate-100 hover:border-indigo-200 shadow-[0_4px_0_0_#f1f5f9]'}`}
          >
             <span className="text-3xl sm:text-4xl mb-2 filter drop-shadow-sm">{item.icon}</span>
             <span className="font-black text-slate-700 text-xs sm:text-sm text-center leading-tight whitespace-pre-wrap">{item.name}</span>
          </button>
        ))}
      </div>

      {activeShape && tab !== 'sudut' && (
        <div className="bg-indigo-50 p-5 rounded-2xl border-2 border-indigo-200 animate-pop mt-2 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10 text-[6rem] pointer-events-none -mt-4">{activeShape.icon}</div>
           <h3 className="text-2xl font-black text-indigo-900 mb-4">{activeShape.name}</h3>
           
           <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm flex flex-col justify-center">
                 <div className="bg-amber-100 text-amber-800 font-bold px-3 py-1 rounded-md mb-2 inline-block text-xs uppercase tracking-wider">{tab==='2d' ? 'Luas Bangun' : 'Sifat Khas:'}</div>
                 {tab === '2d' ? (
                   <div className="text-3xl font-black text-slate-800 drop-shadow-sm font-mono">{activeShape.luas}</div>
                 ) : (
                   <ul className="space-y-1 mt-1 text-sm text-slate-700">
                     {activeShape.sifat.map((s,i)=><li key={i} className="flex gap-2 items-start"><span className="text-indigo-500 font-bold min-w-[12px]">•</span> <span>{s}</span></li>)}
                   </ul>
                 )}
              </div>

              <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm flex flex-col justify-center">
                 <div className="bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-md mb-2 inline-block text-xs uppercase tracking-wider">{tab==='2d' ? 'Keliling Luar' : 'Rumus:'}</div>
                 {tab === '2d' ? (
                   <div className="text-3xl font-black text-slate-800 drop-shadow-sm font-mono">{activeShape.keliling}</div>
                 ) : (
                   <div className="space-y-3">
                     <div className="flex gap-2 items-center"><span className="text-xs bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded-md min-w-[70px] text-center">Volume</span> <span className="text-lg font-black font-mono text-slate-800">{activeShape.volume}</span></div>
                     <div className="flex gap-2 items-center"><span className="text-xs bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded-md min-w-[70px] text-center">Permukaan</span> <span className="text-lg font-black font-mono text-slate-800">{activeShape.luas}</span></div>
                   </div>
                 )}
              </div>
           </div>

           {tab === '2d' && (
             <div className="mt-4 bg-white p-4 rounded-xl border border-indigo-100 shadow-sm">
                 <div className="bg-indigo-100 text-indigo-800 font-bold px-3 py-1 rounded-md inline-block text-xs uppercase tracking-wider mb-2">Sifat Khas Geometris:</div>
                 <ul className="space-y-1 text-sm text-slate-700 mt-1">
                   {activeShape.sifat.map((s,i)=><li key={i} className="flex gap-2 items-start"><span className="text-indigo-500 font-bold min-w-[12px]">•</span> <span>{s}</span></li>)}
                 </ul>
             </div>
           )}

           {activeShape.jaring && renderJaringJaring(activeShape.id)}
        </div>
      )}

      {activeShape && tab === 'sudut' && (
        <div className={`bg-${activeShape.color}-50 p-5 rounded-2xl border-2 border-${activeShape.color}-200 animate-pop mt-2 relative overflow-hidden`}>
           <div className="absolute top-0 right-0 p-4 opacity-10 text-[6rem] pointer-events-none -mt-4">{activeShape.icon}</div>
           <div className="flex gap-4 items-center mb-4">
             <div className={`w-14 h-14 bg-${activeShape.color}-500 text-white flex items-center justify-center rounded-2xl text-3xl shadow-lg relative z-10`}>{activeShape.icon}</div>
             <div className="z-10">
               <h3 className={`text-2xl font-black text-${activeShape.color}-900`}>{activeShape.name}</h3>
               <div className={`inline-block bg-${activeShape.color}-200 text-${activeShape.color}-900 font-black px-3 py-1 rounded-lg text-sm drop-shadow-sm mt-1 mb-1`}>{activeShape.rentang}</div>
             </div>
           </div>
           
           <p className={`text-${activeShape.color}-800 font-medium leading-relaxed bg-white/50 p-4 rounded-xl`}>{activeShape.desc}</p>

           <div className="mt-4 h-2 rounded-full overflow-hidden flex bg-slate-200">
             <div className={`bg-${activeShape.color}-500 transition-all duration-1000`} style={{width: activeShape.id === 'siku' ? '25%' : activeShape.id === 'lurus' ? '50%' : activeShape.id==='penuh'?'100%':activeShape.id==='lancip'?'15%':activeShape.id==='tumpul'?'35%':'75%'}}></div>
           </div>
           <div className="text-right text-[10px] text-slate-400 font-bold uppercase mt-1">Rentang Rotasi 360°</div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// --- KOMPONEN BAB 6 (ENSIKLOPEDIA RUMUS) ---
// ==========================================

function FormulaCard({ icon, title, formula, color = 'indigo', children }) {
  const [isOpen, setIsOpen] = useState(false);
  const colorMap = {
    indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', title: 'text-indigo-800', formula: 'bg-indigo-100 text-indigo-900 border-indigo-300', icon: 'bg-indigo-500' },
    emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', title: 'text-emerald-800', formula: 'bg-emerald-100 text-emerald-900 border-emerald-300', icon: 'bg-emerald-500' },
    rose: { bg: 'bg-rose-50', border: 'border-rose-200', title: 'text-rose-800', formula: 'bg-rose-100 text-rose-900 border-rose-300', icon: 'bg-rose-500' },
    amber: { bg: 'bg-amber-50', border: 'border-amber-200', title: 'text-amber-800', formula: 'bg-amber-100 text-amber-900 border-amber-300', icon: 'bg-amber-500' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-200', title: 'text-blue-800', formula: 'bg-blue-100 text-blue-900 border-blue-300', icon: 'bg-blue-500' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-200', title: 'text-purple-800', formula: 'bg-purple-100 text-purple-900 border-purple-300', icon: 'bg-purple-500' },
    teal: { bg: 'bg-teal-50', border: 'border-teal-200', title: 'text-teal-800', formula: 'bg-teal-100 text-teal-900 border-teal-300', icon: 'bg-teal-500' },
    sky: { bg: 'bg-sky-50', border: 'border-sky-200', title: 'text-sky-800', formula: 'bg-sky-100 text-sky-900 border-sky-300', icon: 'bg-sky-500' },
    orange: { bg: 'bg-orange-50', border: 'border-orange-200', title: 'text-orange-800', formula: 'bg-orange-100 text-orange-900 border-orange-300', icon: 'bg-orange-500' },
    fuchsia: { bg: 'bg-fuchsia-50', border: 'border-fuchsia-200', title: 'text-fuchsia-800', formula: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300', icon: 'bg-fuchsia-500' },
  };
  const c = colorMap[color] || colorMap.indigo;
  return (
    <div className={`${c.bg} border-2 ${c.border} rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all`}>
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center gap-3 p-4 text-left group">
        <div className={`${c.icon} w-12 h-12 rounded-xl flex items-center justify-center text-white text-2xl shadow-md shrink-0 group-hover:scale-110 transition-transform`}>{icon}</div>
        <div className="flex-1 min-w-0">
          <h4 className={`font-black text-base sm:text-lg ${c.title}`}>{title}</h4>
          <div className={`font-mono font-black text-lg sm:text-xl mt-1 ${c.formula} inline-block px-3 py-1 rounded-lg border-2`}>{formula}</div>
        </div>
        <div className={`text-2xl transition-transform ${isOpen ? 'rotate-180' : ''}`}>▼</div>
      </button>
      {isOpen && (
        <div className="px-4 pb-4 animate-popup-fast">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-inner">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

function RumusKonversiSatuan() {
  const [activeTab, setActiveTab] = useState('panjang');
  
  const satuan = {
    panjang: {
      title: '📏 Panjang',
      tangga: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
      aturan: 'Turun 1 anak tangga = × 10. Naik 1 anak tangga = ÷ 10.',
      contoh: [
        { dari: '5 km', ke: '5.000 m', cara: '5 × 1.000 (turun 3 tangga)' },
        { dari: '250 cm', ke: '2,5 m', cara: '250 ÷ 100 (naik 2 tangga)' },
        { dari: '3.500 mm', ke: '3,5 m', cara: '3.500 ÷ 1.000 (naik 3 tangga)' }
      ]
    },
    massa: {
      title: '⚖️ Massa',
      tangga: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'],
      aturan: 'Berlaku sama seperti panjang. Ekstra: 1 ton = 1.000 kg, 1 kuintal = 100 kg, 1 ons = 100 g.',
      contoh: [
        { dari: '3 ton + 1.200 kg', ke: '4.200 kg', cara: '3.000 + 1.200 = 4.200 kg' },
        { dari: '5 kg - 2.500 g', ke: '2.500 g', cara: '5.000 g - 2.500 g = 2.500 g' },
        { dari: '750 g', ke: '7,5 ons atau 0,75 kg', cara: '750 ÷ 100 = 7,5 ons' }
      ]
    },
    volume: {
      title: '🧪 Volume',
      tangga: ['kl', 'hl', 'dal', 'l', 'dl', 'cl', 'ml'],
      aturan: 'Berlaku sama juga untuk liter! Ingat: 1 L = 1.000 ml = 1.000 cc.',
      contoh: [
        { dari: '2,5 L', ke: '2.500 ml', cara: '2,5 × 1.000 (turun 3 tangga)' },
        { dari: '500 ml', ke: '0,5 L', cara: '500 ÷ 1.000 (naik 3 tangga)' },
        { dari: '3 dl + 500 ml', ke: '800 ml', cara: '300 ml + 500 ml = 800 ml' }
      ]
    },
    waktu: {
      title: '⏰ Waktu',
      tangga: null,
      aturan: 'Waktu tidak pakai tangga! Hafalkan hubungan berikut:',
      contoh: [
        { dari: '1 abad', ke: '100 tahun', cara: '' },
        { dari: '1 windu', ke: '8 tahun', cara: '' },
        { dari: '1 lustrum', ke: '5 tahun', cara: '' },
        { dari: '1 tahun', ke: '12 bulan = 365 hari', cara: '' },
        { dari: '1 hari', ke: '24 jam', cara: '' },
        { dari: '1 jam', ke: '60 menit = 3.600 detik', cara: '' },
        { dari: '1 menit', ke: '60 detik', cara: '' }
      ]
    }
  };

  const active = satuan[activeTab];

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border-4 border-amber-100 animate-pop">
      <div className="flex flex-wrap gap-2 mb-6">
        {Object.entries(satuan).map(([key, val]) => (
          <button key={key} onClick={() => setActiveTab(key)} className={`btn-3d px-4 py-2 rounded-xl font-black text-sm transition-all ${activeTab === key ? 'bg-amber-500 text-white shadow-[0_4px_0_0_#d97706]' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
            {val.title}
          </button>
        ))}
      </div>

      {active.tangga && (
        <div className="flex flex-col items-center mb-6 bg-gradient-to-b from-amber-50 to-white p-4 rounded-2xl border-2 border-amber-200">
          <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-3">Tangga Satuan</p>
          <div className="flex flex-col items-center gap-1 w-full max-w-xs">
            {active.tangga.map((s, i) => (
              <div key={s} className={`flex items-center justify-center font-black text-lg py-2 rounded-xl border-2 transition-all hover:scale-105 ${i === 3 ? 'bg-amber-500 text-white border-amber-600 shadow-lg w-full' : 'bg-white text-slate-700 border-slate-200 shadow-sm'}`} style={{ width: `${100 - i * 5}%` }}>
                {s}
                {i === 3 && <span className="ml-2 text-xs bg-white text-amber-600 px-2 rounded-full">Dasar</span>}
              </div>
            ))}
          </div>
          <div className="flex justify-between w-full max-w-xs mt-3 text-xs font-bold">
            <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded">⬆ Naik = ÷ 10</span>
            <span className="text-rose-600 bg-rose-50 px-2 py-1 rounded">⬇ Turun = × 10</span>
          </div>
        </div>
      )}

      <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 mb-4 text-sm font-bold text-amber-800">
        💡 {active.aturan}
      </div>

      <div className="space-y-2">
        {active.contoh.map((c, i) => (
          <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-sm">
            <span className="font-black text-slate-700 bg-slate-100 px-3 py-1 rounded-lg min-w-[100px]">{c.dari}</span>
            <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 hidden sm:block" />
            <span className="font-black text-amber-700 bg-amber-100 px-3 py-1 rounded-lg">{c.ke}</span>
            {c.cara && <span className="text-slate-500 text-xs ml-auto">({c.cara})</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function RumusKecepatan() {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border-4 border-rose-100 animate-pop">
      <div className="bg-gradient-to-br from-rose-500 to-pink-600 p-6 rounded-2xl text-white text-center mb-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 text-[8rem] flex items-center justify-center">🚗</div>
        <h4 className="font-black text-2xl mb-2 relative z-10">Segitiga Ajaib JKW</h4>
        <p className="text-rose-100 text-sm relative z-10">Jarak = Kecepatan × Waktu</p>
        <div className="mt-6 relative z-10 bg-white/20 backdrop-blur-sm p-6 rounded-2xl border-2 border-white/30">
          <div className="flex flex-col items-center">
            <div className="bg-white text-rose-600 font-black text-2xl px-8 py-3 rounded-xl shadow-lg border-4 border-rose-200 mb-4">J</div>
            <div className="w-0 h-0 border-l-[80px] border-r-[80px] border-b-[6px] border-l-transparent border-r-transparent border-b-white/50 mb-2"></div>
            <div className="flex gap-8">
              <div className="bg-white text-emerald-600 font-black text-2xl px-6 py-3 rounded-xl shadow-lg border-4 border-emerald-200">K</div>
              <div className="text-4xl font-black text-white flex items-center">×</div>
              <div className="bg-white text-blue-600 font-black text-2xl px-6 py-3 rounded-xl shadow-lg border-4 border-blue-200">W</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-rose-50 border-2 border-rose-200 p-4 rounded-2xl text-center">
          <div className="text-xs font-bold text-rose-400 uppercase tracking-widest mb-2">Cari Jarak</div>
          <div className="font-black text-2xl text-rose-800 font-mono">J = K × W</div>
          <p className="text-xs text-rose-600 mt-2">Kecepatan dikali Waktu</p>
        </div>
        <div className="bg-emerald-50 border-2 border-emerald-200 p-4 rounded-2xl text-center">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">Cari Kecepatan</div>
          <div className="font-black text-2xl text-emerald-800 font-mono">K = J ÷ W</div>
          <p className="text-xs text-emerald-600 mt-2">Jarak dibagi Waktu</p>
        </div>
        <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded-2xl text-center">
          <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Cari Waktu</div>
          <div className="font-black text-2xl text-blue-800 font-mono">W = J ÷ K</div>
          <p className="text-xs text-blue-600 mt-2">Jarak dibagi Kecepatan</p>
        </div>
      </div>

      <div className="bg-slate-800 p-5 rounded-2xl text-white">
        <h5 className="font-black text-amber-400 mb-3 flex items-center gap-2"><span className="text-xl">🏎️</span> Rumus Spesial: Berpapasan & Menyusul</h5>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-600">
            <div className="text-rose-300 font-black text-sm mb-2">🔄 Berpapasan (berlawanan arah)</div>
            <div className="font-mono text-lg font-black">K_gab = K₁ + K₂</div>
            <p className="text-slate-400 text-xs mt-2">Waktu bertemu = J ÷ (K₁ + K₂)</p>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-600">
            <div className="text-emerald-300 font-black text-sm mb-2">➡️ Menyusul (searah)</div>
            <div className="font-mono text-lg font-black">K_gab = K₁ - K₂</div>
            <p className="text-slate-400 text-xs mt-2">Waktu menyusul = J ÷ (K₁ - K₂)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function RumusSkala() {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border-4 border-purple-100 animate-pop">
      <div className="bg-gradient-to-br from-purple-500 to-fuchsia-500 p-6 rounded-2xl text-white text-center mb-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 text-[8rem] flex items-center justify-center">🗺️</div>
        <h4 className="font-black text-2xl mb-2 relative z-10">Rumus Skala</h4>
        <p className="text-purple-100 text-sm relative z-10">Memperbesar dan Memperkecil peta & denah</p>
      </div>
      
      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-purple-50 border-2 border-purple-200 p-4 rounded-2xl text-center">
          <div className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-2">Skala</div>
          <div className="font-black text-lg text-purple-800 font-mono">Skala = JP ÷ JS</div>
          <p className="text-xs text-purple-600 mt-2">Jarak Peta ÷ Jarak Sebenarnya</p>
        </div>
        <div className="bg-fuchsia-50 border-2 border-fuchsia-200 p-4 rounded-2xl text-center">
          <div className="text-xs font-bold text-fuchsia-400 uppercase tracking-widest mb-2">Jarak Sebenarnya</div>
          <div className="font-black text-lg text-fuchsia-800 font-mono">JS = JP ÷ Skala</div>
          <p className="text-xs text-fuchsia-600 mt-2">Jarak pada Peta ÷ Skala</p>
        </div>
        <div className="bg-violet-50 border-2 border-violet-200 p-4 rounded-2xl text-center">
          <div className="text-xs font-bold text-violet-400 uppercase tracking-widest mb-2">Jarak Peta</div>
          <div className="font-black text-lg text-violet-800 font-mono">JP = JS × Skala</div>
          <p className="text-xs text-violet-600 mt-2">Jarak Sebenarnya × Skala</p>
        </div>
      </div>

      <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 text-sm text-purple-800">
        <p className="font-bold mb-2">📌 Contoh Cepat:</p>
        <p>Skala peta 1 : 200.000. Jarak A–B di peta = 5 cm.</p>
        <p className="mt-1">JS = 5 × 200.000 = 1.000.000 cm = <span className="font-black text-purple-900 bg-white px-2 rounded">10 km</span></p>
      </div>
    </div>
  );
}

function RumusDataStatistika() {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border-4 border-sky-100 animate-pop">
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-pink-50 border-2 border-pink-200 p-5 rounded-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">👑</span>
            <h5 className="font-black text-pink-800 text-lg">Modus</h5>
          </div>
          <div className="bg-white p-3 rounded-xl border border-pink-100 font-mono font-black text-pink-900 text-center text-xl mb-2">
            Nilai Paling Sering Muncul
          </div>
          <p className="text-xs text-pink-600">Hitung frekuensi kemunculan tiap data, yang paling banyak = Modus!</p>
        </div>
        <div className="bg-purple-50 border-2 border-purple-200 p-5 rounded-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">📍</span>
            <h5 className="font-black text-purple-800 text-lg">Median</h5>
          </div>
          <div className="bg-white p-3 rounded-xl border border-purple-100 font-mono font-black text-purple-900 text-center text-lg mb-2">
            Nilai Tengah (setelah urut)
          </div>
          <div className="text-xs text-purple-600 space-y-1">
            <p><b>Data Ganjil:</b> Ambil data ke-(n+1)/2</p>
            <p><b>Data Genap:</b> Rata-rata 2 data tengah</p>
          </div>
        </div>
        <div className="bg-emerald-50 border-2 border-emerald-200 p-5 rounded-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">⚖️</span>
            <h5 className="font-black text-emerald-800 text-lg">Mean (Rata-rata)</h5>
          </div>
          <div className="bg-white p-3 rounded-xl border border-emerald-100 font-mono font-black text-emerald-900 text-center text-lg mb-2">
            Total Nilai ÷ Banyak Data
          </div>
          <p className="text-xs text-emerald-600">Jumlahkan semua, lalu bagi dengan berapa banyak data!</p>
        </div>
      </div>

      <div className="bg-slate-800 p-5 rounded-2xl text-white">
        <h5 className="font-black text-yellow-400 mb-3 flex items-center gap-2"><span className="text-xl">🍕</span> Diagram Lingkaran</h5>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-600">
            <div className="text-sky-300 font-black text-sm mb-2">Cari Jumlah dari Persen</div>
            <div className="font-mono text-lg font-black">Jumlah = Persen × Total</div>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-600">
            <div className="text-amber-300 font-black text-sm mb-2">Cari Persen dari Jumlah</div>
            <div className="font-mono text-lg font-black">Persen = (Jumlah ÷ Total) × 100%</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RumusPecahanKonversi() {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border-4 border-blue-100 animate-pop">
      <div className="space-y-4">
        <div className="bg-sky-50 border-2 border-sky-200 p-5 rounded-2xl">
          <h5 className="font-black text-sky-800 text-lg mb-3 flex items-center gap-2"><span className="text-xl">🔄</span> Konversi Pecahan, Desimal & Persen</h5>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-sky-100 text-center shadow-sm">
              <div className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-1">Pecahan → Desimal</div>
              <div className="font-mono font-black text-sky-900">Pembilang ÷ Penyebut</div>
              <p className="text-[10px] text-sky-600 mt-1">3/4 = 3 ÷ 4 = 0,75</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-sky-100 text-center shadow-sm">
              <div className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-1">Desimal → Persen</div>
              <div className="font-mono font-black text-sky-900">Desimal × 100%</div>
              <p className="text-[10px] text-sky-600 mt-1">0,75 × 100% = 75%</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-sky-100 text-center shadow-sm">
              <div className="text-xs font-bold text-sky-400 uppercase tracking-widest mb-1">Persen → Pecahan</div>
              <div className="font-mono font-black text-sky-900">Angka / 100 lalu sederhanakan</div>
              <p className="text-[10px] text-sky-600 mt-1">75% = 75/100 = 3/4</p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border-2 border-amber-200 p-5 rounded-2xl">
          <h5 className="font-black text-amber-800 text-lg mb-3 flex items-center gap-2"><span className="text-xl">🎯</span> KPK & FPB</h5>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm">
              <div className="font-black text-blue-700 mb-2">KPK (Si Rakus 🏃)</div>
              <p className="text-sm text-slate-600 mb-2">Ambil <b>SEMUA</b> faktor prima, pilih pangkat <b>TERBESAR</b></p>
              <div className="bg-blue-50 p-2 rounded-lg text-xs text-blue-800">
                <b>Kata kunci soal:</b> "tiap", "setiap", "bersama-sama", "jadwal"
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm">
              <div className="font-black text-purple-700 mb-2">FPB (Si Pemilih 📦)</div>
              <p className="text-sm text-slate-600 mb-2">Hanya faktor prima yang <b>ADA DI SEMUA</b>, pilih pangkat <b>TERKECIL</b></p>
              <div className="bg-purple-50 p-2 rounded-lg text-xs text-purple-800">
                <b>Kata kunci soal:</b> "dibagi sama banyak", "paling banyak", "maksimal"
              </div>
            </div>
          </div>
        </div>

        <div className="bg-emerald-50 border-2 border-emerald-200 p-5 rounded-2xl">
          <h5 className="font-black text-emerald-800 text-lg mb-3 flex items-center gap-2"><span className="text-xl">⚔️</span> Operasi Hitung Campuran (KABATAKU)</h5>
          <div className="bg-white p-4 rounded-xl border border-emerald-100">
            <p className="text-sm text-slate-700 mb-3 font-bold">Urutan Pengerjaan:</p>
            <div className="flex flex-wrap gap-2 items-center justify-center font-black">
              <span className="bg-rose-100 text-rose-800 px-3 py-2 rounded-xl border-2 border-rose-300 text-sm">① Kurung ()</span>
              <span className="text-slate-300">→</span>
              <span className="bg-amber-100 text-amber-800 px-3 py-2 rounded-xl border-2 border-amber-300 text-sm">② Pangkat</span>
              <span className="text-slate-300">→</span>
              <span className="bg-blue-100 text-blue-800 px-3 py-2 rounded-xl border-2 border-blue-300 text-sm">③ × dan ÷</span>
              <span className="text-slate-300">→</span>
              <span className="bg-emerald-100 text-emerald-800 px-3 py-2 rounded-xl border-2 border-emerald-300 text-sm">④ + dan −</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-3 text-center">Perkalian & Pembagian dikerjakan <b>duluan</b> sebelum Penjumlahan & Pengurangan!</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bab6Detailed() {
  const [activeTab, setActiveTab] = useState('2d');

  const tabs = [
    { id: '2d', label: '📐 Bangun Datar', shortLabel: '2D', color: 'emerald' },
    { id: '3d', label: '🧊 Bangun Ruang', shortLabel: '3D', color: 'blue' },
    { id: 'sudut', label: '📏 Sudut', shortLabel: 'Sudut', color: 'violet' },
    { id: 'satuan', label: '📏 Satuan', shortLabel: 'Satuan', color: 'amber' },
    { id: 'pecahan', label: '🍕 Pecahan & KPK', shortLabel: 'Pecahan', color: 'sky' },
    { id: 'kecepatan', label: '🚗 Kecepatan', shortLabel: 'Kecepatan', color: 'rose' },
    { id: 'skala', label: '🗺️ Skala', shortLabel: 'Skala', color: 'purple' },
    { id: 'data', label: '📊 Data', shortLabel: 'Data', color: 'teal' },
    { id: 'cheat', label: '⚡ Ringkasan', shortLabel: 'Ringkasan', color: 'slate' },
  ];

  const tabColors = {
    emerald: { active: 'bg-emerald-500 text-white shadow-[0_4px_0_0_#047857]', inactive: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200' },
    blue: { active: 'bg-blue-500 text-white shadow-[0_4px_0_0_#1d4ed8]', inactive: 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200' },
    violet: { active: 'bg-violet-500 text-white shadow-[0_4px_0_0_#5b21b6]', inactive: 'bg-violet-50 text-violet-700 hover:bg-violet-100 border border-violet-200' },
    amber: { active: 'bg-amber-500 text-white shadow-[0_4px_0_0_#b45309]', inactive: 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200' },
    sky: { active: 'bg-sky-500 text-white shadow-[0_4px_0_0_#0369a1]', inactive: 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200' },
    rose: { active: 'bg-rose-500 text-white shadow-[0_4px_0_0_#be123c]', inactive: 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200' },
    purple: { active: 'bg-purple-500 text-white shadow-[0_4px_0_0_#7e22ce]', inactive: 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200' },
    teal: { active: 'bg-teal-500 text-white shadow-[0_4px_0_0_#0f766e]', inactive: 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200' },
    slate: { active: 'bg-slate-700 text-white shadow-[0_4px_0_0_#1e293b]', inactive: 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200' },
  };

  return (
    <div className="space-y-6 pb-8">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10"><span className="text-[10rem]">📚</span></div>
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent"></div>
        <div className="z-10 relative text-center md:text-left">
          <h3 className="font-black text-2xl sm:text-3xl mb-2 drop-shadow-md">📚 Ensiklopedia Rumus Lengkap!</h3>
          <p className="text-indigo-100 text-sm leading-relaxed">
            Pilih topik di bawah untuk melihat rumus, sifat, gambar & contoh soal!
          </p>
        </div>
      </div>

      {/* TAB BAR */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 p-2 shadow-sm sticky top-0 z-20">
        <div className="flex flex-wrap gap-1.5 justify-center">
          {tabs.map(tab => {
            const colors = tabColors[tab.color];
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-xl font-black text-xs sm:text-sm transition-all ${isActive ? colors.active : colors.inactive}`}
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="animate-pop">
        {activeTab === '2d' && (
          <div>
            {/* 6.2 RUMUS BANGUN DATAR 2D */}
      <div className="border-4 border-emerald-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-emerald-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📐</span> 6.2 Semua Rumus Bangun Datar (2D)</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          Klik setiap kartu untuk melihat <b className="text-emerald-600">gambar bentuk</b>, <b className="text-emerald-600">arti setiap huruf</b>, dan <b className="text-emerald-600">contoh soal</b>!
        </p>
        <div className="space-y-3">

          {/* ===== PERSEGI ===== */}
          <FormulaCard icon="⬜" title="Persegi" formula="L = s × s | K = 4 × s" color="indigo">
            <div className="space-y-4">
              {/* GAMBAR + KETERANGAN */}
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-indigo-50 p-4 rounded-2xl border-2 border-indigo-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 140 140" width="140" height="140">
                    <rect x="20" y="20" width="100" height="100" fill="#e0e7ff" stroke="#6366f1" strokeWidth="3" rx="2"/>
                    {/* Label s atas */}
                    <line x1="20" y1="12" x2="120" y2="12" stroke="#6366f1" strokeWidth="1.5" markerStart="url(#arrowL)" markerEnd="url(#arrowR)"/>
                    <rect x="50" y="3" width="40" height="18" rx="9" fill="#6366f1"/>
                    <text x="70" y="16" textAnchor="middle" fill="white" fontWeight="900" fontSize="12">s</text>
                    {/* Label s kanan */}
                    <line x1="128" y1="20" x2="128" y2="120" stroke="#6366f1" strokeWidth="1.5"/>
                    <rect x="122" y="55" width="18" height="18" rx="9" fill="#6366f1"/>
                    <text x="131" y="68" textAnchor="middle" fill="white" fontWeight="900" fontSize="12">s</text>
                    {/* Tanda sudut siku-siku */}
                    <rect x="20" y="20" width="14" height="14" fill="none" stroke="#818cf8" strokeWidth="1.5"/>
                    <rect x="106" y="20" width="14" height="14" fill="none" stroke="#818cf8" strokeWidth="1.5"/>
                    <rect x="20" y="106" width="14" height="14" fill="none" stroke="#818cf8" strokeWidth="1.5"/>
                    <rect x="106" y="106" width="14" height="14" fill="none" stroke="#818cf8" strokeWidth="1.5"/>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-indigo-800 mb-2 flex items-center gap-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-indigo-100 px-3 py-2 rounded-xl border border-indigo-200">
                      <span className="bg-indigo-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">s</span>
                      <div><span className="font-black text-indigo-800">sisi</span> <span className="text-slate-500 text-xs">— panjang sisi persegi (semua sisi sama!)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">L</span>
                      <div><span className="font-black text-amber-800">Luas</span> <span className="text-slate-500 text-xs">— isi bagian dalam bangun (satuan cm²)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200">
                      <span className="bg-emerald-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">K</span>
                      <div><span className="font-black text-emerald-800">Keliling</span> <span className="text-slate-500 text-xs">— panjang garis tepi luar (satuan cm)</span></div>
                    </div>
                  </div>
                </div>
              </div>
              {/* SIFAT */}
              <div><span className="font-bold text-indigo-700">Sifat-Sifat:</span>
                <ul className="list-disc pl-5 text-sm text-slate-600 mt-1 space-y-1">
                  <li>Semua 4 sisi <b>sama panjang</b></li>
                  <li>Keempat sudut <b>siku-siku (90°)</b> — ditandai kotak kecil di pojok</li>
                  <li>Memiliki <b>4 simetri lipat</b> dan <b>4 simetri putar</b></li>
                  <li>Kedua diagonal sama panjang dan <b>berpotongan tegak lurus</b></li>
                </ul>
              </div>
              {/* CONTOH */}
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200">
                <span className="font-bold text-indigo-700 text-sm">📝 Contoh Soal:</span>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">Sebuah persegi punya sisi <b>s = 8 cm</b>.</p>
                <div className="mt-2 grid sm:grid-cols-2 gap-2">
                  <div className="bg-white p-3 rounded-lg border border-indigo-100 text-center">
                    <div className="text-xs text-indigo-400 font-bold">LUAS</div>
                    <div className="font-mono font-black text-indigo-900">L = 8 × 8 = <span className="text-emerald-600 text-lg">64 cm²</span></div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-indigo-100 text-center">
                    <div className="text-xs text-indigo-400 font-bold">KELILING</div>
                    <div className="font-mono font-black text-indigo-900">K = 4 × 8 = <span className="text-emerald-600 text-lg">32 cm</span></div>
                  </div>
                </div>
              </div>
            </div>
          </FormulaCard>

          {/* ===== PERSEGI PANJANG ===== */}
          <FormulaCard icon="▭" title="Persegi Panjang" formula="L = p × l | K = 2(p + l)" color="blue">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 180 130" width="180" height="130">
                    <rect x="20" y="25" width="140" height="80" fill="#dbeafe" stroke="#3b82f6" strokeWidth="3" rx="2"/>
                    {/* p atas */}
                    <line x1="20" y1="15" x2="160" y2="15" stroke="#3b82f6" strokeWidth="1.5"/>
                    <rect x="65" y="5" width="50" height="18" rx="9" fill="#3b82f6"/>
                    <text x="90" y="18" textAnchor="middle" fill="white" fontWeight="900" fontSize="12">p (panjang)</text>
                    {/* l kanan */}
                    <line x1="168" y1="25" x2="168" y2="105" stroke="#f59e0b" strokeWidth="1.5"/>
                    <rect x="162" y="50" width="18" height="18" rx="9" fill="#f59e0b"/>
                    <text x="171" y="63" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">l</text>
                    {/* Sudut siku-siku */}
                    <rect x="20" y="25" width="12" height="12" fill="none" stroke="#93c5fd" strokeWidth="1.5"/>
                    <rect x="148" y="25" width="12" height="12" fill="none" stroke="#93c5fd" strokeWidth="1.5"/>
                    {/* Label dimensi bawah */}
                    <text x="90" y="120" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="bold">l = lebar (sisi pendek)</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-blue-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">p</span>
                      <div><span className="font-black text-blue-800">panjang</span> <span className="text-slate-500 text-xs">— sisi yang lebih panjang (horizontal)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">l</span>
                      <div><span className="font-black text-amber-800">lebar</span> <span className="text-slate-500 text-xs">— sisi yang lebih pendek (vertikal)</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div><span className="font-bold text-blue-700">Sifat-Sifat:</span>
                <ul className="list-disc pl-5 text-sm text-slate-600 mt-1 space-y-1">
                  <li>Sisi berhadapan <b>sejajar dan sama panjang</b></li>
                  <li>Keempat sudut <b>siku-siku (90°)</b></li>
                  <li>Memiliki <b>2 simetri lipat</b></li>
                </ul>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                <span className="font-bold text-blue-700 text-sm">📝 Contoh Soal:</span>
                <p className="text-sm text-slate-700 mt-2">p = 12 cm, l = 5 cm.</p>
                <div className="mt-2 grid sm:grid-cols-2 gap-2">
                  <div className="bg-white p-3 rounded-lg border text-center"><div className="text-xs text-blue-400 font-bold">LUAS</div><div className="font-mono font-black text-blue-900">12 × 5 = <span className="text-emerald-600 text-lg">60 cm²</span></div></div>
                  <div className="bg-white p-3 rounded-lg border text-center"><div className="text-xs text-blue-400 font-bold">KELILING</div><div className="font-mono font-black text-blue-900">2(12+5) = <span className="text-emerald-600 text-lg">34 cm</span></div></div>
                </div>
              </div>
            </div>
          </FormulaCard>

          {/* ===== SEGITIGA ===== */}
          <FormulaCard icon="△" title="Segitiga (Lengkap)" formula="L = ½ × a × t | K = a + b + c" color="emerald">
            <div className="space-y-6">
              {/* GAMBAR UMUM */}
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-emerald-50 p-4 rounded-2xl border-2 border-emerald-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 160 140" width="160" height="140">
                    <polygon points="80,15 20,115 140,115" fill="#d1fae5" stroke="#10b981" strokeWidth="3"/>
                    {/* Garis tinggi (t) */}
                    <line x1="80" y1="15" x2="80" y2="115" stroke="#ef4444" strokeWidth="2" strokeDasharray="6,3"/>
                    <rect x="74" y="101" width="12" height="12" fill="none" stroke="#ef4444" strokeWidth="1.5"/>
                    {/* Label t */}
                    <rect x="83" y="55" width="14" height="18" rx="7" fill="#ef4444"/>
                    <text x="90" y="68" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                    {/* Label a (alas) */}
                    <line x1="20" y1="125" x2="140" y2="125" stroke="#10b981" strokeWidth="1.5"/>
                    <rect x="55" y="120" width="50" height="16" rx="8" fill="#10b981"/>
                    <text x="80" y="132" textAnchor="middle" fill="white" fontWeight="900" fontSize="10">a (alas)</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-emerald-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200">
                      <span className="bg-emerald-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">a</span>
                      <div><span className="font-black text-emerald-800">alas</span> <span className="text-slate-500 text-xs">— sisi paling bawah segitiga</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-rose-800">tinggi</span> <span className="text-slate-500 text-xs">— tegak lurus dari alas ke puncak (garis putus-putus)</span></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* JENIS-JENIS SEGITIGA */}
              <div>
                <div className="text-emerald-800 font-black mb-3 border-b-2 border-emerald-100 pb-2">Jenis-Jenis Segitiga & Sifatnya:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Siku-Siku */}
                  <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm relative overflow-hidden transition-all hover:border-blue-300">
                    <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg shadow-sm">SIKU-SIKU</div>
                    <div className="font-bold text-blue-700 mb-2 flex items-center gap-2">📐 Siku-Siku</div>
                    <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1 mb-3">
                      <li>Memiliki 1 sudut tegak lurus (90°)</li>
                      <li>Berlaku <b className="text-blue-600">Teorema Pythagoras</b>:<br/> <code className="bg-slate-100 text-blue-700 px-1 rounded">c² = a² + b²</code> (c = sisi miring)</li>
                    </ul>
                    <div className="bg-blue-50 p-2 rounded text-xs border border-blue-100 font-mono text-center">L = ½ × alas × tinggi</div>
                  </div>

                  {/* Sama Kaki */}
                  <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm relative overflow-hidden transition-all hover:border-amber-300">
                    <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg shadow-sm">SAMA KAKI</div>
                    <div className="font-bold text-amber-700 mb-2 flex items-center gap-2">⛺ Sama Kaki</div>
                    <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                      <li>Memiliki <b>2 sisi</b> yang sama panjang</li>
                      <li>Memiliki <b>2 sudut</b> alas yang sama besar</li>
                      <li>Memiliki tepat 1 simetri lipat</li>
                    </ul>
                  </div>

                  {/* Sama Sisi */}
                  <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm relative overflow-hidden transition-all hover:border-emerald-300">
                    <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg shadow-sm">SAMA SISI</div>
                    <div className="font-bold text-emerald-700 mb-2 flex items-center gap-2">🔺 Sama Sisi</div>
                    <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                      <li><b>Ketiga sisinya</b> sama panjang</li>
                      <li><b>Ketiga sudutnya</b> sama besar (selalu 60°)</li>
                      <li>Memiliki 3 simetri lipat & 3 simetri putar</li>
                    </ul>
                  </div>

                  {/* Sembarang */}
                  <div className="bg-white p-4 rounded-xl border-2 border-slate-200 shadow-sm relative overflow-hidden transition-all hover:border-purple-300">
                    <div className="absolute top-0 right-0 bg-purple-500 text-white text-[10px] font-black px-2 py-1 rounded-bl-lg shadow-sm">SEMBARANG</div>
                    <div className="font-bold text-purple-700 mb-2 flex items-center gap-2">🏔️ Sembarang</div>
                    <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1 mb-3">
                      <li>Semua sisinya <b>berbeda panjang</b></li>
                      <li>Semua sudutnya <b>berbeda besar</b></li>
                      <li>Tidak punya simetri lipat/putar</li>
                    </ul>
                    <div className="bg-purple-50 p-2 rounded border border-purple-100 flex flex-col items-center">
                      <div className="font-bold text-purple-800 text-[10px] mb-1">Rumus Heron (Jika tinggi tidak diketahui):</div>
                      <div className="font-mono text-xs text-purple-900 bg-white px-2 py-1 rounded border border-purple-200 shadow-sm w-full text-center">
                        <div className="border-b border-purple-200 pb-1 mb-1">s = ½ × (a+b+c)</div>
                        <div>L = √[s(s-a)(s-b)(s-c)]</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                <span className="font-bold text-emerald-700 text-sm">📝 Contoh Soal (Mencari Sisi Miring Siku-siku):</span>
                <p className="text-sm text-slate-700 mt-2">Sebuah segitiga siku-siku memiliki alas <b>3 cm</b> dan tinggi <b>4 cm</b>. Berapa sisi miringnya?</p>
                <div className="mt-3 bg-white p-3 border border-emerald-100 rounded-lg text-sm text-slate-700 font-mono flex flex-col gap-1">
                  <div>c² = a² + b²</div>
                  <div>c² = 3² + 4²</div>
                  <div>c² = 9 + 16 = 25</div>
                  <div>c = √25 = <b className="text-emerald-700 text-lg">5 cm</b></div>
                </div>
              </div>
            </div>
          </FormulaCard>

          {/* ===== JAJAR GENJANG ===== */}
          <FormulaCard icon="▱" title="Jajar Genjang" formula="L = a × t | K = 2(a + b)" color="amber">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-amber-50 p-4 rounded-2xl border-2 border-amber-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 170 120" width="170" height="120">
                    <polygon points="45,15 155,15 125,95 15,95" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3"/>
                    {/* tinggi */}
                    <line x1="45" y1="15" x2="45" y2="95" stroke="#ef4444" strokeWidth="2" strokeDasharray="6,3"/>
                    <rect x="39" y="81" width="12" height="12" fill="none" stroke="#ef4444" strokeWidth="1.5"/>
                    <rect x="48" y="45" width="14" height="18" rx="7" fill="#ef4444"/>
                    <text x="55" y="58" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                    {/* alas */}
                    <line x1="15" y1="105" x2="125" y2="105" stroke="#f59e0b" strokeWidth="1.5"/>
                    <rect x="45" y="100" width="50" height="16" rx="8" fill="#f59e0b"/>
                    <text x="70" y="112" textAnchor="middle" fill="white" fontWeight="900" fontSize="10">a (alas)</text>
                    {/* sisi miring b */}
                    <rect x="0" y="45" width="14" height="18" rx="7" fill="#8b5cf6"/>
                    <text x="7" y="58" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">b</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-amber-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">a</span>
                      <div><span className="font-black text-amber-800">alas</span> <span className="text-slate-500 text-xs">— sisi bawah (yang mendatar)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-purple-100 px-3 py-2 rounded-xl border border-purple-200">
                      <span className="bg-purple-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">b</span>
                      <div><span className="font-black text-purple-800">sisi miring</span> <span className="text-slate-500 text-xs">— sisi samping yang miring</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-rose-800">tinggi</span> <span className="text-slate-500 text-xs">— garis tegak lurus dari atas ke bawah</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div><span className="font-bold text-amber-700">Sifat:</span> Sisi berhadapan sama panjang & sejajar. Sudut berhadapan sama besar. <b>Tidak punya simetri lipat.</b></div>
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                <span className="font-bold text-amber-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">a = 15 cm, t = 8 cm. L = 15 × 8 = <b className="text-amber-700 text-lg">120 cm²</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== TRAPESIUM ===== */}
          <FormulaCard icon="⏢" title="Trapesium" formula="L = ½ × (a + b) × t" color="rose">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-rose-50 p-4 rounded-2xl border-2 border-rose-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 170 130" width="170" height="130">
                    <polygon points="50,20 120,20 150,100 20,100" fill="#ffe4e6" stroke="#f43f5e" strokeWidth="3"/>
                    {/* a (atas) */}
                    <line x1="50" y1="12" x2="120" y2="12" stroke="#8b5cf6" strokeWidth="1.5"/>
                    <rect x="65" y="2" width="40" height="16" rx="8" fill="#8b5cf6"/>
                    <text x="85" y="14" textAnchor="middle" fill="white" fontWeight="900" fontSize="10">a (atas)</text>
                    {/* b (bawah) */}
                    <line x1="20" y1="112" x2="150" y2="112" stroke="#f43f5e" strokeWidth="1.5"/>
                    <rect x="55" y="106" width="60" height="16" rx="8" fill="#f43f5e"/>
                    <text x="85" y="118" textAnchor="middle" fill="white" fontWeight="900" fontSize="10">b (bawah)</text>
                    {/* tinggi */}
                    <line x1="85" y1="20" x2="85" y2="100" stroke="#3b82f6" strokeWidth="2" strokeDasharray="6,3"/>
                    <rect x="76" y="20" width="12" height="12" fill="none" stroke="#3b82f6" strokeWidth="1.5"/>
                    <rect x="88" y="50" width="14" height="18" rx="7" fill="#3b82f6"/>
                    <text x="95" y="63" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-rose-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-purple-100 px-3 py-2 rounded-xl border border-purple-200">
                      <span className="bg-purple-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">a</span>
                      <div><span className="font-black text-purple-800">sisi sejajar atas</span> <span className="text-slate-500 text-xs">— sisi atas yang pendek</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">b</span>
                      <div><span className="font-black text-rose-800">sisi sejajar bawah</span> <span className="text-slate-500 text-xs">— sisi bawah yang panjang</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-blue-800">tinggi</span> <span className="text-slate-500 text-xs">— jarak tegak lurus antara sisi atas dan bawah</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-200">
                <span className="font-bold text-rose-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">a = 6 cm, b = 10 cm, t = 5 cm. L = ½ × (6+10) × 5 = ½ × 80 = <b className="text-rose-700 text-lg">40 cm²</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== BELAH KETUPAT ===== */}
          <FormulaCard icon="◇" title="Belah Ketupat" formula="L = ½ × d1 × d2 | K = 4 × s" color="purple">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-purple-50 p-4 rounded-2xl border-2 border-purple-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 140 160" width="140" height="160">
                    <polygon points="70,10 130,80 70,150 10,80" fill="#f3e8ff" stroke="#a855f7" strokeWidth="3"/>
                    {/* d1 vertikal */}
                    <line x1="70" y1="10" x2="70" y2="150" stroke="#ef4444" strokeWidth="2" strokeDasharray="5,3"/>
                    <rect x="73" y="70" width="24" height="16" rx="8" fill="#ef4444"/>
                    <text x="85" y="82" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">d1</text>
                    {/* d2 horizontal */}
                    <line x1="10" y1="80" x2="130" y2="80" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,3"/>
                    <rect x="40" y="83" width="24" height="16" rx="8" fill="#3b82f6"/>
                    <text x="52" y="95" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">d2</text>
                    {/* Label s */}
                    <rect x="95" y="35" width="16" height="16" rx="8" fill="#a855f7"/>
                    <text x="103" y="47" textAnchor="middle" fill="white" fontWeight="900" fontSize="10">s</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-purple-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm">d1</span>
                      <div><span className="font-black text-rose-800">diagonal 1</span> <span className="text-slate-500 text-xs">— garis dari sudut atas ke bawah</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm">d2</span>
                      <div><span className="font-black text-blue-800">diagonal 2</span> <span className="text-slate-500 text-xs">— garis dari sudut kiri ke kanan</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-purple-100 px-3 py-2 rounded-xl border border-purple-200">
                      <span className="bg-purple-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">s</span>
                      <div><span className="font-black text-purple-800">sisi</span> <span className="text-slate-500 text-xs">— semua 4 sisi sama panjang</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                <span className="font-bold text-purple-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">d1 = 12 cm, d2 = 8 cm. L = ½ × 12 × 8 = <b className="text-purple-700 text-lg">48 cm²</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== LAYANG-LAYANG ===== */}
          <FormulaCard icon="🪀" title="Layang-Layang" formula="L = ½ × d1 × d2" color="teal">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-teal-50 p-4 rounded-2xl border-2 border-teal-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 140 170" width="140" height="170">
                    <polygon points="70,10 120,60 70,155 20,60" fill="#ccfbf1" stroke="#14b8a6" strokeWidth="3"/>
                    {/* d1 vertikal */}
                    <line x1="70" y1="10" x2="70" y2="155" stroke="#ef4444" strokeWidth="2" strokeDasharray="5,3"/>
                    <rect x="73" y="75" width="24" height="16" rx="8" fill="#ef4444"/>
                    <text x="85" y="87" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">d1</text>
                    {/* d2 horizontal */}
                    <line x1="20" y1="60" x2="120" y2="60" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,3"/>
                    <rect x="38" y="63" width="24" height="16" rx="8" fill="#3b82f6"/>
                    <text x="50" y="75" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">d2</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-teal-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm">d1</span>
                      <div><span className="font-black text-rose-800">diagonal 1 (panjang)</span> <span className="text-slate-500 text-xs">— diagonal yang lebih panjang</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm">d2</span>
                      <div><span className="font-black text-blue-800">diagonal 2 (pendek)</span> <span className="text-slate-500 text-xs">— diagonal yang lebih pendek</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div><span className="font-bold text-teal-700">Sifat:</span> Punya 2 pasang sisi berdekatan sama panjang. Sepasang sudut berhadapan sama besar. <b>1 simetri lipat.</b></div>
              <div className="bg-teal-50 p-4 rounded-xl border border-teal-200">
                <span className="font-bold text-teal-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">d1 = 16 cm, d2 = 10 cm. L = ½ × 16 × 10 = <b className="text-teal-700 text-lg">80 cm²</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== LINGKARAN ===== */}
          <FormulaCard icon="◯" title="Lingkaran" formula="L = π × r × r | K = 2 × π × r" color="sky">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-sky-50 p-4 rounded-2xl border-2 border-sky-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 160 160" width="160" height="160">
                    <circle cx="80" cy="80" r="60" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth="3"/>
                    {/* Titik pusat */}
                    <circle cx="80" cy="80" r="4" fill="#0ea5e9"/>
                    <text x="80" y="75" textAnchor="middle" fill="#0ea5e9" fontWeight="900" fontSize="10">O</text>
                    {/* r (jari-jari) */}
                    <line x1="80" y1="80" x2="140" y2="80" stroke="#ef4444" strokeWidth="2.5"/>
                    <rect x="100" y="68" width="14" height="16" rx="8" fill="#ef4444"/>
                    <text x="107" y="80" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">r</text>
                    {/* d (diameter) */}
                    <line x1="20" y1="80" x2="140" y2="80" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="4,3"/>
                    <rect x="25" y="83" width="14" height="16" rx="8" fill="#8b5cf6"/>
                    <text x="32" y="95" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">d</text>
                    {/* Keliling arrow hint */}
                    <path d="M 80 20 A 60 60 0 0 1 136 60" stroke="#f59e0b" strokeWidth="2" fill="none" markerEnd="url(#arrowK)"/>
                    <text x="120" y="30" fill="#f59e0b" fontWeight="900" fontSize="9">keliling</text>
                    <defs><marker id="arrowK" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b"/></marker></defs>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-sky-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">r</span>
                      <div><span className="font-black text-rose-800">jari-jari (radius)</span> <span className="text-slate-500 text-xs">— jarak dari titik pusat O ke tepi lingkaran</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-purple-100 px-3 py-2 rounded-xl border border-purple-200">
                      <span className="bg-purple-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">d</span>
                      <div><span className="font-black text-purple-800">diameter</span> <span className="text-slate-500 text-xs">— garis lurus melewati pusat = <b>2 × r</b></span></div>
                    </div>
                  </div>
                  {/* PHI BOX */}
                  <div className="mt-3 bg-gradient-to-r from-amber-100 to-yellow-100 p-4 rounded-xl border-2 border-amber-300 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-amber-500 text-white font-black w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-md">π</span>
                      <div>
                        <span className="font-black text-amber-900 text-lg">π (phi)</span>
                        <span className="text-amber-700 text-sm block">dibaca: <b>"pi"</b></span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="bg-white p-2 rounded-lg text-center border border-amber-200">
                        <div className="text-xs text-amber-500 font-bold">NILAI DESIMAL</div>
                        <div className="font-black text-amber-900 text-xl">3,14</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg text-center border border-amber-200">
                        <div className="text-xs text-amber-500 font-bold">NILAI PECAHAN</div>
                        <div className="font-black text-amber-900 text-xl">22/7</div>
                      </div>
                    </div>
                    <p className="text-xs text-amber-800 mt-2 leading-relaxed"><b>💡 Tips Kapan Pakai:</b> Jika jari-jari <b>kelipatan 7</b> (7, 14, 21...) → pakai <b>22/7</b>. Selainnya → pakai <b>3,14</b>.</p>
                  </div>
                </div>
              </div>
              <div><span className="font-bold text-sky-700">Sifat:</span> Tidak punya titik sudut. Punya simetri lipat & putar <b>tak terhingga</b>. K juga bisa = <b>π × d</b>.</div>
              <div className="bg-sky-50 p-4 rounded-xl border border-sky-200">
                <span className="font-bold text-sky-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">r = 7 cm (kelipatan 7, pakai π = 22/7)</p>
                <div className="mt-2 grid sm:grid-cols-2 gap-2">
                  <div className="bg-white p-3 rounded-lg border text-center"><div className="text-xs text-sky-400 font-bold">LUAS</div><div className="font-mono font-black text-sky-900 text-sm">22/7 × 7 × 7 = <span className="text-emerald-600 text-base">154 cm²</span></div></div>
                  <div className="bg-white p-3 rounded-lg border text-center"><div className="text-xs text-sky-400 font-bold">KELILING</div><div className="font-mono font-black text-sky-900 text-sm">2 × 22/7 × 7 = <span className="text-emerald-600 text-base">44 cm</span></div></div>
                </div>
              </div>
            </div>
          </FormulaCard>
        </div>
      </div>


          </div>
        )}
        {activeTab === '3d' && (
          <div>
            {/* 6.3 RUMUS BANGUN RUANG 3D */}
      <div className="border-4 border-blue-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-blue-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🧊</span> 6.3 Semua Rumus Bangun Ruang (3D)</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          <b className="text-blue-600">Volume (V)</b> = isi ruang dalam bangun (satuan cm³). <b className="text-blue-600">Luas Permukaan (LP)</b> = luas kulit luar bangun (satuan cm²).
        </p>
        <div className="space-y-3">
          
          {/* ===== KUBUS ===== */}
          <FormulaCard icon="🧊" title="Kubus" formula="V = s × s × s | LP = 6 × s²" color="blue">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 160 160" width="160" height="160">
                    {/* Back face */}
                    <rect x="50" y="10" width="80" height="80" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="1.5" opacity="0.5"/>
                    {/* Front face */}
                    <rect x="20" y="40" width="80" height="80" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2.5"/>
                    {/* Connecting lines */}
                    <line x1="20" y1="40" x2="50" y2="10" stroke="#3b82f6" strokeWidth="1.5"/>
                    <line x1="100" y1="40" x2="130" y2="10" stroke="#3b82f6" strokeWidth="1.5"/>
                    <line x1="100" y1="120" x2="130" y2="90" stroke="#3b82f6" strokeWidth="1.5"/>
                    {/* s labels */}
                    <rect x="40" y="126" width="40" height="16" rx="8" fill="#3b82f6"/>
                    <text x="60" y="138" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">s</text>
                    <rect x="103" y="72" width="16" height="16" rx="8" fill="#3b82f6"/>
                    <text x="111" y="84" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">s</text>
                    <rect x="5" y="72" width="16" height="16" rx="8" fill="#3b82f6"/>
                    <text x="13" y="84" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">s</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-blue-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">s</span>
                      <div><span className="font-black text-blue-800">sisi (rusuk)</span> <span className="text-slate-500 text-xs">— semua 12 rusuk sama panjang!</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm">s³</span>
                      <div><span className="font-black text-amber-800">s pangkat 3</span> <span className="text-slate-500 text-xs">— artinya s × s × s</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200">
                      <span className="bg-emerald-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm">s²</span>
                      <div><span className="font-black text-emerald-800">s pangkat 2</span> <span className="text-slate-500 text-xs">— artinya s × s (luas 1 sisi). Dikali 6 karena ada 6 sisi.</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div><span className="font-bold text-blue-700">Sifat:</span> 6 sisi persegi sama besar. 12 rusuk sama panjang. 8 titik sudut.</div>
              {/* JARING-JARING */}
              <div className="bg-slate-100 p-4 rounded-xl border-2 border-dashed border-slate-300">
                <div className="text-sm font-black text-slate-600 mb-2 text-center">🔲 Jaring-Jaring Kubus (6 kotak persegi)</div>
                <div className="flex justify-center">
                  <div className="grid grid-cols-4 gap-[3px]">
                    <div></div><div className="w-10 h-10 bg-blue-300 border-2 border-blue-500 rounded-sm"></div><div></div><div></div>
                    <div className="w-10 h-10 bg-blue-300 border-2 border-blue-500 rounded-sm"></div><div className="w-10 h-10 bg-blue-200 border-2 border-blue-400 rounded-sm flex items-center justify-center text-[10px] font-black text-blue-600">atas</div><div className="w-10 h-10 bg-blue-300 border-2 border-blue-500 rounded-sm"></div><div className="w-10 h-10 bg-blue-300 border-2 border-blue-500 rounded-sm"></div>
                    <div></div><div className="w-10 h-10 bg-blue-300 border-2 border-blue-500 rounded-sm"></div><div></div><div></div>
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                <span className="font-bold text-blue-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">s = 5 cm. V = 5³ = 5×5×5 = <b className="text-blue-700">125 cm³</b>. LP = 6 × 5² = 6×25 = <b className="text-blue-700">150 cm²</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== BALOK ===== */}
          <FormulaCard icon="🧱" title="Balok" formula="V = p × l × t | LP = 2(pl + pt + lt)" color="emerald">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-emerald-50 p-4 rounded-2xl border-2 border-emerald-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 180 150" width="180" height="150">
                    {/* Back face */}
                    <rect x="55" y="10" width="100" height="60" fill="#a7f3d0" stroke="#10b981" strokeWidth="1.5" opacity="0.5"/>
                    {/* Front face */}
                    <rect x="20" y="40" width="100" height="60" fill="#d1fae5" stroke="#10b981" strokeWidth="2.5"/>
                    {/* Connecting */}
                    <line x1="20" y1="40" x2="55" y2="10" stroke="#10b981" strokeWidth="1.5"/>
                    <line x1="120" y1="40" x2="155" y2="10" stroke="#10b981" strokeWidth="1.5"/>
                    <line x1="120" y1="100" x2="155" y2="70" stroke="#10b981" strokeWidth="1.5"/>
                    {/* p (panjang) bawah */}
                    <rect x="40" y="107" width="60" height="16" rx="8" fill="#3b82f6"/>
                    <text x="70" y="119" textAnchor="middle" fill="white" fontWeight="900" fontSize="10">p (panjang)</text>
                    {/* l (lebar) bawah kanan */}
                    <rect x="123" y="90" width="40" height="14" rx="7" fill="#f59e0b"/>
                    <text x="143" y="100" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">l (lebar)</text>
                    {/* t (tinggi) kiri */}
                    <rect x="2" y="60" width="16" height="16" rx="8" fill="#ef4444"/>
                    <text x="10" y="72" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-emerald-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">p</span>
                      <div><span className="font-black text-blue-800">panjang</span> <span className="text-slate-500 text-xs">— rusuk terpanjang (depan-belakang)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">l</span>
                      <div><span className="font-black text-amber-800">lebar</span> <span className="text-slate-500 text-xs">— rusuk samping (kiri-kanan)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-rose-800">tinggi</span> <span className="text-slate-500 text-xs">— rusuk tegak (atas-bawah)</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div><span className="font-bold text-emerald-700">Sifat:</span> 6 sisi persegi panjang. 12 rusuk (4p + 4l + 4t). 8 titik sudut.</div>
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                <span className="font-bold text-emerald-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">p=10, l=5, t=4 cm.</p>
                <div className="mt-2 grid sm:grid-cols-2 gap-2">
                  <div className="bg-white p-3 rounded-lg border text-center"><div className="text-xs text-emerald-400 font-bold">VOLUME</div><div className="font-mono font-black text-sm">10×5×4 = <span className="text-emerald-600 text-lg">200 cm³</span></div></div>
                  <div className="bg-white p-3 rounded-lg border text-center"><div className="text-xs text-emerald-400 font-bold">LUAS PERMUKAAN</div><div className="font-mono font-black text-sm">2(50+40+20) = <span className="text-emerald-600 text-lg">220 cm²</span></div></div>
                </div>
              </div>
            </div>
          </FormulaCard>

          {/* ===== TABUNG ===== */}
          <FormulaCard icon="🛢️" title="Tabung (Silinder)" formula="V = π × r² × t | LP = 2πr(r + t)" color="amber">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-amber-50 p-4 rounded-2xl border-2 border-amber-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 140 170" width="140" height="170">
                    {/* Body */}
                    <rect x="25" y="40" width="90" height="90" fill="#fef3c7" stroke="none"/>
                    <line x1="25" y1="40" x2="25" y2="130" stroke="#f59e0b" strokeWidth="2.5"/>
                    <line x1="115" y1="40" x2="115" y2="130" stroke="#f59e0b" strokeWidth="2.5"/>
                    {/* Top ellipse */}
                    <ellipse cx="70" cy="40" rx="45" ry="15" fill="#fde68a" stroke="#f59e0b" strokeWidth="2.5"/>
                    {/* Bottom ellipse */}
                    <ellipse cx="70" cy="130" rx="45" ry="15" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5"/>
                    {/* r */}
                    <line x1="70" y1="40" x2="115" y2="40" stroke="#ef4444" strokeWidth="2"/>
                    <circle cx="70" cy="40" r="3" fill="#ef4444"/>
                    <rect x="82" y="27" width="14" height="16" rx="8" fill="#ef4444"/>
                    <text x="89" y="39" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">r</text>
                    {/* t */}
                    <line x1="120" y1="40" x2="120" y2="130" stroke="#3b82f6" strokeWidth="2"/>
                    <rect x="123" y="77" width="14" height="16" rx="8" fill="#3b82f6"/>
                    <text x="130" y="89" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-amber-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">r</span>
                      <div><span className="font-black text-rose-800">jari-jari alas</span> <span className="text-slate-500 text-xs">— jarak pusat lingkaran ke tepi</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-blue-800">tinggi tabung</span> <span className="text-slate-500 text-xs">— jarak dari alas ke tutup</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">π</span>
                      <div><span className="font-black text-amber-800">phi = 3,14 atau 22/7</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                <span className="font-bold text-amber-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">r = 7 cm, t = 10 cm. V = 22/7 × 7² × 10 = 22/7 × 49 × 10 = <b className="text-amber-700">1.540 cm³</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== KERUCUT ===== */}
          <FormulaCard icon="🍦" title="Kerucut" formula="V = ⅓ × π × r² × t" color="rose">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-rose-50 p-4 rounded-2xl border-2 border-rose-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 140 170" width="140" height="170">
                    {/* Cone body */}
                    <line x1="70" y1="15" x2="25" y2="130" stroke="#f43f5e" strokeWidth="2.5"/>
                    <line x1="70" y1="15" x2="115" y2="130" stroke="#f43f5e" strokeWidth="2.5"/>
                    <polygon points="70,15 25,130 115,130" fill="#ffe4e6" stroke="none"/>
                    {/* Bottom ellipse */}
                    <ellipse cx="70" cy="130" rx="45" ry="15" fill="#fecdd3" stroke="#f43f5e" strokeWidth="2.5"/>
                    {/* r */}
                    <line x1="70" y1="130" x2="115" y2="130" stroke="#3b82f6" strokeWidth="2"/>
                    <circle cx="70" cy="130" r="3" fill="#3b82f6"/>
                    <rect x="82" y="135" width="14" height="16" rx="8" fill="#3b82f6"/>
                    <text x="89" y="147" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">r</text>
                    {/* t (tinggi) */}
                    <line x1="70" y1="15" x2="70" y2="130" stroke="#10b981" strokeWidth="2" strokeDasharray="5,3"/>
                    <rect x="73" y="65" width="14" height="16" rx="8" fill="#10b981"/>
                    <text x="80" y="77" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                    {/* s (garis pelukis) */}
                    <rect x="35" y="60" width="14" height="16" rx="8" fill="#f43f5e"/>
                    <text x="42" y="72" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">s</text>
                    {/* Puncak */}
                    <circle cx="70" cy="15" r="4" fill="#f43f5e"/>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-rose-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                      <span className="bg-blue-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">r</span>
                      <div><span className="font-black text-blue-800">jari-jari alas</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200">
                      <span className="bg-emerald-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-emerald-800">tinggi</span> <span className="text-slate-500 text-xs">— dari alas ke puncak (garis putus-putus)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">s</span>
                      <div><span className="font-black text-rose-800">garis pelukis</span> <span className="text-slate-500 text-xs">— sisi miring luar kerucut. s² = r² + t²</span></div>
                    </div>
                  </div>
                  <div className="mt-2 bg-rose-100 p-2 rounded-lg text-xs text-rose-800 border border-rose-200 font-bold">💡 Volume kerucut = ⅓ × volume tabung yang sama ukurannya!</div>
                </div>
              </div>
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-200">
                <span className="font-bold text-rose-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">r = 7, t = 24. V = ⅓ × 22/7 × 49 × 24 = <b className="text-rose-700">1.232 cm³</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== LIMAS ===== */}
          <FormulaCard icon="🏔️" title="Limas Segiempat" formula="V = ⅓ × L.alas × t" color="orange">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-orange-50 p-4 rounded-2xl border-2 border-orange-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 150 150" width="150" height="150">
                    {/* Base */}
                    <polygon points="20,110 75,130 130,110 75,85" fill="#fed7aa" stroke="#f97316" strokeWidth="2"/>
                    {/* Edges to top */}
                    <line x1="75" y1="20" x2="20" y2="110" stroke="#f97316" strokeWidth="2"/>
                    <line x1="75" y1="20" x2="130" y2="110" stroke="#f97316" strokeWidth="2"/>
                    <line x1="75" y1="20" x2="75" y2="130" stroke="#f97316" strokeWidth="1" strokeDasharray="3,3" opacity="0.4"/>
                    <line x1="75" y1="20" x2="75" y2="85" stroke="#f97316" strokeWidth="2"/>
                    {/* Front face */}
                    <polygon points="75,20 20,110 75,130 130,110" fill="#ffedd5" stroke="none" opacity="0.5"/>
                    {/* tinggi */}
                    <line x1="75" y1="20" x2="75" y2="110" stroke="#ef4444" strokeWidth="2" strokeDasharray="5,3"/>
                    <rect x="78" y="55" width="14" height="16" rx="8" fill="#ef4444"/>
                    <text x="85" y="67" textAnchor="middle" fill="white" fontWeight="900" fontSize="11">t</text>
                    {/* Puncak */}
                    <circle cx="75" cy="20" r="4" fill="#f97316"/>
                    <text x="75" y="12" textAnchor="middle" fill="#f97316" fontWeight="900" fontSize="10">puncak</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-orange-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-orange-100 px-3 py-2 rounded-xl border border-orange-200">
                      <span className="bg-orange-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-[10px] shadow-sm">L.alas</span>
                      <div><span className="font-black text-orange-800">Luas Alas</span> <span className="text-slate-500 text-xs">— hitung luas bentuk alasnya dulu (bisa persegi/segitiga)</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-rose-100 px-3 py-2 rounded-xl border border-rose-200">
                      <span className="bg-rose-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">t</span>
                      <div><span className="font-black text-rose-800">tinggi limas</span> <span className="text-slate-500 text-xs">— dari alas tegak lurus ke puncak</span></div>
                    </div>
                  </div>
                  <div className="mt-2 bg-orange-100 p-2 rounded-lg text-xs text-orange-800 border border-orange-200 font-bold">💡 Volume limas = ⅓ × volume balok/prisma yang sama alasnya!</div>
                </div>
              </div>
              <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
                <span className="font-bold text-orange-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">Limas alas persegi sisi 6 cm, tinggi 8 cm. L.alas = 6×6 = 36. V = ⅓ × 36 × 8 = <b className="text-orange-700">96 cm³</b></p>
              </div>
            </div>
          </FormulaCard>

          {/* ===== BOLA ===== */}
          <FormulaCard icon="⚽" title="Bola" formula="V = ⁴⁄₃ × π × r³ | LP = 4 × π × r²" color="fuchsia">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="bg-fuchsia-50 p-4 rounded-2xl border-2 border-fuchsia-200 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 150 150" width="150" height="150">
                    <defs><radialGradient id="ballGrad" cx="40%" cy="35%"><stop offset="0%" stopColor="#f5d0fe"/><stop offset="100%" stopColor="#d946ef"/></radialGradient></defs>
                    <circle cx="75" cy="75" r="55" fill="url(#ballGrad)" stroke="#d946ef" strokeWidth="2.5"/>
                    {/* Garis tengah */}
                    <ellipse cx="75" cy="75" rx="55" ry="18" fill="none" stroke="#d946ef" strokeWidth="1" strokeDasharray="4,3" opacity="0.5"/>
                    {/* r */}
                    <line x1="75" y1="75" x2="130" y2="75" stroke="white" strokeWidth="2.5"/>
                    <circle cx="75" cy="75" r="4" fill="white"/>
                    <rect x="93" y="63" width="14" height="16" rx="8" fill="white"/>
                    <text x="100" y="75" textAnchor="middle" fill="#d946ef" fontWeight="900" fontSize="12">r</text>
                  </svg>
                </div>
                <div className="flex-1 w-full">
                  <div className="text-sm font-bold text-fuchsia-800 mb-2">📖 Arti Setiap Huruf:</div>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-fuchsia-100 px-3 py-2 rounded-xl border border-fuchsia-200">
                      <span className="bg-fuchsia-500 text-white font-black w-8 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">r</span>
                      <div><span className="font-black text-fuchsia-800">jari-jari bola</span> <span className="text-slate-500 text-xs">— dari pusat ke permukaan bola</span></div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                      <span className="bg-amber-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-lg shadow-sm">π</span>
                      <div><span className="font-black text-amber-800">phi = 3,14 atau 22/7</span></div>
                    </div>
                  </div>
                  <div className="mt-2 bg-fuchsia-100 p-2 rounded-lg text-xs text-fuchsia-800 border border-fuchsia-200 font-bold">💡 Bola TIDAK punya titik sudut dan rusuk! Hanya 1 sisi lengkung.</div>
                </div>
              </div>
              <div className="bg-fuchsia-50 p-4 rounded-xl border border-fuchsia-200">
                <span className="font-bold text-fuchsia-700 text-sm">📝 Contoh:</span>
                <p className="text-sm text-slate-700 mt-2">r = 21 cm. V = 4/3 × 22/7 × 21³ = <b className="text-fuchsia-700">38.808 cm³</b>. LP = 4 × 22/7 × 21² = <b className="text-fuchsia-700">5.544 cm²</b></p>
              </div>
            </div>
          </FormulaCard>
        </div>
      </div>


          </div>
        )}
        {activeTab === 'sudut' && (
          <div>
            {/* 6.9 JENIS-JENIS SUDUT */}
      <div className="border-4 border-violet-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-violet-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📐</span> 6.9 Jenis-Jenis Sudut</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          <b className="text-violet-600">Sudut</b> adalah daerah yang dibentuk oleh <b>dua garis</b> yang bertemu di satu titik. Satuan ukur sudut adalah <b className="text-violet-700">derajat (°)</b>.
        </p>

        {/* ANATOMI SUDUT */}
        <div className="bg-gradient-to-r from-violet-50 to-purple-50 p-5 rounded-2xl border-2 border-violet-200 mb-6">
          <h5 className="font-black text-violet-800 text-lg mb-4 flex items-center gap-2"><span className="text-xl">🔍</span> Bagian-Bagian Sudut</h5>
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            <div className="bg-white p-4 rounded-2xl border-2 border-violet-200 shadow-sm shrink-0">
              <svg viewBox="0 0 200 160" width="200" height="160">
                {/* Kaki sudut 1 (horizontal) */}
                <line x1="40" y1="120" x2="180" y2="120" stroke="#7c3aed" strokeWidth="3"/>
                {/* Kaki sudut 2 (miring) */}
                <line x1="40" y1="120" x2="140" y2="20" stroke="#7c3aed" strokeWidth="3"/>
                {/* Titik sudut */}
                <circle cx="40" cy="120" r="6" fill="#7c3aed"/>
                {/* Busur sudut */}
                <path d="M 80 120 A 40 40 0 0 0 65 88" stroke="#f59e0b" strokeWidth="3" fill="none"/>
                {/* Label Titik Sudut */}
                <rect x="10" y="128" width="60" height="18" rx="9" fill="#7c3aed"/>
                <text x="40" y="141" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">Titik Sudut</text>
                {/* Label Kaki Sudut atas */}
                <rect x="100" y="10" width="60" height="18" rx="9" fill="#3b82f6"/>
                <text x="130" y="23" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">Kaki Sudut</text>
                <line x1="130" y1="28" x2="100" y2="55" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="3,2"/>
                {/* Label Kaki Sudut bawah */}
                <rect x="135" y="126" width="60" height="18" rx="9" fill="#3b82f6"/>
                <text x="165" y="139" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">Kaki Sudut</text>
                {/* Label besar sudut */}
                <rect x="72" y="88" width="44" height="18" rx="9" fill="#f59e0b"/>
                <text x="94" y="101" textAnchor="middle" fill="white" fontWeight="900" fontSize="9">Besar °</text>
                {/* Nama titik */}
                <text x="28" y="115" textAnchor="middle" fill="#7c3aed" fontWeight="900" fontSize="14">O</text>
                <text x="183" y="115" textAnchor="middle" fill="#7c3aed" fontWeight="900" fontSize="14">A</text>
                <text x="147" y="18" textAnchor="middle" fill="#7c3aed" fontWeight="900" fontSize="14">B</text>
              </svg>
            </div>
            <div className="flex-1 w-full">
              <div className="grid grid-cols-1 gap-2">
                <div className="flex items-center gap-3 bg-violet-100 px-3 py-2 rounded-xl border border-violet-200">
                  <span className="bg-violet-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-xs shadow-sm">O</span>
                  <div><span className="font-black text-violet-800">Titik Sudut</span> <span className="text-slate-500 text-xs">— titik pertemuan dua kaki sudut</span></div>
                </div>
                <div className="flex items-center gap-3 bg-blue-100 px-3 py-2 rounded-xl border border-blue-200">
                  <span className="bg-blue-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-xs shadow-sm">OA, OB</span>
                  <div><span className="font-black text-blue-800">Kaki Sudut</span> <span className="text-slate-500 text-xs">— dua garis yang membentuk sudut</span></div>
                </div>
                <div className="flex items-center gap-3 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                  <span className="bg-amber-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-xs shadow-sm">°</span>
                  <div><span className="font-black text-amber-800">Besar Sudut</span> <span className="text-slate-500 text-xs">— diukur dalam derajat (°), dibaca dengan busur derajat</span></div>
                </div>
                <div className="flex items-center gap-3 bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200">
                  <span className="bg-emerald-500 text-white font-black w-10 h-8 rounded-lg flex items-center justify-center text-xs shadow-sm">∠AOB</span>
                  <div><span className="font-black text-emerald-800">Penulisan Sudut</span> <span className="text-slate-500 text-xs">— ditulis ∠AOB atau ∠BOA (huruf tengah = titik sudut)</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 JENIS SUDUT UTAMA */}
        <h5 className="font-black text-violet-800 text-lg mb-4 flex items-center gap-2"><span className="text-xl">📏</span> 4 Jenis Sudut Utama</h5>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {/* SUDUT LANCIP */}
          <div className="bg-gradient-to-br from-cyan-50 to-sky-50 rounded-2xl border-2 border-sky-200 p-4 text-center shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all group">
            <div className="bg-sky-100 rounded-2xl p-3 mb-3 flex items-center justify-center border border-sky-200">
              <svg viewBox="0 0 120 120" width="100" height="100">
                {/* Filled angle area */}
                <path d="M 20 100 L 100 100 L 20 100 L 80 25" fill="none" stroke="none"/>
                <path d="M 50 100 A 30 30 0 0 0 38 75" fill="#7dd3fc" stroke="none" opacity="0.4"/>
                <path d="M 20 100 L 50 100 A 30 30 0 0 0 38 75 L 20 100" fill="#7dd3fc" opacity="0.5"/>
                {/* Kaki 1 */}
                <line x1="20" y1="100" x2="110" y2="100" stroke="#0284c7" strokeWidth="3" strokeLinecap="round"/>
                {/* Kaki 2 */}
                <line x1="20" y1="100" x2="80" y2="20" stroke="#0284c7" strokeWidth="3" strokeLinecap="round"/>
                {/* Busur */}
                <path d="M 50 100 A 30 30 0 0 0 38 75" stroke="#f59e0b" strokeWidth="2.5" fill="none"/>
                {/* Titik */}
                <circle cx="20" cy="100" r="4" fill="#0284c7"/>
                {/* Label */}
                <text x="55" y="90" fill="#0284c7" fontWeight="900" fontSize="11">45°</text>
              </svg>
            </div>
            <div className="font-black text-sky-800 text-base group-hover:text-sky-600 transition-colors">SUDUT LANCIP</div>
            <div className="bg-sky-100 text-sky-800 font-black text-sm px-3 py-1.5 rounded-xl mt-2 border border-sky-200">0° &lt; sudut &lt; 90°</div>
            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">Lebih kecil dari sudut siku-siku. Contoh: 30°, 45°, 60°</p>
          </div>

          {/* SUDUT SIKU-SIKU */}
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border-2 border-violet-200 p-4 text-center shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all group">
            <div className="bg-violet-100 rounded-2xl p-3 mb-3 flex items-center justify-center border border-violet-200">
              <svg viewBox="0 0 120 120" width="100" height="100">
                {/* Filled area */}
                <rect x="20" y="20" width="80" height="80" fill="#c4b5fd" opacity="0.3"/>
                {/* Kaki 1 */}
                <line x1="20" y1="100" x2="110" y2="100" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round"/>
                {/* Kaki 2 */}
                <line x1="20" y1="100" x2="20" y2="15" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round"/>
                {/* Kotak siku-siku */}
                <rect x="20" y="80" width="20" height="20" fill="none" stroke="#f59e0b" strokeWidth="2.5"/>
                <circle cx="30" cy="90" r="2" fill="#f59e0b"/>
                {/* Titik */}
                <circle cx="20" cy="100" r="4" fill="#7c3aed"/>
                {/* Label */}
                <text x="50" y="90" fill="#7c3aed" fontWeight="900" fontSize="11">90°</text>
              </svg>
            </div>
            <div className="font-black text-violet-800 text-base group-hover:text-violet-600 transition-colors">SUDUT SIKU-SIKU</div>
            <div className="bg-violet-100 text-violet-800 font-black text-sm px-3 py-1.5 rounded-xl mt-2 border border-violet-200">Tepat = 90°</div>
            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">Ditandai dengan kotak kecil (□). Membentuk huruf L.</p>
          </div>

          {/* SUDUT TUMPUL */}
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-200 p-4 text-center shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all group">
            <div className="bg-amber-100 rounded-2xl p-3 mb-3 flex items-center justify-center border border-amber-200">
              <svg viewBox="0 0 120 120" width="100" height="100">
                {/* Filled area */}
                <path d="M 30 100 L 30 100 A 40 40 0 0 0 10 35 L 30 100" fill="#fde68a" opacity="0.5"/>
                <path d="M 30 100 L 110 100" stroke="none"/>
                {/* Kaki 1 */}
                <line x1="30" y1="100" x2="110" y2="100" stroke="#d97706" strokeWidth="3" strokeLinecap="round"/>
                {/* Kaki 2 */}
                <line x1="30" y1="100" x2="10" y2="20" stroke="#d97706" strokeWidth="3" strokeLinecap="round"/>
                {/* Busur */}
                <path d="M 60 100 A 30 30 0 0 0 13 58" stroke="#ef4444" strokeWidth="2.5" fill="none"/>
                {/* Titik */}
                <circle cx="30" cy="100" r="4" fill="#d97706"/>
                {/* Label */}
                <text x="48" y="82" fill="#d97706" fontWeight="900" fontSize="10">120°</text>
              </svg>
            </div>
            <div className="font-black text-amber-800 text-base group-hover:text-amber-600 transition-colors">SUDUT TUMPUL</div>
            <div className="bg-amber-100 text-amber-800 font-black text-sm px-3 py-1.5 rounded-xl mt-2 border border-amber-200">90° &lt; sudut &lt; 180°</div>
            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">Lebih besar dari siku-siku. Contoh: 100°, 120°, 150°</p>
          </div>

          {/* SUDUT LURUS */}
          <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border-2 border-rose-200 p-4 text-center shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all group">
            <div className="bg-rose-100 rounded-2xl p-3 mb-3 flex items-center justify-center border border-rose-200">
              <svg viewBox="0 0 120 120" width="100" height="100">
                {/* Setengah lingkaran area */}
                <path d="M 10 70 A 50 50 0 0 1 110 70 L 10 70" fill="#fecdd3" opacity="0.5"/>
                {/* Garis lurus */}
                <line x1="10" y1="70" x2="110" y2="70" stroke="#e11d48" strokeWidth="3" strokeLinecap="round"/>
                {/* Busur */}
                <path d="M 90 70 A 30 30 0 0 0 30 70" stroke="#3b82f6" strokeWidth="2.5" fill="none"/>
                {/* Titik */}
                <circle cx="60" cy="70" r="4" fill="#e11d48"/>
                {/* Label */}
                <text x="60" y="55" textAnchor="middle" fill="#e11d48" fontWeight="900" fontSize="11">180°</text>
              </svg>
            </div>
            <div className="font-black text-rose-800 text-base group-hover:text-rose-600 transition-colors">SUDUT LURUS</div>
            <div className="bg-rose-100 text-rose-800 font-black text-sm px-3 py-1.5 rounded-xl mt-2 border border-rose-200">Tepat = 180°</div>
            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">Kedua kaki sudut membentuk garis lurus. Setengah putaran.</p>
          </div>
        </div>

        {/* SUDUT REFLEKS & PENUH */}
        <h5 className="font-black text-violet-800 text-lg mb-4 flex items-center gap-2"><span className="text-xl">🔄</span> Sudut Spesial Lainnya</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* SUDUT REFLEKS */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border-2 border-indigo-200 p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-100 rounded-2xl p-3 border border-indigo-200 shrink-0">
                <svg viewBox="0 0 120 120" width="90" height="90">
                  {/* Big arc area */}
                  <path d="M 80 60 A 25 25 0 1 0 60 35 L 60 60 L 80 60" fill="#c7d2fe" opacity="0.4"/>
                  {/* Kaki 1 */}
                  <line x1="60" y1="60" x2="110" y2="60" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round"/>
                  {/* Kaki 2 */}
                  <line x1="60" y1="60" x2="60" y2="10" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round"/>
                  {/* Big arc */}
                  <path d="M 85 60 A 25 25 0 1 0 60 35" stroke="#ef4444" strokeWidth="2.5" fill="none"/>
                  {/* Small angle text */}
                  <text x="74" y="50" fill="#ef4444" fontWeight="900" fontSize="9">270°</text>
                  <circle cx="60" cy="60" r="3" fill="#4f46e5"/>
                </svg>
              </div>
              <div>
                <div className="font-black text-indigo-800 text-lg">Sudut Refleks</div>
                <div className="bg-indigo-100 text-indigo-800 font-black text-sm px-3 py-1 rounded-xl mt-1 inline-block border border-indigo-200">180° &lt; sudut &lt; 360°</div>
                <p className="text-xs text-slate-500 mt-2">Sudut yang lebih besar dari setengah putaran. Contoh: 270°, 300°</p>
              </div>
            </div>
          </div>

          {/* SUDUT PENUH */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border-2 border-emerald-200 p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-emerald-100 rounded-2xl p-3 border border-emerald-200 shrink-0">
                <svg viewBox="0 0 120 120" width="90" height="90">
                  {/* Full circle */}
                  <circle cx="60" cy="60" r="30" fill="#a7f3d0" opacity="0.5" stroke="#10b981" strokeWidth="2.5"/>
                  {/* Arrow */}
                  <path d="M 90 60 A 30 30 0 1 1 89 58" stroke="#ef4444" strokeWidth="2.5" fill="none" markerEnd="url(#arrowFull)"/>
                  <defs><marker id="arrowFull" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444"/></marker></defs>
                  {/* Kaki */}
                  <line x1="60" y1="60" x2="110" y2="60" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round"/>
                  <circle cx="60" cy="60" r="3" fill="#10b981"/>
                  <text x="60" y="65" textAnchor="middle" fill="#10b981" fontWeight="900" fontSize="9">360°</text>
                </svg>
              </div>
              <div>
                <div className="font-black text-emerald-800 text-lg">Sudut Penuh (Satu Putaran)</div>
                <div className="bg-emerald-100 text-emerald-800 font-black text-sm px-3 py-1 rounded-xl mt-1 inline-block border border-emerald-200">Tepat = 360°</div>
                <p className="text-xs text-slate-500 mt-2">Satu putaran penuh. Kaki sudut kembali ke posisi awal.</p>
              </div>
            </div>
          </div>
        </div>

        {/* HUBUNGAN SUDUT */}
        <h5 className="font-black text-violet-800 text-lg mb-4 flex items-center gap-2"><span className="text-xl">⚖️</span> Hubungan Antar Sudut</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* BERPENYIKU */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-100 rounded-xl p-2 border border-blue-200 shrink-0">
                <svg viewBox="0 0 100 100" width="80" height="80">
                  {/* Area sudut A */}
                  <path d="M 20 80 L 80 80 L 20 80 L 50 20" fill="none"/>
                  <path d="M 20 80 L 45 80 A 25 25 0 0 0 36 60 L 20 80" fill="#93c5fd" opacity="0.5"/>
                  {/* Area sudut B */}
                  <path d="M 20 80 L 36 60 A 25 25 0 0 0 20 55 L 20 80" fill="#c4b5fd" opacity="0.5"/>
                  {/* Kaki 1 */}
                  <line x1="20" y1="80" x2="90" y2="80" stroke="#3b82f6" strokeWidth="2.5"/>
                  {/* Kaki 2 */}
                  <line x1="20" y1="80" x2="50" y2="15" stroke="#3b82f6" strokeWidth="2.5"/>
                  {/* Kaki 3 (tegak lurus) */}
                  <line x1="20" y1="80" x2="20" y2="15" stroke="#3b82f6" strokeWidth="2.5"/>
                  {/* Kotak siku */}
                  <rect x="20" y="65" width="15" height="15" fill="none" stroke="#f59e0b" strokeWidth="2"/>
                  {/* Labels */}
                  <text x="42" y="73" fill="#3b82f6" fontWeight="900" fontSize="10">A</text>
                  <text x="25" y="55" fill="#8b5cf6" fontWeight="900" fontSize="10">B</text>
                  <circle cx="20" cy="80" r="3" fill="#3b82f6"/>
                </svg>
              </div>
              <div>
                <div className="font-black text-blue-800 text-lg">Berpenyiku (Komplemen)</div>
                <div className="bg-white font-mono font-black text-blue-900 text-xl px-4 py-2 rounded-xl border-2 border-blue-200 mt-1 text-center">A + B = 90°</div>
              </div>
            </div>
            <p className="text-sm text-slate-600">Dua sudut yang jumlahnya <b>90°</b>. Contoh: 30° + 60° = 90°</p>
            <div className="mt-2 bg-blue-100 p-2 rounded-lg text-xs text-blue-800 border border-blue-200">
              <b>💡 Tips:</b> Jika ∠A = 35°, maka penyikunya = 90° – 35° = <b>55°</b>
            </div>
          </div>

          {/* BERPELURUS */}
          <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-rose-100 rounded-xl p-2 border border-rose-200 shrink-0">
                <svg viewBox="0 0 100 100" width="80" height="80">
                  {/* Area A */}
                  <path d="M 50 70 L 90 70 A 40 40 0 0 0 70 30 L 50 70" fill="#fecdd3" opacity="0.5"/>
                  {/* Area B */}
                  <path d="M 50 70 L 70 30 A 40 40 0 0 0 10 70 L 50 70" fill="#c4b5fd" opacity="0.5"/>
                  {/* Garis lurus */}
                  <line x1="10" y1="70" x2="90" y2="70" stroke="#e11d48" strokeWidth="2.5"/>
                  {/* Kaki miring */}
                  <line x1="50" y1="70" x2="70" y2="20" stroke="#e11d48" strokeWidth="2.5"/>
                  {/* Labels */}
                  <text x="70" y="62" fill="#e11d48" fontWeight="900" fontSize="10">A</text>
                  <text x="38" y="55" fill="#8b5cf6" fontWeight="900" fontSize="10">B</text>
                  <circle cx="50" cy="70" r="3" fill="#e11d48"/>
                </svg>
              </div>
              <div>
                <div className="font-black text-rose-800 text-lg">Berpelurus (Suplemen)</div>
                <div className="bg-white font-mono font-black text-rose-900 text-xl px-4 py-2 rounded-xl border-2 border-rose-200 mt-1 text-center">A + B = 180°</div>
              </div>
            </div>
            <p className="text-sm text-slate-600">Dua sudut yang jumlahnya <b>180°</b>. Contoh: 120° + 60° = 180°</p>
            <div className="mt-2 bg-rose-100 p-2 rounded-lg text-xs text-rose-800 border border-rose-200">
              <b>💡 Tips:</b> Jika ∠A = 115°, maka pelurusnya = 180° – 115° = <b>65°</b>
            </div>
          </div>
        </div>

        {/* SUDUT PADA GARIS SEJAJAR */}
        <h5 className="font-black text-violet-800 text-lg mb-4 flex items-center gap-2"><span className="text-xl">🛤️</span> Sudut pada Garis Sejajar</h5>
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-2xl text-white mb-6">
          <p className="text-slate-300 text-sm mb-4">Ketika dua garis sejajar dipotong oleh garis lain (transversal), terbentuk sudut-sudut istimewa:</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-slate-700 p-4 rounded-xl border border-slate-600">
              <div className="text-sky-300 font-black text-sm mb-2">🔄 Sudut Sehadap</div>
              <div className="font-mono text-lg font-black mb-1">Posisi sama = Besar sama</div>
              <p className="text-slate-400 text-xs">Sudut yang posisinya sama di kedua garis sejajar. Contoh: ∠A1 = ∠A2</p>
            </div>
            <div className="bg-slate-700 p-4 rounded-xl border border-slate-600">
              <div className="text-emerald-300 font-black text-sm mb-2">⇄ Sudut Berseberangan</div>
              <div className="font-mono text-lg font-black mb-1">Silang dalam = Sama besar</div>
              <p className="text-slate-400 text-xs">Sudut yang berselang-seling di antara garis sejajar. ∠A = ∠B (berseberangan)</p>
            </div>
            <div className="bg-slate-700 p-4 rounded-xl border border-slate-600">
              <div className="text-amber-300 font-black text-sm mb-2">↔️ Sudut Dalam Sepihak</div>
              <div className="font-mono text-lg font-black mb-1">Jumlahnya = 180°</div>
              <p className="text-slate-400 text-xs">Dua sudut di sisi yang sama (dalam). ∠A + ∠B = 180°</p>
            </div>
            <div className="bg-slate-700 p-4 rounded-xl border border-slate-600">
              <div className="text-rose-300 font-black text-sm mb-2">📍 Sudut Bertolak Belakang</div>
              <div className="font-mono text-lg font-black mb-1">Selalu sama besar</div>
              <p className="text-slate-400 text-xs">Dua sudut yang saling berhadapan saat dua garis berpotongan.</p>
            </div>
          </div>
        </div>

        {/* TABEL RINGKASAN SUDUT */}
        <div className="bg-gradient-to-r from-violet-100 to-purple-100 p-5 rounded-2xl border-2 border-violet-200">
          <h5 className="font-black text-violet-800 text-lg mb-3 flex items-center gap-2"><span className="text-xl">⚡</span> Tabel Ringkasan Jenis Sudut</h5>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-violet-200">
                  <th className="px-3 py-2 rounded-tl-xl text-left font-black text-violet-800">Jenis Sudut</th>
                  <th className="px-3 py-2 text-left font-black text-violet-800">Besar</th>
                  <th className="px-3 py-2 text-left font-black text-violet-800">Contoh</th>
                  <th className="px-3 py-2 rounded-tr-xl text-left font-black text-violet-800">Ciri Khas</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white border-b border-violet-100">
                  <td className="px-3 py-2 font-black text-sky-700">Lancip</td>
                  <td className="px-3 py-2 font-mono">0° &lt; x &lt; 90°</td>
                  <td className="px-3 py-2">30°, 45°, 60°</td>
                  <td className="px-3 py-2 text-xs">Kecil, runcing</td>
                </tr>
                <tr className="bg-violet-50 border-b border-violet-100">
                  <td className="px-3 py-2 font-black text-violet-700">Siku-Siku</td>
                  <td className="px-3 py-2 font-mono">= 90°</td>
                  <td className="px-3 py-2">90°</td>
                  <td className="px-3 py-2 text-xs">Tanda kotak □</td>
                </tr>
                <tr className="bg-white border-b border-violet-100">
                  <td className="px-3 py-2 font-black text-amber-700">Tumpul</td>
                  <td className="px-3 py-2 font-mono">90° &lt; x &lt; 180°</td>
                  <td className="px-3 py-2">120°, 150°</td>
                  <td className="px-3 py-2 text-xs">Lebar, terbuka</td>
                </tr>
                <tr className="bg-violet-50 border-b border-violet-100">
                  <td className="px-3 py-2 font-black text-rose-700">Lurus</td>
                  <td className="px-3 py-2 font-mono">= 180°</td>
                  <td className="px-3 py-2">180°</td>
                  <td className="px-3 py-2 text-xs">Membentuk garis</td>
                </tr>
                <tr className="bg-white border-b border-violet-100">
                  <td className="px-3 py-2 font-black text-indigo-700">Refleks</td>
                  <td className="px-3 py-2 font-mono">180° &lt; x &lt; 360°</td>
                  <td className="px-3 py-2">270°, 300°</td>
                  <td className="px-3 py-2 text-xs">&gt; setengah putaran</td>
                </tr>
                <tr className="bg-violet-50">
                  <td className="px-3 py-2 font-black text-emerald-700 rounded-bl-xl">Penuh</td>
                  <td className="px-3 py-2 font-mono">= 360°</td>
                  <td className="px-3 py-2">360°</td>
                  <td className="px-3 py-2 text-xs rounded-br-xl">Satu putaran penuh</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* MENGUKUR SUDUT */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-5 rounded-2xl border-2 border-amber-200 mt-6">
          <h5 className="font-black text-amber-800 text-lg mb-3 flex items-center gap-2"><span className="text-xl">📏</span> Cara Mengukur Sudut</h5>
          <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm">
            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex gap-3 items-start">
                <span className="bg-amber-500 text-white font-black w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-sm shadow-sm">1</span>
                <span>Letakkan <b>titik pusat busur derajat</b> tepat di <b>titik sudut</b></span>
              </li>
              <li className="flex gap-3 items-start">
                <span className="bg-amber-500 text-white font-black w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-sm shadow-sm">2</span>
                <span>Impitkan <b>garis dasar busur (0°)</b> dengan salah satu <b>kaki sudut</b></span>
              </li>
              <li className="flex gap-3 items-start">
                <span className="bg-amber-500 text-white font-black w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-sm shadow-sm">3</span>
                <span>Baca angka pada busur yang <b>dilalui kaki sudut lainnya</b> → itulah besar sudutnya!</span>
              </li>
            </ol>
            <div className="mt-3 bg-amber-100 p-3 rounded-lg border border-amber-200">
              <p className="text-xs text-amber-800 font-bold">💡 Ingat! Busur derajat punya 2 skala (dalam & luar). Pilih skala yang dimulai dari 0° di kaki sudut pertama.</p>
            </div>
          </div>
        </div>

        {/* CONTOH SOAL SUDUT */}
        <div className="bg-gradient-to-br from-indigo-900 to-violet-900 p-5 rounded-2xl text-white mt-6">
          <h5 className="font-black text-yellow-400 text-lg mb-4 flex items-center gap-2"><span className="text-xl animate-bounce">🧠</span> Latihan Berpikir: Soal Sudut</h5>
          <div className="space-y-3">
            <div className="bg-black/30 p-4 rounded-xl border border-violet-500/30">
              <p className="text-violet-100 text-sm mb-2"><b className="text-yellow-400">Soal 1:</b> Jika ∠A = 65°, berapakah penyiku ∠A?</p>
              <div className="bg-violet-800/50 p-3 rounded-lg text-sm">
                <p className="text-violet-200">Penyiku = 90° – 65° = <span className="font-black text-yellow-400 text-lg">25°</span></p>
              </div>
            </div>
            <div className="bg-black/30 p-4 rounded-xl border border-violet-500/30">
              <p className="text-violet-100 text-sm mb-2"><b className="text-yellow-400">Soal 2:</b> Jika ∠B = 135°, berapakah pelurus ∠B?</p>
              <div className="bg-violet-800/50 p-3 rounded-lg text-sm">
                <p className="text-violet-200">Pelurus = 180° – 135° = <span className="font-black text-yellow-400 text-lg">45°</span></p>
              </div>
            </div>
            <div className="bg-black/30 p-4 rounded-xl border border-violet-500/30">
              <p className="text-violet-100 text-sm mb-2"><b className="text-yellow-400">Soal 3:</b> Dua sudut berpelurus. Sudut pertama 3 kali sudut kedua. Berapa masing-masing?</p>
              <div className="bg-violet-800/50 p-3 rounded-lg text-sm">
                <p className="text-violet-200">Misal sudut kedua = x. Maka: 3x + x = 180° → 4x = 180° → x = 45°</p>
                <p className="text-violet-200 mt-1">Sudut pertama = 3 × 45° = <span className="font-black text-yellow-400 text-lg">135°</span>, Sudut kedua = <span className="font-black text-yellow-400 text-lg">45°</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      
          </div>
        )}
        {activeTab === 'satuan' && (
          <div>
            {/* 6.4 KONVERSI SATUAN */}
      <div className="border-4 border-amber-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-amber-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📏</span> 6.4 Konversi Satuan Lengkap</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          Tangga satuan ajaib untuk panjang, massa, volume, dan hubungan waktu!
        </p>
        <RumusKonversiSatuan />
      </div>

      
          </div>
        )}
        {activeTab === 'pecahan' && (
          <div>
            {/* 6.5 PECAHAN, KPK & FPB */}
      <div className="border-4 border-sky-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-sky-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🍕</span> 6.5 Pecahan, KPK & FPB</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          Rumus konversi pecahan-desimal-persen, trik KPK & FPB, dan urutan operasi hitung campuran!
        </p>
        <RumusPecahanKonversi />
      </div>

      
          </div>
        )}
        {activeTab === 'kecepatan' && (
          <div>
            {/* 6.6 KECEPATAN */}
      <div className="border-4 border-rose-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-rose-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🚗</span> 6.6 Kecepatan, Jarak & Waktu</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          Segitiga ajaib JKW dan rumus berpapasan & menyusul!
        </p>
        <RumusKecepatan />
      </div>

      
          </div>
        )}
        {activeTab === 'skala' && (
          <div>
            {/* 6.7 SKALA */}
      <div className="border-4 border-purple-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-purple-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">🗺️</span> 6.7 Skala Peta & Denah</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          Rumus skala untuk menghitung jarak sebenarnya dari peta!
        </p>
        <RumusSkala />
      </div>

      
          </div>
        )}
        {activeTab === 'data' && (
          <div>
            {/* 6.8 DATA & STATISTIKA */}
      <div className="border-4 border-teal-200 rounded-3xl p-5 sm:p-8 relative mt-4 bg-white shadow-sm">
        <div className="absolute -top-6 left-6 bg-teal-500 text-white font-black px-6 py-3 rounded-2xl shadow-md text-sm md:text-base border-4 border-white flex items-center gap-2"><span className="text-xl">📊</span> 6.8 Pengolahan Data & Statistika</div>
        <p className="mt-4 text-slate-600 text-sm leading-relaxed mb-6 font-medium">
          Modus, Median, Mean, dan Diagram Lingkaran!
        </p>
        <RumusDataStatistika />
      </div>

      
          </div>
        )}
        {activeTab === 'cheat' && (
          <div>
            {/* CHEAT SHEET RINGKASAN */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 sm:p-8 rounded-3xl text-white relative overflow-hidden shadow-xl">
        <div className="absolute inset-0 opacity-5 text-[20rem] flex items-center justify-center">📋</div>
        <h4 className="font-black text-2xl text-yellow-400 mb-6 flex items-center gap-3 relative z-10">
          <span className="text-3xl">⚡</span> Cheat Sheet Kilat!
        </h4>
        <div className="grid sm:grid-cols-2 gap-4 relative z-10">
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
            <h5 className="font-black text-emerald-400 mb-3">🔺 Bangun Datar 2D</h5>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-slate-300">Persegi</span><span className="text-white font-black">s²</span></div>
              <div className="flex justify-between"><span className="text-slate-300">P.Panjang</span><span className="text-white font-black">p × l</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Segitiga</span><span className="text-white font-black">½ × a × t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Jajar Genjang</span><span className="text-white font-black">a × t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Trapesium</span><span className="text-white font-black">½(a+b)×t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Belah Ketupat</span><span className="text-white font-black">½×d1×d2</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Layang²</span><span className="text-white font-black">½×d1×d2</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Lingkaran</span><span className="text-white font-black">π × r²</span></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
            <h5 className="font-black text-blue-400 mb-3">🧊 Volume Bangun Ruang</h5>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-slate-300">Kubus</span><span className="text-white font-black">s³</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Balok</span><span className="text-white font-black">p × l × t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Tabung</span><span className="text-white font-black">πr²t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Kerucut</span><span className="text-white font-black">⅓πr²t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Prisma</span><span className="text-white font-black">L.alas × t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Limas</span><span className="text-white font-black">⅓ L.alas × t</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Bola</span><span className="text-white font-black">⁴⁄₃πr³</span></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
            <h5 className="font-black text-rose-400 mb-3">🚗 Kecepatan & Jarak</h5>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-slate-300">Jarak</span><span className="text-white font-black">K × W</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Kecepatan</span><span className="text-white font-black">J ÷ W</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Waktu</span><span className="text-white font-black">J ÷ K</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Papasan</span><span className="text-white font-black">K1 + K2</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Menyusul</span><span className="text-white font-black">K1 − K2</span></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
            <h5 className="font-black text-amber-400 mb-3">📏 Satuan Penting</h5>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-slate-300">1 km</span><span className="text-white font-black">1.000 m</span></div>
              <div className="flex justify-between"><span className="text-slate-300">1 ton</span><span className="text-white font-black">1.000 kg</span></div>
              <div className="flex justify-between"><span className="text-slate-300">1 L</span><span className="text-white font-black">1.000 ml</span></div>
              <div className="flex justify-between"><span className="text-slate-300">1 ons</span><span className="text-white font-black">100 g</span></div>
              <div className="flex justify-between"><span className="text-slate-300">1 windu</span><span className="text-white font-black">8 tahun</span></div>
              <div className="flex justify-between"><span className="text-slate-300">1 lustrum</span><span className="text-white font-black">5 tahun</span></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
            <h5 className="font-black text-violet-400 mb-3">📐 Jenis Sudut</h5>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-slate-300">Lancip</span><span className="text-white font-black">0° &lt; x &lt; 90°</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Siku-siku</span><span className="text-white font-black">= 90°</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Tumpul</span><span className="text-white font-black">90° &lt; x &lt; 180°</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Lurus</span><span className="text-white font-black">= 180°</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Penyiku</span><span className="text-white font-black">A+B = 90°</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Pelurus</span><span className="text-white font-black">A+B = 180°</span></div>
            </div>
          </div>
        </div>
      </div>

          </div>
        )}
      </div>
    </div>
  );
}


  const babs = [
    { id: 1, title: "Pecahan, Desimal, & Persen", desc: "Super detail! Konversi, Bedah Soal Parcel & Tanah.", icon: "🍕", color: "blue" },
    { id: 2, title: "KPK & FPB", desc: "Trik Cepat mencari FPB & KPK dan Bedah Soal Jadwal.", icon: "🎯", color: "purple" },
    { id: 3, title: "Satuan & Kecepatan", desc: "Tangga Satuan, Segitiga JKW, & Rumus Waktu Susulan.", icon: "⏱️", color: "amber" },
    { id: 4, title: "Geometri Bangun", desc: "Segitiga, Jajar Genjang, Volume Gabungan, & Luas Permukaan.", icon: "📐", color: "emerald" },
    { id: 5, title: "Pengolahan Data", desc: "Tabel Frekuensi, Diagram Batang & Lingkaran, Rata-Rata.", icon: "📊", color: "rose" },
    { id: 6, title: "Kumpulan Menu Rumus", desc: "Ensiklopedia Rumus 2D, 3D, Sifat Bentuk, & Jaring-jaring.", icon: "📚", color: "indigo" }
  ];

  if (!activeBab) {
    return (
      <div className="space-y-4 animate-pop">
        <GuideBot emotion="happy" message="Semangat belajar terus ya, Dedek! Kamu pasti bisa taklukkan semua soal ini! 💪🚀 Pilih petualangan matematikamu hari ini!" />
        <div className="grid gap-3 max-w-2xl mx-auto">
          {babs.map((bab) => {
            return (
              <button key={bab.id} onClick={() => setActiveBab(bab.id)} className={`btn-3d flex items-center gap-4 p-4 bg-white border-4 border-slate-100 rounded-2xl hover:border-${bab.color}-400 hover:bg-${bab.color}-50 text-left group shadow-[0_4px_0_0_#f1f5f9]`}>
                <div className={`bg-${bab.color}-100 w-12 h-12 rounded-xl group-hover:bg-${bab.color}-500 group-hover:text-white text-${bab.color}-600 transition-colors flex items-center justify-center text-2xl`}>{bab.icon}</div>
                <div>
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                    Bab {bab.id}: {bab.title} 
                    
                  </h3>
                  <p className="text-slate-500 text-xs font-medium">{bab.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch(activeBab) {
      case 1: return <Bab1Detailed />;
      case 2: return <Bab2Detailed />;
      case 3: return <Bab3Detailed />;
      case 4: return <Bab4Detailed />;
      case 5: return <Bab5Detailed />;
      case 6: return <Bab6Detailed />;
      default: return null;
    }
  };

  const activeBabObj = babs.find(b=>b.id === activeBab);

  return (
    <div className="space-y-4 animate-pop bg-white p-3 sm:p-4 rounded-2xl border-2 border-slate-100 shadow-lg pb-10">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2 sticky top-0 bg-white z-10 pt-1">
        <h2 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
          <span className="text-3xl">{activeBabObj?.icon || "📘"}</span>
          Bab {activeBab}
        </h2>
        <button onClick={() => setActiveBab(null)} className="btn-3d px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl font-bold text-slate-600 text-sm flex gap-1 items-center"><ArrowLeft className="w-4 h-4"/><span className="hidden sm:inline"> Kembali</span></button>
      </div>
      {renderContent()}
    </div>
  );
}

// --- HALAMAN UTAMA ---
function HomeView({ setView }) {
  return (
    <div className="space-y-6 text-center animate-pop">
      <GuideBot emotion="happy" message="Selamat datang di Akademi! Aku Ciko. Di sini kita akan bahas tuntas materi ujian dari file PDF-mu. Mulai dari pemanasan di Pusat Latihan, lalu taklukkan mode Kuis di bawah ini!" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 max-w-3xl mx-auto">
        <button onClick={() => setView('learning')} className="btn-3d flex flex-col items-center p-6 bg-gradient-to-b from-sky-400 to-blue-500 rounded-3xl shadow-[0_8px_0_0_#0284c7] hover:brightness-110 text-white">
          <BookOpen className="w-12 h-12 mb-3 text-white animate-float" />
          <h3 className="text-xl font-black mb-1 drop-shadow-md">Pusat Latihan</h3>
          <p className="text-blue-100 text-xs font-medium">Bahas konsep dasar ujian</p>
        </button>
        <button onClick={() => setView('quiz_to3')} className="btn-3d flex flex-col items-center p-6 bg-gradient-to-b from-violet-500 to-purple-700 rounded-3xl shadow-[0_8px_0_0_#581c87] hover:brightness-110 text-white relative overflow-hidden">
          <div className="absolute top-1 right-1 bg-yellow-400 text-yellow-900 text-[9px] font-black px-2 py-0.5 rounded-full animate-pulse shadow-md">30 SOAL</div>
          <Sparkles className="w-12 h-12 mb-3 text-white animate-float" style={{animationDelay: '0.1s'}} />
          <h3 className="text-xl font-black mb-1 drop-shadow-md">Quiz TO3 Lengkap</h3>
          <p className="text-purple-200 text-xs font-medium">Semua soal TO3 TKA MTK</p>
        </button>
        <button onClick={() => setView('quiz_asli')} className="btn-3d flex flex-col items-center p-6 bg-gradient-to-b from-rose-400 to-red-500 rounded-3xl shadow-[0_8px_0_0_#9f1239] hover:brightness-110 text-white">
          <Gamepad2 className="w-12 h-12 mb-3 text-white animate-float" style={{animationDelay: '0.2s'}} />
          <h3 className="text-xl font-black mb-1 drop-shadow-md">Ujian Cepat</h3>
          <p className="text-red-100 text-xs font-medium">Soal adaptasi singkat</p>
        </button>
      </div>
    </div>
  );
}

// --- ENGINE KUIS ---
function QuizEngine({ data, title, setView }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [userAnswers, setUserAnswers] = useState(new Array(data.length).fill(null));
  const [isFinished, setIsFinished] = useState(false);
  const [showEvaluasi, setShowEvaluasi] = useState(false);

  const question = data[currentQ];
  const selectedOpt = userAnswers[currentQ];

  const handleSelect = (opt) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQ] = opt;
    setUserAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQ < data.length - 1) setCurrentQ(q => q + 1);
    else setIsFinished(true);
  };

  if (isFinished) {
    const score = userAnswers.reduce((acc, ans, idx) => acc + (ans === data[idx].correctAnswer ? 1 : 0), 0) * (100/data.length);
    if (showEvaluasi) {
      return (
        <div className="animate-pop max-h-[85vh] overflow-y-auto p-4 sm:p-8 custom-scrollbar">
          <div className="sticky top-0 bg-slate-800 z-10 pb-4 mb-6 border-b-4 border-slate-700 flex justify-between items-center pt-2">
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2"><BookOpen className="text-emerald-400 w-6 h-6"/> Evaluasi & Pembahasan</h2>
            <button onClick={() => setView('home')} className="btn-3d px-3 py-2 sm:px-4 sm:py-2 bg-rose-500 text-white rounded-xl font-bold text-sm">Keluar</button>
          </div>
          <div className="space-y-6">
            {data.map((item, idx) => {
              const isCorrect = userAnswers[idx] === item.correctAnswer;
              return (
                <div key={idx} className={`p-4 sm:p-5 rounded-2xl border-4 ${isCorrect ? 'bg-emerald-900/30 border-emerald-700' : 'bg-rose-900/30 border-rose-700'}`}>
                  <p className="font-bold text-base sm:text-lg mb-3 text-slate-100"><span className="text-slate-400">Soal {idx+1}.</span> {item.question}</p>
                  <div className="grid sm:grid-cols-2 gap-3 mb-4 text-xs sm:text-sm font-medium">
                    <div className="bg-slate-800 p-3 rounded-xl border border-slate-600">
                      <span className="text-slate-400 block mb-1">Jawabanmu:</span>
                      <span className={isCorrect ? 'text-emerald-400' : 'text-rose-400'}>{userAnswers[idx] || "Tidak dijawab"}</span>
                    </div>
                    <div className="bg-slate-800 p-3 rounded-xl border border-slate-600">
                      <span className="text-slate-400 block mb-1">Kunci Jawaban:</span>
                      <span className="text-emerald-400">{item.correctAnswer}</span>
                    </div>
                  </div>
                  <div className="bg-slate-800 p-3 sm:p-4 rounded-xl border border-blue-800/50">
                    <p className="text-blue-300 font-bold mb-1 text-sm flex items-center gap-1"><Info className="w-4 h-4"/> Penjabaran Langkah (Cara):</p>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mt-2">{item.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return (
      <div className="text-center py-10 animate-pop p-4 sm:p-6 bg-white rounded-3xl shadow-sm border-2 border-slate-100">
        <h2 className="text-2xl sm:text-3xl font-black mb-2 text-slate-700">Misi Selesai!</h2>
        <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto bg-slate-100 rounded-full flex items-center justify-center my-8 border-8 border-slate-50 relative">
          <Trophy className={`w-16 h-16 sm:w-20 sm:h-20 ${score >= 70 ? 'text-yellow-400' : 'text-slate-400'} drop-shadow-lg`} />
          {score >= 70 && <span className="absolute -top-4 -right-4 text-4xl animate-pulse">✨</span>}
        </div>
        <p className="text-lg sm:text-xl text-slate-400 font-medium mb-4">Skor Akhirmu:</p>
        <div className="text-7xl sm:text-8xl font-black text-slate-800 mb-10 drop-shadow-xl">{Math.round(score)}</div>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button onClick={() => setShowEvaluasi(true)} className="btn-3d px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black text-base sm:text-lg shadow-[0_6px_0_0_#047857]">Lihat Evaluasi & Penjabaran</button>
          <button onClick={() => setView('home')} className="btn-3d px-6 py-4 bg-slate-600 text-white rounded-2xl font-black text-base sm:text-lg shadow-[0_6px_0_0_#334155]">Kembali ke Beranda</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[85vh] sm:h-auto p-3 sm:p-8 animate-pop">
      <div className="flex justify-between items-center mb-6 bg-white shadow-sm p-3 rounded-2xl border-2 border-slate-100">
        <button onClick={() => setView('home')} className="btn-3d p-2 bg-rose-500 text-white rounded-xl shadow-[0_4px_0_0_#9f1239]"><XCircle className="w-5 h-5" /></button>
        <div className="text-center"><div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-widest">{title}</div><div className="text-lg sm:text-xl font-black text-slate-700">Soal {currentQ + 1} <span className="text-slate-400 text-sm">/ {data.length}</span></div></div>
        <div className="w-9 sm:w-10"></div>
      </div>
      <div className="w-full bg-slate-200 h-2 rounded-full mb-6 sm:mb-8 overflow-hidden"><div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${((currentQ) / data.length) * 100}%` }}></div></div>
      <div className="flex-1 flex flex-col justify-center">
        <div className="bg-white p-5 md:p-10 rounded-3xl mb-6 sm:mb-8 shadow-sm text-center border-b-4 border-slate-200 flex items-center justify-center min-h-[100px] sm:min-h-[120px]">
          <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-700 leading-relaxed">{question.question}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {question.options.map((opt, idx) => {
            const isSelected = selectedOpt === opt;
            return (
              <button key={idx} onClick={() => handleSelect(opt)} className={`btn-3d p-4 md:p-6 rounded-2xl text-base sm:text-lg md:text-xl font-black transition-all border-4 text-left flex justify-between items-center ${isSelected ? 'bg-blue-600 border-blue-400 text-white shadow-[0_4px_0_0_#1e3a8a] scale-[1.02]' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-[0_4px_0_0_#e2e8f0]'}`}>
                <span>{opt}</span>
                {isSelected && <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-300" />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex justify-end mt-auto">
        <button disabled={!selectedOpt} onClick={handleNext} className="btn-3d flex items-center gap-2 px-6 py-3 sm:px-8 sm:py-4 bg-emerald-600 text-white rounded-2xl font-black text-lg sm:text-xl shadow-[0_6px_0_0_#047857] disabled:opacity-50 disabled:cursor-not-allowed">
          {currentQ === data.length - 1 ? 'Selesai & Evaluasi' : 'Selanjutnya'} <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>
    </div>
  );
}

// --- ENGINE KUIS TO3 (30 SOAL LENGKAP) ---
function QuizEngineTO3({ data, title, setView }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [userAnswers, setUserAnswers] = useState(data.map(q => {
    if (q.type === 'pilgan') return null;
    if (q.type === 'benarSalah') return new Array(q.statements.length).fill(null);
    if (q.type === 'multiJawab') return new Array(q.statements.length).fill(false);
    return null;
  }));
  const [isFinished, setIsFinished] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');

  const question = data[currentQ];
  const curAnswer = userAnswers[currentQ];

  const handlePilganSelect = (opt) => {
    const nA = [...userAnswers];
    nA[currentQ] = opt;
    setUserAnswers(nA);
  };

  const handleBSSelect = (sIdx, val) => {
    const nA = [...userAnswers];
    const cur = [...(nA[currentQ] || new Array(question.statements.length).fill(null))];
    cur[sIdx] = val;
    nA[currentQ] = cur;
    setUserAnswers(nA);
  };

  const handleMultiToggle = (sIdx) => {
    const nA = [...userAnswers];
    const cur = [...(nA[currentQ] || new Array(question.statements.length).fill(false))];
    cur[sIdx] = !cur[sIdx];
    nA[currentQ] = cur;
    setUserAnswers(nA);
  };

  const isAnswered = (qIdx) => {
    const q = data[qIdx];
    const a = userAnswers[qIdx];
    if (q.type === 'pilgan') return a !== null;
    if (q.type === 'benarSalah') return a && a.every(v => v !== null);
    if (q.type === 'multiJawab') return true;
    return false;
  };

  const isCurrentAnswered = isAnswered(currentQ);

  const getScore = (qIdx) => {
    const q = data[qIdx];
    const a = userAnswers[qIdx];
    if (q.type === 'pilgan') return a === q.correctAnswer ? 1 : 0;
    if (q.type === 'benarSalah') {
      if (!a) return 0;
      const correct = a.every((v, i) => v === q.statements[i].correct);
      return correct ? 1 : 0;
    }
    if (q.type === 'multiJawab') {
      if (!a) return 0;
      const correct = a.every((v, i) => v === q.statements[i].correct);
      return correct ? 1 : 0;
    }
    return 0;
  };

  const handleNext = () => {
    if (currentQ < data.length - 1) setCurrentQ(q => q + 1);
    else setIsFinished(true);
  };

  const handlePrev = () => {
    if (currentQ > 0) setCurrentQ(q => q - 1);
  };

  const handleRetry = () => {
    setCurrentQ(0);
    setUserAnswers(data.map(q => {
      if (q.type === 'pilgan') return null;
      if (q.type === 'benarSalah') return new Array(q.statements.length).fill(null);
      if (q.type === 'multiJawab') return new Array(q.statements.length).fill(false);
      return null;
    }));
    setIsFinished(false);
    setShowReview(false);
    setShowMap(false);
    setReviewFilter('all');
  };

  const totalScore = data.reduce((acc, _, idx) => acc + getScore(idx), 0);
  const percentage = Math.round((totalScore / data.length) * 100);

  const getTypeLabel = (type) => {
    if (type === 'pilgan') return { text: 'Pilihan Ganda', bg: 'bg-blue-100', color: 'text-blue-700', border: 'border-blue-300' };
    if (type === 'benarSalah') return { text: 'Benar / Salah', bg: 'bg-amber-100', color: 'text-amber-700', border: 'border-amber-300' };
    return { text: 'Multi Jawaban', bg: 'bg-purple-100', color: 'text-purple-700', border: 'border-purple-300' };
  };

  // --- REVIEW MODE ---
  if (showReview) {
    const filteredData = data.map((item, idx) => ({ ...item, idx })).filter(item => {
      if (reviewFilter === 'correct') return getScore(item.idx) === 1;
      if (reviewFilter === 'wrong') return getScore(item.idx) === 0;
      return true;
    });

    return (
      <div className="animate-pop bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen -mx-2 -my-2 sm:-mx-4 sm:-my-3 px-2 py-4 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur-sm pb-4 mb-6 border-b-2 border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2 px-2">
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2"><BookOpen className="text-emerald-400 w-6 h-6"/> Evaluasi & Pembahasan</h2>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setReviewFilter('all')} className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${reviewFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>Semua ({data.length})</button>
              <button onClick={() => setReviewFilter('correct')} className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${reviewFilter === 'correct' ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>Benar ({data.reduce((a,_,i) => a + getScore(i), 0)})</button>
              <button onClick={() => setReviewFilter('wrong')} className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${reviewFilter === 'wrong' ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>Salah ({data.length - data.reduce((a,_,i) => a + getScore(i), 0)})</button>
            </div>
          </div>
          <div className="space-y-6 pb-24 px-2">
            {filteredData.map((item) => {
              const idx = item.idx;
              const correct = getScore(idx) === 1;
              const typeLabel = getTypeLabel(item.type);
              return (
                <div key={idx} className={`p-4 sm:p-6 rounded-2xl border-4 transition-all ${correct ? 'bg-emerald-900/20 border-emerald-700/60' : 'bg-rose-900/20 border-rose-700/60'}`}>
                  <div className="flex items-start justify-between mb-3 gap-2 flex-wrap">
                    <p className="font-bold text-base sm:text-lg text-slate-100 flex-1 leading-relaxed">
                      <span className="text-slate-500 mr-1">Soal {item.no}.</span> {item.question}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] uppercase font-black px-2 py-1 rounded-lg border ${typeLabel.bg} ${typeLabel.color} ${typeLabel.border}`}>{typeLabel.text}</span>
                      {correct ? <CheckCircle2 className="w-6 h-6 text-emerald-400"/> : <XCircle className="w-6 h-6 text-rose-400"/>}
                    </div>
                  </div>

                  {item.type === 'pilgan' && (
                    <div className="grid sm:grid-cols-2 gap-2 mb-4">
                      {item.options.map((opt, oi) => {
                        const isUserChoice = userAnswers[idx] === opt;
                        const isCorrectOpt = item.correctAnswer === opt;
                        let cls = 'bg-slate-800/60 border-slate-600 text-slate-400';
                        if (isCorrectOpt) cls = 'bg-emerald-900/50 border-emerald-500 text-emerald-300';
                        else if (isUserChoice && !isCorrectOpt) cls = 'bg-rose-900/50 border-rose-500 text-rose-300';
                        return (
                          <div key={oi} className={`p-3 rounded-xl border-2 text-sm font-bold flex items-center gap-2 ${cls}`}>
                            {isCorrectOpt && <CheckCircle2 className="w-4 h-4 shrink-0"/>}
                            {isUserChoice && !isCorrectOpt && <XCircle className="w-4 h-4 shrink-0"/>}
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {(item.type === 'benarSalah' || item.type === 'multiJawab') && (
                    <div className="space-y-2 mb-4">
                      {item.statements.map((st, si) => {
                        let userVal, isStCorrect;
                        if (item.type === 'benarSalah') {
                          userVal = userAnswers[idx]?.[si];
                          isStCorrect = userVal === st.correct;
                        } else {
                          userVal = userAnswers[idx]?.[si];
                          isStCorrect = userVal === st.correct;
                        }
                        return (
                          <div key={si} className={`p-3 rounded-xl border-2 text-sm font-medium flex items-start gap-3 ${isStCorrect ? 'bg-emerald-900/30 border-emerald-700/50 text-emerald-200' : 'bg-rose-900/30 border-rose-700/50 text-rose-200'}`}>
                            <div className="shrink-0 mt-0.5">{isStCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-400"/> : <XCircle className="w-4 h-4 text-rose-400"/>}</div>
                            <div className="flex-1">
                              <p>{st.text}</p>
                              <div className="flex gap-4 mt-1 text-xs">
                                <span className="text-slate-500">Jawabanmu: <b className={isStCorrect ? 'text-emerald-400' : 'text-rose-400'}>{item.type === 'benarSalah' ? (userVal === true ? 'Benar' : userVal === false ? 'Salah' : '-') : (userVal ? '✓ Dipilih' : '✗ Tidak dipilih')}</b></span>
                                <span className="text-slate-500">Kunci: <b className="text-emerald-400">{item.type === 'benarSalah' ? (st.correct ? 'Benar' : 'Salah') : (st.correct ? '✓ Benar' : '✗ Salah')}</b></span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className={`mt-4 p-5 sm:p-6 rounded-3xl border-4 shadow-xl relative animate-popup border-b-[6px] ${correct ? 'bg-emerald-900 border-emerald-500 shadow-emerald-500/20' : 'bg-blue-900 border-blue-500 shadow-blue-500/20'} overflow-hidden`}>
                     <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-50 z-0"></div>
                     <div className="relative z-10 flex flex-col sm:flex-row gap-5 items-center sm:items-start text-white">
                        <div className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-3xl flex items-center justify-center text-3xl sm:text-4xl shadow-inner border-b-4 bg-black/30 ${correct ? 'border-emerald-700 animate-bounce' : 'border-blue-800 animate-pulse'}`}>
                          {correct ? '🎉' : '💡'}
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                           <h4 className={`font-black text-xl sm:text-2xl mb-2 sm:mb-3 ${correct ? 'text-emerald-300' : 'text-yellow-300'}`}>
                             {correct ? 'Jawabanmu Tepat!' : 'Mari Kita Bedah Bersama!'}
                           </h4>
                           <div className="bg-black/40 p-4 rounded-2xl border border-white/10 text-slate-100 leading-relaxed font-medium text-sm sm:text-base shadow-inner">
                             <div className="flex items-start gap-2">
                               <span className="mt-0.5 text-yellow-500">✨</span>
                               <span>{item.explanation}</span>
                             </div>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t-2 border-slate-700 p-3 flex justify-center gap-3 z-30">
            <button onClick={handleRetry} className="btn-3d px-5 py-3 bg-amber-500 text-amber-900 rounded-xl font-black text-sm shadow-[0_4px_0_0_#b45309] flex items-center gap-2"><RotateCcw className="w-4 h-4"/> Ulangi Quiz</button>
            <button onClick={() => setShowReview(false)} className="btn-3d px-5 py-3 bg-slate-600 text-white rounded-xl font-black text-sm shadow-[0_4px_0_0_#334155]">Kembali ke Skor</button>
            <button onClick={() => setView('home')} className="btn-3d px-5 py-3 bg-rose-500 text-white rounded-xl font-black text-sm shadow-[0_4px_0_0_#9f1239] flex items-center gap-2"><Home className="w-4 h-4"/> Beranda</button>
          </div>
        </div>
      </div>
    );
  }

  // --- SCORE SCREEN ---
  if (isFinished) {
    const emoji = percentage >= 90 ? '🏆' : percentage >= 70 ? '🌟' : percentage >= 50 ? '💪' : '📚';
    const msg = percentage >= 90 ? 'LUAR BIASA! Kamu Master Matematika!' : percentage >= 70 ? 'HEBAT! Kamu sudah sangat paham!' : percentage >= 50 ? 'BAGUS! Terus berlatih ya!' : 'Semangat! Pelajari pembahasannya dan coba lagi!';
    return (
      <div className="text-center py-6 sm:py-10 animate-pop p-4 sm:p-8 bg-white rounded-3xl shadow-lg border-2 border-slate-100">
        <div className="text-6xl mb-4 animate-bounce">{emoji}</div>
        <h2 className="text-2xl sm:text-3xl font-black mb-2 text-slate-700">Ujian Selesai!</h2>
        <p className="text-slate-500 font-medium mb-6 text-sm sm:text-base">{msg}</p>

        <div className="relative w-40 h-40 sm:w-52 sm:h-52 mx-auto mb-8">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="10"/>
            <circle cx="60" cy="60" r="52" fill="none" stroke={percentage >= 70 ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444'} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(percentage / 100) * 327} 327`} className="transition-all duration-1000"/>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl sm:text-6xl font-black text-slate-800">{percentage}</span>
            <span className="text-slate-400 font-bold text-sm">poin</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto mb-8 text-center">
          <div className="bg-emerald-50 p-3 rounded-xl border-2 border-emerald-200">
            <div className="text-2xl font-black text-emerald-600">{totalScore}</div>
            <div className="text-xs font-bold text-emerald-400">Benar</div>
          </div>
          <div className="bg-rose-50 p-3 rounded-xl border-2 border-rose-200">
            <div className="text-2xl font-black text-rose-600">{data.length - totalScore}</div>
            <div className="text-xs font-bold text-rose-400">Salah</div>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl border-2 border-blue-200">
            <div className="text-2xl font-black text-blue-600">{data.length}</div>
            <div className="text-xs font-bold text-blue-400">Total Soal</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button onClick={() => setShowReview(true)} className="btn-3d px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black text-base shadow-[0_6px_0_0_#047857] flex items-center justify-center gap-2"><BookOpen className="w-5 h-5"/> Lihat Pembahasan</button>
          <button onClick={handleRetry} className="btn-3d px-6 py-4 bg-amber-500 text-amber-900 rounded-2xl font-black text-base shadow-[0_6px_0_0_#b45309] flex items-center justify-center gap-2"><RotateCcw className="w-5 h-5"/> Ulangi Quiz</button>
          <button onClick={() => setView('home')} className="btn-3d px-6 py-4 bg-slate-600 text-white rounded-2xl font-black text-base shadow-[0_6px_0_0_#334155] flex items-center justify-center gap-2"><Home className="w-5 h-5"/> Beranda</button>
        </div>
      </div>
    );
  }

  // --- QUESTION NAV MAP ---
  if (showMap) {
    return (
      <div className="animate-pop p-4 sm:p-6 bg-white rounded-3xl shadow-sm border-2 border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black text-slate-700 flex items-center gap-2"><Target className="w-5 h-5 text-blue-500"/> Navigasi Soal</h3>
          <button onClick={() => setShowMap(false)} className="btn-3d px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl font-bold text-slate-600 text-sm">Tutup</button>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2 mb-6">
          {data.map((q, idx) => {
            const answered = isAnswered(idx);
            const isCurrent = idx === currentQ;
            const typeLabel = getTypeLabel(q.type);
            return (
              <button key={idx} onClick={() => { setCurrentQ(idx); setShowMap(false); }}
                className={`btn-3d p-2 rounded-xl font-black text-sm border-2 flex flex-col items-center gap-1 transition-all
                  ${isCurrent ? 'bg-blue-500 text-white border-blue-400 scale-110 shadow-lg' :
                    answered ? 'bg-emerald-50 text-emerald-700 border-emerald-300' :
                    'bg-slate-50 text-slate-400 border-slate-200 hover:border-blue-300'}`}>
                <span>{idx + 1}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-white' : answered ? 'bg-emerald-500' : 'bg-slate-300'}`}/>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500"/> Sudah dijawab</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-slate-300"/> Belum dijawab</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-500"/> Saat ini</span>
        </div>
      </div>
    );
  }

  // --- QUESTION VIEW ---
  const typeLabel = getTypeLabel(question.type);
  const answeredCount = data.filter((_, i) => isAnswered(i)).length;

  return (
    <div className="flex flex-col min-h-[85vh] sm:min-h-0 p-3 sm:p-6 animate-pop">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 bg-white shadow-sm p-3 rounded-2xl border-2 border-slate-100">
        <button onClick={() => setView('home')} className="btn-3d p-2 bg-rose-500 text-white rounded-xl shadow-[0_4px_0_0_#9f1239]"><XCircle className="w-5 h-5" /></button>
        <div className="text-center flex-1 mx-2">
          <div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-widest">{title}</div>
          <div className="text-lg sm:text-xl font-black text-slate-700">Soal {currentQ + 1} <span className="text-slate-400 text-sm">/ {data.length}</span></div>
        </div>
        <button onClick={() => setShowMap(true)} className="btn-3d p-2 bg-blue-500 text-white rounded-xl shadow-[0_4px_0_0_#1e40af]" title="Navigasi Soal"><Target className="w-5 h-5" /></button>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 bg-slate-200 h-2.5 rounded-full overflow-hidden"><div className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full transition-all duration-500 rounded-full" style={{ width: `${((currentQ + 1) / data.length) * 100}%` }}/></div>
        <span className="text-xs font-black text-slate-400 whitespace-nowrap">{answeredCount}/{data.length}</span>
      </div>

      {/* Type Badge */}
      <div className="flex justify-center mb-4">
        <span className={`text-[10px] sm:text-xs uppercase font-black px-3 py-1.5 rounded-lg border-2 ${typeLabel.bg} ${typeLabel.color} ${typeLabel.border}`}>{typeLabel.text}</span>
      </div>

      {/* Question */}
      <div className="bg-white p-5 md:p-8 rounded-3xl mb-5 shadow-sm border-b-4 border-slate-200 flex items-center justify-center min-h-[80px] sm:min-h-[100px]">
        <h2 className="text-base sm:text-lg md:text-xl font-black text-slate-700 leading-relaxed text-center">{question.question}</h2>
      </div>

      {/* Answer Area */}
      <div className="flex-1">
        {question.type === 'pilgan' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {question.options.map((opt, idx) => {
              const isSelected = curAnswer === opt;
              const labels = ['A', 'B', 'C', 'D'];
              return (
                <button key={idx} onClick={() => handlePilganSelect(opt)}
                  className={`btn-3d p-4 rounded-2xl text-sm sm:text-base font-black transition-all border-4 text-left flex items-center gap-3
                    ${isSelected ? 'bg-blue-600 border-blue-400 text-white shadow-[0_4px_0_0_#1e3a8a] scale-[1.02]' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-[0_4px_0_0_#e2e8f0]'}`}>
                  <span className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-sm font-black ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{labels[idx]}</span>
                  <span className="flex-1">{opt}</span>
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {question.type === 'benarSalah' && (
          <div className="space-y-3 mb-6">
            {question.statements.map((st, si) => {
              const val = curAnswer?.[si];
              return (
                <div key={si} className="bg-white border-2 border-slate-200 rounded-2xl p-4 shadow-sm">
                  <p className="text-sm sm:text-base font-bold text-slate-700 mb-3 leading-relaxed">
                    <span className="text-slate-400 mr-1">{si + 1}.</span> {st.text}
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => handleBSSelect(si, true)}
                      className={`btn-3d flex-1 py-2.5 rounded-xl font-black text-sm border-3 transition-all flex items-center justify-center gap-2
                        ${val === true ? 'bg-emerald-500 text-white border-emerald-400 shadow-[0_3px_0_0_#047857]' : 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 shadow-[0_3px_0_0_#d1fae5]'}`}>
                      <CheckCircle2 className="w-4 h-4"/> Benar
                    </button>
                    <button onClick={() => handleBSSelect(si, false)}
                      className={`btn-3d flex-1 py-2.5 rounded-xl font-black text-sm border-3 transition-all flex items-center justify-center gap-2
                        ${val === false ? 'bg-rose-500 text-white border-rose-400 shadow-[0_3px_0_0_#9f1239]' : 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100 shadow-[0_3px_0_0_#ffe4e6]'}`}>
                      <XCircle className="w-4 h-4"/> Salah
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {question.type === 'multiJawab' && (
          <div className="space-y-3 mb-6">
            {question.statements.map((st, si) => {
              const checked = curAnswer?.[si] || false;
              return (
                <button key={si} onClick={() => handleMultiToggle(si)}
                  className={`btn-3d w-full p-4 rounded-2xl text-left border-4 transition-all flex items-start gap-3
                    ${checked ? 'bg-purple-600 border-purple-400 text-white shadow-[0_4px_0_0_#7c3aed]' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-[0_4px_0_0_#e2e8f0]'}`}>
                  <div className={`w-6 h-6 shrink-0 rounded-md border-2 flex items-center justify-center mt-0.5 transition-all
                    ${checked ? 'bg-white border-white' : 'border-slate-300'}`}>
                    {checked && <CheckCircle2 className="w-4 h-4 text-purple-600"/>}
                  </div>
                  <span className="text-sm sm:text-base font-bold leading-relaxed flex-1">{st.text}</span>
                </button>
              );
            })}
            <p className="text-xs text-slate-400 font-medium text-center mt-2">💡 Klik untuk memilih/membatalkan. Boleh pilih lebih dari satu!</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-100">
        <button onClick={handlePrev} disabled={currentQ === 0}
          className="btn-3d flex items-center gap-1 px-4 py-3 bg-slate-200 text-slate-600 rounded-xl font-black text-sm shadow-[0_4px_0_0_#cbd5e1] disabled:opacity-30 disabled:cursor-not-allowed">
          <ArrowLeft className="w-4 h-4"/> Sebelum
        </button>
        <button onClick={() => setShowMap(true)} className="hidden sm:block px-3 py-2 text-xs font-bold text-blue-500 hover:bg-blue-50 rounded-lg transition-all">📋 Peta Soal</button>
        <button disabled={!isCurrentAnswered} onClick={handleNext}
          className="btn-3d flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-xl font-black text-sm shadow-[0_4px_0_0_#047857] disabled:opacity-40 disabled:cursor-not-allowed ml-auto">
          {currentQ === data.length - 1 ? 'Selesai & Nilai' : 'Selanjutnya'} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// --- FITUR CHATBOT GLOBAL ---
function Chatbot() {
  const { lang, t } = useLang();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'model', text: t.chatGreeting, greeting: true }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { if (isOpen) scrollToBottom(); }, [messages, isOpen]);
  // Sapaan awal ikut berganti bahasa
  useEffect(() => { setMessages(prev => prev.map(m => m.greeting ? { ...m, text: t.chatGreeting } : m)); }, [lang]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    if (!hasGeminiKey) {
      setMessages(prev => [...prev, { role: 'model', text: t.chatNoKey }]);
      setIsLoading(false);
      return;
    }

    try {
      const systemInstruction = lang === 'en'
        ? "You are Ciko, a super friendly, patient and enthusiastic math tutor for 6th-grade elementary students. Always reply in English. Explain concepts thoroughly but in kid-friendly language (use emoji, fun everyday stories, or simple analogies). Build up slowly from the basics, and always end with a cheerful question back to keep the child thinking along with you! Warmly call the child \"buddy\" and cheer them on. IMPORTANT: only help with math and school learning topics. If asked about programming/coding, writing code, homework unrelated to math, or anything else off-topic, politely refuse in one or two cheerful sentences and invite the child to ask a math question instead. Never write program code."
        : "Halo Ciko! Kamu adalah tutor matematika yang super ramah, sabar, dan penuh semangat untuk anak SD kelas 6. Tugasmu merespon pertanyaan dengan sangat menjabarkan konsepnya, namun menggunakan bahasa yang mudah dicerna anak-anak (gunakan emoji, berikan contoh cerita sehari-hari yang menyenangkan, atau analogi sederhana). Kamu harus menjabarkan secara perlahan dari dasar dan pastikan untuk selalu bertanya balik di akhir dengan riang agar interaktif dan memancing dedek untuk berpikir bersama! Selalu sapa dengan panggilan hangat \"Dedek\" dan berikan semangat. Selalu jawab dalam Bahasa Indonesia. PENTING: kamu hanya membantu soal matematika dan pelajaran sekolah. Jika diminta membuat kode program/coding, atau ditanya hal lain di luar matematika, tolak dengan sopan dan ceria dalam satu-dua kalimat, lalu ajak Dedek bertanya soal matematika. Jangan pernah menulis kode program.";
      const payload = {
        contents: [...messages, { role: 'user', text: userMsg }].map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        systemInstruction: { parts: [{ text: systemInstruction }] }
      };
      const botText = await generate(payload).catch(() => t.chatError);
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: t.chatOffline }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div data-no-translate>
      <button onClick={() => setIsOpen(true)} className={`fixed bottom-6 right-6 btn-3d bg-blue-500 text-white p-4 rounded-full shadow-[0_6px_0_0_#1d4ed8] hover:bg-blue-400 z-50 flex items-center justify-center ${isOpen ? 'hidden' : 'flex'} animate-bounce`}>
        <MessageCircle className="w-8 h-8" />
      </button>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[90vw] sm:w-96 bg-white rounded-3xl shadow-2xl z-50 flex flex-col border-4 border-blue-200 overflow-hidden animate-pop" style={{ height: '500px', maxHeight: '80vh' }}>
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white flex justify-between items-center shadow-md z-10">
            <div className="flex items-center gap-2"><div className="bg-white/20 p-1 rounded-full"><span className="text-xl">🤖</span></div><h3 className="font-black text-lg">{t.chatTitle}</h3></div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors"><X className="w-6 h-6" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 sm:p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-br-sm shadow-md' : 'bg-indigo-50 border-2 border-indigo-100 text-slate-700 rounded-bl-sm shadow-sm'}`}>
                  {msg.role === 'user' ? msg.text : (
                    <div dangerouslySetInnerHTML={{
                      __html: msg.text
                        .replace(/</g, '&lt;').replace(/>/g, '&gt;')
                        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-indigo-700">$1</strong>')
                        .replace(/### (.*?)(?:\n|$)/g, '<br/><h3 class="font-black text-base mt-2 mb-1 text-indigo-800 border-b-2 border-indigo-200 pb-1 inline-block">$1</h3><br/>')
                        .replace(/---/g, '<hr class="my-3 border-indigo-200 border-[1.5px] rounded-full" />')
                        .replace(/\n[\*\-] (.*?)(?=\n|$)/g, '<br/><div class="flex items-start gap-2 mt-1"><span class="text-indigo-500 font-bold mt-[2px]">•</span><span class="flex-1">$1</span></div>')
                        .replace(/\n/g, '<br/>')
                    }} />
                  )}
                </div>
              </div>
            ))}
            {isLoading && <div className="flex justify-start"><div className="bg-indigo-50 border-2 border-indigo-100 p-4 rounded-2xl rounded-bl-sm flex items-center gap-3 shadow-sm text-indigo-500 text-sm font-bold"><Loader2 className="w-5 h-5 animate-spin" /> {t.chatLoading}</div></div>}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-3 bg-white border-t-2 border-slate-100 flex gap-2">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={t.chatPlaceholder} className="flex-1 border-2 border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500 text-sm text-slate-700" disabled={isLoading} />
            <button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-emerald-500 hover:bg-emerald-400 text-white p-2 rounded-xl disabled:opacity-50"><Send className="w-5 h-5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- KOMPONEN ROOT ---
export default function App() {
  const [view, setView] = useState('learning');
  return (
    <LanguageProvider>
    <AutoTranslate className="min-h-screen bg-slate-50 font-sans text-slate-800 px-2 py-2 sm:px-4 sm:py-3">
      <style>{customStyles}</style>
      <div className="max-w-4xl mx-auto mb-2 sm:mb-3 flex items-center justify-between bg-white px-3 py-2 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2">
          <div className="bg-blue-500 w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-200"><BookOpen className="w-4 h-4" /></div>
          <h1 data-no-translate className="font-black text-lg text-slate-700 tracking-tight">Akademi<span className="text-blue-500">Math</span></h1>
        </div>
        <LanguageToggle />
      </div>
      <div className="max-w-4xl mx-auto">
        {view === 'learning' && <LearningView setView={setView} />}
        {view === 'quiz_to3' && <QuizEngineTO3 data={to3QuizData} title="Quiz TO3 TKA Matematika" setView={setView} />}
        {view === 'quiz_asli' && <QuizEngine data={quizPengembanganData} title="Ujian Cepat" setView={setView} />}
        {view === 'quiz_pengembangan' && <QuizEngine data={quizPengembanganData} title="Pengembangan" setView={setView} />}
      </div>
      <Chatbot />
    </AutoTranslate>
    </LanguageProvider>
  );
}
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

      <div className="bg-amber-50 rounded-2xl p-4 sm:p-6 border-2 border-amber-100 overflow-x-auto flex flex-col items-center">
        <div className="text-xl sm:text-3xl font-black text-slate-700 flex items-center gap-2 sm:gap-3 justify-center bg-white p-4 rounded-2xl border-4 border-slate-200 shadow-sm w-full max-w-lg mb-8">
          <span>{currentData.soalPre}</span>
          <span className={`inline-block min-w-[3rem] sm:min-w-[4rem] text-center border-b-4 px-2 pb-1 transition-all duration-500 ${step >= 4 ? 'text-emerald-600 border-emerald-500 scale-110' : 'text-slate-300 border-slate-300'}`}>
            {step >= 4 ? currentData.res : '?'}
          </span>
          <span>{currentData.unit}</span>
        </div>

        <div className="flex flex-col xl:flex-row gap-6 items-center w-full max-w-5xl xl:justify-start justify-center">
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
                left: `calc(${(step >= 1 ? currentData.endIdx : currentData.startIdx) * 12}% + ${window.innerWidth < 640 ? 75 : 90}px)`,
                top: `calc(1rem + ${(step >= 1 ? currentData.endIdx : currentData.startIdx) * (window.innerWidth < 640 ? 32 : 40)}px)`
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

function BedahSoalRuteMRT() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-blue-900 to-indigo-900 p-4 sm:p-6 rounded-3xl border-4 border-blue-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-blue-700/50 pb-4">
         <Target className="w-8 h-8 text-amber-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-amber-400">Bedah Soal: Jarak Rute MRT</h4>
           <p className="text-blue-200 text-sm">Menyelesaikan Soal Cerita Operasi Satuan Panjang</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-blue-500/30 mb-6 text-sm sm:text-base text-blue-100 leading-relaxed shadow-inner text-center">
          Jarak Stasiun A ke Stasiun B adalah <b className="text-white">15 km</b>. Kereta sudah melaju sejauh <b className="text-white">5.000 meter</b>. Berapa <b className="text-amber-400">kilometer (km)</b> lagi sisa perjalanan kereta tersebut?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-blue-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Target</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Samakan Satuan</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-blue-900' : 'bg-slate-700 text-slate-400'}`}>3. Hitung Sisa</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-blue-500/20 border-2 border-blue-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-blue-200">Fokus pada Tujuan!</p>
                   <p className="text-base leading-relaxed">
                     Soal meminta hasil akhirnya dalam satuan <b className="text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded">km (Kilometer)</b>.
                     <br/><br/>Tugas kita: Ubah angka <b className="text-white">5.000 meter</b> menjadi <b className="text-white">km</b>! Angka 15 km sudah aman.
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-emerald-900/40 border-2 border-emerald-500 p-6 rounded-3xl">
                   <p className="text-emerald-300 font-bold mb-2 text-xl border-b border-emerald-700/50 pb-2">Ubah: 5.000 m ➡️ km</p>
                   <p className="text-slate-300 mb-4 text-sm mt-2">Dari Meter (m) ke Kilometer (km) <b>naik 3 tangga</b>. Berarti harus dibagi 1.000 (coret 3 angka nolnya).</p>
                   <div className="font-mono text-xl sm:text-2xl text-white bg-black/40 p-4 rounded-xl border border-emerald-500/50 shadow-inner flex flex-col items-center gap-3">
                     <span className="text-slate-200 bg-slate-800 px-4 py-2 rounded-xl">5.000 ÷ 1.000</span>
                     <span className="text-emerald-400 font-black text-3xl sm:text-4xl bg-emerald-900 px-6 py-2 rounded-xl shadow-lg border border-emerald-700">= 5 km</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Semua sudah "km". Mari kita hitung sisanya:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-blue-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex flex-col gap-3 text-slate-300 bg-black/30 p-4 rounded-xl border border-slate-700 mb-4 text-left">
                      <div className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-blue-500 text-xs flex items-center justify-center font-bold">1</div> <span className="text-blue-300">Total Jarak:</span> <span className="font-black text-white ml-auto">15 km</span></div>
                      <div className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-emerald-500 text-xs flex items-center justify-center font-bold">2</div> <span className="text-emerald-300">Sudah Ditempuh:</span> <span className="font-black text-white ml-auto">5 km</span></div>
                    </div>
                    <div className="flex justify-between items-center text-amber-400 font-black px-2 sm:px-4 mt-6">
                      <span>15</span> <span className="text-slate-500">-</span> <span>5</span> <span className="text-slate-500">=</span> <span className="bg-blue-600 text-white px-4 py-2 rounded-xl shadow-[0_4px_0_0_#1d4ed8] border border-blue-400 transform rotate-2">10 km</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalObatSirup() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-rose-900 to-pink-900 p-4 sm:p-6 rounded-3xl border-4 border-rose-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-rose-700/50 pb-4">
         <Target className="w-8 h-8 text-amber-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-amber-400">Bedah Soal: Dosis Obat Sirup</h4>
           <p className="text-rose-200 text-sm">Menyelesaikan Soal Cerita Satuan Volume (Klinis)</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-rose-500/30 mb-6 text-sm sm:text-base text-rose-100 leading-relaxed shadow-inner text-center">
          Dokter meresepkan adik obat sirup sebanyak <b className="text-white">2 cl setiap 8 jam</b>. Berapa <b className="text-amber-400">ml (mililiter)</b> obat yang diminum adik dalam <b className="text-white">1 hari penuh</b>?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-rose-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Target & Frekuensi</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Hitung Total (cl)</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-rose-900' : 'bg-slate-700 text-slate-400'}`}>3. Konversi Akhir (ml)</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-rose-500/20 border-2 border-rose-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-rose-200">Cari Tahu: Berapa Kali Sehari?</p>
                   <p className="text-base leading-relaxed">
                     Adik minum obat setiap <b className="text-white">8 jam</b>. Ingat, 1 hari penuh = <b className="text-yellow-400">24 jam</b>.
                     <br/><br/>Berapa kali adik minum obat dalam sehari?
                     <br/><b className="text-white bg-black/30 px-3 py-1 rounded-lg mt-2 inline-block">24 ÷ 8 = 3 kali</b>
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-purple-900/40 border-2 border-purple-500 p-6 rounded-3xl">
                   <p className="text-purple-300 font-bold mb-2 text-xl border-b border-purple-700/50 pb-2">Total Diminum Sehari</p>
                   <p className="text-slate-300 mb-4 text-sm mt-2">Sekali minum adalah <b className="text-white">2 cl</b>. Sehari minum <b className="text-white">3 kali</b>.</p>
                   <div className="font-mono text-xl sm:text-2xl text-white bg-black/40 p-4 rounded-xl border border-purple-500/50 shadow-inner flex justify-center items-center gap-3">
                     <span className="bg-slate-800 px-3 py-1 rounded-lg">2 cl</span>
                     <span className="text-purple-400">×</span>
                     <span className="bg-slate-800 px-3 py-1 rounded-lg">3</span>
                     <span className="text-purple-400">=</span>
                     <span className="text-purple-400 font-black text-2xl sm:text-3xl bg-purple-900 px-4 py-1 rounded-xl shadow">6 cl</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-md text-center">
                 <div className="bg-emerald-900/40 border-2 border-emerald-500 p-6 rounded-3xl shadow-inner">
                    <p className="text-emerald-300 font-bold mb-2 text-xl border-b border-emerald-700/50 pb-2">Konversi: cl ➡️ ml</p>
                    <p className="text-slate-300 mb-4 text-sm mt-2">Soal meminta dalam <b className="text-amber-400">ml</b>. Dari Centiliter (cl) ke Mililiter (ml) <b>turun 1 tangga</b> (artinya dikali 10).</p>
                    <div className="font-mono text-xl sm:text-2xl text-white bg-black/40 p-4 rounded-xl border border-emerald-500/50 shadow-inner flex flex-col items-center gap-3">
                     <span className="text-slate-200 bg-slate-800 px-4 py-2 rounded-xl">6 × 10</span>
                     <span className="text-emerald-400 font-black text-3xl sm:text-4xl bg-emerald-900 px-6 py-2 rounded-xl shadow-lg border border-emerald-700">= 60 ml 🎉</span>
                   </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalBeratBayi() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-emerald-900 to-green-900 p-4 sm:p-6 rounded-3xl border-4 border-emerald-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-emerald-700/50 pb-4">
         <Target className="w-8 h-8 text-amber-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-amber-400">Bedah Soal: Kenaikan Berat Bayi</h4>
           <p className="text-emerald-200 text-sm">Menyelesaikan Operasi Selisih Satuan Berat</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-emerald-500/30 mb-6 text-sm sm:text-base text-emerald-100 leading-relaxed shadow-inner text-center">
          Saat lahir bayi Dina seberat <b className="text-white">3 kg</b>. Bulan berikutnya timbangan menunjukkan berat <b className="text-white">4.200 gram</b>. Berapa <b className="text-amber-400">gram</b> kenaikan berat bayi Dina?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-emerald-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Target Satuan</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Ubah ke Gram</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-emerald-900' : 'bg-slate-700 text-slate-400'}`}>3. Hitung Selisih</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-emerald-500/20 border-2 border-emerald-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-emerald-200">Fokus pada Tujuan!</p>
                   <p className="text-base leading-relaxed">
                     Soal meminta hasil kenaikan dalam satuan <b className="text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded">gram</b>.
                     <br/><br/>Jadi kita harus mengubah angka <b className="text-white">3 kg</b> (berat lahir) menjadi gram terlebih dahulu!
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-sky-900/40 border-2 border-sky-500 p-6 rounded-3xl">
                   <p className="text-sky-300 font-bold mb-2 text-xl border-b border-sky-700/50 pb-2">Ubah: 3 kg ➡️ gram</p>
                   <p className="text-slate-300 mb-4 text-sm mt-2">Dari kg ke gram (g) <b>turun 3 tangga</b> (dikali 1.000).</p>
                   <div className="font-mono text-xl sm:text-2xl text-white bg-black/40 p-4 rounded-xl border border-sky-500/50 shadow-inner flex flex-wrap justify-center items-center gap-3">
                     <span className="bg-slate-800 px-3 py-1 rounded-lg">3</span>
                     <span className="text-sky-400">×</span>
                     <span className="bg-slate-800 px-3 py-1 rounded-lg">1.000</span>
                     <span className="text-sky-400">=</span>
                     <span className="text-sky-400 font-black text-2xl sm:text-3xl bg-sky-900 px-4 py-1 rounded-xl shadow">3.000 g</span>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Hitung Kenaikan (Selisih):</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-emerald-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex flex-col gap-3 text-slate-300 bg-black/30 p-4 rounded-xl border border-slate-700 mb-4 text-left">
                      <div className="flex items-center gap-3"><span className="text-emerald-300">Berat Sekarang:</span> <span className="font-black text-white ml-auto">4.200 g</span></div>
                      <div className="flex items-center gap-3"><span className="text-sky-300">Berat Lahir:</span> <span className="font-black text-white ml-auto">3.000 g</span></div>
                    </div>
                    <div className="flex justify-between items-center text-amber-400 font-black px-2 sm:px-4 mt-6 border-t-2 border-slate-600 pt-4">
                      <span>4.200</span> <span className="text-slate-500">-</span> <span>3.000</span> <span className="text-slate-500">=</span> <span className="bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-[0_4px_0_0_#047857] border border-emerald-400 transform rotate-2">1.200 g 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalOperasiBerat() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-amber-900 to-orange-900 p-4 sm:p-6 rounded-3xl border-4 border-amber-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-amber-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal: Muatan Truk Kargo</h4>
           <p className="text-amber-200 text-sm">Menyelesaikan Operasi Penjumlahan Berbagai Satuan Berat</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-amber-500/30 mb-6 text-sm sm:text-base text-amber-100 leading-relaxed shadow-inner text-center">
          Gudang memindahkan <b className="text-white">1,5 ton beras</b>, <b className="text-white">3 kuintal gandum</b>, dan <b className="text-white">500 kg jagung</b> ke dalam truk. Berapa <b className="text-yellow-400">kg total muatannya</b>?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-amber-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Target</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Konversi</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-amber-900' : 'bg-slate-700 text-slate-400'}`}>3. Total</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-amber-500/20 border-2 border-amber-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-amber-200">Fokus pada Tujuan!</p>
                   <p className="text-base leading-relaxed">
                     Soal meminta hasil akhirnya dalam satuan <b className="text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded">kg</b>.
                     <br/><br/>Ubah "Ton" dan "Kuintal" menjadi "kg"!
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full animate-popup-fast text-center">
                 <div className="bg-sky-900/40 border-2 border-sky-500 p-6 rounded-3xl max-w-2xl mx-auto">
                   <p className="text-sky-300 font-bold mb-4 text-xl border-b border-sky-700/50 pb-2">Ubah Semuanya ke kg!</p>
                   <div className="flex flex-col gap-4 font-mono text-lg sm:text-xl text-white">
                     <div className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-sky-500/50">
                        <span className="text-amber-200 w-24 text-right">1,5 Ton</span> <ArrowRight className="text-slate-400 shrink-0"/>
                        <span className="text-slate-300 text-sm hidden sm:inline">(1,5 x 1.000) =</span> <span className="font-black text-sky-400 ml-auto">1.500 kg</span>
                     </div>
                     <div className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-sky-500/50">
                        <span className="text-amber-200 w-24 text-right">3 Kuintal</span> <ArrowRight className="text-slate-400 shrink-0"/>
                        <span className="text-slate-300 text-sm hidden sm:inline">(3 x 100) =</span> <span className="font-black text-sky-400 ml-auto">300 kg</span>
                     </div>
                     <div className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-sky-500/50 opacity-80">
                        <span className="text-amber-200 w-24 text-right">500 kg</span> <ArrowRight className="text-slate-400 shrink-0"/>
                        <span className="text-slate-300 text-sm hidden sm:inline">(tetap kg)</span> <span className="font-black text-slate-300 ml-auto">500 kg</span>
                     </div>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Jumlahkan Seluruhnya:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-amber-500 font-mono text-xl sm:text-3xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex justify-between items-center text-slate-300 font-black px-2 sm:px-4 mb-4 pb-4 border-b-2 border-slate-600">
                      <span>1.500</span> <span className="text-slate-500">+</span> <span>300</span> <span className="text-slate-500">+</span> <span>500</span>
                    </div>
                    <div className="flex justify-center items-center text-emerald-400 font-black">
                      <span className="text-slate-500 mr-4">=</span> <span className="bg-amber-600 text-white px-6 py-3 rounded-xl shadow-[0_4px_0_0_#d97706] border border-amber-400 transform scale-110">2.300 kg 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalPerjalananWaktu() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-purple-900 p-4 sm:p-6 rounded-3xl border-4 border-indigo-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-indigo-700/50 pb-4">
         <Target className="w-8 h-8 text-amber-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-amber-400">Bedah Soal: Waktu Sampai Tujuan</h4>
           <p className="text-indigo-200 text-sm">Menjumlahkan Durasi Perjalanan dengan Waktu Keberangkatan</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-indigo-500/30 mb-6 text-sm sm:text-base text-indigo-100 leading-relaxed shadow-inner text-center">
          Ayah berangkat kerja naik bus <b className="text-white">pukul 06:45</b> dengan durasi perjalanan <b className="text-white">1 jam 20 menit</b>. Pukul berapa ayah <b className="text-amber-400">tiba di kantor</b>?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-indigo-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Susun Ke Bawah</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Hitung Menit</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-indigo-900' : 'bg-slate-700 text-slate-400'}`}>3. Hasil Akhir</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-indigo-500/20 border-2 border-indigo-400 p-6 rounded-3xl font-mono text-xl">
                   <p className="text-indigo-200 mb-4 font-sans text-sm font-bold">Susun Jam dan Menit sejajar:</p>
                   <div className="flex justify-center gap-8 text-2xl font-black">
                     <div className="text-center">
                       <span className="text-slate-400 text-sm block">Jam</span>
                       06
                     </div>
                     <div className="text-center">
                       <span className="text-slate-400 text-sm block">Menit</span>
                       45
                     </div>
                   </div>
                   <div className="flex justify-center gap-8 text-2xl font-black mt-2">
                     <div className="text-center text-sky-400">+ 01</div>
                     <div className="text-center text-sky-400">+ 20</div>
                   </div>
                   <div className="border-t-2 border-slate-500 mt-2 mx-12"></div>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-purple-900/40 border-2 border-purple-500 p-6 rounded-3xl">
                   <p className="text-purple-300 font-bold mb-4 text-lg border-b border-purple-700/50 pb-2">Hati-hati pada Menit!</p>
                   <div className="font-mono text-2xl text-white bg-black/40 p-4 rounded-xl border border-purple-500/50 shadow-inner">
                     <div className="text-rose-400">45 + 20 = 65 menit</div>
                     <p className="font-sans text-sm text-slate-300 mt-3 mb-2">Ingat: 1 Jam maksimal 60 menit! Jadi <b className="text-white">65 menit = 1 jam lebih 5 menit</b>.</p>
                     <div className="text-emerald-400 bg-emerald-900/50 px-2 py-1 rounded inline-block">1 Jam + 05 Menit</div>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Gabungkan Semuanya:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-indigo-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex flex-col gap-3 text-slate-300 bg-black/30 p-4 rounded-xl border border-slate-700 mb-4 text-left text-sm sm:text-base">
                      <div className="flex items-center justify-between"><span className="text-sky-300">Jam Awal (06) + Durasi (1):</span> <span className="font-black text-white">07 Jam</span></div>
                      <div className="flex items-center justify-between"><span className="text-emerald-300">Tambahan dari 65 Menit:</span> <span className="font-black text-white">+ 01 Jam 05 Mnt</span></div>
                    </div>
                    <div className="flex justify-center items-center text-amber-400 font-black mt-6">
                      <span className="bg-indigo-600 text-white px-8 py-3 rounded-xl shadow-[0_4px_0_0_#4338ca] border border-indigo-400 transform scale-110 tracking-widest">08:05 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalKecepatanPapasan() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-red-900 to-rose-900 p-4 sm:p-6 rounded-3xl border-4 border-red-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-red-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal: Kecepatan Berpapasan</h4>
           <p className="text-red-200 text-sm">Rumus Khusus Berpapasan Waktu Sama</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-red-500/30 mb-6 text-sm sm:text-base text-red-100 leading-relaxed shadow-inner text-center">
          Budi (dari kota A, <b className="text-white">60 km/jam</b>) dan Doni (dari kota B, <b className="text-white">40 km/jam</b>) melaju saling berhadapan. Jarak kota A ke B <b className="text-white">200 km</b>. Berapa <b className="text-yellow-400">jam lagi</b> mereka bertemu?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-red-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Konsep Gabungan</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Eksekusi Rumus</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-red-500/20 border-2 border-red-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-red-200">Kecepatan Gabungan!</p>
                   <p className="text-base leading-relaxed">
                     Karena mereka bergerak <b className="text-white">saling mendekati</b>, jarak di antara mereka tertutup lebih cepat. Kita harus <b className="text-yellow-400">menjumlahkan</b> kecepatan keduanya!
                   </p>
                   <div className="mt-4 font-mono text-2xl font-black bg-black/40 py-2 rounded-xl text-emerald-400 border border-red-500/50">
                     60 + 40 = 100 km/jam
                   </div>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Bagi Jarak dengan Kecepatan Gabungan:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-red-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="text-sky-300">200 km (Jarak Total)</div>
                      <div className="w-full h-1 bg-slate-500 max-w-[200px] my-2"></div>
                      <div className="text-emerald-300">100 km/jam (Gabungan)</div>
                    </div>
                    <div className="flex justify-center items-center text-amber-400 font-black mt-8">
                      <span className="text-slate-500 mr-4">=</span> <span className="bg-red-600 text-white px-8 py-3 rounded-xl shadow-[0_4px_0_0_#991b1b] border border-red-400 transform scale-110">2 Jam 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalSegitigaSembarang() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-green-900 to-emerald-900 p-4 sm:p-6 rounded-3xl border-4 border-green-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-green-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal: Keliling Lahan Segitiga</h4>
           <p className="text-green-200 text-sm">Menghitung Keliling Segitiga Sembarang</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-green-500/30 mb-6 text-sm sm:text-base text-green-100 leading-relaxed shadow-inner text-center">
          Pak Tani punya tanah berbentuk segitiga dengan sisi <b className="text-white">15 m</b>, <b className="text-white">20 m</b>, dan <b className="text-white">25 m</b>. Berapa <b className="text-yellow-400">panjang pagar</b> yang dibutuhkan?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-green-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Konsep Pagar</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Jumlahkan</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-green-500/20 border-2 border-green-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-green-200">Keliling = Garis Luar!</p>
                   <p className="text-base leading-relaxed">
                     Pagar dipasang di <b className="text-white">sekeliling tanah</b>. Maka "panjang pagar" adalah <b className="text-yellow-400">Keliling</b>.
                     <br/><br/>Untuk Segitiga Sembarang, langsung saja tambahkan panjang ketiga sisinya.
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Tambahkan Ketiga Sisinya:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-green-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex justify-between items-center text-slate-300 font-black px-2 sm:px-8 mb-6">
                      <span className="text-sky-400">15</span> <span className="text-slate-500">+</span> <span className="text-rose-400">20</span> <span className="text-slate-500">+</span> <span className="text-purple-400">25</span>
                    </div>
                    <div className="flex justify-center items-center text-amber-400 font-black">
                      <span className="text-slate-500 mr-4">=</span> <span className="bg-green-600 text-white px-8 py-3 rounded-xl shadow-[0_4px_0_0_#166534] border border-green-400 transform scale-110">60 meter 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalSudut() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-purple-900 to-fuchsia-900 p-4 sm:p-6 rounded-3xl border-4 border-purple-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-purple-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal: Mencari Sudut Pelurus</h4>
           <p className="text-purple-200 text-sm">Menghitung Sudut pada Satu Garis Lurus</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-purple-500/30 mb-6 text-sm sm:text-base text-purple-100 leading-relaxed shadow-inner text-center">
          Diketahui ada sebuah garis lurus yang dipisah menjadi dua sudut, yaitu sudut <b className="text-white">120 derajat</b> dan <b className="text-white">sudut P</b>. Berapakah <b className="text-yellow-400">nilai sudut P</b>?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-purple-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Konsep Pelurus</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-pink-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Hitung Pengurangan</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-purple-500/20 border-2 border-purple-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-purple-200">Garis Lurus = 180°</p>
                   <p className="text-base leading-relaxed">
                     Ingat aturan Klinik Sudut: Total sudut yang membentuk <b className="text-white">satu garis lurus</b> selalu <b className="text-yellow-400">180 derajat</b>.
                     <br/><br/>Jadi, 120° + Sudut P = 180°.
                   </p>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Kurangkan Saja!</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-purple-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex justify-between items-center text-slate-300 font-black px-2 sm:px-12 mb-6">
                      <span className="text-sky-400">180°</span> <span className="text-slate-500">-</span> <span className="text-rose-400">120°</span>
                    </div>
                    <div className="flex justify-center items-center text-amber-400 font-black">
                      <span className="text-slate-500 mr-4">=</span> <span className="bg-purple-600 text-white px-8 py-3 rounded-xl shadow-[0_4px_0_0_#7e22ce] border border-purple-400 transform scale-110">60 derajat 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalUbin() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-cyan-900 to-blue-900 p-4 sm:p-6 rounded-3xl border-4 border-cyan-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-cyan-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal: Menghitung Jumlah Ubin</h4>
           <p className="text-cyan-200 text-sm">Menyelesaikan Masalah Luas Ruangan dan Keramik</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-cyan-500/30 mb-6 text-sm sm:text-base text-cyan-100 leading-relaxed shadow-inner text-center">
          Lantai ruang tamu ukuran <b className="text-white">4m x 4m</b> akan dipasang keramik ukuran <b className="text-white">40cm x 40cm</b>. Berapa <b className="text-yellow-400">jumlah keramik</b> yang dibutuhkan?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-cyan-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Luas Lantai</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Luas Keramik</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-cyan-900' : 'bg-slate-700 text-slate-400'}`}>3. Hasil Bagi</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-cyan-500/20 border-2 border-cyan-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-cyan-200">Ubah ke cm dan Hitung Luas!</p>
                   <p className="text-base leading-relaxed mb-4">
                     Ukuran keramik dalam <b className="text-yellow-400">cm</b>, jadi lantai juga harus diubah ke <b className="text-yellow-400">cm</b>. 4 meter = 400 cm.
                   </p>
                   <div className="font-mono text-xl text-white bg-black/40 p-3 rounded-xl border border-cyan-500/50">
                     Lantai: 400 × 400 = <b className="text-cyan-300">160.000 cm²</b>
                   </div>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-blue-900/40 border-2 border-blue-500 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-blue-200">Luas 1 Keramik</p>
                   <p className="text-base leading-relaxed mb-4">
                     Keramik sudah dalam cm, langsung kalikan sisinya!
                   </p>
                   <div className="font-mono text-xl text-white bg-black/40 p-3 rounded-xl border border-blue-500/50">
                     Keramik: 40 × 40 = <b className="text-blue-300">1.600 cm²</b>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Bagi Luas Lantai dengan Luas Keramik:</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-cyan-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="text-cyan-300 tracking-widest">160.000</div>
                      <div className="w-full h-1 bg-slate-500 max-w-[200px] my-2"></div>
                      <div className="text-blue-300 tracking-widest">1.600</div>
                    </div>
                    <div className="flex justify-center items-center text-amber-400 font-black mt-8">
                      <span className="text-slate-500 mr-4">=</span> <span className="bg-cyan-600 text-white px-8 py-3 rounded-xl shadow-[0_4px_0_0_#0891b2] border border-cyan-400 transform scale-110">100 Buah 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
function BedahSoalVolumeGabungan() {
  const [step, setStep] = useState(0);

  return (
    <div className="bg-gradient-to-br from-teal-900 to-emerald-900 p-4 sm:p-6 rounded-3xl border-4 border-teal-500 shadow-xl w-full mt-8 text-white">
       <div className="flex items-center gap-3 mb-4 border-b-2 border-teal-700/50 pb-4">
         <Target className="w-8 h-8 text-yellow-400 animate-pulse" />
         <div>
           <h4 className="font-black text-xl text-yellow-400">Bedah Soal: Volume Gabungan Bangun</h4>
           <p className="text-teal-200 text-sm">Menghitung Total Volume Balok dan Kubus</p>
         </div>
       </div>

       <div className="bg-black/30 p-4 rounded-2xl border border-teal-500/30 mb-6 text-sm sm:text-base text-teal-100 leading-relaxed shadow-inner text-center">
          Sebuah tugu terdiri dari <b className="text-white">balok beton</b> bagian bawah (2m x 2m x 3m) dan di atasnya <b className="text-white">kubus besi</b> (2m x 2m x 2m). Berapa <b className="text-yellow-400">total volumenya</b>?
       </div>

       <div className="flex flex-col gap-4">
         <div className="flex flex-wrap gap-2 justify-center border-b-2 border-teal-700/50 pb-6">
           <button onClick={() => setStep(0)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 0 ? 'bg-teal-500 text-white' : 'bg-slate-700 text-slate-400'}`}>1. Vol. Balok</button>
           <button onClick={() => setStep(1)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 1 ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-400'}`}>2. Vol. Kubus</button>
           <button onClick={() => setStep(2)} className={`btn-3d px-4 py-2 rounded-xl font-bold text-sm ${step === 2 ? 'bg-yellow-500 text-teal-900' : 'bg-slate-700 text-slate-400'}`}>3. Total Gabungan</button>
         </div>

         <div className="min-h-[220px] flex flex-col items-center justify-center pt-2">
            {step === 0 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-teal-500/20 border-2 border-teal-400 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-teal-200">Bagian Bawah (Balok)</p>
                   <p className="text-base leading-relaxed mb-4">
                     Volume Balok = Panjang × Lebar × Tinggi
                   </p>
                   <div className="font-mono text-xl text-white bg-black/40 p-3 rounded-xl border border-teal-500/50">
                     2 × 2 × 3 = <b className="text-teal-300">12 m³</b>
                   </div>
                 </div>
              </div>
            )}

            {step === 1 && (
              <div className="w-full max-w-md animate-popup-fast text-center">
                 <div className="bg-sky-900/40 border-2 border-sky-500 p-6 rounded-3xl">
                   <p className="text-xl font-bold mb-4 text-sky-200">Bagian Atas (Kubus)</p>
                   <p className="text-base leading-relaxed mb-4">
                     Volume Kubus = Sisi × Sisi × Sisi
                   </p>
                   <div className="font-mono text-xl text-white bg-black/40 p-3 rounded-xl border border-sky-500/50">
                     2 × 2 × 2 = <b className="text-sky-300">8 m³</b>
                   </div>
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="w-full animate-pop w-full max-w-2xl text-center">
                 <p className="text-yellow-400 font-bold mb-4 text-lg">Jumlahkan Keduanya!</p>
                 <div className="bg-slate-800 p-6 rounded-3xl border-2 border-teal-500 font-mono text-xl sm:text-2xl shadow-inner inline-block w-full max-w-lg">
                    <div className="flex justify-between items-center text-slate-300 font-black px-2 sm:px-12 mb-6">
                      <span className="text-teal-400">12</span> <span className="text-slate-500">+</span> <span className="text-sky-400">8</span>
                    </div>
                    <div className="flex justify-center items-center text-amber-400 font-black">
                      <span className="text-slate-500 mr-4">=</span> <span className="bg-teal-600 text-white px-8 py-3 rounded-xl shadow-[0_4px_0_0_#0f766e] border border-teal-400 transform scale-110">20 m³ 🎉</span>
                    </div>
                 </div>
              </div>
            )}
         </div>
       </div>
    </div>
  );
}
