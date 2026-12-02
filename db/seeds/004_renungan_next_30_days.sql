-- 30 renungan for 2026-12-03 to 2027-01-01 (Advent, Christmas, New Year). Safe to run again: dates that already have one are skipped.
-- isi_ayat is a paraphrase written for this app, not a published translation (TB-LAI and others are copyrighted).
-- Each row gets a random nature/hiking image; render the files with scripts/renungan-images.sh.
INSERT INTO renungan (date, judul, ayat, isi_ayat, deskripsi, image_url)
SELECT v.date, v.judul, v.ayat, v.isi_ayat, v.deskripsi,
       '/uploads/renungan-nature-' || (1 + floor(random() * 8))::int || '.jpg'
FROM (VALUES
  (DATE '2026-12-03', 'Menatap Gunung, Bersandar pada Pencipta', 'Mazmur 121:1-2', 'Mataku menatap jajaran gunung, dan hatiku bertanya: siapa yang sanggup menolongku? Bantuan bagiku berasal dari TUHAN, yang membentuk langit dan bumi. (parafrase)',
   'Siapa pun yang pernah mendaki tahu rasanya berdiri di kaki gunung dan memandang puncaknya. Jalurnya tampak panjang, napas belum apa-apa sudah terasa berat, dan muncul pertanyaan dalam hati: sanggupkah aku sampai ke atas? Pemazmur mengalami hal serupa. Ia memandang gunung-gunung yang menjulang, lalu menyadari bahwa kekuatannya sendiri tidak cukup.

Dalam hidup sehari-hari, gunung itu bisa berupa tumpukan pekerjaan di kantor, tagihan yang menunggu dibayar, anak yang sedang sulit diajak bicara, atau hasil pemeriksaan kesehatan yang belum keluar. Kita cenderung mencari pertolongan dari mana saja: koneksi, tabungan, atau kemampuan diri. Semua itu memang berguna, tetapi tidak satu pun dapat menjadi tempat bersandar yang terakhir.

Pemazmur mengarahkan pandangannya lebih tinggi dari puncak gunung. Ia mengingat bahwa Allah yang menolongnya adalah Allah yang menciptakan gunung itu sendiri. Jika Ia sanggup membentuk langit dan bumi, Ia juga sanggup menuntun langkah kita di jalur yang paling terjal. Hari ini, sebelum memulai aktivitas, berhentilah sejenak dan sebutkan satu gunung yang sedang Anda hadapi. Serahkan itu kepada Tuhan, lalu melangkahlah satu demi satu dengan tenang.

Doa: Tuhan, Engkaulah penolongku. Ajar aku memandang kepada-Mu ketika jalan di depanku terasa terlalu tinggi untuk didaki.'),
  (DATE '2026-12-04', 'Membuka Jalan bagi Sang Raja', 'Yesaya 40:3', 'Ada suara yang berseru: siapkan jalur bagi TUHAN di tengah gurun, ratakan jalan raya bagi Allah kita melintasi padang yang tandus. (parafrase)',
   'Menjelang kunjungan tamu penting, sebuah kota biasanya sibuk berbenah. Jalan berlubang ditambal, rumput liar dipangkas, dan spanduk dipasang. Semua orang ingin menyambut tamu dengan layak. Yesaya memakai gambaran seperti ini untuk menyampaikan kabar bahwa Allah sendiri akan datang menjumpai umat-Nya.

Masa Adven adalah waktu bagi kita untuk berbenah, bukan terutama rumah atau gedung gereja, melainkan hati. Ada bagian hidup kita yang seperti gurun: kering, sepi, dan jarang disentuh doa. Ada pula jalan yang berliku karena kebiasaan buruk, dendam yang belum dilepaskan, atau kesibukan yang membuat kita lupa bersyukur. Tuhan ingin masuk ke wilayah-wilayah itu.

Menyiapkan jalan bisa dimulai dari hal sederhana. Mungkin dengan mematikan gawai sepuluh menit lebih awal untuk berdoa sebelum tidur. Mungkin dengan menelepon saudara yang lama tidak kita sapa. Mungkin dengan mengakui kesalahan kepada rekan kerja. Langkah kecil seperti ini meratakan jalan agar kasih Tuhan dapat mengalir lebih leluasa dalam keseharian kita.

Kabar baiknya, Tuhan tidak menunggu kita sempurna untuk datang. Ia sendiri yang terlebih dahulu bergerak mendekat. Tugas kita adalah membuka diri dan menyambut-Nya dengan sungguh.

Doa: Tuhan Yesus, aku mau menyiapkan hatiku bagi-Mu. Ratakan bagian hidupku yang berliku dan hadirlah di tempat-tempat yang kering dalam diriku.'),
  (DATE '2026-12-05', 'Langit yang Tak Pernah Berhenti Bercerita', 'Mazmur 19:2', 'Bentangan langit mengabarkan betapa mulianya Allah, dan cakrawala memperlihatkan karya tangan-Nya kepada siapa saja yang mau melihat. (parafrase)',
   'Pernahkah Anda bangun dini hari di tenda, lalu keluar dan mendapati langit penuh bintang? Atau menunggu matahari terbit dari sebuah bukit, ketika semburat jingga perlahan menyingkap lautan awan? Saat-saat seperti itu sering membuat kita terdiam. Tidak perlu banyak kata untuk merasakan bahwa ada Pribadi agung di balik semua keindahan itu.

Pemazmur menyebut langit sebagai pewarta yang setia. Setiap hari, tanpa suara, ia mengisahkan kemuliaan Penciptanya. Sayangnya, di tengah kemacetan kota dan layar ponsel yang terus menyala, kita jarang mendongak. Kita berangkat kerja ketika langit masih gelap dan pulang ketika lampu jalan sudah menyala, tanpa sempat memperhatikan apa yang Tuhan lukiskan di atas kepala kita.

Hari ini adalah hari Sabtu. Cobalah meluangkan waktu sejenak untuk memperhatikan ciptaan Tuhan, entah di taman dekat rumah, di teras, atau dari jendela kamar. Ajak anak atau pasangan untuk melihat awan, mendengar kicau burung, atau menghitung bintang di malam hari. Biarkan keindahan itu menuntun hati kita kepada rasa syukur.

Ketika kita belajar melihat kemuliaan Allah di alam, kita juga lebih mudah melihat tangan-Nya bekerja dalam hal-hal kecil di hidup kita.

Doa: Allah Pencipta, bukalah mataku untuk melihat kemuliaan-Mu dalam ciptaan-Mu hari ini, dan penuhilah hatiku dengan ucapan syukur.'),
  (DATE '2026-12-06', 'Langkah Kokoh di Jalur Terjal', 'Habakuk 3:19', 'ALLAH Tuhanku adalah sumber kekuatanku; Ia membuat kakiku lincah seperti rusa betina dan menuntunku berjalan di tempat-tempat yang tinggi. (parafrase)',
   'Rusa gunung dikenal mampu melompat di antara batu-batu yang curam tanpa tergelincir. Bagi pendaki, pemandangan itu mengagumkan sekaligus membuat iri, sebab kaki manusia mudah goyah di jalur berbatu yang licin. Nabi Habakuk memakai gambaran rusa ini justru di tengah situasi yang sangat sulit: panen gagal, kandang kosong, dan masa depan bangsanya suram.

Yang menarik, Habakuk tidak berkata bahwa Tuhan akan menghapus jalur terjal itu. Ia bersaksi bahwa Tuhan memberinya kaki yang sanggup melewatinya. Iman tidak selalu berarti masalah langsung hilang. Sering kali iman berarti kita diberi kekuatan untuk tetap melangkah dengan mantap di tengah masalah.

Mungkin Anda sedang menapaki jalur yang curam: usaha yang sedang lesu, studi yang terasa berat, atau pelayanan yang melelahkan. Hari Minggu ini, ketika beribadah bersama jemaat, bawalah pergumulan itu kepada Tuhan. Mintalah bukan hanya jalan keluar, tetapi juga kaki yang kuat dan hati yang teguh.

Tuhan yang menuntun Habakuk ke tempat tinggi adalah Tuhan yang sama yang berjalan bersama kita. Ia tahu setiap batu dan tikungan di jalur hidup kita.

Doa: Tuhan, Engkaulah kekuatanku. Teguhkan langkahku di jalan yang sulit dan tuntun aku sampai ke tempat yang Engkau sediakan.'),
  (DATE '2026-12-07', 'Terang Besar bagi yang Berjalan dalam Gelap', 'Yesaya 9:1', 'Orang-orang yang menapaki jalan dalam kegelapan kini menyaksikan cahaya yang terang benderang; atas mereka yang tinggal di negeri bayang-bayang maut, sinar itu telah terbit. (parafrase)',
   'Pendaki yang memulai perjalanan menuju puncak pada dini hari tahu betapa berharganya senter kepala. Tanpa cahaya, jalur yang sudah dikenal pun menjadi asing dan berbahaya. Satu langkah salah bisa berakibat fatal. Karena itu, ketika fajar mulai menyingsing, ada rasa lega yang luar biasa.

Yesaya berbicara kepada umat yang sedang berada dalam masa gelap. Mereka tertekan oleh bangsa lain dan kehilangan arah. Ke dalam situasi itulah Allah menjanjikan terang yang besar. Gereja melihat janji ini digenapi dalam kelahiran Yesus Kristus, Terang yang datang ke dunia.

Kegelapan masih kita jumpai hari ini. Ada keluarga yang sedang berduka, ada pekerja yang baru kehilangan pekerjaan, ada remaja yang bergumul dengan rasa cemas dan kesepian. Kadang kegelapan itu ada di dalam diri kita sendiri. Masa Adven mengingatkan bahwa terang Tuhan tidak menunggu kita keluar dari gelap terlebih dahulu. Terang itu datang menjumpai kita di tempat kita berada.

Sebagai orang yang telah menerima terang, kita juga dipanggil untuk menjadi pembawa cahaya. Sebuah pesan singkat yang menguatkan, kunjungan kepada yang sakit, atau kesediaan mendengarkan dapat menjadi senter kecil bagi seseorang yang sedang berjalan dalam gelap.

Doa: Yesus, Terang dunia, sinarilah sudut-sudut gelap dalam hidupku, dan pakailah aku untuk membawa terang-Mu kepada sesama.'),
  (DATE '2026-12-08', 'Tak Perlu Gentar Karena Tuhan Terangku', 'Mazmur 27:1', 'TUHAN adalah cahaya yang menerangi jalanku dan Dialah yang membebaskanku; jadi, siapa yang perlu kutakuti? TUHAN menjadi benteng yang melindungi hidupku; terhadap siapa aku harus gemetar? (parafrase)',
   'Rasa takut adalah bagian dari hidup manusia. Kita takut gagal dalam ujian, takut kehilangan pekerjaan, takut anak salah pergaulan, atau takut menghadapi masa tua sendirian. Ada pula ketakutan yang tidak jelas bentuknya, yang muncul diam-diam ketika malam tiba dan pikiran tidak bisa berhenti berputar.

Daud, penulis mazmur ini, bukan orang yang hidup tanpa ancaman. Ia pernah dikejar musuh dan dikhianati orang dekat. Namun ia menemukan rahasia keberanian: bukan karena keadaannya aman, melainkan karena ia tahu siapa yang menyertainya. Tuhan adalah terang yang menunjukkan jalan, keselamatan yang membebaskan, dan benteng yang melindungi.

Berani bukan berarti tidak pernah merasa takut. Berani berarti membawa rasa takut itu kepada Tuhan dan tetap melangkah dalam ketaatan. Seorang karyawan tetap jujur walaupun berisiko tidak disukai atasan. Seorang ibu tetap tenang mendampingi anaknya yang sakit. Seorang pelayan gereja tetap setia walaupun pelayanannya tidak terlihat.

Hari ini, tuliskan satu ketakutan yang paling sering mengganggu Anda. Lalu bacalah ayat ini perlahan dan gantikan ketakutan itu dengan pengakuan iman: Tuhan adalah terangku dan benteng hidupku.

Doa: Tuhan, Engkaulah terang dan keselamatanku. Ketika aku takut, ingatkan aku bahwa Engkau menyertaiku dan melindungi hidupku.'),
  (DATE '2026-12-09', 'Tiga Langkah Sederhana yang Tuhan Minta', 'Mikha 6:8', 'Hai manusia, Tuhan sudah memberitahumu apa yang baik dan apa yang Ia kehendaki: bertindak dengan adil, mengasihi dengan setia, dan berjalan dengan rendah hati bersama Allahmu. (parafrase)',
   'Kadang kita membayangkan bahwa menyenangkan hati Tuhan menuntut hal-hal besar: pelayanan yang megah, persembahan yang besar, atau ibadah yang tak pernah putus. Umat Israel pada zaman Mikha juga berpikir demikian. Mereka bertanya apakah Tuhan menginginkan ribuan korban atau persembahan yang luar biasa. Jawaban Tuhan justru sangat sederhana, namun menantang.

Pertama, berlaku adil. Ini nyata dalam hal-hal sehari-hari: membayar upah asisten rumah tangga tepat waktu, tidak memanipulasi laporan di kantor, tidak menyerobot antrean. Kedua, mencintai kesetiaan dan belas kasihan. Ini terlihat ketika kita tetap setia kepada pasangan, sabar terhadap orang tua yang mulai pelupa, dan peduli kepada tetangga yang kesusahan.

Ketiga, hidup dengan rendah hati di hadapan Allah. Gambarannya seperti dua orang yang berjalan bersama di jalan setapak. Kita tidak berlari mendahului Tuhan dengan rencana sendiri, dan tidak pula tertinggal karena malas. Kita mengikuti langkah-Nya, mau dikoreksi, dan mengakui bahwa kita membutuhkan Dia.

Tiga hal ini tidak membutuhkan panggung. Semuanya dapat dilakukan di rumah, di sekolah, di kantor, dan di jalan raya. Justru di tempat-tempat biasa itulah iman kita diuji dan dibentuk.

Doa: Tuhan, ajar aku berlaku adil, mengasihi dengan setia, dan berjalan dengan rendah hati bersama-Mu dalam setiap urusan hari ini.'),
  (DATE '2026-12-10', 'Menyerahkan Peta Perjalanan kepada Tuhan', 'Mazmur 37:5', 'Percayakan seluruh arah hidupmu kepada TUHAN dan andalkanlah Dia; Ia sendiri yang akan bertindak bagimu. (parafrase)',
   'Sebelum mendaki, pendaki yang bijak akan mempelajari peta jalur dan memberi tahu orang lain rencana perjalanannya. Namun ketika kabut turun dan jalur tertutup, peta saja tidak cukup. Di saat seperti itu, pendaki pemula akan sangat bersyukur jika berjalan bersama pemandu yang sudah mengenal gunung itu dengan baik.

Pemazmur mengajak kita menyerahkan jalan hidup kepada Tuhan. Kata yang dipakai menggambarkan tindakan menggulingkan beban dari pundak kita ke pundak orang lain. Kita tetap berjalan, tetap merencanakan, tetap bekerja keras, tetapi kita tidak lagi memikul beban kecemasan sendirian. Tuhan yang memegang arah perjalanan.

Penyerahan seperti ini tidak mudah, terutama bagi kita yang terbiasa mengatur segala sesuatu. Kita ingin tahu hasilnya sekarang: apakah lamaran kerja diterima, apakah anak lulus seleksi sekolah, apakah usaha akan bertahan. Ayat ini tidak menjanjikan bahwa semua akan berjalan sesuai keinginan kita. Yang dijanjikan adalah Tuhan akan bertindak, dan tindakan-Nya selalu baik walaupun waktunya berbeda dengan harapan kita.

Cobalah hari ini menuliskan satu rencana penting dalam hidup Anda, lalu doakan dengan kalimat sederhana: Tuhan, ini kuserahkan kepada-Mu. Setelah itu, kerjakan bagian Anda dengan tekun dan biarkan Tuhan mengerjakan bagian-Nya.

Doa: Tuhan, aku menyerahkan jalan hidupku kepada-Mu. Tolong aku untuk percaya dan bersabar menantikan karya-Mu.'),
  (DATE '2026-12-11', 'Cahaya yang Tak Dapat Dipadamkan', 'Yohanes 1:5', 'Cahaya itu terus bersinar di tengah kegelapan, dan kegelapan tidak pernah mampu mengalahkannya. (parafrase)',
   'Ketika listrik padam di malam hari, satu batang lilin kecil sudah cukup untuk mengubah suasana ruangan. Kita bisa melihat wajah anggota keluarga, menemukan jalan ke dapur, dan rasa panik pun mereda. Kegelapan seluas apa pun tidak bisa menelan nyala kecil itu. Justru semakin gelap ruangan, semakin jelas cahayanya terlihat.

Yohanes memperkenalkan Yesus sebagai Firman yang membawa hidup dan terang. Ia datang ke dunia yang penuh kegelapan: ketidakadilan, kebencian, dosa, dan kematian. Namun kegelapan itu tidak dapat memadamkan terang-Nya. Bahkan salib, yang tampak seperti kemenangan kegelapan, berakhir dengan kebangkitan.

Berita ini menguatkan kita ketika membaca berita yang suram atau menghadapi situasi yang tampak tanpa harapan. Mungkin ada konflik di keluarga yang belum selesai, atau pergumulan pribadi yang sudah lama tidak berubah. Terang Kristus tetap bersinar di sana, walaupun kadang terasa seperti nyala lilin yang kecil.

Di banyak gereja, lilin Adven dinyalakan satu demi satu setiap Minggu. Cahayanya bertambah sedikit demi sedikit menjelang Natal. Seperti itulah iman kita bertumbuh: perlahan, setia, dan pasti. Hari ini, jagalah nyala itu dengan doa, firman, dan persekutuan.

Doa: Tuhan Yesus, terima kasih karena terang-Mu tidak dapat dikalahkan oleh kegelapan. Biarlah terang-Mu terus menyala dalam hatiku dan keluargaku.'),
  (DATE '2026-12-12', 'Setiap Musim Ada dalam Tangan Tuhan', 'Pengkhotbah 3:1', 'Segala hal di dunia ini memiliki musimnya sendiri, dan setiap urusan di bawah langit punya saatnya yang telah ditentukan. (parafrase)',
   'Di Indonesia kita mengenal dua musim, kemarau dan hujan. Para petani paham kapan waktunya membajak, kapan menanam, dan kapan menuai. Para pendaki pun tahu bahwa ada bulan-bulan tertentu ketika jalur ditutup demi memulihkan alam, dan ada waktu yang tepat untuk mendaki. Memaksakan sesuatu di luar musimnya sering kali berakhir dengan kekecewaan.

Pengkhotbah mengingatkan bahwa hidup manusia juga memiliki musim-musimnya. Ada masa sekolah dan masa bekerja, masa membesarkan anak kecil dan masa melepas mereka pergi merantau, masa sehat dan masa sakit, masa bersukacita dan masa berduka. Kita sering ingin melompati musim yang tidak menyenangkan, atau menahan musim yang indah agar tidak berlalu.

Firman ini mengajak kita menerima musim hidup dengan iman. Allah berdaulat atas waktu. Ia hadir dalam musim menanam yang melelahkan maupun musim menuai yang menggembirakan. Tugas kita adalah setia dan bijak menjalani musim yang sedang kita hadapi, tanpa membandingkannya dengan musim orang lain.

Menjelang akhir tahun, luangkan waktu untuk merenungkan musim apa yang sedang Anda jalani. Syukuri yang sudah lewat, terimalah yang sedang berlangsung, dan percayakan yang akan datang kepada Tuhan.

Doa: Tuhan, Engkau memegang setiap musim hidupku. Berilah aku hati yang tenang dan setia menjalani masa yang sedang Engkau percayakan kepadaku.'),
  (DATE '2026-12-13', 'Tenang di Dekat Allah', 'Mazmur 62:2', 'Jiwaku menemukan ketenangan sejati hanya bersama Allah; Dialah sumber pertolongan dan keselamatan hidupku. (parafrase)',
   'Hari Minggu sering kali tidak benar-benar menjadi hari istirahat. Setelah ibadah, ada arisan keluarga, pesan grup yang menumpuk, dan pikiran tentang pekerjaan yang menunggu besok pagi. Tubuh mungkin duduk diam, tetapi hati tetap berlari ke sana kemari mencari rasa aman.

Pemazmur mengakui sesuatu yang sederhana namun dalam: ketenangan yang sesungguhnya hanya ditemukan di dekat Allah. Bukan di saldo tabungan, bukan di jabatan, bukan juga di pujian orang lain. Semua itu bisa berubah dalam sekejap, seperti cuaca di lereng gunung yang tiba-tiba berkabut. Allah tidak berubah. Ia tetap menjadi tempat jiwa kita bisa bersandar tanpa takut terjatuh.

Menjelang akhir tahun, ketika banyak hal terasa harus diselesaikan, cobalah menyisihkan sepuluh menit hari ini tanpa ponsel. Duduklah di teras atau di kamar, tarik napas pelan, lalu serahkan satu per satu kekhawatiranmu kepada Tuhan. Sebutkan namanya: tagihan, kesehatan orang tua, anak yang sedang ujian. Biarkan Allah memegangnya. Ketenangan bukan berarti masalah hilang, melainkan hati kita kembali berpijak pada Dia yang setia.

Doa: Tuhan, ajar aku berhenti sejenak dan menemukan ketenangan di dalam-Mu. Pegang setiap kekhawatiranku dan jadilah sandaran jiwaku hari ini. Amin.'),
  (DATE '2026-12-14', 'Langit di Atas Puncak', 'Yesaya 55:8-9', 'Rencana-Ku tidak sama dengan perhitunganmu, dan cara-Ku bekerja berbeda dari caramu. Seperti langit membentang jauh melampaui bumi, demikianlah jalan dan pikiran-Ku jauh melampaui jalan dan pikiranmu. (parafrase)',
   'Siapa pun yang pernah mendaki gunung tahu rasanya tiba di puncak dan mendongak ke atas. Kita mengira sudah berada di tempat tertinggi, tetapi langit masih terbentang luas tanpa batas di atas kepala. Puncak tertinggi pun tetap kecil di bawah cakrawala.

Begitulah Tuhan mengingatkan umat-Nya melalui Yesaya. Pikiran kita terbatas, sementara hikmat-Nya tidak terukur. Kita sering menyusun rencana dengan rapi: lulus tepat waktu, naik jabatan tahun depan, menikah di usia tertentu. Ketika semuanya tidak berjalan sesuai jadwal, kita mudah kecewa dan bertanya mengapa Tuhan diam.

Ayat ini tidak mengajak kita berhenti berencana, tetapi mengajak kita merendahkan hati. Ada hal-hal yang belum kita pahami hari ini, namun Allah melihat seluruh gambaran hidup kita dari atas. Lamaran kerja yang ditolak, proyek yang tertunda, atau doa yang belum dijawab bisa jadi sedang dipakai Tuhan untuk membentuk kita. Saat merasa bingung, ucapkanlah dengan jujur kepada-Nya, lalu tetap melangkah dengan setia pada hal-hal kecil yang bisa kita kerjakan hari ini.

Doa: Allah yang Mahabijaksana, ketika rencanaku berantakan, tolong aku percaya bahwa jalan-Mu lebih tinggi dan lebih baik. Amin.'),
  (DATE '2026-12-15', 'Fondasi yang Tidak Goyah', 'Matius 7:24', 'Orang yang menyimak ajaran Yesus lalu sungguh-sungguh menjalaninya ibarat seorang yang bijak, yang mendirikan rumahnya di atas dasar batu yang kokoh. (parafrase)',
   'Di musim hujan seperti sekarang, kita sering mendengar kabar rumah retak, tanah longsor, atau tembok roboh karena fondasinya lemah. Dari luar, rumah itu mungkin tampak bagus dan bercat cerah. Namun kekuatan sebuah bangunan tidak ditentukan oleh tampilannya, melainkan oleh apa yang ada di bawah tanah.

Yesus memakai gambaran ini untuk menutup Khotbah di Bukit. Mendengar firman saja belum cukup. Orang yang bijak adalah dia yang mendengar lalu melakukannya. Kita bisa rajin ikut persekutuan, hafal banyak ayat, bahkan aktif melayani, tetapi jika firman tidak benar-benar membentuk sikap kita di rumah, di kantor, dan di jalan, fondasi kita masih rapuh.

Cobalah periksa hari ini satu ajaran Yesus yang paling sulit kamu lakukan. Mungkin mengampuni rekan kerja yang menjatuhkanmu, berkata jujur saat mengisi laporan, atau bersabar menghadapi anak yang rewel. Pilih satu langkah kecil dan lakukan dengan sungguh-sungguh. Fondasi tidak dibangun dalam sehari, tetapi setiap ketaatan kecil menambah satu lapis batu yang menopang hidup kita ketika badai datang.

Doa: Tuhan Yesus, jangan biarkan aku hanya menjadi pendengar firman. Mampukan aku melakukannya, supaya hidupku berdiri teguh di atas-Mu. Amin.'),
  (DATE '2026-12-16', 'Berlari dengan Langkah yang Ringan', 'Ibrani 12:1', 'Karena kita dikelilingi oleh begitu banyak saksi iman, marilah kita melepaskan setiap beban dan dosa yang mudah menjerat langkah, lalu berlari dengan tekun menempuh lintasan yang telah disiapkan bagi kita. (parafrase)',
   'Pendaki berpengalaman selalu memilih isi tasnya dengan cermat. Setiap barang yang tidak perlu akan terasa sangat berat setelah berjam-jam menanjak. Botol tambahan, baju cadangan yang berlebihan, atau peralatan yang tidak dipakai bisa membuat langkah melambat dan napas cepat habis.

Penulis Ibrani mengajak kita melihat iman seperti perjalanan panjang, bukan lari cepat seratus meter. Kita membutuhkan ketekunan, dan ketekunan itu sulit jika kita memikul beban yang tidak perlu. Beban itu bisa berupa dendam lama, kebiasaan buruk yang terus kita maklumi, rasa iri melihat hidup orang lain di media sosial, atau kesibukan yang menjauhkan kita dari Tuhan dan keluarga.

Kita juga tidak berjalan sendirian. Ada para saksi iman yang telah lebih dulu menempuh jalan ini, dan ada saudara seiman di sekitar kita yang saling menguatkan. Hari ini, tanyakan pada dirimu: beban apa yang perlu aku letakkan? Mungkin kamu perlu meminta maaf, menutup satu aplikasi, atau mengatur ulang jadwal agar ada waktu berdoa. Lepaskan satu beban, lalu lanjutkan perjalanan dengan langkah yang lebih ringan dan mata yang tertuju kepada Yesus.

Doa: Tuhan, tunjukkan beban yang perlu kulepaskan. Beri aku ketekunan untuk terus berjalan bersama-Mu sampai garis akhir. Amin.'),
  (DATE '2026-12-17', 'Jalan Setapak Menuju Sukacita', 'Mazmur 16:11', 'Engkau menunjukkan kepadaku arah menuju hidup yang sejati; bersama-Mu ada sukacita yang meluap, dan di dekat-Mu ada kebahagiaan yang tidak berkesudahan. (parafrase)',
   'Di hutan, jalan setapak yang benar sering tidak terlihat jelas. Ada percabangan, semak yang menutupi jalur, dan tanda yang mulai pudar. Pendaki yang bijak tidak mengandalkan perasaannya sendiri, melainkan mengikuti peta dan pemandu yang mengenal medan.

Pemazmur bersaksi bahwa Tuhanlah yang menunjukkan jalan kehidupan. Dunia menawarkan banyak jalur pintas menuju kebahagiaan: belanja untuk menghibur diri, mengejar pengakuan, atau menyibukkan diri tanpa henti. Jalur-jalur itu terlihat menjanjikan, tetapi sering berakhir di tempat yang kosong. Sukacita yang penuh justru ditemukan dalam kehadiran Tuhan sendiri.

Sukacita ini tidak selalu berarti hidup tanpa masalah. Seorang ibu yang merawat anak sakit, karyawan yang berangkat subuh naik KRL, atau mahasiswa yang berjuang menyelesaikan skripsi tetap dapat mengalami sukacita ketika menyadari bahwa Tuhan menyertai setiap langkahnya. Hari ini, sebelum memulai aktivitas, mintalah Tuhan menuntun keputusan-keputusan kecilmu. Di sela kesibukan, berhentilah sejenak untuk bersyukur atas satu hal baik yang kamu alami. Perlahan, kita akan belajar bahwa berjalan bersama-Nya adalah sukacita itu sendiri.

Doa: Tuhan, tuntun aku di jalan kehidupan-Mu. Penuhi hatiku dengan sukacita karena Engkau hadir bersamaku. Amin.'),
  (DATE '2026-12-18', 'Tak Ada yang Mustahil bagi-Nya', 'Lukas 1:37', 'Tidak ada satu perkara pun yang terlalu sulit bagi Allah untuk dilakukan. (parafrase)',
   'Masa Adven mengajak kita menantikan kedatangan Kristus dengan hati yang berjaga. Dalam kisah ini, malaikat Gabriel menyampaikan kabar yang sulit dipahami kepada Maria, seorang perempuan muda dari kota kecil Nazaret. Ia akan mengandung Anak Allah. Maria bertanya bagaimana mungkin hal itu terjadi, dan jawaban malaikat sangat sederhana: bagi Allah tidak ada yang mustahil.

Ayat ini bukan janji bahwa Tuhan akan mengabulkan semua keinginan kita. Ini adalah pengakuan bahwa Allah berkuasa melakukan rencana-Nya, bahkan ketika keadaan tampak buntu. Maria tidak menerima penjelasan lengkap, tetapi ia memilih percaya dan berkata bahwa ia bersedia menjadi hamba Tuhan.

Mungkin kamu sedang menghadapi situasi yang terasa tanpa jalan keluar: hubungan keluarga yang dingin, pergumulan kesehatan, atau pelayanan yang seolah tidak berbuah. Belajarlah dari Maria. Bawa pertanyaanmu dengan jujur kepada Tuhan, lalu serahkan dirimu kepada kehendak-Nya. Allah yang membuat Firman menjadi manusia di dalam rahim seorang gadis sederhana sanggup bekerja di tengah keterbatasan kita, dengan cara dan waktu-Nya sendiri.

Doa: Allah yang berkuasa, ketika aku melihat jalan buntu, ingatkan aku bahwa tidak ada yang mustahil bagi-Mu. Jadikan aku hamba yang taat seperti Maria. Amin.'),
  (DATE '2026-12-19', 'Melimpah dalam Pengharapan', 'Roma 15:13', 'Kiranya Allah, sumber segala pengharapan, memenuhi hatimu dengan sukacita dan damai saat kamu percaya kepada-Nya, sehingga oleh kuasa Roh Kudus pengharapanmu terus bertambah. (parafrase)',
   'Menjelang Natal, jalan-jalan dipenuhi lampu dan pusat perbelanjaan memutar lagu-lagu ceria. Namun tidak semua orang merasakan suasana yang sama. Ada yang baru kehilangan orang yang dikasihi, ada yang kontraknya tidak diperpanjang, ada yang merayakan jauh dari keluarga. Di balik keramaian, banyak hati yang sebenarnya lelah.

Paulus menutup nasihatnya kepada jemaat di Roma dengan sebuah berkat. Ia menyebut Allah sebagai sumber pengharapan. Artinya, pengharapan kita tidak bergantung pada keadaan yang membaik, melainkan pada pribadi Allah yang setia. Sukacita dan damai sejahtera itu datang ketika kita percaya, dan Roh Kudus sendiri yang membuat pengharapan itu bertumbuh, bahkan di musim yang sulit.

Pengharapan juga perlu dibagikan. Hari ini, pikirkan satu orang di sekitarmu yang mungkin sedang berjalan dalam masa gelap. Kirimkan pesan singkat, ajak minum kopi, atau doakan dia secara khusus. Kehadiran sederhana kita bisa menjadi cara Tuhan menyalakan kembali harapan di hati seseorang. Seperti lilin Adven yang dinyalakan satu per satu, terang kecil yang kita bagikan dapat menghangatkan banyak orang.

Doa: Allah sumber pengharapan, penuhi aku dengan sukacita dan damai-Mu. Pakailah aku untuk menyalakan harapan bagi orang yang sedang lelah. Amin.'),
  (DATE '2026-12-20', 'Ujian yang Menumbuhkan Ketekunan', 'Yakobus 1:2-3', 'Saudara-saudaraku, ketika berbagai kesulitan datang menghampiri, sambutlah itu dengan sukacita, sebab kamu tahu bahwa iman yang diuji akan menumbuhkan ketabahan. (parafrase)',
   'Nasihat Yakobus terdengar aneh pada awalnya. Bagaimana mungkin kita bersukacita ketika masalah datang? Siapa yang senang saat motor mogok di tengah hujan, anak sakit menjelang ujian, atau atasan menolak hasil kerja yang sudah disiapkan berminggu-minggu?

Yakobus tidak meminta kita berpura-pura bahagia atau menyangkal rasa sakit. Ia mengajak kita melihat lebih jauh dari kesulitan itu sendiri. Seperti otot yang menjadi kuat karena dilatih, iman pun bertumbuh ketika diuji. Pendaki yang pernah melewati tanjakan terjal dan cuaca buruk akan lebih siap menghadapi perjalanan berikutnya. Pengalaman sulit membentuk ketekunan yang tidak bisa dipelajari dari buku.

Sukacita yang dimaksud Yakobus bersumber dari keyakinan bahwa Tuhan sedang bekerja di dalam proses. Ia tidak membiarkan penderitaan kita sia-sia. Hari ini, ingatlah satu masa sulit yang pernah kamu lalui. Apa yang Tuhan ajarkan melalui masa itu? Mungkin kesabaran, kerendahan hati, atau kepekaan terhadap penderitaan orang lain. Bersyukurlah untuk pelajaran itu, dan percayalah bahwa ujian yang sedang kamu hadapi sekarang pun sedang membentukmu menjadi pribadi yang lebih teguh.

Doa: Tuhan, ketika ujian datang, tolong aku melihat tangan-Mu yang sedang membentukku. Beri aku ketekunan dan hati yang tetap bersyukur. Amin.'),
  (DATE '2026-12-21', 'Kecaplah Kebaikan Tuhan', 'Mazmur 34:9', 'Cobalah sendiri dan rasakan betapa baiknya TUHAN; bahagialah setiap orang yang menjadikan Dia tempat berlindung. (parafrase)',
   'Kita bisa membaca ulasan tentang sebuah warung soto yang terkenal, melihat fotonya, dan mendengar cerita teman tentang lezatnya kuah itu. Namun semua itu tidak sama dengan duduk sendiri di bangku kayu dan mencicipinya. Ada pengalaman yang hanya bisa dikenal dengan merasakannya langsung.

Daud menulis mazmur ini setelah melewati masa yang menegangkan dalam pelariannya. Ia tidak berbicara dari teori, melainkan dari pengalaman pribadi bahwa Tuhan sungguh baik dan dapat dipercaya. Undangannya sederhana: jangan hanya mendengar tentang Tuhan dari orang lain, tetapi alamilah sendiri kebaikan-Nya.

Banyak dari kita mengenal Tuhan sejak sekolah minggu, tetapi iman kita bisa menjadi kebiasaan yang hambar. Hari ini, cobalah memperhatikan kebaikan Tuhan dalam hal-hal sehari-hari: makanan di meja, perjalanan pulang yang selamat, tawa anak di rumah, atau rekan yang membantu saat pekerjaan menumpuk. Tuliskan tiga hal itu sebelum tidur. Ketika kita belajar berlindung kepada-Nya dalam perkara kecil, kita akan semakin yakin untuk bersandar kepada-Nya dalam perkara besar. Menjelang Natal, kebaikan Tuhan yang terbesar adalah kehadiran Kristus sendiri bagi kita.

Doa: Tuhan yang baik, buka mataku untuk merasakan kebaikan-Mu setiap hari. Jadilah tempat perlindunganku yang teguh. Amin.'),
  (DATE '2026-12-22', 'Imanuel, Allah Hadir Bersama Kita', 'Yesaya 7:14', 'Tuhan sendiri akan memberikan sebuah tanda: seorang gadis akan hamil dan melahirkan seorang putra, dan anak itu akan diberi nama Imanuel, yang berarti Allah ada bersama kita. (parafrase)',
   'Nubuat ini pertama kali disampaikan kepada Raja Ahas di tengah ancaman perang. Kerajaannya terkepung dan hatinya gentar seperti pepohonan yang bergoyang diterpa angin. Di saat itulah Allah memberi tanda: seorang anak akan lahir, dan namanya Imanuel. Berabad-abad kemudian, para penulis Injil melihat janji ini digenapi secara sempurna dalam kelahiran Yesus.

Nama Imanuel adalah inti dari Natal. Allah tidak menonton pergumulan manusia dari kejauhan. Ia datang, mengambil rupa seorang bayi, lahir di tempat sederhana, dan tinggal di tengah-tengah kita. Ia mengenal rasa lapar, lelah, ditolak, dan berduka. Karena itu, tidak ada bagian hidup kita yang terlalu gelap atau terlalu biasa untuk dimasuki-Nya.

Dalam kesibukan mempersiapkan Natal, latihan paduan suara, dekorasi gereja, atau perjalanan mudik, jangan sampai kita kehilangan makna nama ini. Allah beserta kita di ruang rapat, di dapur, di ruang tunggu rumah sakit, dan di jalan yang macet. Hari ini, sadari kehadiran-Nya di setiap tempat yang kamu datangi, dan biarkan kesadaran itu menenangkan hatimu yang gelisah.

Doa: Tuhan Yesus, Imanuel, terima kasih karena Engkau datang dan tinggal bersama kami. Biarlah aku menyadari kehadiran-Mu di setiap langkah hidupku. Amin.'),
  (DATE '2026-12-23', 'Kabar Baik di Tengah Malam yang Sunyi', 'Lukas 2:10-11', 'Malaikat itu meminta para gembala untuk tidak gentar, sebab ia datang membawa berita yang menggembirakan bagi semua orang. Pada hari ini, di kota Daud, telah lahir Sang Penyelamat bagimu, yakni Kristus yang adalah Tuhan. (parafrase)',
   'Para gembala bukan orang penting. Mereka bekerja di malam hari, jauh dari keramaian, menjaga domba di padang yang dingin. Justru kepada merekalah kabar kelahiran Yesus pertama kali disampaikan. Allah tidak memulai Natal dari istana, melainkan dari lapangan rumput tempat orang-orang biasa bekerja keras.

Menjelang Natal, banyak dari kita sibuk sekali. Ada laporan akhir tahun yang harus selesai, latihan paduan suara, persiapan kebaktian, belanja kue, dan perjalanan mudik yang macet. Di tengah semua itu, mudah sekali kita merasa bahwa sukacita Natal hanyalah milik mereka yang punya waktu luang. Padahal malaikat berkata bahwa kabar ini untuk semua orang, termasuk pekerja shift malam, sopir ojek daring, perawat di rumah sakit, dan ibu yang lelah di dapur.

Kata pertama malaikat adalah jangan takut. Mungkin tahun ini meninggalkan banyak kekhawatiran: soal pekerjaan, kesehatan, atau anak-anak. Kabar baik Natal tidak menghapus semua masalah dalam semalam, tetapi memberi kita alasan untuk berharap. Penyelamat sudah datang, dan Ia hadir di tengah kehidupan kita yang sederhana.

Hari ini, berhentilah sejenak di sela kesibukan. Tarik napas, dengarkan kembali kabar baik itu, dan biarkan hatimu disegarkan.

Doa: Tuhan Yesus, terima kasih karena kabar baik-Mu juga ditujukan kepadaku. Tenangkan ketakutanku dan penuhi hatiku dengan sukacita-Mu hari ini. Amin.'),
  (DATE '2026-12-24', 'Nama yang Membawa Pembebasan', 'Matius 1:21', 'Seorang putra akan lahir dari Maria, dan engkau diminta menamai-Nya Yesus, sebab Ia datang untuk melepaskan umat-Nya dari kuasa dosa. (parafrase)',
   'Malam Natal selalu punya suasana yang khas. Lilin-lilin dinyalakan, lagu Malam Kudus dinyanyikan pelan, dan keluarga duduk berdampingan di bangku gereja. Di tengah keindahan itu, Matius mengingatkan kita tentang alasan terdalam kelahiran Yesus: Ia datang untuk menyelamatkan.

Yusuf menerima pesan ini ketika hidupnya sedang kacau. Rencananya menikah dengan Maria tiba-tiba berubah menjadi pergumulan besar. Namun Allah berbicara di tengah kebingungannya dan memberikan nama bagi Sang Bayi. Nama Yesus berarti Tuhan menyelamatkan. Nama itu adalah janji, bukan sekadar sebutan.

Kita sering mengira yang paling kita butuhkan adalah jalan keluar dari masalah keuangan, konflik keluarga, atau tekanan di kantor. Semua itu nyata dan Tuhan peduli. Tetapi kebutuhan kita yang terdalam adalah dipulihkan dari dosa: dari sikap egois, kata-kata yang melukai, kepahitan yang kita simpan bertahun-tahun. Yesus datang bukan hanya untuk menghibur, melainkan untuk membebaskan dan memperbarui hati.

Malam ini, ketika lilin di tanganmu menyala, ingatlah bahwa terang itu menunjuk kepada Pribadi yang sanggup mengubah hidup. Mungkin ada seseorang yang perlu kamu maafkan, atau kesalahan yang perlu kamu akui di hadapan Tuhan. Bawalah semuanya kepada Yesus, karena memang untuk itulah Ia datang.

Doa: Tuhan Yesus, terima kasih karena Engkau datang untuk menyelamatkanku. Bebaskan hatiku dari dosa yang mengikat, dan biarlah terang-Mu menyala dalam hidupku. Amin.'),
  (DATE '2026-12-25', 'Pujian di Langit, Damai di Bumi', 'Lukas 2:14', 'Segala hormat bagi Allah di ketinggian surga, dan damai turun ke bumi bagi manusia yang menerima kemurahan-Nya. (parafrase)',
   'Selamat Natal! Hari ini gereja-gereja penuh, rumah-rumah terbuka untuk tamu, dan meja makan dipenuhi hidangan. Di tengah sukacita itu, kita diajak mendengar kembali nyanyian para malaikat di padang Efrata. Nyanyian mereka punya dua arah: ke atas, memuliakan Allah, dan ke bawah, membawa damai bagi manusia.

Natal sejati dimulai dengan menempatkan Allah di tempat yang paling tinggi. Bukan pohon terang yang paling megah, bukan baju baru, bukan juga jumlah tamu yang datang. Semua itu boleh dinikmati dengan syukur, tetapi pusatnya tetap Allah yang begitu mengasihi dunia sampai mengutus Putra-Nya.

Ketika Allah dimuliakan, damai mulai mengalir. Damai Natal bukan sekadar suasana tenang, melainkan hubungan yang dipulihkan, pertama dengan Allah, lalu dengan sesama. Mungkin hari ini kamu akan bertemu saudara yang lama tidak bertegur sapa, atau anggota keluarga yang sering berbeda pendapat denganmu. Natal adalah kesempatan untuk membawa damai itu ke ruang tamu, ke meja makan, dan ke grup percakapan keluarga.

Mari rayakan hari ini dengan hati yang memuji Tuhan dan tangan yang terulur untuk berdamai. Sapalah tetangga yang merayakan sendirian, kunjungi yang sakit, dan bagikan berkat kepada yang membutuhkan.

Doa: Allah Bapa, kami memuliakan Engkau atas kelahiran Yesus. Jadikan kami pembawa damai-Mu di rumah dan di mana pun kami berada hari ini. Amin.'),
  (DATE '2026-12-26', 'Allah yang Memilih Tinggal Dekat', 'Yohanes 1:14', 'Sang Firman hadir sebagai manusia sejati dan berkemah di antara kita. Kita telah menyaksikan sendiri cahaya kemuliaan-Nya sebagai Putra satu-satunya dari Bapa, yang melimpah dengan anugerah dan kebenaran. (parafrase)',
   'Sehari setelah Natal, suasana biasanya mulai berubah. Tamu sudah pulang, piring kotor menumpuk, dan sisa kue tinggal sedikit. Bagi sebagian orang, ada rasa sepi setelah keramaian. Yohanes mengingatkan kita bahwa makna Natal tidak selesai pada tanggal 25. Allah tidak hanya mampir sebentar, tetapi memilih tinggal bersama kita.

Kata yang dipakai Yohanes menggambarkan seseorang yang mendirikan kemah di tengah perkemahan. Bayangkan para pendaki yang beristirahat di pos gunung. Mereka berbagi api unggun, minuman hangat, dan cerita perjalanan. Begitulah Yesus: Ia masuk ke dalam perjalanan hidup kita, merasakan lelah, lapar, dan duka seperti kita.

Karena Ia tinggal dekat, kita tidak pernah menjalani hari-hari biasa sendirian. Ketika kamu kembali bekerja, berdesakan di KRL, mengurus anak yang mulai bosan liburan, atau menghadapi tagihan setelah perayaan, Tuhan tetap hadir. Kemuliaan-Nya justru tampak dalam anugerah dan kebenaran yang Ia berikan di tengah rutinitas.

Hari ini, coba perhatikan tanda-tanda kehadiran Tuhan dalam hal sederhana: senyum anggota keluarga, pertolongan kecil dari rekan, atau ketenangan saat berdoa. Allah yang besar memilih menjadi dekat.

Doa: Tuhan Yesus, terima kasih karena Engkau mau tinggal di tengah hidupku. Buka mataku untuk melihat anugerah-Mu dalam hari-hari yang biasa. Amin.'),
  (DATE '2026-12-27', 'Waktu Tuhan Selalu Tepat', 'Galatia 4:4', 'Ketika saat yang ditentukan Allah akhirnya tiba, Ia mengutus Putra-Nya, yang lahir dari seorang perempuan dan hidup di bawah hukum Taurat. (parafrase)',
   'Bangsa Israel menunggu Mesias selama ratusan tahun. Generasi demi generasi berdoa, berharap, dan kadang hampir putus asa. Namun Paulus menegaskan bahwa Yesus datang tepat pada waktunya. Allah tidak terlambat dan tidak terburu-buru.

Menunggu memang tidak mudah. Mungkin kamu sedang menanti jawaban lamaran kerja, kesembuhan orang tua, jodoh, keturunan, atau pemulihan hubungan yang retak. Akhir tahun sering membuat penantian itu terasa lebih berat, karena kita membandingkan diri dengan orang lain yang tampaknya sudah mendapat apa yang mereka harapkan.

Petani di desa memahami hal ini dengan baik. Benih yang ditanam tidak bisa dipaksa tumbuh lebih cepat. Ada musim hujan, ada masa menunggu, dan ada waktu panen. Petani tetap bekerja setia sambil percaya bahwa waktunya akan tiba. Demikian pula kita dipanggil untuk tetap setia dalam hal-hal kecil sambil mempercayai rencana Tuhan.

Perhatikan juga bahwa Yesus lahir dari seorang perempuan dan hidup di bawah hukum. Ia benar-benar masuk ke dalam keterbatasan manusia. Allah yang mengatur waktu juga memahami rasanya menjalani waktu itu. Karena itu, kita dapat menyerahkan penantian kita kepada-Nya dengan tenang.

Doa: Bapa, ajar aku untuk percaya pada waktu-Mu. Berikan kesabaran dan kesetiaan selama aku menanti, karena Engkau tidak pernah terlambat. Amin.'),
  (DATE '2026-12-28', 'Belajar Bijak dari Hari yang Terbatas', 'Mazmur 90:12', 'Tuhan, tolong kami memahami betapa terbatasnya waktu hidup kami, agar hati kami bertumbuh dalam kebijaksanaan. (parafrase)',
   'Tinggal beberapa hari lagi tahun ini berakhir. Kalender di dinding hampir habis, dan banyak orang mulai menghitung: berapa target yang tercapai, berapa yang tertunda. Pemazmur mengajak kita menghitung dengan cara yang berbeda, bukan sekadar menghitung pencapaian, melainkan menyadari bahwa hari-hari kita terbatas.

Kesadaran ini bukan untuk membuat kita cemas, tetapi untuk membuat kita bijak. Ketika kita tahu waktu itu berharga, kita akan lebih berhati-hati menggunakannya. Kita tidak lagi menunda meminta maaf, tidak terlalu lama menggulir layar ponsel tanpa tujuan, dan tidak mengorbankan keluarga demi hal-hal yang sebenarnya kurang penting.

Cobalah luangkan waktu hari ini untuk merenung. Duduklah dengan secangkir teh, buka catatan, dan tanyakan beberapa hal sederhana. Kapan aku merasa paling dekat dengan Tuhan tahun ini? Siapa yang sudah kuabaikan? Kebiasaan apa yang perlu kulepaskan, dan kebiasaan baik apa yang ingin kumulai? Jawablah dengan jujur di hadapan Tuhan.

Hati yang bijaksana tidak lahir dari banyaknya pengetahuan, tetapi dari kesediaan untuk diajar oleh Tuhan. Mintalah kepada-Nya agar sisa hari di tahun ini, dan seluruh tahun yang akan datang, dipakai untuk hal-hal yang sungguh bernilai.

Doa: Tuhan, ajar aku menghargai setiap hari yang Engkau berikan. Berikan aku hati yang bijak untuk memakai waktuku bagi kemuliaan-Mu dan kebaikan sesama. Amin.'),
  (DATE '2026-12-29', 'Terus Mendaki Menuju Puncak', 'Filipi 3:13-14', 'Aku tidak menganggap diriku sudah tiba di tujuan. Satu hal yang kulakukan: aku melepaskan apa yang sudah lewat, mengarahkan diri ke depan, dan terus melangkah menuju garis akhir untuk menerima hadiah dari panggilan Allah di dalam Kristus Yesus. (parafrase)',
   'Siapa pun yang pernah mendaki gunung tahu rasanya. Di tengah jalur yang menanjak, kaki terasa berat dan napas tersengal. Kalau terlalu sering menoleh ke belakang, kita bisa tergelincir atau kehilangan semangat. Pendaki yang baik memandang ke depan, mengatur langkah, dan terus berjalan menuju puncak.

Paulus menulis surat ini dengan sikap seorang pendaki. Ia punya masa lalu yang membanggakan sekaligus memalukan. Ia pernah menjadi orang terpandang, tetapi juga pernah menganiaya jemaat. Namun ia tidak membiarkan keberhasilan maupun kegagalan itu menahannya. Fokusnya adalah panggilan Allah di dalam Kristus.

Menjelang tahun baru, banyak dari kita membawa beban dari tahun ini. Mungkin proyek yang gagal, nilai rapor yang mengecewakan, pelayanan yang terasa sia-sia, atau kata-kata yang kita sesali. Ada juga keberhasilan yang membuat kita cepat puas. Keduanya bisa menghambat langkah kita jika terus kita genggam.

Melupakan bukan berarti pura-pura tidak terjadi apa-apa. Artinya, kita menyerahkan masa lalu kepada Tuhan, belajar darinya, lalu melangkah dengan ringan. Puncak yang kita tuju bukan prestasi duniawi, melainkan hidup yang semakin serupa dengan Kristus.

Doa: Tuhan, aku menyerahkan masa laluku kepada-Mu. Kuatkan kakiku untuk terus melangkah maju, mengikuti panggilan-Mu dengan setia. Amin.'),
  (DATE '2026-12-30', 'Setahun Penuh Jejak Kebaikan Tuhan', 'Mazmur 65:12', 'Engkau menghiasi sepanjang tahun dengan kemurahan-Mu, dan ke mana pun Engkau melangkah, kelimpahan pun mengalir. (parafrase)',
   'Jika kita bepergian ke luar kota di musim hujan, kita akan melihat sawah yang menghijau, sungai yang mengalir deras, dan bukit-bukit yang tampak segar. Pemazmur melihat pemandangan serupa dan menyadari bahwa semua keindahan itu adalah jejak kebaikan Tuhan. Ia menggambarkan Allah seperti seorang raja yang memasang mahkota di kepala tahun.

Sehari sebelum tahun berakhir, mari kita menengok kembali perjalanan dua belas bulan ini. Mungkin tidak semuanya mudah. Ada hari-hari kering, ada masa ketika doa terasa tidak dijawab. Tetapi jika kita jujur memperhatikan, ada banyak jejak kebaikan Tuhan: makanan yang selalu cukup, kesehatan yang dipulihkan, teman yang hadir di saat sulit, dan kekuatan untuk bertahan.

Cobalah malam ini mengajak keluarga duduk bersama. Mintalah setiap orang menyebutkan tiga hal yang mereka syukuri tahun ini. Anak-anak mungkin menyebut hal sederhana, seperti naik kelas atau mendapat sahabat baru. Orang tua mungkin bersyukur atas pekerjaan yang masih ada. Kebiasaan kecil ini menolong kita melihat bahwa Tuhan setia sepanjang tahun.

Rasa syukur mengubah cara kita memandang hidup. Kita tidak lagi hanya mengingat kekurangan, tetapi juga kelimpahan yang mengalir dari tangan Tuhan.

Doa: Tuhan yang murah hati, terima kasih atas kebaikan-Mu sepanjang tahun ini. Ajar kami untuk selalu melihat jejak kasih-Mu dalam hidup kami. Amin.'),
  (DATE '2026-12-31', 'Jalan Baru di Padang Gurun', 'Yesaya 43:18-19', 'Jangan terus terpaku pada peristiwa yang sudah berlalu. Lihatlah, Aku sedang mengerjakan sesuatu yang baru dan sudah mulai tampak; Aku akan membuka jalan di padang gurun dan mengalirkan sungai di tanah yang gersang. (parafrase)',
   'Malam ini banyak keluarga akan berkumpul. Ada yang mengikuti kebaktian tutup tahun, ada yang menunggu kembang api, ada pula yang memilih berdoa bersama di rumah. Sebelum jarum jam berganti tahun, Tuhan berbicara melalui Yesaya: jangan terus tinggal di masa lalu, karena Aku sedang melakukan hal baru.

Firman ini awalnya ditujukan kepada umat yang sedang dalam pembuangan. Mereka merindukan masa kejayaan yang sudah lewat dan merasa hidup mereka seperti padang gurun. Tuhan tidak menyangkal bahwa gurun itu nyata, tetapi Ia berjanji membuka jalan dan mengalirkan air di sana.

Mungkin tahun yang sedang kita tinggalkan terasa seperti padang gurun. Ada kehilangan, kegagalan, atau kekecewaan yang belum selesai. Kita tidak tahu persis apa yang menunggu di tahun depan. Namun kita tahu siapa yang berjalan di depan kita. Tuhan yang dahulu membelah laut sanggup membuat jalan di tempat yang tampaknya buntu.

Sebelum tengah malam, luangkan waktu sejenak untuk berdoa. Serahkan tahun ini dengan segala kenangannya kepada Tuhan, lalu buka hati untuk karya baru yang ingin Ia kerjakan. Hal baru itu mungkin dimulai dari perubahan kecil dalam dirimu sendiri.

Doa: Tuhan, kuserahkan tahun ini ke dalam tangan-Mu. Bukalah mataku untuk melihat jalan baru yang Engkau sediakan, dan alirkan kesegaran-Mu dalam hidupku. Amin.'),
  (DATE '2027-01-01', 'Menyambut Hari Baru dengan Sukacita', 'Mazmur 118:24', 'Hari ini dibuat oleh TUHAN sendiri; mari kita menyambutnya dengan gembira dan hati yang bersukaria. (parafrase)',
   'Selamat Tahun Baru! Pagi ini kita membuka mata di tahun yang sama sekali baru. Mungkin semalam kita tidur larut setelah kebaktian atau berkumpul bersama keluarga. Sebelum membuka ponsel dan membaca ucapan selamat yang masuk, mari kita mulai dengan pengakuan sederhana: hari ini adalah buatan Tuhan.

Pemazmur menulis kalimat ini setelah mengalami pertolongan Tuhan di tengah kesesakan. Sukacitanya bukan karena hidupnya tanpa masalah, tetapi karena ia tahu Tuhan memegang setiap harinya. Sukacita seperti ini tidak bergantung pada keadaan, melainkan pada keyakinan bahwa Tuhan hadir dan berkuasa.

Banyak orang membuat resolusi tahun baru: lebih rajin berolahraga, menabung, atau membaca Alkitab. Semua itu baik. Namun resolusi yang paling mendasar adalah menjalani setiap hari sebagai pemberian Tuhan. Senin yang sibuk, hari hujan yang membuat macet, atau hari ketika anak sakit, semuanya tetap hari yang Tuhan jadikan. Di dalam setiap hari itu ada kesempatan untuk bersyukur, mengasihi, dan melayani.

Cobalah hari ini membiasakan diri mengucapkan ayat ini setiap pagi sepanjang bulan Januari. Biarlah kalimat itu menjadi cara kita menyambut matahari terbit, sebelum kesibukan mengambil alih pikiran kita.

Doa: Tuhan, terima kasih untuk tahun yang baru ini. Ajar aku bersukacita di setiap hari yang Engkau jadikan, apa pun keadaannya. Amin.')
) AS v(date, judul, ayat, isi_ayat, deskripsi)
WHERE NOT EXISTS (SELECT 1 FROM renungan live WHERE live.date = v.date AND live.deleted_at IS NULL);
