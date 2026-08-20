import React, { useState, useEffect, useCallback, useRef } from "react";
import { Scale, Globe2, ShieldCheck, Radio, Users, FileText, Sparkles, ChevronRight, BookOpen, ArrowLeft, Home, Loader2, Award, CheckCircle2, AlertCircle, Languages, Lock, Landmark, Info, RotateCcw, Flag, Gavel, ShieldAlert, Network, X, BookMarked, GraduationCap, XCircle, Brain, ListChecks, Percent } from "lucide-react";

/* ---------- Persistence: plain browser localStorage, no account needed ---------- */
// Progress lives in this browser only. Simple and reliable, with one
// trade-off: it won't follow you to a different browser or device.
const STORAGE_PREFIX = "diplomatic_academy:";

async function storageGet(key) {
  const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
  if (raw == null) throw new Error("not found");
  return { key, value: raw };
}

async function storageSet(key, value) {
  window.localStorage.setItem(STORAGE_PREFIX + key, value);
  return { key, value };
}


const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

const COLORS = {
  ink: "#1B2A41", inkSoft: "#28405E", parchment: "#F1E9D8", parchmentDark: "#E3D8BF",
  seal: "#8C2F2B", gold: "#A9822F", charcoal: "#2A2620", sage: "#5F6F52", line: "#C9BC9C",
};

const BLOOM = {
  remember: { en: "Remembering", id: "Mengingat", tier: "LOTS" },
  understand: { en: "Understanding", id: "Memahami", tier: "LOTS" },
  apply: { en: "Applying", id: "Menerapkan", tier: "LOTS" },
  analyze: { en: "Analyzing", id: "Menganalisis", tier: "HOTS" },
  evaluate: { en: "Evaluating", id: "Mengevaluasi", tier: "HOTS" },
  create: { en: "Creating", id: "Mencipta", tier: "HOTS" },
};

/* ---------- i18n (chrome strings) ---------- */
const STRINGS = {
  en: {
    kicker: "Personal Diplomatic Training File", title: "The Diplomatic Academy",
    subtitle: "Diplomacy, debate, and resolution drafting, built around real United Nations and allied bodies. Every session is grounded in current, searched research.",
    tutorialCard: "Resolution Writing, From Zero", tutorialSub: "Preambulatory & operative clause primer",
    aboutUnCard: "What are the UN and Model UN?", aboutUnSub: "A short primer before you start",
    activeCouncils: "Active Practice Councils", sessions: "steps done", avg: "avg",
    fullDirectory: "Full UN System Directory",
    directoryNote: "✦ marks bodies currently open for practice. Others are listed for reference — more will open over time.",
    back: "Back", backDash: "Dashboard",
    founded: "Founded", hq: "Headquarters", focusAreas: "Focus areas", history: "History", diplomaticRelevance: "Why it matters for diplomacy",
    startPractice: "View curriculum",
    level: "Level", curriculumFor: "Curriculum —", steps: "steps", locked: "Complete the previous level with an average of 70+ to unlock",
    yourRole: "Your assigned position", start: "Start My Exercise", loading: "Preparing your exercise…",
    intro: "Briefing", task: "Your task", yourAnswer: "Your answer, in English", submitAnswer: "Submit to committee", grading: "Committee is reviewing…",
    committeeResponse: "Committee Response", inCharacter: "In character", strengths: "Strengths", improve: "To improve", langNotes: "Language & format notes",
    correctionLab: "Correction Lab — polished English version", continueBtn: "Continue", levelUp: "Level unlocked", stakeholders: "Stakeholders", keyTension: "Key tension", sources: "Sources",
    openingFile: "Opening the case file…", chooseIssue: "Choose an issue to work on", retry: "Retry", errorNote: "Something didn't come back cleanly. Try again.",
    stepLocked: "Complete the previous step first",
    unSystemPosition: "Position in the UN system", workProgramme: "Flagship work programme", officialSources: "Official sources",
    yourRoleBackground: "Your country's real position", caucusIntroTitle: "Caucus Simulation", caucusIntroBody: "Before you draft, delegations test their position in two real MUN caucus formats.",
    modCaucusTitle: "Moderated Caucus", modCaucusDesc: "Formal, chair-recognized speaking time. One topic, one speaker at a time, no side conversations.",
    unmodCaucusTitle: "Unmoderated Caucus", unmodCaucusDesc: "Informal negotiating time. No chair, no formal recognition — delegations lobby, form blocs, and trade draft language directly.",
    enterCaucus: "Enter the caucus room", yourStatement: "Your statement, in English", submitToFloor: "Submit to the floor", moveToUnmod: "Move to unmoderated caucus", moveToDraft: "Proceed to drafting",
    caucusFeedback: "Floor reaction", caucusTip: "Coaching note", focusTapHint: "Tap any focus area for a full explanation and this council's exact role in it.",
    fieldManualCard: "MUN Field Manual", fieldManualSub: "Procedure, verb hierarchy, negotiation tactics, awards & glossary",
    englishLabCard: "English & Debate Lab", englishLabSub: "15 core skills × 3 levels, scored right/wrong with explanations",
    englishLabTitle: "English & Debate Lab", chooseLevel: "Choose a level", stagesLabel: "stages", finalTestLabel: "Final Test", finalTestDesc: "25 cumulative questions covering all 15 skills at this level's depth.",
    generateQuestions: "Generate questions", checkAnswers: "Check my answers", yourScore: "Your score", correct: "Correct", incorrect: "Incorrect", explanationLabel: "Why", continueToNext: "Back to skill list",
    passedUnlocked: "Passed — next level unlocked", needsRetry: "Below the passing threshold — you can retry this test anytime.", segmentEvaluation: "Segment Evaluation", bySkillLabel: "Score by skill area", overallLabel: "Overall",
    selectAnswer: "Select an answer for every question before checking.", takeTest: "Take the Final Test", stageLocked: "Complete the previous stage first", passThreshold: "Passing threshold: 70%",
  },
  id: {
    kicker: "Berkas Latihan Diplomasi Pribadi", title: "The Diplomatic Academy",
    subtitle: "Diplomasi, debat, dan drafting resolusi, dibangun berdasarkan badan-badan PBB dan sekutu yang nyata. Setiap sesi didasarkan pada riset yang benar-benar dicari.",
    tutorialCard: "Menulis Resolusi, Dari Nol", tutorialSub: "Dasar klausa preambulatory & operative",
    aboutUnCard: "Apa itu PBB dan Model UN?", aboutUnSub: "Pengantar singkat sebelum mulai",
    activeCouncils: "Council Aktif untuk Latihan", sessions: "langkah selesai", avg: "rata-rata",
    fullDirectory: "Direktori Lengkap Sistem PBB",
    directoryNote: "✦ menandai badan yang sudah bisa dilatih. Lainnya sebagai referensi — akan dibuka bertahap.",
    back: "Kembali", backDash: "Dashboard",
    founded: "Didirikan", hq: "Markas Besar", focusAreas: "Fokus utama", history: "Sejarah", diplomaticRelevance: "Relevansinya dalam diplomasi",
    startPractice: "Lihat kurikulum",
    level: "Level", curriculumFor: "Kurikulum —", steps: "langkah", locked: "Selesaikan level sebelumnya dengan rata-rata 70+ untuk membuka",
    yourRole: "Posisi yang kamu wakili", start: "Start My Exercise", loading: "Menyiapkan latihanmu…",
    intro: "Pengantar", task: "Tugasmu", yourAnswer: "Jawabanmu, dalam Bahasa Inggris", submitAnswer: "Kirim ke komite", grading: "Komite sedang meninjau…",
    committeeResponse: "Tanggapan Komite", inCharacter: "Sebagai karakter", strengths: "Kekuatan", improve: "Perlu diperbaiki", langNotes: "Catatan bahasa & format",
    correctionLab: "Correction Lab — versi Bahasa Inggris yang diperbaiki", continueBtn: "Lanjut", levelUp: "Level terbuka", stakeholders: "Pemangku kepentingan", keyTension: "Titik ketegangan", sources: "Sumber",
    openingFile: "Membuka berkas…", chooseIssue: "Pilih isu untuk dikerjakan", retry: "Coba lagi", errorNote: "Ada respons yang tidak lengkap. Coba lagi ya.",
    stepLocked: "Selesaikan langkah sebelumnya dulu",
    unSystemPosition: "Posisi dalam sistem PBB", workProgramme: "Program kerja unggulan", officialSources: "Sumber resmi",
    yourRoleBackground: "Posisi asli negaramu", caucusIntroTitle: "Simulasi Caucus", caucusIntroBody: "Sebelum menyusun draf, delegasi menguji posisinya lewat dua format caucus MUN yang nyata.",
    modCaucusTitle: "Moderated Caucus", modCaucusDesc: "Waktu bicara formal, diatur ketua sidang. Satu topik, satu pembicara bergiliran, tanpa perbincangan sampingan.",
    unmodCaucusTitle: "Unmoderated Caucus", unmodCaucusDesc: "Waktu negosiasi informal. Tanpa ketua sidang, tanpa giliran resmi — delegasi melobi, membentuk blok, dan bertukar bahasa draf langsung.",
    enterCaucus: "Masuk ke ruang caucus", yourStatement: "Pernyataanmu, dalam Bahasa Inggris", submitToFloor: "Sampaikan ke forum", moveToUnmod: "Lanjut ke unmoderated caucus", moveToDraft: "Lanjut menyusun draf",
    caucusFeedback: "Reaksi forum", caucusTip: "Catatan pembinaan", focusTapHint: "Ketuk fokus isu mana pun untuk penjelasan lengkap dan peran persis council ini di dalamnya.",
    fieldManualCard: "Panduan Lapangan MUN", fieldManualSub: "Prosedur, hierarki verba, taktik negosiasi, penghargaan & glosarium",
    englishLabCard: "English & Debate Lab", englishLabSub: "15 skill inti × 3 level, dinilai benar/salah lengkap keterangannya",
    englishLabTitle: "English & Debate Lab", chooseLevel: "Pilih level", stagesLabel: "tahap", finalTestLabel: "Tes Akhir", finalTestDesc: "25 soal kumulatif mencakup seluruh 15 skill di kedalaman level ini.",
    generateQuestions: "Buat soal", checkAnswers: "Cek jawabanku", yourScore: "Skormu", correct: "Benar", incorrect: "Salah", explanationLabel: "Kenapa", continueToNext: "Kembali ke daftar skill",
    passedUnlocked: "Lulus — level berikutnya terbuka", needsRetry: "Di bawah ambang kelulusan — kamu bisa mengulang tes ini kapan saja.", segmentEvaluation: "Evaluasi Segmen", bySkillLabel: "Skor per area skill", overallLabel: "Keseluruhan",
    selectAnswer: "Pilih jawaban untuk setiap soal sebelum dicek.", takeTest: "Kerjakan Tes Akhir", stageLocked: "Selesaikan tahap sebelumnya dulu", passThreshold: "Ambang kelulusan: 70%",
  },
};

/* ---------- Council data ---------- */
const DIRECTORY = [
  { group: "Principal Organs", items: ["General Assembly", "Security Council", "Economic and Social Council (ECOSOC)", "Trusteeship Council", "International Court of Justice (ICJ)", "Secretariat"] },
  { group: "Funds, Programmes & Entities", items: ["UNDP", "UNEP", "UNFPA", "UN-Habitat", "UNICEF", "WFP", "OHCHR", "UNAIDS", "UNCTAD", "UNHCR", "UN Women"] },
  { group: "Specialized Agencies", items: ["FAO", "ICAO", "IFAD", "ILO", "IMF", "IMO", "ITU", "UNESCO", "UNIDO", "UPU", "WHO", "WIPO", "WMO", "World Bank Group"] },
  { group: "Allied Simulation Bodies (non-UN)", items: ["NATO"] },
];

const ACTIVE_COUNCILS = [
  { id: "unep", name: "UNEP", full: "United Nations Environment Programme", theme: "environment, climate policy, biodiversity", register: "technical-scientific, sustainability framing", icon: Globe2, founded: "1972", hq: "Nairobi, Kenya",
    focus: [
      { label: "Climate Change Mitigation", en: "The effort to reduce greenhouse gas emissions and limit global warming, as opposed to 'adaptation' (adjusting to a warming world already underway). UNEP produces the annual Emissions Gap Report, the reference document diplomats cite when arguing a country is falling short of its climate pledges, and helps coordinate the science that feeds into UNFCCC climate negotiations like COP summits.", id: "Upaya menurunkan emisi gas rumah kaca dan membatasi pemanasan global, berbeda dari 'adaptasi' (menyesuaikan diri dengan dunia yang sudah memanas). UNEP menerbitkan Emissions Gap Report tahunan, dokumen rujukan yang dipakai diplomat saat berargumen suatu negara belum memenuhi janji iklimnya, dan membantu mengoordinasikan sains yang menjadi dasar negosiasi iklim UNFCCC seperti KTT COP." },
      { label: "Biodiversity & Ecosystems", en: "The variety of life on Earth and the ecological systems that sustain it — coral reefs, rainforests, wetlands. UNEP administers the secretariat function for major biodiversity treaties and pushes the '30x30' target (protecting 30% of land and sea by 2030), a frequent flashpoint between conservation goals and developing states' land-use sovereignty.", id: "Keragaman kehidupan di Bumi dan sistem ekologis yang menopangnya — terumbu karang, hutan hujan, lahan basah. UNEP menjalankan fungsi sekretariat untuk traktat keanekaragaman hayati utama dan mendorong target '30x30' (melindungi 30% daratan dan lautan pada 2030), titik gesekan yang sering muncul antara tujuan konservasi dan kedaulatan tata guna lahan negara berkembang." },
      { label: "Pollution & Chemicals Management", en: "Covers air and water pollution, plastic waste, and hazardous chemicals. UNEP hosts the secretariats of the Montreal Protocol (ozone-depleting substances) and the Basel, Rotterdam and Stockholm Conventions on hazardous chemicals — among the UN's most concretely successful environmental treaties, often cited as a model for how binding-sounding language can still work without a Security Council-style enforcement mechanism.", id: "Mencakup polusi udara dan air, sampah plastik, dan bahan kimia berbahaya. UNEP menjadi tuan rumah sekretariat Protokol Montreal (zat perusak ozon) serta Konvensi Basel, Rotterdam, dan Stockholm tentang bahan kimia berbahaya — di antara traktat lingkungan PBB yang paling nyata berhasil, sering dijadikan model bagaimana bahasa yang terkesan mengikat tetap bisa berjalan tanpa mekanisme penegakan gaya Dewan Keamanan." },
      { label: "Sustainable Resource Use", en: "How economies extract, consume, and dispose of natural resources without depleting them for future generations — the 'circular economy' agenda. This is where UNEP's diplomacy most directly collides with national development priorities, since resource extraction is often a state's primary revenue source.", id: "Bagaimana perekonomian mengambil, mengonsumsi, dan membuang sumber daya alam tanpa menghabiskannya untuk generasi mendatang — agenda 'ekonomi sirkular'. Di sinilah diplomasi UNEP paling langsung berbenturan dengan prioritas pembangunan nasional, karena ekstraksi sumber daya sering jadi sumber pendapatan utama suatu negara." },
    ],
    history: { en: "UNEP was established in 1972 by UN General Assembly Resolution 2997, directly following the UN Conference on the Human Environment in Stockholm — the first major global meeting to treat the environment as an international political issue. It was the first UN body headquartered in the Global South, a deliberate signal that environmental governance belonged to the whole world, not just industrialized states. For four decades it was overseen by a Governing Council of elected member states; in 2012, the Rio+20 conference upgraded this into the United Nations Environment Assembly (UNEA) — a body with universal membership, meaning all 193 UN member states now have a seat at the table, meeting every two years to set UNEP's strategic direction.", id: "UNEP didirikan pada 1972 melalui Resolusi Majelis Umum PBB 2997, tepat setelah Konferensi PBB tentang Lingkungan Manusia di Stockholm — pertemuan global besar pertama yang menempatkan lingkungan sebagai isu politik internasional. UNEP adalah badan PBB pertama yang bermarkas di Global South, sinyal yang disengaja bahwa tata kelola lingkungan adalah milik seluruh dunia, bukan hanya negara industri. Selama empat dekade UNEP diawasi oleh Governing Council beranggotakan negara terpilih; pada 2012, konferensi Rio+20 meningkatkannya menjadi United Nations Environment Assembly (UNEA) — badan dengan keanggotaan universal, artinya seluruh 193 negara anggota PBB kini punya kursi, bertemu tiap dua tahun untuk menetapkan arah strategis UNEP." },
    unSystemPosition: { en: "UNEP is a subsidiary Programme of the UN General Assembly, not a Specialized Agency — meaning it reports upward through ECOSOC to the General Assembly rather than having its own treaty and assessed membership fees like WHO or UNESCO. It is funded almost entirely through voluntary contributions to the Environment Fund, which gives major donor states outsized informal influence even though UNEA voting is one-state-one-vote.", id: "UNEP adalah Programme di bawah Majelis Umum PBB, bukan Specialized Agency — artinya UNEP melapor ke atas lewat ECOSOC menuju Majelis Umum, bukan punya traktat dan iuran wajib sendiri seperti WHO atau UNESCO. UNEP dibiayai hampir seluruhnya dari kontribusi sukarela ke Environment Fund, yang memberi negara donor besar pengaruh informal yang besar meski pemungutan suara UNEA tetap satu negara satu suara." },
    workProgramme: ["Emissions Gap Report (annual)", "Global Environment Outlook", "Montreal Protocol secretariat support", "Champions of the Earth award", "UNEP Finance Initiative"],
    sources: ["unep.org", "unea.org", "un.org"],
    relevance: { en: "UNEP diplomacy balances environmental urgency with national sovereignty over resources — you'll practice framing binding-sounding language without triggering sovereignty objections.", id: "Diplomasi UNEP menyeimbangkan urgensi lingkungan dengan kedaulatan negara atas sumber daya — kamu berlatih merumuskan bahasa yang terkesan mengikat tanpa memicu keberatan kedaulatan." } },
  { id: "unicef", name: "UNICEF", full: "United Nations Children's Fund", theme: "child rights, humanitarian protection", register: "humanitarian, rights-based framing", icon: Users, founded: "1946", hq: "New York, USA",
    focus: [
      { label: "Child Protection in Conflict", en: "Shielding children from recruitment as soldiers, displacement, and violence in war zones. UNICEF operates directly in conflict zones (not just from headquarters), which gives it credibility other UN bodies lack when it reports on child casualties, but also exposes it to accusations of bias from parties to the conflict.", id: "Melindungi anak dari perekrutan sebagai tentara, pengungsian, dan kekerasan di zona perang. UNICEF beroperasi langsung di zona konflik (bukan hanya dari markas), yang memberinya kredibilitas yang tidak dimiliki badan PBB lain saat melaporkan korban anak, tapi juga membuatnya rentan dituduh bias oleh pihak yang berkonflik." },
      { label: "Education Continuity", en: "Keeping children learning during crises — war, displacement, pandemics — instead of treating education as a 'resume once things calm down' issue. UNICEF's Education Cannot Wait partnership is built on the finding that education interruptions during crises often become permanent for the poorest children.", id: "Menjaga anak tetap belajar selama krisis — perang, pengungsian, pandemi — alih-alih memperlakukan pendidikan sebagai isu yang 'dilanjutkan nanti kalau sudah tenang'. Kemitraan Education Cannot Wait milik UNICEF dibangun atas temuan bahwa gangguan pendidikan saat krisis sering menjadi permanen bagi anak-anak termiskin." },
      { label: "Health & Nutrition", en: "Immunization, maternal-child health, and malnutrition prevention — UNICEF is one of the world's largest vaccine procurers, giving it real leverage in health diplomacy beyond just advocacy.", id: "Imunisasi, kesehatan ibu-anak, dan pencegahan malnutrisi — UNICEF adalah salah satu pengadaan vaksin terbesar di dunia, memberinya daya tawar nyata dalam diplomasi kesehatan, bukan sekadar advokasi." },
      { label: "Anti-Trafficking & Exploitation", en: "Combating child labor, trafficking, and sexual exploitation. This focus area regularly forces UNICEF into uncomfortable diplomatic territory, since perpetrating networks often cross borders faster than the legal cooperation needed to stop them.", id: "Memerangi pekerja anak, perdagangan manusia, dan eksploitasi seksual. Fokus ini rutin memaksa UNICEF masuk ke wilayah diplomatik yang tidak nyaman, karena jaringan pelaku sering melintasi perbatasan lebih cepat daripada kerja sama hukum yang dibutuhkan untuk menghentikannya." },
    ],
    history: { en: "UNICEF was created in December 1946 as the International Children's Emergency Fund, to deliver emergency food and healthcare to children in countries devastated by the Second World War — originally meant to be temporary. In 1953 the General Assembly made it a permanent part of the UN system and dropped 'International' and 'Emergency' from common usage, shifting its mission from postwar relief to long-term child welfare and development. The 1989 Convention on the Rights of the Child, the most widely ratified human rights treaty in history, gave UNICEF's mandate its modern legal backbone.", id: "UNICEF dibentuk Desember 1946 sebagai International Children's Emergency Fund, untuk memberi bantuan pangan dan kesehatan darurat bagi anak-anak di negara yang hancur akibat Perang Dunia Kedua — awalnya dimaksudkan sementara. Pada 1953 Majelis Umum menjadikannya bagian permanen sistem PBB dan kata 'International' serta 'Emergency' tidak lagi dipakai dalam penyebutan umum, menggeser misinya dari bantuan pascaperang menjadi kesejahteraan dan pembangunan anak jangka panjang. Konvensi Hak Anak 1989, traktat HAM yang paling banyak diratifikasi dalam sejarah, memberi mandat UNICEF tulang punggung hukum modernnya." },
    unSystemPosition: { en: "UNICEF is a subsidiary organ of the General Assembly, governed by a 36-member Executive Board that reports through ECOSOC. Like UNEP, it has no independent treaty membership — but unlike UNEP, it is funded almost entirely by voluntary contributions from governments and private donors, giving it a hybrid character between a UN body and a global fundraising operation.", id: "UNICEF adalah organ subsider Majelis Umum, diatur oleh Executive Board beranggotakan 36 negara yang melapor lewat ECOSOC. Seperti UNEP, UNICEF tidak punya keanggotaan traktat independen — namun berbeda dari UNEP, UNICEF dibiayai hampir seluruhnya dari kontribusi sukarela pemerintah dan donor swasta, memberinya karakter hibrida antara badan PBB dan operasi penggalangan dana global." },
    workProgramme: ["Immunization & vaccine equity programs", "Education Cannot Wait partnership", "Child protection in emergencies", "WASH (water, sanitation, hygiene) programs", "State of the World's Children report"],
    sources: ["unicef.org", "un.org"],
    relevance: { en: "UNICEF debates center on protection versus practicality — demanding standards without sounding like unenforceable idealism.", id: "Perdebatan UNICEF berkisar pada perlindungan versus kelayakan praktis — menuntut standar tanpa terdengar seperti idealisme yang tak bisa dijalankan." } },
  { id: "unesco", name: "UNESCO", full: "UN Educational, Scientific and Cultural Organization", theme: "education, culture, science ethics, heritage", register: "normative-idealist, standard-setting framing", icon: BookOpen, founded: "1945", hq: "Paris, France",
    focus: [
      { label: "Education Access & Quality", en: "Global coordination of SDG 4 (quality education for all). UNESCO doesn't run schools directly — its power is normative: setting standards, publishing global data, and shaming under-performers through comparative reporting, rather than funding infrastructure itself.", id: "Koordinasi global untuk SDG 4 (pendidikan berkualitas untuk semua). UNESCO tidak menjalankan sekolah secara langsung — kekuatannya bersifat normatif: menetapkan standar, menerbitkan data global, dan menyoroti negara yang tertinggal lewat pelaporan komparatif, bukan mendanai infrastruktur secara langsung." },
      { label: "World Heritage Protection", en: "The World Heritage List and the legal-diplomatic machinery around it — inscription, monitoring, and the 'in danger' listing used to pressure states over neglect or destruction of sites. Heritage listing disputes are often proxies for territorial or political disputes, since inscription can imply recognition of a site's national custodian.", id: "Daftar Warisan Dunia dan mekanisme hukum-diplomatik di sekitarnya — pencatatan, pemantauan, dan status 'dalam bahaya' yang dipakai untuk menekan negara atas kelalaian atau kerusakan situs. Sengketa pencatatan warisan sering jadi proksi untuk sengketa teritorial atau politik, karena pencatatan bisa tersirat mengakui negara penjaga suatu situs." },
      { label: "Science Ethics & AI Governance", en: "UNESCO's 2021 Recommendation on the Ethics of Artificial Intelligence was the first global normative instrument on AI ethics agreed by UN member states — a rare case of a 'soft power' body moving faster than binding treaty bodies on an emerging issue.", id: "Rekomendasi UNESCO 2021 tentang Etika Kecerdasan Buatan adalah instrumen normatif global pertama soal etika AI yang disepakati negara anggota PBB — kasus langka badan 'soft power' bergerak lebih cepat daripada badan traktat yang mengikat pada isu yang baru muncul." },
      { label: "Freedom of Expression & Press", en: "UNESCO tracks and reports on journalist killings and press freedom violations worldwide, and administers the World Press Freedom Prize — one of its most politically sensitive functions, since it inevitably names and implicitly criticizes specific member states.", id: "UNESCO melacak dan melaporkan pembunuhan jurnalis dan pelanggaran kebebasan pers di seluruh dunia, serta mengelola World Press Freedom Prize — salah satu fungsinya yang paling sensitif secara politik, karena tak terelakkan menyebut dan secara implisit mengkritik negara anggota tertentu." },
    ],
    history: { en: "UNESCO's constitution was signed in November 1945 in London, on the conviction — stated in its own preamble — that since wars begin in the minds of men, defenses of peace must be constructed there too. It entered into force in 1946 once 20 states had ratified it. Since then it has weathered real political turbulence: the US and UK withdrew in the 1980s over concerns about mismanagement and politicization, rejoined later, and the US withdrew again in 2017 and 2018, then rejoined in 2023 before signaling withdrawal once more — a recurring illustration of how normative bodies can become flashpoints for great-power politics even when their stated mission is soft power.", id: "Konstitusi UNESCO ditandatangani November 1945 di London, atas keyakinan — tertulis dalam pembukaannya sendiri — bahwa karena perang bermula dari pikiran manusia, pertahanan perdamaian pun harus dibangun di sana. Konstitusi berlaku sejak 1946 setelah 20 negara meratifikasi. Sejak itu UNESCO mengalami gejolak politik nyata: AS dan Inggris menarik diri pada 1980-an karena kekhawatiran mismanajemen dan politisasi, lalu bergabung kembali, dan AS keluar lagi pada 2017-2018, bergabung kembali 2023, lalu memberi sinyal keluar lagi — ilustrasi berulang bagaimana badan normatif bisa jadi titik gesekan politik kekuatan besar meski misinya soft power." },
    unSystemPosition: { en: "UNESCO is a true Specialized Agency — it has its own constitution, its own membership (which can differ slightly from UN membership), a General Conference of all member states, and an Executive Board. It relates to the UN only through a formal coordination agreement via ECOSOC under UN Charter Articles 63-64, and sets its own assessed budget contributions rather than depending purely on voluntary funding.", id: "UNESCO adalah Specialized Agency sejati — punya konstitusi sendiri, keanggotaan sendiri (yang bisa sedikit berbeda dari keanggotaan PBB), General Conference seluruh negara anggota, dan Executive Board. UNESCO berhubungan dengan PBB hanya lewat perjanjian koordinasi formal via ECOSOC berdasarkan Pasal 63-64 Piagam PBB, dan menetapkan iuran anggarannya sendiri, bukan bergantung murni pada dana sukarela." },
    workProgramme: ["World Heritage List inscription & protection", "Education for All / SDG4 coordination", "Man and the Biosphere Programme", "Memory of the World register", "Press freedom & journalist safety advocacy"],
    sources: ["unesco.org", "whc.unesco.org", "un.org"],
    relevance: { en: "UNESCO runs on soft power and normative language — practicing here sharpens persuasive, idealistic clauses that still sound credible.", id: "UNESCO berjalan lewat soft power dan bahasa normatif — berlatih di sini mengasah klausa persuasif dan idealis yang tetap kredibel." } },
  { id: "unwomen", name: "UN Women", full: "UN Entity for Gender Equality and the Empowerment of Women", theme: "gender equality, women's rights, empowerment", register: "rights-based, structural-equity framing", icon: Scale, founded: "2010", hq: "New York, USA",
    focus: [
      { label: "Gender-Based Violence", en: "Domestic violence, sexual violence, and harmful practices like child marriage or FGM. This is UN Women's most operationally active focus, running direct services (shelters, hotlines) in partner countries, not just setting norms from headquarters.", id: "Kekerasan dalam rumah tangga, kekerasan seksual, dan praktik berbahaya seperti pernikahan anak atau FGM. Ini fokus paling aktif secara operasional bagi UN Women, menjalankan layanan langsung (shelter, hotline) di negara mitra, bukan sekadar menetapkan norma dari markas besar." },
      { label: "Economic Empowerment", en: "Closing pay gaps, land and inheritance rights, and access to credit and formal employment for women. 'Gender-responsive budgeting' — designing national budgets to account for how spending affects men and women differently — is UN Women's flagship technical tool here.", id: "Menutup kesenjangan upah, hak atas tanah dan warisan, dan akses kredit serta pekerjaan formal bagi perempuan. 'Gender-responsive budgeting' — merancang anggaran negara agar memperhitungkan bagaimana belanja memengaruhi laki-laki dan perempuan secara berbeda — adalah alat teknis andalan UN Women di area ini." },
      { label: "Women, Peace & Security", en: "Implementation of UN Security Council Resolution 1325 (2000), which recognized that women are disproportionately affected by conflict and must be included in peace negotiations and post-conflict rebuilding — a rare case of a Security Council resolution driving a normative agenda usually associated with 'softer' UN bodies.", id: "Implementasi Resolusi Dewan Keamanan PBB 1325 (2000), yang mengakui bahwa perempuan secara tidak proporsional terdampak konflik dan harus dilibatkan dalam negosiasi perdamaian serta pembangunan kembali pascakonflik — kasus langka resolusi Dewan Keamanan yang mendorong agenda normatif yang biasanya diasosiasikan dengan badan PBB yang lebih 'lunak'." },
      { label: "Political Participation", en: "Quotas, reserved seats, and other mechanisms to increase women's representation in parliaments and cabinets. This focus area regularly runs into direct sovereignty objections, since electoral systems are considered core domestic jurisdiction by many states.", id: "Kuota, kursi cadangan, dan mekanisme lain untuk meningkatkan keterwakilan perempuan di parlemen dan kabinet. Fokus ini rutin berbenturan langsung dengan keberatan kedaulatan, karena sistem pemilu dianggap yurisdiksi domestik inti oleh banyak negara." },
    ],
    history: { en: "UN Women was created by General Assembly resolution 64/289 in 2010 on system-wide coherence, merging four earlier, smaller UN gender-focused bodies — DAW, INSTRAW, OSAGI, and UNIFEM — into one composite entity with real operational weight, becoming fully operational in January 2011. The merger reflected decades of advocacy that gender equality work was too scattered across the UN system to have real institutional force, and needed a single entity able to both set norms and run field programmes.", id: "UN Women dibentuk lewat resolusi Majelis Umum 64/289 pada 2010 tentang koherensi seluruh sistem, menggabungkan empat badan PBB terkait gender yang lebih kecil sebelumnya — DAW, INSTRAW, OSAGI, dan UNIFEM — menjadi satu entitas komposit dengan bobot operasional nyata, mulai beroperasi penuh Januari 2011. Penggabungan ini mencerminkan puluhan tahun advokasi bahwa kerja kesetaraan gender terlalu tersebar di seluruh sistem PBB untuk punya kekuatan kelembagaan nyata, dan perlu satu entitas yang bisa menetapkan norma sekaligus menjalankan program lapangan." },
    unSystemPosition: { en: "UN Women has an unusually layered governance structure: the General Assembly, ECOSOC, and the Commission on the Status of Women jointly guide its normative work, while the General Assembly, ECOSOC, and a separate 41-member Executive Board guide its operational activities. This dual-track design exists because UN Women does two different jobs at once — setting global gender norms and running country-level programmes — and the UN wanted distinct oversight for each.", id: "UN Women punya struktur tata kelola yang berlapis: Majelis Umum, ECOSOC, dan Commission on the Status of Women bersama mengarahkan kerja normatifnya, sementara Majelis Umum, ECOSOC, dan Executive Board terpisah beranggotakan 41 negara mengarahkan kegiatan operasionalnya. Desain dua jalur ini ada karena UN Women menjalankan dua pekerjaan berbeda sekaligus — menetapkan norma gender global dan menjalankan program tingkat negara — dan PBB ingin pengawasan yang berbeda untuk masing-masing." },
    workProgramme: ["HeForShe solidarity campaign", "Generation Equality Forum", "Safe Cities Global Initiative", "Women, Peace and Security agenda (UNSCR 1325 support)", "UN Trust Fund to End Violence against Women"],
    sources: ["unwomen.org", "un.org"],
    relevance: { en: "UN Women debates often meet cultural and religious sovereignty arguments — valuable practice for framing rights-based resolutions that engage rather than dismiss such objections.", id: "Perdebatan UN Women sering berbenturan dengan argumen kedaulatan budaya dan agama — latihan berharga untuk merumuskan resolusi berbasis hak yang merangkul, bukan menampik, keberatan itu." } },
  { id: "nato", name: "NATO", full: "North Atlantic Treaty Organization", theme: "collective security, defense policy, strategic posture", register: "realist, strategic-security framing", icon: ShieldCheck, founded: "1949", hq: "Brussels, Belgium",
    focus: [
      { label: "Collective Defense (Article 5)", en: "The core promise of NATO: an armed attack on one member is treated as an attack on all. It has only been formally invoked once — by the United States after the 11 September 2001 attacks — which itself illustrates how rarely this ultimate commitment is actually triggered despite constant public debate about it.", id: "Janji inti NATO: serangan bersenjata terhadap satu anggota diperlakukan sebagai serangan terhadap semua. Baru pernah diaktifkan secara resmi satu kali — oleh Amerika Serikat setelah serangan 11 September 2001 — yang justru menunjukkan betapa jarang komitmen puncak ini benar-benar dipicu meski terus jadi bahan perdebatan publik." },
      { label: "Deterrence & Strategic Posture", en: "The positioning of forces, weapons, and public signaling designed to make adversaries decide an attack isn't worth the cost — without ever fighting. Much of NATO diplomacy is about calibrated ambiguity: signaling enough resolve to deter, without escalating tension so far that it becomes self-fulfilling.", id: "Penempatan pasukan, senjata, dan sinyal publik yang dirancang agar lawan memutuskan bahwa serangan tidak sepadan biayanya — tanpa pernah benar-benar bertempur. Sebagian besar diplomasi NATO soal ambiguitas yang terukur: memberi sinyal tekad yang cukup untuk mencegah, tanpa mengeskalasi ketegangan sampai menjadi ramalan yang mewujud sendiri." },
      { label: "Cyber & Hybrid Threats", en: "Attacks that fall short of conventional war — disinformation, election interference, cyberattacks on infrastructure — that don't clearly trigger Article 5 but still demand a collective response. NATO's 2021 policy update explicitly left open whether a severe enough cyberattack COULD trigger Article 5, deliberately preserving ambiguity as a deterrent.", id: "Serangan yang tidak sampai level perang konvensional — disinformasi, gangguan pemilu, serangan siber ke infrastruktur — yang tidak jelas memicu Pasal 5 tapi tetap menuntut respons kolektif. Pembaruan kebijakan NATO 2021 secara sengaja membiarkan terbuka apakah serangan siber yang cukup parah BISA memicu Pasal 5, sengaja menjaga ambiguitas sebagai alat pencegahan." },
      { label: "Partnership & Enlargement Policy", en: "How NATO decides which countries can join, and how it manages relationships with non-member partners (like Sweden and Finland before they joined, or Ukraine now). Enlargement is arguably the single most geopolitically explosive issue in NATO diplomacy today.", id: "Bagaimana NATO memutuskan negara mana yang bisa bergabung, dan bagaimana mengelola hubungan dengan mitra non-anggota (seperti Swedia dan Finlandia sebelum bergabung, atau Ukraina saat ini). Perluasan keanggotaan boleh dibilang isu paling eksplosif secara geopolitik dalam diplomasi NATO hari ini." },
    ],
    history: { en: "NATO was founded on 4 April 1949 through the North Atlantic Treaty, signed in Washington by 12 founding members, built on Article 5's principle that an armed attack against one member is considered an attack against all. It emerged directly from early Cold War anxiety after the 1948 Berlin Blockade and the Soviet consolidation of Eastern Europe. Membership has since grown to over 30 states through several enlargement rounds, most notably absorbing former Warsaw Pact and Soviet states after 1999 — a process that remains one of the most contested issues in European security politics today.", id: "NATO didirikan 4 April 1949 melalui Traktat Atlantik Utara, ditandatangani di Washington oleh 12 anggota pendiri, berdasarkan prinsip Pasal 5 bahwa serangan bersenjata terhadap satu anggota dianggap serangan terhadap semua. NATO lahir langsung dari kecemasan awal Perang Dingin setelah Blokade Berlin 1948 dan konsolidasi Uni Soviet di Eropa Timur. Keanggotaannya sejak itu tumbuh menjadi lebih dari 30 negara lewat beberapa gelombang perluasan, terutama menyerap bekas negara Pakta Warsawa dan Soviet setelah 1999 — proses yang tetap jadi salah satu isu paling diperdebatkan dalam politik keamanan Eropa hingga kini." },
    unSystemPosition: { en: "NATO is not a UN body at all — it is an independent treaty alliance. Its legal basis actually comes from the UN Charter itself: Article 51 recognizes the 'inherent right of individual or collective self-defense,' which is the legal foundation collective-defense alliances like NATO rely on. NATO does sometimes coordinate operationally with UN Security Council mandates (as in some peacekeeping and enforcement contexts), but it answers to its own North Atlantic Council, not to the UN Secretariat or General Assembly.", id: "NATO sama sekali bukan badan PBB — NATO adalah aliansi traktat independen. Dasar hukumnya justru berasal dari Piagam PBB sendiri: Pasal 51 mengakui 'hak melekat untuk membela diri secara individu atau kolektif,' yang menjadi dasar hukum aliansi pertahanan kolektif seperti NATO. NATO memang kadang berkoordinasi operasional dengan mandat Dewan Keamanan PBB (seperti dalam beberapa konteks penjagaan perdamaian dan penegakan), tetapi NATO bertanggung jawab ke North Atlantic Council-nya sendiri, bukan ke Sekretariat atau Majelis Umum PBB." },
    workProgramme: ["Collective defense under Article 5", "NATO Response Force / high-readiness forces", "Partnership for Peace programme", "Enhanced Forward Presence in Eastern Europe", "Cooperative Cyber Defence Centre of Excellence (Tallinn)"],
    sources: ["nato.int", "un.org"],
    relevance: { en: "NATO sharpens a different register entirely: blunt threat assessment and strategic ambiguity as deliberate tools — essential contrast to humanitarian-body diplomacy.", id: "NATO mengasah register yang sama sekali berbeda: penilaian ancaman blak-blakan dan ambiguitas strategis sebagai alat yang disengaja — kontras penting dari diplomasi badan kemanusiaan." } },
  { id: "sc", name: "Security Council", full: "United Nations Security Council", theme: "international peace and security, binding enforcement", register: "high-stakes, procedurally strict, veto-aware framing", icon: ShieldAlert, founded: "1945", hq: "New York, USA",
    focus: [
      { label: "Binding Enforcement (Chapter VII)", en: "Unlike almost every other UN body, the Security Council can pass resolutions that are legally binding on all UN member states, not just recommendations. This power comes from Article 25 of the UN Charter and is invoked under Chapter VII when the Council determines a 'threat to the peace, breach of the peace, or act of aggression' exists.", id: "Berbeda dari hampir semua badan PBB lain, Dewan Keamanan bisa mengeluarkan resolusi yang mengikat secara hukum bagi seluruh negara anggota PBB, bukan sekadar rekomendasi. Kewenangan ini berasal dari Pasal 25 Piagam PBB dan diaktifkan di bawah Chapter VII ketika Dewan menetapkan adanya 'ancaman terhadap perdamaian, pelanggaran perdamaian, atau tindakan agresi'." },
      { label: "The Veto Power", en: "The five permanent members (P5: US, UK, France, Russia, China) can each unilaterally block any substantive resolution with a single 'no' vote, regardless of how the other 14 members vote. This single design choice from 1945 explains most of the Council's real-world gridlock, and is the single most important strategic fact any Security Council delegate must build their position around.", id: "Lima anggota tetap (P5: AS, Inggris, Prancis, Rusia, Tiongkok) masing-masing bisa secara sepihak memblokir resolusi substantif apa pun dengan satu suara 'tidak', berapa pun 14 anggota lain memilih. Satu pilihan desain dari 1945 ini menjelaskan sebagian besar kebuntuan nyata Dewan, dan menjadi fakta strategis paling penting yang harus dibangun oleh posisi delegasi Dewan Keamanan mana pun." },
      { label: "Peacekeeping Mandates", en: "The Council authorizes and defines the rules of engagement for UN peacekeeping missions — how many troops, from which countries, and crucially, whether they can use force beyond self-defense. Drafting a peacekeeping mandate's exact language is one of the most technically demanding resolution-writing tasks in the entire UN system.", id: "Dewan mengotorisasi dan menetapkan aturan keterlibatan misi penjaga perdamaian PBB — berapa banyak pasukan, dari negara mana, dan yang krusial, apakah mereka boleh menggunakan kekuatan di luar pembelaan diri. Menyusun bahasa persis mandat penjagaan perdamaian adalah salah satu tugas penulisan resolusi paling menuntut secara teknis di seluruh sistem PBB." },
      { label: "Sanctions Regimes", en: "Targeted sanctions (asset freezes, travel bans, arms embargoes) against states, groups, or individuals, without the collateral damage of broad economic sanctions. Sanctions committees and their exemption processes are a quiet but constant site of diplomatic maneuvering between Council members.", id: "Sanksi bertarget (pembekuan aset, larangan bepergian, embargo senjata) terhadap negara, kelompok, atau individu, tanpa kerusakan kolateral dari sanksi ekonomi luas. Komite sanksi dan proses pengecualiannya adalah arena manuver diplomatik yang senyap namun terus-menerus di antara anggota Dewan." },
    ],
    history: { en: "The Security Council was established by the UN Charter in 1945 as the body primarily responsible for maintaining international peace and security, with power the League of Nations' Council never had: the ability to bind all member states. Its founding structure deliberately privileged the five WWII victors as permanent veto-holding members — a compromise judged necessary in 1945 to get great powers to join at all, but one that has been the subject of reform debate (particularly around expanding permanent seats to India, Brazil, Germany, Japan, or African states) for decades without resolution.", id: "Dewan Keamanan dibentuk oleh Piagam PBB pada 1945 sebagai badan yang utamanya bertanggung jawab menjaga perdamaian dan keamanan internasional, dengan kewenangan yang tidak pernah dimiliki Dewan Liga Bangsa-Bangsa: kemampuan mengikat seluruh negara anggota. Struktur pendiriannya secara sengaja mengutamakan lima pemenang PD II sebagai anggota tetap pemegang hak veto — kompromi yang dianggap perlu pada 1945 agar kekuatan besar mau bergabung sama sekali, tapi menjadi subjek perdebatan reformasi (terutama soal memperluas kursi tetap ke India, Brasil, Jerman, Jepang, atau negara Afrika) selama puluhan tahun tanpa penyelesaian." },
    unSystemPosition: { en: "The Security Council is one of the six Principal Organs of the UN, co-equal with the General Assembly, not subordinate to it. It has 15 members: 5 permanent (with veto) and 10 non-permanent, elected by the General Assembly for staggered two-year terms with no immediate re-election allowed. Its decisions on 'procedural' matters need only 9 votes, but decisions on substantive matters need 9 votes including no P5 veto — the distinction between 'procedural' and 'substantive' is itself frequently a point of procedural combat.", id: "Dewan Keamanan adalah salah satu dari enam Organ Utama PBB, setara dengan Majelis Umum, bukan berada di bawahnya. Beranggotakan 15 negara: 5 tetap (dengan veto) dan 10 tidak tetap, dipilih Majelis Umum untuk masa jabatan dua tahun bergiliran tanpa boleh langsung dipilih ulang. Keputusan soal hal 'prosedural' hanya butuh 9 suara, tapi keputusan substantif butuh 9 suara TANPA veto P5 — perbedaan antara 'prosedural' dan 'substantif' itu sendiri sering jadi titik pertarungan prosedural." },
    workProgramme: ["Peacekeeping mission authorization & renewal", "Sanctions committees (country- and issue-specific)", "Counter-terrorism committee (CTC)", "Women, Peace and Security agenda (UNSCR 1325)", "Presidential statements & press elements"],
    sources: ["un.org/securitycouncil", "un.org"],
    relevance: { en: "The Security Council is the only committee in this academy where your operative verbs can carry real legal weight — 'decides' here is not aspirational language, it is binding law. This makes it the sharpest test of precision: sloppy drafting here isn't just unpersuasive, it could be genuinely unworkable if adopted.", id: "Dewan Keamanan adalah satu-satunya komite di akademi ini di mana kata kerja operative-mu bisa membawa bobot hukum nyata — 'decides' di sini bukan bahasa aspirasional, itu hukum yang mengikat. Ini menjadikannya ujian presisi paling tajam: drafting yang ceroboh di sini bukan sekadar tidak persuasif, bisa benar-benar tidak bisa dijalankan kalau diadopsi." } },
  { id: "ecosoc", name: "ECOSOC", full: "United Nations Economic and Social Council", theme: "economic development, social policy, coordination of UN agencies", register: "technocratic, coordination-focused, development-economics framing", icon: Network, founded: "1945", hq: "New York, USA",
    focus: [
      { label: "Coordinating the UN's Economic Work", en: "ECOSOC's core, less glamorous job: making sure agencies like WHO, UNEP, UNICEF, and the World Bank aren't duplicating effort or working at cross-purposes. This 'plumbing' function rarely makes headlines but is central to whether the UN system functions coherently at all.", id: "Tugas inti ECOSOC yang kurang glamor: memastikan badan seperti WHO, UNEP, UNICEF, dan Bank Dunia tidak menduplikasi upaya atau bekerja bertentangan satu sama lain. Fungsi 'perpipaan' ini jarang jadi headline tapi sentral bagi apakah sistem PBB berfungsi koheren sama sekali." },
      { label: "Sustainable Development Goals (SDGs) Follow-Up", en: "ECOSOC hosts the annual High-Level Political Forum, the main venue where states report progress (or lack of it) on the 17 SDGs. This is a soft-accountability mechanism — there's no penalty for missing targets, only reputational pressure from public reporting.", id: "ECOSOC menjadi tuan rumah High-Level Political Forum tahunan, forum utama tempat negara melaporkan kemajuan (atau ketiadaannya) atas 17 SDG. Ini mekanisme akuntabilitas lunak — tidak ada sanksi karena tidak memenuhi target, hanya tekanan reputasi dari pelaporan publik." },
      { label: "Commission on the Status of Women", en: "One of ECOSOC's most active functional commissions, and the body that provides normative guidance to UN Women. Its annual session is where much of the diplomatic language later used in UN Women resolutions is first negotiated and tested.", id: "Salah satu komisi fungsional ECOSOC yang paling aktif, dan badan yang memberi panduan normatif ke UN Women. Sesi tahunannya adalah tempat sebagian besar bahasa diplomatik yang kelak dipakai dalam resolusi UN Women pertama kali dinegosiasikan dan diuji." },
      { label: "Humanitarian Affairs Segment", en: "ECOSOC's annual segment coordinating the UN's response to humanitarian emergencies across agencies — the diplomatic layer above the operational work that UNICEF and WFP do on the ground.", id: "Segmen tahunan ECOSOC yang mengoordinasikan respons PBB terhadap keadaan darurat kemanusiaan lintas badan — lapisan diplomatik di atas kerja operasional yang dilakukan UNICEF dan WFP di lapangan." },
    ],
    history: { en: "ECOSOC was established by the UN Charter in 1945 as one of the six Principal Organs, tasked with the Charter's Article 55 goal of promoting 'higher standards of living, full employment, and conditions of economic and social progress' as a foundation for peace itself — the founders' theory being that poverty and inequality were root causes of conflict, not separate from security concerns.", id: "ECOSOC dibentuk oleh Piagam PBB pada 1945 sebagai salah satu dari enam Organ Utama, ditugaskan dengan tujuan Pasal 55 Piagam untuk mendorong 'standar hidup yang lebih tinggi, lapangan kerja penuh, dan kondisi kemajuan ekonomi dan sosial' sebagai fondasi bagi perdamaian itu sendiri — teori para pendirinya adalah bahwa kemiskinan dan ketimpangan adalah akar penyebab konflik, bukan hal terpisah dari isu keamanan." },
    unSystemPosition: { en: "ECOSOC is a Principal Organ with 54 member states elected by the General Assembly for staggered three-year terms. It sits structurally above and coordinates a huge family of subsidiary and related bodies: functional commissions (like the Commission on the Status of Women), regional economic commissions, and formal coordination links to UNEP, UNICEF, and UN Women, among others — most of the 'active councils' in this academy technically report through ECOSOC on their way to the General Assembly.", id: "ECOSOC adalah Organ Utama dengan 54 negara anggota yang dipilih Majelis Umum untuk masa jabatan tiga tahun bergiliran. Secara struktural ia berada di atas dan mengoordinasikan keluarga besar badan subsider dan terkait: komisi fungsional (seperti Commission on the Status of Women), komisi ekonomi regional, dan tautan koordinasi formal ke UNEP, UNICEF, dan UN Women, antara lain — sebagian besar 'council aktif' di akademi ini secara teknis melapor lewat ECOSOC dalam perjalanannya menuju Majelis Umum." },
    workProgramme: ["High-Level Political Forum on Sustainable Development", "Commission on the Status of Women (normative guidance to UN Women)", "Humanitarian Affairs Segment", "Development Cooperation Forum", "Coordination of specialized agencies & funds"],
    sources: ["un.org/ecosoc", "un.org"],
    relevance: { en: "ECOSOC diplomacy is coordination diplomacy — the skill of getting many actors with overlapping mandates to agree on who does what, rather than persuading anyone of a single substantive position. It's excellent practice for the 'plumbing' side of diplomacy that rarely gets taught but is most of what real multilateral work actually is.", id: "Diplomasi ECOSOC adalah diplomasi koordinasi — keterampilan membuat banyak aktor dengan mandat yang tumpang tindih sepakat soal siapa mengerjakan apa, bukan meyakinkan siapa pun soal satu posisi substantif. Latihan yang sangat baik untuk sisi 'perpipaan' diplomasi yang jarang diajarkan tapi justru sebagian besar dari kerja multilateral sesungguhnya." } },
  { id: "icj", name: "ICJ", full: "International Court of Justice", theme: "international law, inter-state legal disputes, advisory opinions", register: "strictly legal, precedent-and-treaty-based framing", icon: Gavel, founded: "1945", hq: "The Hague, Netherlands",
    focus: [
      { label: "Contentious Cases Between States", en: "The ICJ only hears disputes between states (never individuals or companies), and only when both states have consented to its jurisdiction — through a treaty clause, a special agreement, or a general declaration. This consent requirement is the single most important structural fact about the Court: it cannot simply summon any state to answer for anything.", id: "ICJ hanya menyidangkan sengketa antarnegara (tidak pernah individu atau perusahaan), dan hanya jika kedua negara telah menyetujui yurisdiksinya — lewat klausul traktat, perjanjian khusus, atau deklarasi umum. Syarat persetujuan ini adalah fakta struktural paling penting soal Mahkamah: ia tidak bisa begitu saja memanggil negara mana pun untuk mempertanggungjawabkan apa pun." },
      { label: "Advisory Opinions", en: "UN organs and specialized agencies (like the General Assembly or WHO) can ask the ICJ for a non-binding legal opinion on a question of international law, without any state being sued. These opinions carry immense normative weight even without binding force — the 2024 advisory opinion on the legal consequences of Israeli policies in the Occupied Palestinian Territory is a recent high-profile example.", id: "Organ PBB dan badan khusus (seperti Majelis Umum atau WHO) bisa meminta ICJ memberi opini hukum yang tidak mengikat atas suatu pertanyaan hukum internasional, tanpa ada negara yang digugat. Opini ini membawa bobot normatif yang sangat besar meski tanpa daya mengikat — opini penasehat 2024 tentang konsekuensi hukum kebijakan Israel di Wilayah Palestina yang Diduduki adalah contoh terkini yang menonjol." },
      { label: "Jus Cogens & Peremptory Norms", en: "A small category of international legal norms (like prohibitions on genocide and slavery) considered so fundamental that no treaty can override them — 'compelling law' that binds every state regardless of consent. Arguments invoking jus cogens are a way of trying to bypass the ICJ's usual consent requirement.", id: "Kategori kecil norma hukum internasional (seperti larangan genosida dan perbudakan) yang dianggap begitu fundamental sehingga tidak ada traktat yang bisa mengesampingkannya — 'hukum yang memaksa' yang mengikat setiap negara tanpa memandang persetujuan. Argumen yang menggunakan jus cogens adalah cara untuk mencoba melewati syarat persetujuan ICJ yang biasa." },
      { label: "Provisional Measures", en: "The ICJ's equivalent of an emergency injunction — interim orders to prevent irreparable harm while a full case is still being heard, sometimes issued within weeks of a case being filed. These orders are the fastest-moving, highest-drama part of an otherwise slow-moving judicial process.", id: "Padanan ICJ untuk perintah darurat — perintah sementara untuk mencegah kerugian yang tidak dapat dipulihkan selagi kasus penuh masih disidangkan, kadang dikeluarkan hanya dalam hitungan minggu sejak kasus diajukan. Perintah ini adalah bagian paling cepat dan paling dramatis dari proses peradilan yang selebihnya berjalan lambat." },
    ],
    history: { en: "The ICJ was established in 1945 by the UN Charter, with its Statute annexed to and forming an integral part of the Charter itself, succeeding the Permanent Court of International Justice that had operated under the League of Nations. It began functioning in 1946, seated at the Peace Palace in The Hague — a location chosen for continuity with its predecessor rather than any UN administrative logic.", id: "ICJ dibentuk pada 1945 oleh Piagam PBB, dengan Statutanya dilampirkan ke dan menjadi bagian tak terpisahkan dari Piagam itu sendiri, menggantikan Mahkamah Permanen Peradilan Internasional yang beroperasi di bawah Liga Bangsa-Bangsa. ICJ mulai berfungsi pada 1946, berkedudukan di Peace Palace, Den Haag — lokasi yang dipilih demi kesinambungan dengan pendahulunya, bukan karena logika administratif PBB." },
    unSystemPosition: { en: "The ICJ is a Principal Organ of the UN — its principal judicial organ — but structurally independent in a way the others aren't: its 15 judges are elected jointly by the General Assembly and Security Council for nine-year terms, and it answers to no executive UN authority. It must not be confused with the International Criminal Court (ICC), a completely separate treaty-based institution that prosecutes individuals for war crimes and genocide — the ICJ only ever deals with states.", id: "ICJ adalah Organ Utama PBB — organ yudisial utamanya — tapi secara struktural independen dengan cara yang tidak dimiliki organ lain: 15 hakimnya dipilih bersama oleh Majelis Umum dan Dewan Keamanan untuk masa jabatan sembilan tahun, dan tidak menjawab ke otoritas eksekutif PBB mana pun. Jangan sampai keliru dengan International Criminal Court (ICC), institusi berbasis traktat yang sepenuhnya terpisah yang mengadili individu atas kejahatan perang dan genosida — ICJ hanya pernah menangani negara." },
    workProgramme: ["Contentious case adjudication between consenting states", "Advisory opinions for UN organs & agencies", "Provisional measures in urgent disputes", "Maritime & territorial boundary delimitation", "Treaty interpretation rulings"],
    sources: ["icj-cij.org", "un.org"],
    relevance: { en: "ICJ practice is the purest legal-reasoning exercise in this academy — no operative-clause horse-trading, no caucus lobbying, just precedent, treaty text, and argument. For a law student, this is where your legal training translates most directly into diplomatic skill, since the register rewards rigor over rhetoric.", id: "Praktik ICJ adalah latihan penalaran hukum paling murni di akademi ini — tidak ada tawar-menawar klausa operative, tidak ada lobi caucus, hanya preseden, teks traktat, dan argumen. Untuk mahasiswa hukum, di sinilah pelatihan hukummu paling langsung diterjemahkan jadi keterampilan diplomatik, karena register-nya menghargai kerigoran di atas retorika." } },
];

/* ---------- Curriculum (Bloom's-mapped, generic across councils) ---------- */
function mk(n, bloom, type, en, id) { return { n, bloom, type, en, id }; }

const BEGINNER = [
  mk(1, "remember", "short", "Diplomatic Vocabulary Recall", "Mengingat Kosakata Diplomatik"),
  mk(2, "remember", "short", "Clause Starters Recall", "Mengingat Kata Pembuka Klausa"),
  mk(3, "understand", "short", "Explain the Mandate in Your Own Words", "Jelaskan Mandat dengan Bahasamu Sendiri"),
  mk(4, "understand", "short", "Anatomy of a Resolution", "Anatomi Sebuah Resolusi"),
  mk(5, "apply", "short", "Complete the Clause", "Lengkapi Klausanya"),
  mk(6, "apply", "short", "Write a Preambulatory Clause", "Tulis Satu Klausa Preambulatory"),
  mk(7, "apply", "short", "Write an Operative Clause", "Tulis Satu Klausa Operative"),
  mk(8, "apply", "short", "Identify the Stakeholders", "Identifikasi Pemangku Kepentingan"),
  mk(9, "apply", "short", "Draft a Position Statement", "Susun Pernyataan Posisi"),
  mk(10, "apply", "full", "Capstone: Full Resolution Exercise", "Capstone: Latihan Resolusi Penuh"),
];

const INTERMEDIATE = [
  mk(1, "apply", "short", "Position Statement, Two Stakeholders", "Pernyataan Posisi, Dua Pemangku Kepentingan"),
  mk(2, "apply", "short", "Conditional Operative Clause", "Klausa Operative Bersyarat"),
  mk(3, "analyze", "short", "Compare Two Countries' Positions", "Bandingkan Posisi Dua Negara"),
  mk(4, "analyze", "short", "Identify the Hidden Interest", "Identifikasi Kepentingan Tersembunyi"),
  mk(5, "analyze", "short", "Spot the Weak Clause", "Temukan Klausa yang Lemah"),
  mk(6, "analyze", "short", "Draft a Rebuttal", "Susun Sanggahan"),
  mk(7, "analyze", "short", "Write a Cross-Examination Question", "Tulis Pertanyaan Cross-Examination"),
  mk(8, "analyze", "short", "Negotiate an Amendment", "Negosiasikan Amandemen"),
  mk(9, "analyze", "short", "Map the Coalition", "Petakan Koalisi"),
  mk(10, "analyze", "short", "Diplomatic Hedging Practice", "Latihan Bahasa Hedging Diplomatik"),
  mk(11, "evaluate", "short", "Judge Two Competing Clauses", "Nilai Dua Klausa yang Bersaing"),
  mk(12, "evaluate", "short", "Evaluate a Resolution's Enforceability", "Evaluasi Keterlaksanaan Resolusi"),
  mk(13, "evaluate", "short", "Rank Stakeholder Priorities", "Urutkan Prioritas Pemangku Kepentingan"),
  mk(14, "evaluate", "short", "Critique a Sample Speech", "Kritisi Contoh Pidato"),
  mk(15, "evaluate", "short", "Assess a Compromise Proposal", "Nilai Usulan Kompromi"),
  mk(16, "evaluate", "short", "Respond to Live Cross-Examination", "Jawab Cross-Examination Langsung"),
  mk(17, "apply", "short", "Policy Brief Section Draft", "Draf Satu Bagian Policy Brief"),
  mk(18, "apply", "short", "Press Statement Draft", "Draf Pernyataan Pers"),
  mk(19, "apply", "full", "Capstone: Full Resolution Exercise", "Capstone: Latihan Resolusi Penuh"),
  mk(20, "apply", "full", "Capstone: Policy Brief or Speech", "Capstone: Policy Brief atau Pidato"),
];

const ADVANCED = [
  mk(1, "analyze", "short", "Crisis Update, Round 1", "Update Krisis, Ronde 1"),
  mk(2, "analyze", "short", "Crisis Update, Round 2", "Update Krisis, Ronde 2"),
  mk(3, "analyze", "short", "Crisis Update, Round 3", "Update Krisis, Ronde 3"),
  mk(4, "analyze", "short", "Unpack a Great-Power Interest", "Bedah Kepentingan Kekuatan Besar"),
  mk(5, "analyze", "short", "Detect the Strategic Ambiguity", "Deteksi Ambiguitas Strategis"),
  mk(6, "analyze", "short", "Cross-Council Overlap Analysis", "Analisis Tumpang Tindih Antar-Council"),
  mk(7, "evaluate", "short", "Judge Rival Strategy A vs B", "Nilai Strategi Rival A vs B"),
  mk(8, "evaluate", "short", "Evaluate a Sanctions Package", "Evaluasi Paket Sanksi"),
  mk(9, "evaluate", "short", "Trade-off Under Time Pressure", "Trade-off di Bawah Tekanan Waktu"),
  mk(10, "evaluate", "short", "Evaluate an Escalation Risk", "Evaluasi Risiko Eskalasi"),
  mk(11, "evaluate", "short", "Assess a Coalition's Credibility", "Nilai Kredibilitas Koalisi"),
  mk(12, "evaluate", "short", "Judge a Counter-Argument", "Nilai Argumen Tandingan"),
  mk(13, "create", "short", "Originate a Policy Framework, Part 1", "Rancang Kerangka Kebijakan, Bagian 1"),
  mk(14, "create", "short", "Originate a Policy Framework, Part 2", "Rancang Kerangka Kebijakan, Bagian 2"),
  mk(15, "create", "short", "Design a Verification Mechanism", "Rancang Mekanisme Verifikasi"),
  mk(16, "create", "short", "Draft a Novel Operative Clause", "Susun Klausa Operative Orisinal"),
  mk(17, "create", "short", "Reframe the Issue for a Skeptical Bloc", "Rumuskan Ulang untuk Blok Skeptis"),
  mk(18, "create", "short", "Build a Compromise No One Proposed Yet", "Bangun Kompromi yang Belum Ada"),
  mk(19, "create", "full", "Draft a Cross-Council Resolution", "Susun Resolusi Lintas-Council"),
  mk(20, "evaluate", "short", "Impromptu Press Q&A, Round 1", "Tanya-Jawab Pers Dadakan, Ronde 1"),
  mk(21, "evaluate", "short", "Impromptu Press Q&A, Round 2", "Tanya-Jawab Pers Dadakan, Ronde 2"),
  mk(22, "evaluate", "short", "Impromptu Press Q&A, Round 3", "Tanya-Jawab Pers Dadakan, Ronde 3"),
  mk(23, "create", "short", "Amend Under Crisis Pressure", "Amandemen di Bawah Tekanan Krisis"),
  mk(24, "create", "short", "Draft a Communiqué Line", "Susun Kalimat Komunike"),
  mk(25, "evaluate", "short", "Defend Your Draft Against Objection", "Bela Draftmu dari Keberatan"),
  mk(26, "create", "short", "Close a Negotiation Gap", "Tutup Celah Negosiasi"),
  mk(27, "evaluate", "short", "Final Risk Assessment", "Penilaian Risiko Akhir"),
  mk(28, "create", "short", "Write the Closing Statement", "Tulis Pernyataan Penutup"),
  mk(29, "create", "full", "Capstone Part I: Position Paper", "Capstone Bagian I: Position Paper"),
  mk(30, "create", "full", "Capstone Part II: Full Crisis Resolution", "Capstone Bagian II: Resolusi Krisis Penuh"),
];

const CURRICULA = { beginner: BEGINNER, intermediate: INTERMEDIATE, advanced: ADVANCED };
const LEVEL_META = [
  { id: "beginner", label: "Beginner", count: 10 },
  { id: "intermediate", label: "Intermediate", count: 20 },
  { id: "advanced", label: "Advanced", count: 30 },
];

/* ---------- English & Debate Lab (from the user's own workbooks) ---------- */
const ENGLISH_SKILLS = [
  { id: 1, en: "Sentence Architecture", id_: "Arsitektur Kalimat", note: { en: "Subordinate clauses, appositives, relative clauses, parallel structure.", id: "Klausa subordinat, apositif, klausa relatif, struktur paralel." } },
  { id: 2, en: "Precision Vocabulary & Connotation", id_: "Kosakata Presisi & Konotasi", note: { en: "Latinate high-register verbs; the depth gap between knowing a word and truly owning it.", id: "Verba berimbuhan Latin register tinggi; jarak antara sekadar tahu kata dan benar-benar menguasainya." } },
  { id: 3, en: "Discourse Markers & Transitions", id_: "Discourse Markers & Transisi", note: { en: "The connective tissue separating intermediate from advanced argument.", id: "Jaringan penghubung yang membedakan argumen tingkat menengah dari tingkat lanjut." } },
  { id: 4, en: "Hedging & Qualification", id_: "Hedging & Kualifikasi", note: { en: "Precise qualification of claims — intellectual honesty, not weakness.", id: "Mengkualifikasi klaim secara presisi — kejujuran intelektual, bukan kelemahan." } },
  { id: 5, en: "Active Listening & Argument Mapping", id_: "Active Listening & Pemetaan Argumen", note: { en: "Accurately processing an opponent's argument before responding to its strongest point.", id: "Memproses argumen lawan secara akurat sebelum merespons poin terkuatnya." } },
  { id: 6, en: "Register Control", id_: "Kontrol Register", note: { en: "Deliberately shifting between formality levels — a defining mark of advanced English.", id: "Beralih register formalitas secara sengaja — penanda utama penguasaan Bahasa Inggris tingkat lanjut." } },
  { id: 7, en: "Rhetorical Devices & Speech Analysis", id_: "Perangkat Retorika & Analisis Pidato", note: { en: "Structural tools — not decoration — that make arguments memorable and persuasive.", id: "Alat struktural — bukan hiasan — yang membuat argumen mudah diingat dan persuasif." } },
  { id: 8, en: "Composure Under Pressure", id_: "Komposur di Bawah Tekanan", note: { en: "A learnable delivery skill: the sharpest argument fails if delivery collapses under pressure.", id: "Keterampilan delivery yang bisa dipelajari: argumen paling tajam pun gagal jika delivery runtuh di bawah tekanan." } },
  { id: 9, en: "Identifying Thesis & Main Claims", id_: "Identifikasi Tesis & Klaim Utama", note: { en: "Separating the core claim from supporting points, examples, and qualifications.", id: "Memisahkan klaim inti dari poin pendukung, contoh, dan kualifikasi." } },
  { id: 10, en: "Fact vs. Opinion & Evidence Quality", id_: "Fakta vs. Opini & Kualitas Bukti", note: { en: "Evaluating whether a claim is actually supported, or merely asserted with confidence.", id: "Menilai apakah suatu klaim benar-benar didukung, atau sekadar diucapkan dengan percaya diri." } },
  { id: 11, en: "Detecting Assumptions, Bias & Opposing Views", id_: "Deteksi Asumsi, Bias & Pandangan Berlawanan", note: { en: "Surfacing unstated assumptions in a text, and fairly representing the other side.", id: "Mengungkap asumsi yang tidak dinyatakan dalam teks, dan merepresentasikan pihak lain secara adil." } },
  { id: 12, en: "Argument Mapping from Text (CREW Framework)", id_: "Pemetaan Argumen dari Teks (Kerangka CREW)", note: { en: "Claim, Reason, Evidence, Warrant — deconstructing a written argument into its parts.", id: "Claim, Reason, Evidence, Warrant — membedah argumen tertulis ke dalam bagian-bagiannya." } },
  { id: 13, en: "Recognizing Logical Fallacies", id_: "Mengenali Fallacy Logis", note: { en: "Naming the specific flaw in reasoning, not just sensing something is 'off'.", id: "Menyebut cacat penalaran secara spesifik, bukan sekadar merasa ada yang 'janggal'." } },
  { id: 14, en: "Constructing Arguments (PEEL / AREL)", id_: "Menyusun Argumen (PEEL / AREL)", note: { en: "Point, Evidence, Explanation, Link — building one complete, defensible argument.", id: "Point, Evidence, Explanation, Link — membangun satu argumen yang utuh dan bisa dipertahankan." } },
  { id: 15, en: "Rebuttal & Cross-Examination", id_: "Sanggahan & Cross-Examination", note: { en: "Attacking the weakest link in an opponent's argument, live and under time pressure.", id: "Menyerang titik terlemah argumen lawan, secara langsung dan di bawah tekanan waktu." } },
];

const ENGLISH_LEVELS = [
  { id: "beginner", label: "Beginner", count: 15, depth: { en: "Sharpen upper-intermediate (B1-B2) English into precise, presentable academic register. Focus on correctness and recognition over nuance.", id: "Mengasah Bahasa Inggris upper-intermediate (B1-B2) menjadi register akademik yang presisi dan layak tampil. Fokus pada ketepatan dan pengenalan, belum pada nuansa." } },
  { id: "intermediate", label: "Intermediate", count: 15, depth: { en: "Advanced (B2-C1) precision: nuanced vocabulary, complex clause control, and full argument construction under PEEL/AREL.", id: "Presisi tingkat lanjut (B2-C1): kosakata bernuansa, kendali klausa kompleks, dan konstruksi argumen penuh dengan PEEL/AREL." } },
  { id: "advanced", label: "Advanced", count: 15, depth: { en: "Near-native (C1-C2) command: idiom and collocation at native depth, rhetorical mastery, and live cross-examination under real pressure.", id: "Penguasaan mendekati native (C1-C2): idiom dan kolokasi sedalam penutur asli, penguasaan retorika, dan cross-examination langsung di bawah tekanan nyata." } },
];

const ENGLISH_TOPICS = {
  beginner: ["Economic Sanctions", "Climate Finance & Historical Responsibility", "Refugee Protection Law", "Universal Basic Income", "Global Health Equity"],
  intermediate: ["Humanitarian Intervention vs. State Sovereignty", "Artificial Intelligence Governance", "Nuclear Disarmament", "Trade Protectionism vs. Free Trade", "Data Privacy & Digital Sovereignty"],
  advanced: ["Security Council Veto Reform", "Cross-Border Cyber Warfare Norms", "Climate-Induced Displacement & Statehood", "Autonomous Weapons Systems", "Reparations & Historical Injustice"],
};

function todayCode(name) {
  const d = new Date();
  return `${name.toUpperCase().replace(/\s+/g, "")}/SIM/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ---------- robust JSON extraction w/ repair ---------- */
function extractJSON(content) {
  const text = (content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
  let cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const s = cleaned.indexOf("{");
  if (s === -1) throw new Error("No JSON object found in response");
  cleaned = cleaned.slice(s);
  try {
    const e = cleaned.lastIndexOf("}");
    return JSON.parse(cleaned.slice(0, e + 1));
  } catch (err) {
    for (let i = cleaned.length - 1; i > 0; i--) {
      if (cleaned[i] === "}" || cleaned[i] === "]") {
        const candidate = cleaned.slice(0, i + 1);
        const opens = (candidate.match(/\{/g) || []).length;
        const closes = (candidate.match(/\}/g) || []).length;
        const opensA = (candidate.match(/\[/g) || []).length;
        const closesA = (candidate.match(/\]/g) || []).length;
        let repaired = candidate;
        for (let k = 0; k < opensA - closesA; k++) repaired += "]";
        for (let k = 0; k < opens - closes; k++) repaired += "}";
        try { return JSON.parse(repaired); } catch (e2) { /* keep scanning backward */ }
      }
    }
    throw new Error("Could not parse the committee's response.");
  }
}

async function callClaude({ system, user, useSearch }) {
  const body = { model: "claude-sonnet-4-6", max_tokens: 1000, messages: [{ role: "user", content: `${system}\n\n${user}` }] };
  if (useSearch) body.tools = [{ type: "web_search_20250305", name: "web_search" }];
  const res = await fetch("/api/claude", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  return extractJSON(data.content);
}

/* ---------- shared bits ---------- */
function Insignia({ Icon, size = 22 }) {
  return <div style={{ width: 44, height: 44, borderRadius: "50%", border: `2px solid ${COLORS.gold}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: "rgba(169,130,47,0.08)" }}><Icon size={size} color={COLORS.gold} /></div>;
}

function Letterhead({ docCode, title, subtitle, Icon }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, borderBottom: `1px solid ${COLORS.line}`, paddingBottom: 16, marginBottom: 22 }}>
      {Icon && <Insignia Icon={Icon} />}
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 1.5, color: COLORS.gold, textTransform: "uppercase" }}>{docCode}</div>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 600, color: COLORS.ink, lineHeight: 1.2 }}>{title}</div>
        {subtitle && <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, opacity: 0.75, fontStyle: "italic" }}>{subtitle}</div>}
      </div>
    </div>
  );
}

function Button({ children, onClick, variant = "primary", disabled, style }) {
  const base = { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, letterSpacing: 0.5, textTransform: "uppercase", padding: "10px 18px", borderRadius: 3, cursor: disabled ? "default" : "pointer", border: "none", display: "inline-flex", alignItems: "center", gap: 8, opacity: disabled ? 0.5 : 1 };
  const variants = { primary: { background: COLORS.seal, color: "#F1E9D8" }, ghost: { background: "transparent", color: COLORS.ink, border: `1px solid ${COLORS.line}` }, ink: { background: COLORS.ink, color: COLORS.parchment } };
  return <button disabled={disabled} onClick={onClick} style={{ ...base, ...variants[variant], ...style }} onMouseDown={(e) => !disabled && (e.currentTarget.style.transform = "scale(0.97)")} onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}>{children}</button>;
}

function LangToggle({ lang, setLang }) {
  return (
    <div style={{ position: "absolute", top: 20, right: 20, display: "flex", border: `1px solid ${COLORS.line}`, borderRadius: 3, overflow: "hidden" }}>
      {["en", "id"].map((l) => <button key={l} onClick={() => setLang(l)} style={{ padding: "6px 12px", border: "none", cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, background: lang === l ? COLORS.ink : "transparent", color: lang === l ? COLORS.parchment : COLORS.ink }}>{l.toUpperCase()}</button>)}
    </div>
  );
}

function NavBar({ t, onBack, onDash, showBack }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
      {showBack && <Button variant="ghost" onClick={onBack}><ArrowLeft size={14} /> {t.back}</Button>}
      <Button variant="ghost" onClick={onDash}><Home size={14} /> {t.backDash}</Button>
    </div>
  );
}

function BloomBadge({ bloomKey, lang }) {
  const b = BLOOM[bloomKey];
  const color = b.tier === "LOTS" ? COLORS.sage : COLORS.seal;
  return <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", color, border: `1px solid ${color}`, borderRadius: 2, padding: "2px 7px" }}>{b.tier} · {b[lang]}</span>;
}

/* ---------- Dashboard ---------- */
function Dashboard({ t, lang, progress, onOpenCouncil, onOpenTutorial, onOpenAbout, onOpenManual, onOpenEnglish }) {
  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 2, color: COLORS.gold, textTransform: "uppercase", marginBottom: 6 }}>{t.kicker}</div>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 38, fontWeight: 600, color: COLORS.ink, margin: 0 }}>{t.title}</h1>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 15, color: COLORS.charcoal, opacity: 0.8, maxWidth: 560, marginTop: 8 }}>{t.subtitle}</p>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 36, flexWrap: "wrap" }}>
        <button onClick={onOpenTutorial} style={{ background: COLORS.inkSoft, color: COLORS.parchment, border: "none", borderRadius: 4, padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, flex: "1 1 240px", textAlign: "left" }}>
          <FileText size={20} />
          <div><div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 16 }}>{t.tutorialCard}</div><div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, opacity: 0.85 }}>{t.tutorialSub}</div></div>
          <ChevronRight size={18} style={{ marginLeft: "auto" }} />
        </button>
        <button onClick={onOpenAbout} style={{ background: COLORS.seal, color: COLORS.parchment, border: "none", borderRadius: 4, padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, flex: "1 1 240px", textAlign: "left" }}>
          <Landmark size={20} />
          <div><div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 16 }}>{t.aboutUnCard}</div><div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, opacity: 0.9 }}>{t.aboutUnSub}</div></div>
          <ChevronRight size={18} style={{ marginLeft: "auto" }} />
        </button>
        <button onClick={onOpenManual} style={{ background: COLORS.gold, color: COLORS.ink, border: "none", borderRadius: 4, padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, flex: "1 1 240px", textAlign: "left" }}>
          <BookMarked size={20} />
          <div><div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 16 }}>{t.fieldManualCard}</div><div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, opacity: 0.85 }}>{t.fieldManualSub}</div></div>
          <ChevronRight size={18} style={{ marginLeft: "auto" }} />
        </button>
        <button onClick={onOpenEnglish} style={{ background: COLORS.sage, color: "#fff", border: "none", borderRadius: 4, padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, flex: "1 1 240px", textAlign: "left" }}>
          <GraduationCap size={20} />
          <div><div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 16 }}>{t.englishLabCard}</div><div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, opacity: 0.9 }}>{t.englishLabSub}</div></div>
          <ChevronRight size={18} style={{ marginLeft: "auto" }} />
        </button>
      </div>
      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, letterSpacing: 1, color: COLORS.ink, textTransform: "uppercase", marginBottom: 12, opacity: 0.7 }}>{t.activeCouncils}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14, marginBottom: 36 }}>
        {ACTIVE_COUNCILS.map((c) => {
          const p = progress[c.id] || {};
          const doneCount = ["beginner", "intermediate", "advanced"].reduce((acc, lv) => acc + ((p[lv] && p[lv].completedSteps) ? p[lv].completedSteps.length : 0), 0);
          const allScores = ["beginner", "intermediate", "advanced"].flatMap((lv) => (p[lv] && p[lv].scores) ? Object.values(p[lv].scores) : []);
          const avg = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : null;
          const Icon = c.icon;
          return (
            <button key={c.id} onClick={() => onOpenCouncil(c)} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 18, textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Insignia Icon={Icon} size={18} /><span style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 18, color: COLORS.ink }}>{c.name}</span></div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, opacity: 0.75, fontStyle: "italic" }}>{c.full}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: COLORS.gold }}>
                <span>{doneCount} {t.sessions}</span>{avg !== null && <span>{t.avg} {avg}</span>}
              </div>
            </button>
          );
        })}
      </div>
      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, letterSpacing: 1, color: COLORS.ink, textTransform: "uppercase", marginBottom: 12, opacity: 0.7 }}>{t.fullDirectory}</div>
      <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 20 }}>
        {DIRECTORY.map((group) => (
          <div key={group.group} style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: COLORS.seal, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>{group.group}</div>
            <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.9 }}>
              {group.items.map((item, i) => { const isActive = ACTIVE_COUNCILS.some((c) => c.name === item || item.includes(c.name) || c.full === item); return <span key={item}><span style={{ opacity: isActive ? 1 : 0.45, fontWeight: isActive ? 600 : 400 }}>{item}{isActive ? " ✦" : ""}</span>{i < group.items.length - 1 ? "  ·  " : ""}</span>; })}
            </div>
          </div>
        ))}
        <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12, color: COLORS.charcoal, opacity: 0.6, fontStyle: "italic", marginTop: 8 }}>{t.directoryNote}</div>
      </div>
    </div>
  );
}

function AboutUN({ t, lang, nav }) {
  const L = lang;
  const purposes = [
    { en: "Maintain international peace & security", id: "Memelihara perdamaian dan keamanan internasional", d: { en: "Prevent and halt aggression through diplomacy, sanctions, or — in extreme cases — authorized use of force (Article 42).", id: "Mencegah dan menghentikan agresi lewat diplomasi, sanksi, atau — dalam kondisi ekstrem — otorisasi penggunaan kekuatan (Pasal 42)." } },
    { en: "Develop friendly relations among nations", id: "Mengembangkan hubungan persahabatan antarnegara", d: { en: "Based on equal rights and self-determination of peoples.", id: "Berdasarkan prinsip equal rights dan self-determination of peoples." } },
    { en: "Achieve international cooperation", id: "Kerja sama internasional", d: { en: "Solving economic, social, cultural, and humanitarian problems across borders — the domain of bodies like UNEP, UNESCO, and UNICEF.", id: "Menyelesaikan masalah ekonomi, sosial, budaya, dan kemanusiaan lintas batas — inilah domain badan seperti UNEP, UNESCO, UNICEF." } },
    { en: "Be a centre for harmonizing action", id: "Menjadi pusat harmonisasi", d: { en: "The UN as the single forum where nations align multilateral policy.", id: "PBB sebagai forum tunggal tempat negara menyelaraskan kebijakan multilateral." } },
  ];
  const organs = [
    { name: "General Assembly (UNGA)", fn: { en: "Main deliberative forum, all 193 members get one vote each", id: "Forum deliberatif utama, semua 193 anggota punya 1 suara" }, key: { en: "Decisions are recommendations, not legally binding (except internal budget matters)", id: "Keputusan bersifat rekomendasi, bukan mengikat secara hukum (kecuali soal anggaran internal)" } },
    { name: "Security Council (UNSC)", fn: { en: "Responsible for international peace and security", id: "Bertanggung jawab atas perdamaian dan keamanan internasional" }, key: { en: "15 members (5 permanent + 10 non-permanent); P5 hold veto power — decisions can be legally binding (Chapter VII)", id: "15 anggota (5 permanen + 10 tidak tetap); P5 punya hak veto — keputusan bisa mengikat secara hukum (Chapter VII)" } },
    { name: "Economic and Social Council (ECOSOC)", fn: { en: "Coordinates the UN system's economic, social, and environmental work", id: "Mengoordinasikan kerja ekonomi, sosial, lingkungan seluruh sistem PBB" }, key: { en: "Oversees functional commissions and regional commissions", id: "Menaungi badan-badan fungsional dan komisi regional" } },
    { name: "International Court of Justice (ICJ)", fn: { en: "The UN's principal judicial organ, settles disputes between states", id: "Organ yudisial utama PBB, menyelesaikan sengketa antarnegara" }, key: { en: "Only states — never individuals — may bring cases; seated in The Hague", id: "Hanya negara (bukan individu) yang bisa berperkara; berbasis di Den Haag" } },
    { name: "Secretariat", fn: { en: "Runs daily administration, led by the Secretary-General", id: "Menjalankan administrasi harian, dipimpin Sekretaris Jenderal" }, key: { en: "Politically neutral, serves all organs", id: "Bersifat netral secara politik, melayani seluruh organ" } },
    { name: "Trusteeship Council", fn: { en: "Formerly supervised post-colonial trust territories", id: "Dulu mengawasi wilayah perwalian pasca-kolonial" }, key: { en: "Inactive since 1994 — all trust territories are now independent", id: "Non-aktif sejak 1994 — semua wilayah perwalian sudah merdeka" } },
  ];
  const vocab = [
    { term: "Enforcement mechanism", en: "The power to compel compliance with a decision, not merely recommend it.", id: "Mekanisme penegakan — kekuatan untuk memaksakan kepatuhan terhadap keputusan, bukan sekadar rekomendasi." },
    { term: "Binding vs. non-binding", en: "Legally enforceable resolution (rare, usually only the Security Council via Chapter VII) vs. one that is only a moral-political recommendation.", id: "Resolusi mengikat secara hukum (jarang, biasanya hanya Dewan Keamanan lewat Chapter VII) vs resolusi yang sifatnya rekomendasi moral-politik." },
    { term: "Corridor diplomacy", en: "Informal negotiation outside formal sessions — where real agreements are often actually formed.", id: "Negosiasi informal di luar sesi resmi — tempat kesepakatan sesungguhnya sering terbentuk." },
    { term: "Bloc politics", en: "States negotiating collectively in shared-interest groups to strengthen bargaining power.", id: "Praktik negara bernegosiasi secara kolektif dalam kelompok kepentingan bersama untuk memperkuat daya tawar." },
    { term: "Absence of objection", en: "A consensus principle: a resolution is treated as approved if no state formally objects — not the same as everyone actually agreeing.", id: "Prinsip konsensus di mana resolusi dianggap disetujui bila tidak ada negara yang secara eksplisit keberatan, meski tidak semua benar-benar setuju." },
  ];

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode="REF/UN-MUN-101" title={t.aboutUnCard} subtitle={L === "id" ? "Versi Mendalam — Berkas Latihan Diplomasi Pribadi" : "Deep-Dive Edition — Personal Diplomatic Training File"} Icon={Landmark} />

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "1. Sebelum PBB: Kegagalan Liga Bangsa-Bangsa" : "1. Before the UN: The League of Nations' Failure"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75 }}>
          {L === "id"
            ? "PBB bukan eksperimen pertama dunia dalam diplomasi kolektif. Pendahulunya, League of Nations (1920), dibentuk pasca Perang Dunia I dengan cita-cita serupa: mencegah perang lewat forum multilateral. Liga ini gagal total karena tiga alasan struktural yang penting dipahami — karena PBB dirancang justru untuk memperbaikinya: tidak ada mekanisme penegakan yang kredibel, absennya kekuatan besar (AS tidak pernah bergabung, Senat menolak ratifikasi), dan prinsip unanimity yang melumpuhkan — hampir semua keputusan penting butuh suara bulat. Ketika Liga gagal mencegah invasi Italia ke Ethiopia (1935) dan agresi Jepang ke Manchuria (1931), legitimasinya runtuh, dan Perang Dunia II pun pecah."
            : "The UN was not the world's first experiment in collective diplomacy. Its predecessor, the League of Nations (1920), was formed after WWI with a similar ideal: preventing war through a multilateral forum. The League failed completely for three structural reasons worth understanding — because the UN was deliberately designed to fix them: it had no credible enforcement mechanism, it lacked great-power participation (the US never joined; the Senate rejected ratification), and its unanimity requirement was crippling — almost every important decision needed a unanimous vote. When the League failed to stop Italy's invasion of Ethiopia (1935) and Japan's aggression in Manchuria (1931), its legitimacy collapsed, and the Second World War followed."}
        </p>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "2. Kelahiran PBB: San Francisco, 1945" : "2. The UN's Birth: San Francisco, 1945"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 10 }}>
          {L === "id" ? "Belajar dari kegagalan itu, negara-negara Sekutu merancang institusi baru bahkan sebelum perang usai:" : "Learning from that failure, the Allied powers designed a new institution even before the war had ended:"}
        </p>
        <div style={{ display: "grid", gap: 6, marginBottom: 10 }}>
          {[
            { y: "1941", en: "Atlantic Charter — a joint declaration by Churchill and Roosevelt laying out basic principles for the postwar order.", id: "Atlantic Charter, deklarasi bersama Churchill dan Roosevelt yang meletakkan prinsip dasar tatanan dunia pasca-perang." },
            { y: "1944", en: "Dumbarton Oaks Conference — where the UN's basic structure (including the idea of a Security Council) was first drafted.", id: "Dumbarton Oaks Conference, tempat struktur dasar PBB (termasuk gagasan Dewan Keamanan) pertama kali dirancang." },
            { y: "Apr–Jun 1945", en: "San Francisco Conference — attended by 50 states, produced the UN Charter, the constitutive document still in force today.", id: "San Francisco Conference, dihadiri 50 negara, menghasilkan Piagam PBB (UN Charter) — dokumen konstitutif yang masih berlaku sampai sekarang." },
            { y: "24 Oct 1945", en: "The Charter formally entered into force after ratification by the majority of signatories, including the five great powers (US, USSR, UK, France, China). This date is commemorated yearly as UN Day.", id: "Piagam resmi berlaku setelah diratifikasi oleh mayoritas penandatangan termasuk lima kekuatan besar (AS, Uni Soviet, Inggris, Prancis, Tiongkok). Tanggal ini diperingati setiap tahun sebagai UN Day." },
          ].map((it) => (
            <div key={it.y} style={{ display: "flex", gap: 12, background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "8px 12px" }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 600, color: COLORS.gold, minWidth: 90 }}>{it.y}</span>
              <span style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal }}>{it[L]}</span>
            </div>
          ))}
        </div>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7, fontStyle: "italic" }}>
          {L === "id" ? "Signifikansinya: perbedaan paling penting dari Liga adalah PBB memberi kekuatan eksekutif nyata kepada lima negara pemenang perang (P5) lewat hak veto di Dewan Keamanan — kompromi realpolitik: keanggotaan universal, tapi kekuasaan tetap terkonsentrasi pada kekuatan besar demi menjamin partisipasi mereka." : "Significance: the most important difference from the League is that the UN gave real executive power to the five wartime victors (the P5) through the Security Council veto — a realpolitik compromise: universal membership, but power still concentrated among great powers to guarantee their participation."}
        </p>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "3. Evolusi Pasca-1945" : "3. Post-1945 Evolution"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75 }}>
          {L === "id"
            ? "Era Perang Dingin (1947-1991): PBB sering lumpuh di Dewan Keamanan karena veto AS-Soviet saling menjegal; Majelis Umum menjadi arena utama diplomasi negara-negara Non-Blok. Gelombang Dekolonisasi (1950an-1970an): keanggotaan meledak dari 51 negara pendiri menjadi lebih dari 140, seiring negara Asia dan Afrika merdeka dan bergabung. Pasca Perang Dingin (1991-sekarang): PBB memperluas mandat ke isu non-tradisional — perubahan iklim, hak asasi manusia, pembangunan berkelanjutan (SDGs), dan intervensi kemanusiaan."
            : "The Cold War era (1947-1991): the UN was often paralyzed in the Security Council as US-Soviet vetoes blocked each other; the General Assembly became the main arena for Non-Aligned diplomacy. The Decolonization wave (1950s-1970s): membership exploded from 51 founding states to over 140, as Asian and African states gained independence and joined. Post-Cold War (1991-present): the UN expanded its mandate into non-traditional issues — climate change, human rights, sustainable development (SDGs), and humanitarian intervention."}
        </p>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "4. Keanggotaan PBB" : "4. UN Membership"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 10 }}>
          {L === "id" ? "PBB beranggotakan 193 negara — hampir seluruh negara berdaulat di dunia — ditambah 2 negara pengamat non-anggota (permanent observer states): Holy See (Vatikan) dan Palestina, yang bisa berpartisipasi dalam debat tapi tidak memiliki hak suara penuh. Untuk bergabung (Pasal 4 Piagam), sebuah negara harus: merupakan negara cinta damai, menerima kewajiban dalam Piagam, dan dinilai mampu serta bersedia melaksanakannya. Prosesnya dua tahap: rekomendasi Dewan Keamanan (9 dari 15 suara, tanpa veto P5), lalu persetujuan Majelis Umum (mayoritas 2/3)." : "The UN has 193 member states — nearly every sovereign state in the world — plus 2 non-member permanent observer states: the Holy See (Vatican) and Palestine, which may participate in debate but hold no full voting rights. To join (Charter Article 4), a state must: be a peace-loving state, accept the obligations in the Charter, and be judged able and willing to carry them out. The process has two stages: a Security Council recommendation (9 of 15 votes, no P5 veto), then General Assembly approval (two-thirds majority)."}
        </p>
        <div style={{ background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 14, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, fontStyle: "italic" }}>
          {L === "id" ? "Contoh kasus nyata: keanggotaan Palestina sebagai negara penuh masih terganjal di tahap pertama — Dewan Keamanan belum pernah meloloskan rekomendasi karena potensi veto AS. Contoh sempurna bagaimana struktur kekuasaan PBB bisa membekukan aspirasi mayoritas negara anggota." : "A real-world example: Palestine's bid for full membership remains stuck at the first stage — the Security Council has never advanced a recommendation, due to a likely US veto. A perfect illustration of how the UN's power structure can freeze the aspirations of a majority of member states."}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "5. Mandat PBB (Pasal 1 Piagam)" : "5. The UN's Mandate (Charter Article 1)"}</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {purposes.map((p) => (
            <div key={p.en} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 12 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.ink }}>{p[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginTop: 2 }}>{p.d[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "6. Enam Organ Utama" : "6. The Six Principal Organs"}</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {organs.map((o) => (
            <div key={o.name} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 12 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.seal }}>{o.name}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginTop: 2 }}>{o.fn[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12, color: COLORS.charcoal, opacity: 0.75, marginTop: 2, fontStyle: "italic" }}>{o.key[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22, background: "rgba(169,130,47,0.08)", border: `1px solid ${COLORS.gold}`, borderRadius: 4, padding: 16 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 16, marginTop: 0 }}>{L === "id" ? "Funds & Programmes vs. Specialized Agencies" : "Funds & Programmes vs. Specialized Agencies"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7 }}>
          {L === "id" ? "Bedanya penting untuk memahami kewenangan komite tempat kamu berdebat: Funds & Programmes (mis. UNEP, UNICEF, UNDP) dibentuk oleh Majelis Umum, didanai lewat kontribusi sukarela, bagian langsung dari struktur PBB. Specialized Agencies (mis. WHO, ICAO, UNESCO, ILO) adalah badan independen secara hukum dengan piagam sendiri, terikat perjanjian kerja sama dengan PBB lewat ECOSOC. Argumenmu sebagai delegasi harus disesuaikan dengan batas kewenangan riil komite tersebut, bukan berpura-pura komite punya kekuatan yang tidak dimilikinya." : "The difference matters for understanding the real authority of the committee you're debating in: Funds & Programmes (e.g. UNEP, UNICEF, UNDP) are created by the General Assembly, funded through voluntary contributions, and are a direct part of the UN structure. Specialized Agencies (e.g. WHO, ICAO, UNESCO, ILO) are legally independent bodies with their own charters, linked to the UN by cooperation agreements through ECOSOC. Your argument as a delegate must match the real authority limits of your committee, not pretend it has powers it doesn't actually hold."}
        </p>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "7. Mekanisme Voting" : "7. Voting Mechanisms"}</h3>
        <ul style={{ margin: 0, paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.9 }}>
          <li>{L === "id" ? "Majelis Umum: mayoritas sederhana untuk isu rutin, dua pertiga untuk isu penting (perdamaian, keanggotaan, anggaran)" : "General Assembly: simple majority for routine issues, two-thirds for important issues (peace, membership, budget)"}</li>
          <li>{L === "id" ? "Dewan Keamanan: minimal 9 dari 15 suara, tanpa veto dari P5 — satu veto membatalkan resolusi apa pun meski 14 negara lain setuju" : "Security Council: minimum 9 of 15 votes, no P5 veto — a single veto voids any resolution even if the other 14 states agree"}</li>
          <li>{L === "id" ? "Konsensus (consensus adoption): banyak resolusi teknis (termasuk di UNEP) diadopsi tanpa voting formal, lewat \"absence of objection\" — bukan berarti semua negara benar-benar setuju" : "Consensus adoption: many technical resolutions (including at UNEP) are adopted without formal voting, through 'absence of objection' — not the same as every state actually agreeing"}</li>
        </ul>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "8. Diplomasi di PBB: Bagaimana Negosiasi Sesungguhnya Terjadi" : "8. Diplomacy at the UN: How Negotiation Really Happens"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 10 }}>
          {L === "id" ? "Formal diplomacy — pidato podium, draft resolusi resmi, voting terbuka — tercatat dalam risalah (UN Journal), tapi sering hanya ritual yang mengesahkan kesepakatan yang sudah dicapai sebelumnya. Informal/corridor diplomacy — negosiasi di lorong, lobi bilateral, informal consultations tertutup — di sinilah kesepakatan sesungguhnya terbentuk sebelum dibawa ke lantai formal. Delegasi pemula sering terlalu fokus ke pidato podium, padahal juri MUN sungguhan menilai justru kemampuan lobbying dan caucusing informal." : "Formal diplomacy — podium speeches, official draft resolutions, open voting — gets recorded in the minutes (the UN Journal), but is often just a ritual that ratifies agreements already reached beforehand. Informal / corridor diplomacy — hallway negotiations, bilateral lobbying, closed informal consultations — is where real agreements actually form before reaching the formal floor. Novice delegates often focus too much on podium speeches, when real MUN judges actually reward lobbying and informal caucusing ability."}
        </p>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 10 }}>
          {L === "id" ? "Tiap negara anggota punya Permanent Mission di New York, dipimpin seorang Permanent Representative (setingkat duta besar) — merekalah yang benar-benar bernegosiasi harian, bukan kepala negara yang hanya hadir saat General Debate tahunan. Negara jarang bernegosiasi sendirian: aliansi seperti G77, EU bloc, Non-Aligned Movement, atau AOSIS (Alliance of Small Island States, relevan untuk isu iklim) sering bernegosiasi sebagai satu suara kolektif." : "Every member state has a Permanent Mission in New York, led by a Permanent Representative (ambassador-level) — they are the ones actually negotiating day-to-day, not heads of state who only attend the annual General Debate. States rarely negotiate alone: alliances like the G77, the EU bloc, the Non-Aligned Movement, or AOSIS (Alliance of Small Island States, directly relevant to climate issues) often negotiate as one collective voice."}
        </p>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75 }}>
          {L === "id" ? "Track I diplomacy — diplomasi resmi antarnegara lewat kanal pemerintah. Track II — dialog tidak resmi lewat akademisi, NGO, atau figur non-pemerintah, sering dipakai menjajaki solusi sebelum negosiasi resmi terlalu kaku secara politik untuk mengalah." : "Track I diplomacy — official state-to-state diplomacy through government channels. Track II — unofficial dialogue through academics, NGOs, or non-government figures, often used to explore solutions before formal negotiations become too politically rigid to concede on."}
        </p>
      </section>

      <section style={{ marginBottom: 22, background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 16 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 16, marginTop: 0 }}>{L === "id" ? "9. Dari UN ke Model UN: Kenapa Ini Penting untuk Delegasimu" : "9. From UN to Model UN: Why This Matters for You as a Delegate"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75 }}>
          {L === "id" ? "MUN mensimulasikan seluruh lapisan di atas — bukan cuma prosedurnya, tapi juga logika kekuasaannya. Saat kamu berdebat di komite UNEP, kamu terikat pada batas kewenangan riil UNEP (non-binding), bukan berpura-pura punya kekuatan Dewan Keamanan. Saat kamu memilih moderated vs unmoderated caucus, kamu meniru pilihan diplomasi formal vs informal yang sesungguhnya. Saat kamu membentuk koalisi, kamu mempraktikkan bloc politics yang persis terjadi di New York." : "MUN simulates every layer above — not just the procedure, but the logic of power behind it. When you debate in a UNEP committee, you're bound by UNEP's real authority limits (non-binding), not pretending to hold Security Council power. When you choose moderated vs. unmoderated caucus, you're mirroring the real choice between formal and informal diplomacy. When you build a coalition, you're practicing the exact bloc politics that happens in New York."}
        </p>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, fontWeight: 600, marginTop: 10 }}>
          {L === "id" ? "Prinsip inti: delegasi yang kuat bukan yang paling fasih berpidato, tapi yang paling memahami di mana letak kekuasaan sesungguhnya dalam sistem yang sedang ia simulasikan — dan bermain sesuai batas kewenangan itu, bukan melawannya." : "Core principle: a strong delegate isn't the one who speaks most fluently, but the one who best understands where real power actually sits in the system they're simulating — and plays within those limits, rather than against them."}
        </p>
      </section>

      <section>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Vocabulary Bank" : "Vocabulary Bank"}</h3>
        <div style={{ display: "grid", gap: 4 }}>
          {vocab.map((v) => (
            <div key={v.term} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: `1px dashed ${COLORS.line}` }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.ink, minWidth: 150 }}>{v.term}</span>
              <span style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, lineHeight: 1.6 }}>{v[L]}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function CouncilAbout({ t, lang, council, nav, onStart }) {
  const Icon = council.icon;
  const [openFocus, setOpenFocus] = useState(null);
  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode={`REF/${council.name.replace(/\s+/g, "")}`} title={council.full} subtitle={council.name} Icon={Icon} />
      <div style={{ display: "flex", gap: 24, marginBottom: 20, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: COLORS.charcoal }}>
        <div><span style={{ color: COLORS.gold, textTransform: "uppercase", fontSize: 10.5 }}>{t.founded}</span><br />{council.founded}</div>
        <div><span style={{ color: COLORS.gold, textTransform: "uppercase", fontSize: 10.5 }}>{t.hq}</span><br />{council.hq}</div>
      </div>
      <section style={{ marginBottom: 18 }}><h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{t.history}</h3><p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14.5, color: COLORS.charcoal, lineHeight: 1.75 }}>{council.history[lang]}</p></section>

      <section style={{ marginBottom: 18, background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 16 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 16, marginTop: 0, display: "flex", alignItems: "center", gap: 8 }}><Landmark size={16} color={COLORS.gold} /> {t.unSystemPosition}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, margin: 0 }}>{council.unSystemPosition[lang]}</p>
      </section>

      <section style={{ marginBottom: 18 }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.seal, marginBottom: 4 }}>{t.focusAreas}</div>
        <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 11.5, color: COLORS.charcoal, opacity: 0.55, fontStyle: "italic", marginBottom: 8 }}>{t.focusTapHint}</div>
        <div style={{ display: "grid", gap: 8 }}>
          {council.focus.map((f, i) => {
            const open = openFocus === i;
            return (
              <div key={f.label} style={{ border: `1px solid ${open ? COLORS.seal : COLORS.line}`, borderRadius: 3, overflow: "hidden" }}>
                <button onClick={() => setOpenFocus(open ? null : i)} style={{ width: "100%", textAlign: "left", background: open ? "rgba(140,47,43,0.06)" : COLORS.parchmentDark, border: "none", padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, fontWeight: open ? 600 : 400 }}>
                  {f.label} <ChevronRight size={14} style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform 0.15s", color: COLORS.gold }} />
                </button>
                {open && <div style={{ padding: "4px 14px 14px", fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7 }}>{f[lang]}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ marginBottom: 18 }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.seal, marginBottom: 8 }}>{t.workProgramme}</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.8 }}>{council.workProgramme.map((w) => <li key={w}>{w}</li>)}</ul>
      </section>

      <section style={{ marginBottom: 26, background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 16 }}><h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 16, marginTop: 0 }}>{t.diplomaticRelevance}</h3><p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, margin: 0 }}>{council.relevance[lang]}</p></section>

      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.charcoal, opacity: 0.55, marginBottom: 20 }}>{t.officialSources}: {council.sources.join(" · ")}</div>

      <Button onClick={onStart}><Sparkles size={14} /> {t.startPractice}</Button>
    </div>
  );
}

function Tutorial({ t, lang, nav }) {
  const L = lang;
  const preambVerbs = [
    { cat: { en: "Citing legal authority (legal anchor)", id: "Mengutip otoritas hukum (legal anchor)" }, verbs: "Recalling, Reaffirming, Guided by, Bearing in mind", when: { en: "Linking the resolution to a prior legal instrument (an old resolution, convention, charter) — the 'normative anchor' of your argument.", id: "Mengaitkan resolusi dengan instrumen hukum sebelumnya (resolusi lama, konvensi, piagam) — 'normative anchor' argumenmu." } },
    { cat: { en: "Stating empirical facts", id: "Menyatakan fakta empiris" }, verbs: "Noting, Observing, Taking note of, Aware of", when: { en: "Presenting data or a factual condition — the 'empirical bridge' of your argument.", id: "Menyajikan data atau kondisi faktual — 'empirical bridge' argumenmu." } },
    { cat: { en: "Expressing urgency / concern", id: "Mengekspresikan urgensi/kekhawatiran" }, verbs: "Alarmed by, Deeply concerned, Gravely concerned, Disturbed by", when: { en: "Building moral urgency — use sparingly, or it reads as emotional without foundation.", id: "Membangun urgensi moral — gunakan secukupnya, agar tidak terkesan emosional tanpa dasar." } },
    { cat: { en: "Stating belief / principle", id: "Menyatakan keyakinan/prinsip" }, verbs: "Convinced that, Believing, Recognizing, Acknowledging", when: { en: "Bridging fact to normative conclusion — the hinge into your operative clauses.", id: "Menjembatani fakta ke kesimpulan normatif — jembatan menuju klausa operative." } },
    { cat: { en: "Acknowledging prior effort", id: "Menghargai upaya sebelumnya" }, verbs: "Welcoming, Commending, Appreciating", when: { en: "Recognizing another actor's (state, UN body, NGO) contribution before making a new demand.", id: "Mengakui kontribusi pihak lain (negara, badan PBB, LSM) sebelum masuk ke tuntutan baru." } },
  ];
  const opVerbTiers = [
    { tier: { en: "Very Weak (soft recommendation)", id: "Sangat Lemah (soft recommendation)" }, verbs: "Invites, Suggests, Encourages, Hopes", ctx: { en: "Aimed at non-member actors (NGOs, private sector) or politically sensitive issues.", id: "Ditujukan ke aktor non-anggota (LSM, sektor swasta) atau isu sensitif secara politik." } },
    { tier: { en: "Weak–Medium (procedural request)", id: "Lemah–Menengah (procedural request)" }, verbs: "Requests, Calls upon, Emphasizes, Expresses its hope", ctx: { en: "A good fit for bodies like UNEP/UNICEF — requesting action without commanding it.", id: "Cocok untuk badan seperti UNEP/UNICEF — meminta tindakan tanpa memerintah." } },
    { tier: { en: "Medium–Strong (strong recommendation)", id: "Menengah–Kuat (strong recommendation)" }, verbs: "Urges, Recommends, Reaffirms, Further recommends", ctx: { en: "Signals urgency without exceeding a non-binding committee's authority.", id: "Menunjukkan urgensi tanpa melampaui kewenangan komite non-binding." } },
    { tier: { en: "Strong (formal decision)", id: "Kuat (formal decision)" }, verbs: "Decides, Authorizes, Establishes, Declares", ctx: { en: "Generally for bodies with greater formal authority, or a committee's own administrative decisions (e.g. establishing a reporting mechanism).", id: "Umumnya untuk komite berkewenangan lebih besar, atau keputusan administratif komite sendiri (mis. membentuk mekanisme pelaporan)." } },
    { tier: { en: "Very Strong (fully-empowered bodies only)", id: "Sangat Kuat (khusus badan berwenang penuh)" }, verbs: "Demands, Condemns, Determines", ctx: { en: "Avoid in non-binding committees — 'Demands' is only legally coherent for the Security Council under Chapter VII.", id: "Hindari di komite non-binding — 'Demands' hanya masuk akal secara hukum untuk Dewan Keamanan di bawah Chapter VII." } },
  ];
  const mistakesExpanded = [
    { m: { en: "Mixing past tense into operative clauses", id: "Mencampur past tense di operative clause" }, why: { en: "Operative clauses legally state an action being decided right now, not something already completed.", id: "Operative clause harus present tense karena secara hukum ia menyatakan tindakan yang sedang diputuskan saat ini, bukan yang sudah terjadi." }, fix: { en: "Always start with a present-tense verb: 'Decides,' not 'Decided.'", id: "Selalu mulai dengan verb present tense: 'Decides,' bukan 'Decided.'" } },
    { m: { en: "More than one main verb per clause", id: "Lebih dari satu kata kerja utama per klausa" }, why: { en: "Makes the clause hard to amend partially — an amendment needs to target one specific idea.", id: "Membuat klausa sulit diamandemen sebagian — amandemen harus bisa menyasar satu ide spesifik." }, fix: { en: "Split it into separate clauses or sub-clauses.", id: "Pecah jadi klausa/sub-klausa terpisah." } },
    { m: { en: "Casual connectors ('also', 'and then')", id: "Konektor kasual ('also', 'and then')" }, why: { en: "Formal diplomatic language has its own standard connectors.", id: "Bahasa diplomatik formal punya konektor baku sendiri." }, fix: { en: "Use 'Further,' 'Additionally,' or start a new clause.", id: "Gunakan 'Further,' 'Additionally,' atau mulai klausa baru." } },
    { m: { en: "Ending a preambulatory clause with a period", id: "Preamble diakhiri titik" }, why: { en: "Structurally, the preamble is one long sentence that only finishes at the last operative clause — a period mid-preamble breaks the document's legal logic.", id: "Preamble secara struktural adalah satu kalimat panjang yang baru selesai di klausa operatif terakhir — titik di tengah preamble memutus alur logika hukum dokumen." }, fix: { en: "Always end with a comma.", id: "Selalu akhiri dengan koma." } },
    { m: { en: "Choosing a verb beyond the committee's authority", id: "Memilih verb melampaui kewenangan komite" }, why: { en: "As covered above — this is a jurisdictional error, not just a style choice.", id: "Seperti dijelaskan di atas — ini kesalahan yurisdiksi, bukan sekadar gaya bahasa." }, fix: { en: "Match the verb's strength to whether the committee is binding or non-binding.", id: "Cocokkan tingkat kekuatan verb dengan sifat binding/non-binding komite." } },
    { m: { en: "An operative clause with no clear target actor", id: "Klausa operatif tanpa target aktor yang jelas" }, why: { en: "'Encourages further action' without naming who must act makes the resolution hard to execute and easy to attack in debate.", id: "'Encourages further action' tanpa menyebut siapa yang harus bertindak membuat resolusi sulit dieksekusi dan mudah diserang saat debat." }, fix: { en: "Always name a specific actor: 'member states,' 'the Executive Director,' 'relevant financial institutions.'", id: "Selalu sebutkan aktor spesifik: 'member states,' 'the Executive Director,' 'relevant financial institutions.'" } },
  ];
  const vocab = [
    { term: "Jurisdictional overreach", en: "The error of using language or authority that exceeds the legal limits of the body concerned.", id: "Kesalahan menggunakan bahasa/kewenangan yang melampaui batas hukum badan yang bersangkutan." },
    { term: "Sponsor vs. Signatory", en: "Full support for a resolution's content vs. merely agreeing the draft is worth discussing.", id: "Perbedaan status dukungan penuh terhadap isi resolusi vs sekadar persetujuan bahwa draft layak dibahas." },
    { term: "Present participle", en: "The '-ing' verb form required to open every preambulatory clause.", id: "Bentuk kata kerja '-ing' yang wajib mengawali setiap klausa preambulatori." },
    { term: "Friendly vs. unfriendly amendment", en: "An amendment all sponsors accept without a vote vs. one that must go to a vote because a sponsor opposes it.", id: "Amandemen yang disetujui seluruh sponsor tanpa voting vs amandemen yang harus melalui voting karena ditentang sponsor." },
    { term: "Debt-for-climate swap", en: "A financial mechanism converting a developing country's debt into domestic climate-financing commitments.", id: "Mekanisme keuangan di mana utang negara berkembang dikonversi menjadi komitmen pendanaan iklim domestik." },
  ];

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode="REF/RES-101" title={t.tutorialCard} subtitle={L === "id" ? "Versi Mendalam — Preambulatory & Operative Clause Mastery" : "Deep-Dive Edition — Preambulatory & Operative Clause Mastery"} Icon={FileText} />

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18 }}>{L === "id" ? "1. Anatomi Lengkap Sebuah Resolusi" : "1. The Complete Anatomy of a Resolution"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 12 }}>
          {L === "id" ? "Sebelum masuk ke klausa, pahami dulu kerangka utuh dokumen resolusi — banyak pemula langsung loncat ke klausa tanpa tahu posisinya dalam struktur formal." : "Before diving into clauses, understand the resolution document's full frame first — many beginners jump straight to clauses without knowing where they sit in the formal structure."}
        </p>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: COLORS.charcoal, lineHeight: 1.9, background: COLORS.parchment, border: `1px dashed ${COLORS.line}`, padding: 16, borderRadius: 4, marginBottom: 12, whiteSpace: "pre-wrap" }}>
{`HEADING
  Committee: [committee name]
  Sponsors: [main proposing states — usually a minimum count required]
  Signatories: [supporting states, so the draft can be discussed — not full agreement]
  Topic: [agenda title]

PREAMBULATORY SECTION
  (a series of italicized clauses explaining WHY the body is acting)

OPERATIVE SECTION
  (a series of numbered clauses stating WHAT is decided)`}
        </div>
        <div style={{ background: "rgba(169,130,47,0.08)", border: `1px solid ${COLORS.gold}`, borderRadius: 4, padding: 14, marginBottom: 10 }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: COLORS.gold, textTransform: "uppercase", marginBottom: 6 }}>{L === "id" ? "Beda Sponsor vs Signatory (sering tertukar pemula)" : "Sponsor vs. Signatory (often confused by beginners)"}</div>
          <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7, margin: 0 }}>
            {L === "id" ? <><b>Sponsor</b> — negara yang menulis dan mendukung penuh isi resolusi; harus siap mempertahankannya di lantai. <b>Signatory</b> — negara yang hanya setuju resolusi ini layak dibahas, belum tentu setuju isinya, dan bisa saja nanti mengajukan amandemen atau menolak saat voting.</> : <><b>Sponsor</b> — a state that writes and fully supports the resolution's content; must be ready to defend it on the floor. <b>Signatory</b> — a state that only agrees the resolution is worth discussing, not necessarily its content, and may later propose amendments or even vote against it.</>}
          </p>
        </div>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7, fontStyle: "italic" }}>
          {L === "id" ? "Signifikansi strategis: kalau kamu ragu dengan sebuah draft tapi ingin tetap punya akses membaca dan mengamandemen, tanda tangan sebagai signatory, bukan sponsor." : "Strategic significance: if you're unsure about a draft but still want read and amendment access, sign as a signatory, not a sponsor."}
        </p>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18 }}>{L === "id" ? "2. Preambulatory Clauses — Dasar Argumentasi Hukum dan Empiris" : "2. Preambulatory Clauses — The Legal & Empirical Foundation"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 10 }}>
          {L === "id" ? <>Klausa preambulatori menjawab: <b>"Berdasarkan apa komite ini merasa berhak dan perlu bertindak?"</b> Ini bukan basa-basi — ini fondasi legitimasi resolusi. Aturan format wajib: ditulis italic, diawali kata kerja bentuk -ing (present participle), diakhiri koma (bukan titik atau titik koma), dan tidak bernomor.</> : <>Preambulatory clauses answer: <b>"On what basis does this body feel entitled and compelled to act?"</b> This isn't filler — it's the resolution's legitimacy foundation. Mandatory format rules: written in italics, opened with an '-ing' verb (present participle), ended with a comma (never a period or semicolon), and unnumbered.</>}
        </p>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.seal, marginBottom: 8 }}>{L === "id" ? "Verb Bank Berdasarkan Fungsi Argumentatif" : "Verb Bank by Argumentative Function"}</div>
        <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
          {preambVerbs.map((p) => (
            <div key={p.cat.en} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 12 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 600, color: COLORS.seal }}>{p.cat[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, fontStyle: "italic", margin: "3px 0" }}>{p.verbs}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, opacity: 0.8 }}>{p.when[L]}</div>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.seal, marginBottom: 8 }}>{L === "id" ? "Contoh penerapan Legal Skeleton dalam preamble" : "Legal Skeleton applied in a preamble"}</div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: COLORS.charcoal, lineHeight: 2, background: COLORS.parchment, border: `1px dashed ${COLORS.line}`, padding: 16, borderRadius: 4 }}>
          <span style={{ fontStyle: "italic" }}>Recalling</span> the Paris Agreement's commitment to limit global warming to 1.5°C,<span style={{ color: COLORS.gold }}> ← {L === "id" ? "normative anchor (dasar hukum)" : "normative anchor"}</span><br /><br />
          <span style={{ fontStyle: "italic" }}>Noting with concern</span> that Small Island Developing States face existential sea-level threats within the next three decades,<span style={{ color: COLORS.gold }}> ← {L === "id" ? "empirical bridge (data/fakta)" : "empirical bridge"}</span><br /><br />
          <span style={{ fontStyle: "italic" }}>Convinced that</span> adaptation financing must precede compliance mandates for developing coastal states,<span style={{ color: COLORS.gold }}> ← {L === "id" ? "consequentialist frame ('let capacity precede compliance')" : "consequentialist frame ('capacity precedes compliance')"}</span>
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18 }}>{L === "id" ? "3. Operative Clauses — Kekuatan dan Hierarki Tindakan" : "3. Operative Clauses — The Hierarchy of Action"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.75, marginBottom: 10 }}>
          {L === "id" ? <>Klausa operatif menjawab: <b>"Apa tepatnya yang diputuskan/diminta komite ini?"</b> Ini bagian yang benar-benar mengikat (sejauh kewenangan komite mengizinkan). Aturan format wajib: bernomor, kata kerja pertama present tense (biasanya bold), sub-poin memakai huruf (a, b, c) jika perlu, diakhiri titik koma — kecuali klausa terakhir yang diakhiri titik.</> : <>Operative clauses answer: <b>"What exactly does this body decide or request?"</b> This is the part that's actually binding (as far as the committee's authority allows). Mandatory format: numbered, first verb present-tense (usually bold), lettered sub-points (a, b, c) if needed, ending in a semicolon — except the last clause, which ends in a period.</>}
        </p>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.seal, marginBottom: 8 }}>{L === "id" ? "Hierarki Kekuatan Operative Verbs" : "Operative Verb Strength Hierarchy"}</div>
        <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
          {opVerbTiers.map((v) => (
            <div key={v.tier.en} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 12 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 600, color: COLORS.ink }}>{v.tier[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, fontWeight: 600, margin: "3px 0" }}>{v.verbs}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, opacity: 0.8 }}>{v.ctx[L]}</div>
            </div>
          ))}
        </div>
        <div style={{ background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 14, marginBottom: 16 }}>
          <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7, margin: 0 }}>
            {L === "id" ? <><b>Signifikansi:</b> memilih "Demands member states..." di komite UNEP bukan cuma soal gaya bahasa — itu kesalahan yurisdiksi (jurisdictional overreach). Delegasi lawan yang jeli bisa menyerang resolusimu justru di titik ini, karena secara hukum UNEP tidak punya kewenangan untuk "menuntut" apa pun dari negara berdaulat.</> : <><b>Significance:</b> choosing "Demands member states..." in a UNEP committee isn't just a style choice — it's a jurisdictional overreach. A sharp opposing delegate can attack your resolution exactly on this point, since UNEP has no legal authority to "demand" anything of a sovereign state.</>}
          </p>
        </div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.seal, marginBottom: 8 }}>{L === "id" ? "Sub-Clauses dan Layering" : "Sub-Clauses & Layering"}</div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: COLORS.charcoal, lineHeight: 2, background: COLORS.parchment, border: `1px dashed ${COLORS.line}`, padding: 16, borderRadius: 4 }}>
          2. <b>Calls upon</b> member states to strengthen coastal resilience infrastructure by:<br /><br />
          &nbsp;&nbsp;(a) Prioritizing early-warning systems in high-risk island communities;<br />
          &nbsp;&nbsp;(b) Allocating a minimum percentage of national climate budgets to adaptation financing;<br />
          &nbsp;&nbsp;(c) Reporting progress annually to the UNEP Executive Director;
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18 }}>{L === "id" ? "4. Worked Example — Resolusi Penuh (UNEP, Isu Iklim SIDS)" : "4. Worked Example — Full Resolution (UNEP, SIDS Climate Issue)"}</h3>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: COLORS.charcoal, lineHeight: 2, background: COLORS.parchment, border: `1px dashed ${COLORS.line}`, padding: 16, borderRadius: 4, whiteSpace: "pre-wrap" }}>
{`Committee: United Nations Environment Programme (UNEP)
Sponsors: [State A], [State B], [State C]
Signatories: [State D], [State E]
Topic: Climate Adaptation Financing for Small Island Developing States

Recalling the Paris Agreement's provisions on adaptation finance under
Article 9,

Alarmed by the accelerating rate of sea-level rise disproportionately
threatening low-lying coastal and island states,

Noting with concern that current adaptation financing mechanisms remain
insufficient relative to documented need,

Convinced that adaptation capacity must be established before compliance
obligations are imposed on developing coastal states,

Recognizing the technical contributions of the Alliance of Small Island
States (AOSIS) in identifying priority vulnerabilities,

1. Urges member states and relevant financial institutions to expedite
   disbursement of pledged adaptation funds to Small Island Developing
   States;

2. Calls upon the UNEP Executive Director to establish a dedicated
   technical advisory panel to assist SIDS in accessing existing climate
   finance mechanisms;

3. Requests that all disbursed funds prioritize:

    (a) Early-warning infrastructure for coastal communities;
    (b) Sustainable relocation planning for at-risk populations;
    (c) Capacity-building programs for local environmental agencies;

4. Encourages developed member states to consider debt-for-climate swap
   arrangements as a supplementary financing mechanism;

5. Requests the Executive Director to report on implementation progress
   to the Governing Council within eighteen months of adoption.`}
        </div>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, lineHeight: 1.7, marginTop: 10, fontStyle: "italic" }}>
          {L === "id" ? "Anotasi Legal Skeleton: preamble bergerak dari normative anchor (Paris Agreement) → empirical bridge (data ancaman) → consequentialist frame ('capacity precede compliance'). Klausa operatif memakai Urges, Calls upon, Requests, Encourages — konsisten dengan kewenangan non-binding UNEP, tanpa kata \"Demands\" atau \"Decides\" yang melampaui yurisdiksi." : "Legal Skeleton annotation: the preamble moves from normative anchor (Paris Agreement) → empirical bridge (threat data) → consequentialist frame ('capacity precedes compliance'). The operative clauses use Urges, Calls upon, Requests, Encourages — consistent with UNEP's non-binding authority, with no 'Demands' or 'Decides' that would overreach jurisdiction."}
        </p>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18 }}>{L === "id" ? "5. Kesalahan Umum Pemula (Diperluas)" : "5. Common Beginner Mistakes (Expanded)"}</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {mistakesExpanded.map((mm, i) => (
            <div key={i} style={{ background: "rgba(140,47,43,0.05)", border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 14 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.seal, fontSize: 14, marginBottom: 4 }}>{mm.m[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginBottom: 4 }}><b>{L === "id" ? "Kenapa fatal:" : "Why it's fatal:"}</b> {mm.why[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal }}><b>{L === "id" ? "Perbaikan:" : "Fix:"}</b> {mm.fix[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22, background: "rgba(169,130,47,0.08)", border: `1px solid ${COLORS.gold}`, borderRadius: 4, padding: 16 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 16, marginTop: 0 }}>{L === "id" ? "6. Menghubungkan ke Proses Amandemen" : "6. Connecting to the Amendment Process"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7 }}>
          {L === "id" ? "Struktur klausa yang rapi menentukan seberapa mudah resolusimu bisa diserang atau dipertahankan saat sesi amandemen: klausa yang menumpuk banyak ide sekaligus lebih rentan kena unfriendly amendment yang menghapus sebagian isi tanpa bisa kamu tolak sebagian. Klausa dengan verb yang tepat kekuatannya lebih sulit dibantah secara prosedural oleh delegasi lawan yang paham hukum PBB." : "A clean clause structure determines how easily your resolution can be attacked or defended during the amendment session: clauses that stack too many ideas are more vulnerable to unfriendly amendments that strip out parts you can't selectively reject. Clauses with correctly-calibrated verb strength are harder to challenge procedurally by an opposing delegate who understands UN law."}
        </p>
      </section>

      <section>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18 }}>{L === "id" ? "Vocabulary Bank" : "Vocabulary Bank"}</h3>
        <div style={{ display: "grid", gap: 4 }}>
          {vocab.map((v) => (
            <div key={v.term} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: `1px dashed ${COLORS.line}` }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.ink, minWidth: 170 }}>{v.term}</span>
              <span style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, lineHeight: 1.6 }}>{v[L]}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- MUN Field Manual (from the user's own guide) ---------- */
function FieldManual({ t, lang, nav }) {
  const L = lang;
  const [openPhrase, setOpenPhrase] = useState(null); // "groupIdx-lineIdx"
  const phrasebook = [
    { cat: { en: "Making a motion", id: "Mengajukan motion" }, lines: [
      { line: "\"Motion to open a moderated caucus for a total time of ten minutes, with sixty seconds per speaker, on the topic of [sub-issue].\"", when: { en: "Use this to steer debate toward a specific sub-issue once general speeches have run their course. State the total time and per-speaker time together, or the chair will ask you to restate it.", id: "Pakai ini untuk mengarahkan debat ke sub-isu tertentu setelah pidato umum selesai. Sebutkan total waktu dan waktu per pembicara sekaligus, atau ketua akan memintamu mengulang." } },
      { line: "\"Motion to open an unmoderated caucus for fifteen minutes.\"", when: { en: "Use when you need free lobbying time — to form a bloc, merge drafts, or collect signatures — rather than structured speeches.", id: "Pakai saat kamu butuh waktu lobi bebas — membentuk blok, menggabungkan draft, atau mengumpulkan tanda tangan — bukan pidato terstruktur." } },
      { line: "\"Motion to extend the moderated caucus by five minutes.\"", when: { en: "Use only if the current speaker's list still has genuine substance left to cover; overusing this reads as stalling.", id: "Pakai hanya jika daftar pembicara saat ini masih ada substansi nyata untuk dibahas; terlalu sering memakainya terkesan mengulur waktu." } },
      { line: "\"Motion to move into voting procedure.\"", when: { en: "Use once you believe the committee has exhausted debate and a draft resolution is ready to be voted on.", id: "Pakai begitu kamu yakin komite sudah kehabisan bahan debat dan draft resolusi siap divoting." } },
    ]},
    { cat: { en: "When there's time left after GSL", id: "Saat masih ada waktu setelah GSL" }, lines: [
      { line: "\"Given the time remaining, I move to open a moderated caucus on [specific sub-topic] for eight minutes, thirty seconds per speaker.\"", when: { en: "The single most useful line when the chair announces leftover time — it turns idle minutes into a structured, on-record discussion you helped shape.", id: "Kalimat paling berguna saat ketua umumkan sisa waktu — mengubah menit kosong jadi diskusi terstruktur dan tercatat yang kamu ikut bentuk." } },
      { line: "\"Seeing no further speakers on the list, I yield my remaining time back to the chair.\"", when: { en: "Use when you've made your point and don't want to pad time with filler — this reads as composed, not as running out of things to say.", id: "Pakai saat sudah menyampaikan poinmu dan tidak ingin mengisi waktu dengan basa-basi — ini terkesan tenang, bukan kehabisan bahan." } },
      { line: "\"Would the delegate entertain a motion for an unmoderated caucus to discuss possible sponsors?\"", when: { en: "A polite, indirect way to propose informal negotiation without formally seizing the floor yourself.", id: "Cara sopan dan tidak langsung untuk mengusulkan negosiasi informal tanpa harus mengambil alih lantai secara formal." } },
    ]},
    { cat: { en: "Yielding your time", id: "Yielding waktu bicara" }, lines: [
      { line: "\"I yield my remaining time to the chair.\"", when: { en: "The default, safest option — signals you're done and won't be challenged with follow-up questions.", id: "Opsi default paling aman — menandakan kamu sudah selesai dan tidak akan ditantang pertanyaan lanjutan." } },
      { line: "\"I yield my remaining time to points of information.\"", when: { en: "Use when you're confident in your position and want to demonstrate command by fielding challenges live.", id: "Pakai saat kamu yakin dengan posisimu dan ingin menunjukkan penguasaan dengan menjawab tantangan secara langsung." } },
      { line: "\"I yield my remaining time to the delegate of [country].\"", when: { en: "Use to visibly support an ally's position or hand them speaking time they need — a small but real bloc-building signal.", id: "Pakai untuk mendukung posisi sekutu secara terlihat atau memberi mereka waktu bicara yang dibutuhkan — sinyal kecil tapi nyata dalam membangun blok." } },
    ]},
    { cat: { en: "Points & inquiries", id: "Points & pertanyaan prosedural" }, lines: [
      { line: "\"Point of order, chair — I believe the speaker's time has expired.\"", when: { en: "Use only for a genuine procedural violation — overusing points of order to interrupt rivals reads as obstructive, not sharp.", id: "Pakai hanya untuk pelanggaran prosedur yang nyata — terlalu sering memakai point of order untuk menyela lawan terkesan menghambat, bukan tajam." } },
      { line: "\"Point of inquiry — is it in order to submit an amendment at this stage?\"", when: { en: "Use when you're genuinely unsure of procedure — the chair expects and welcomes this, it costs you nothing socially.", id: "Pakai saat kamu benar-benar tidak yakin soal prosedur — ketua mengharapkan dan menyambut ini, tidak merugikan citramu sama sekali." } },
      { line: "\"Point of personal privilege — could the delegate please speak closer to the microphone?\"", when: { en: "Reserved for genuine audibility or comfort issues, not as a disguised way to interrupt an opponent's speech.", id: "Khusus untuk masalah audibilitas atau kenyamanan yang nyata, bukan cara terselubung untuk menyela pidato lawan." } },
      { line: "\"Is it in order to request a roll call vote?\"", when: { en: "Use when you want every delegation's individual vote on record — often a strategic move to pressure swing states into publicly committing.", id: "Pakai saat kamu ingin suara tiap delegasi tercatat individual — sering jadi langkah strategis menekan swing states agar berkomitmen secara publik." } },
    ]},
    { cat: { en: "Offering / inviting co-sponsors", id: "Menawarkan / mengundang co-sponsor" }, lines: [
      { line: "\"My delegation would like to invite any interested parties to review our working paper during the next unmoderated caucus.\"", when: { en: "The standard opening line to start building a sponsor base without sounding like you're begging for support.", id: "Kalimat pembuka standar untuk mulai membangun basis sponsor tanpa terkesan memohon dukungan." } },
      { line: "\"We are actively seeking additional sponsors before submitting this draft resolution to the floor.\"", when: { en: "Use in a moderated caucus speech to publicly signal your draft is still open for allies to join.", id: "Pakai dalam pidato moderated caucus untuk menandakan secara publik bahwa draftmu masih terbuka untuk sekutu bergabung." } },
      { line: "\"Delegates interested in co-sponsoring should approach the delegation of [country] during caucus.\"", when: { en: "Use when a bloc leader (possibly not you) wants to centralize sponsor recruitment through one delegation.", id: "Pakai saat pemimpin blok (mungkin bukan kamu) ingin memusatkan perekrutan sponsor lewat satu delegasi." } },
    ]},
    { cat: { en: "Right of reply", id: "Right of reply" }, lines: [
      { line: "\"Point of personal privilege — my delegation requests a right of reply to the remarks made by the delegate of [country].\"", when: { en: "Reserve this for a direct accusation against your country specifically — chairs rarely grant it for general disagreement.", id: "Simpan ini untuk tuduhan langsung terhadap negaramu secara spesifik — ketua jarang mengabulkannya untuk sekadar ketidaksetujuan umum." } },
      { line: "\"My delegation categorically rejects the characterization made by the previous speaker and requests the floor to respond.\"", when: { en: "Use once the chair grants your right of reply — stay factual and composed, since an emotional reply can cost you more credibility than the original accusation.", id: "Pakai setelah ketua mengabulkan right of reply-mu — tetap faktual dan tenang, karena balasan yang emosional bisa merugikan kredibilitasmu lebih dari tuduhan aslinya." } },
    ]},
    { cat: { en: "Chair's typical phrasing", id: "Frasa khas ketua sidang" }, lines: [
      { line: "\"The chair recognizes the delegate of [country] for a period of sixty seconds.\"", when: { en: "Learn to recognize this cue instantly — hesitating when recognized costs you composure points.", id: "Kenali isyarat ini secepatnya — ragu-ragu saat dipanggil mengurangi nilai komposurmu." } },
      { line: "\"Is there any objection to closing debate on this sub-topic? Seeing none, debate is closed.\"", when: { en: "If you still have something to say, this is your last window to object before the sub-topic is formally closed.", id: "Kalau kamu masih ada yang ingin disampaikan, ini kesempatan terakhir untuk keberatan sebelum sub-topik ditutup resmi." } },
      { line: "\"The chamber will now move into voting procedure. Please be seated and keep placards down until requested.\"", when: { en: "Signals formal procedure has begun — side conversations and lobbying must stop immediately.", id: "Menandakan prosedur formal telah dimulai — perbincangan sampingan dan lobi harus segera dihentikan." } },
    ]},
  ];
  const verbTable = [
    { verb: "Decides", en: "Strongest — binding where the body has that authority", id: "Paling kuat — mengikat di badan yang punya kewenangan itu", ctx: { en: "Security Council, Chapter VII resolutions", id: "Dewan Keamanan, resolusi Chapter VII" } },
    { verb: "Calls upon", en: "Strong recommendation, not binding", id: "Rekomendasi kuat, tidak mengikat", ctx: { en: "GA committees, urgent issues", id: "Komite GA, isu mendesak" } },
    { verb: "Urges", en: "Encourages action, no formal consequence", id: "Mendorong tindakan, tanpa konsekuensi formal", ctx: { en: "GA committees, general issues", id: "Komite GA, isu umum" } },
    { verb: "Requests", en: "Administrative or follow-up action", id: "Tindakan administratif/lanjutan", ctx: { en: "Any body, e.g. to the Secretary-General", id: "Semua badan, mis. ke Sekretaris Jenderal" } },
    { verb: "Encourages", en: "Softest — a mere suggestion", id: "Paling lunak — sekadar anjuran", ctx: { en: "Controversial or newly-discussed issues", id: "Isu kontroversial/baru dibahas" } },
  ];
  const motions = [
    { name: "Motion to set the agenda", en: "Decides which topic is debated first", id: "Menentukan topik yang dibahas lebih dulu", vote: "Simple majority" },
    { name: "Motion for moderated caucus", en: "Opens structured, chair-recognized discussion on a sub-topic", id: "Membuka diskusi terstruktur atas sub-topik, giliran diatur ketua", vote: "Simple majority" },
    { name: "Motion for unmoderated caucus", en: "Opens free lobbying time", id: "Membuka sesi lobi bebas", vote: "Simple majority" },
    { name: "Motion to introduce draft resolution", en: "Brings a resolution to the floor", id: "Mengajukan resolusi ke lantai sidang", vote: "Simple majority + minimum sponsors" },
    { name: "Motion to move into voting procedure", en: "Closes debate, opens voting", id: "Menutup debat, membuka voting", vote: "Simple majority (2/3 to close debate early)" },
    { name: "Point of order", en: "Corrects a procedural violation", id: "Mengoreksi pelanggaran tata tertib", vote: "Not voted, chair decides" },
    { name: "Point of inquiry", en: "Asks the chair a procedural question", id: "Menanyakan prosedur ke ketua", vote: "Not voted" },
    { name: "Right of reply", en: "Responds to a direct accusation against your country", id: "Membalas tuduhan langsung terhadap negaramu", vote: "Chair decides, rarely granted for minor issues" },
  ];
  const timing = [
    { stage: "Position paper", en: "Sent before the conference (1-3 weeks prior)", id: "Dikirim sebelum konferensi (1-3 minggu sebelumnya)" },
    { stage: "GSL speech", en: "60-90 seconds per delegate, set by motion at session start", id: "60-90 detik per delegasi, ditentukan lewat motion di awal sidang" },
    { stage: "Moderated caucus", en: "Total time + time per speaker (e.g. 10 min total, 1 min each)", id: "Total waktu + waktu per pembicara (mis. 10 menit total, 1 menit/orang)" },
    { stage: "Unmoderated caucus", en: "Total time only (e.g. 15-20 min), no speaking order", id: "Hanya total waktu (mis. 15-20 menit), tanpa kontrol urutan bicara" },
  ];
  const speechTech = [
    { title: { en: "Hook opening", id: "Hook opening" }, en: "Never open with a generic greeting and no content. Open with one sharp fact or normative frame so the chamber catches your direction from the first sentence.", id: "Jangan mulai dengan sapaan generik tanpa isi. Mulai dengan satu fakta tajam atau kerangka normatif langsung, agar forum menangkap arah argumenmu sejak kalimat pertama." },
    { title: { en: "Signposting", id: "Signposting" }, en: "Use explicit structure markers — 'First... Second... Finally...'. The chair and other delegates often catch structure, not every detail — signposting makes your argument feel systematic even with the same content as others.", id: "Gunakan penanda struktur eksplisit — 'First... Second... Finally...'. Ketua dan delegasi lain sering hanya menangkap struktur, bukan seluruh detail — signposting membuat argumenmu terasa sistematis walau isinya sama dengan delegasi lain." },
    { title: { en: "Note cards, not a full script", id: "Note cards, bukan skrip penuh" }, en: "Carry key points in three to five words per line, not full paragraphs read verbatim. Delegates who read a script lose points on podium manner.", id: "Bawa poin kunci tiga sampai lima kata per baris, bukan paragraf utuh yang dibaca kata demi kata. Delegasi yang membaca skrip kehilangan nilai podium manner." },
    { title: { en: "Strategic pause", id: "Strategic pause" }, en: "Pause briefly before your main claim (the operative point). This signals importance to the chamber without raising your volume.", id: "Beri jeda singkat sebelum klaim utama (poin operative). Jeda ini menandakan kepentingan ke forum tanpa perlu menaikkan volume suara." },
    { title: { en: "The bridge technique for Points of Information", id: "Teknik bridge untuk Point of Information" }, en: "When challenged, acknowledge the question first, then bridge back to your position. Don't get defensive, and don't abandon your position just because of one hard question.", id: "Saat ditantang, akui dulu pertanyaannya, lalu jembatani kembali ke posisimu. Jangan defensif, dan jangan langsung mengubah posisi hanya karena satu pertanyaan sulit." },
  ];
  const negoTech = [
    { title: { en: "Map the room", id: "Map the room" }, en: "Before the first caucus, identify three groups: natural allies, swing states (still winnable), and hard opposition (don't waste early energy on them).", id: "Sebelum caucus pertama, identifikasi tiga kelompok: sekutu alami, swing states (masih bisa direbut), dan oposisi keras (jangan buang energi awal untuk mereka)." },
    { title: { en: "Anchoring", id: "Anchoring" }, en: "Draft your first working paper with slightly stronger language than your real target position. Negotiation usually weakens language, not strengthens it — so anchor high, not at your actual target.", id: "Susun working paper pertama dengan bahasa sedikit lebih kuat dari posisi final yang sebenarnya kamu incar. Negosiasi biasanya melemahkan bahasa, bukan menguatkannya — jadi anchor di titik tinggi, bukan titik tengah yang kamu targetkan." },
    { title: { en: "Strategic concession", id: "Strategic concession" }, en: "Give up one cosmetic or wording-level clause to secure support on the substantive clause that actually matters. Defending every clause equally hard signals you don't know which ones are critical.", id: "Relakan satu klausa kosmetik atau redaksional untuk mendapat dukungan pada klausa substantif yang benar-benar penting. Mempertahankan semua klausa sama keras justru sinyal kamu tidak paham mana yang krusial." },
    { title: { en: "Sponsor vs. signatory", id: "Sponsor vs. signatory" }, en: "A sponsor writes the resolution and can amend it; a signatory only agrees to let it reach the floor, without necessarily supporting its content. Collecting signatories is cheap and fast; collecting strong sponsors is more costly but far more powerful.", id: "Sponsor adalah penulis resolusi yang berhak mengubah teks; signatory hanya setuju agar resolusi bisa masuk lantai sidang, belum tentu mendukung isinya. Mengumpulkan signatory itu murah dan cepat; mengumpulkan sponsor kuat lebih mahal tapi jauh lebih powerful." },
    { title: { en: "Don't commit to one bloc too early", id: "Jangan terikat satu blok terlalu cepat" }, en: "In early unmoderated caucus, listen to every direction before fully committing to one draft. Committing too early costs you leverage later.", id: "Di unmoderated caucus awal, dengarkan dulu semua arah sebelum berkomitmen penuh pada satu draf. Komitmen terlalu awal membuatmu kehilangan daya tawar di tahap berikutnya." },
  ];
  const mistakes = [
    { en: "Voicing personal opinion instead of your country's position — the single most fatal mistake, instantly breaking credibility.", id: "Menyuarakan opini pribadi, bukan posisi negara — kesalahan paling fatal, langsung mematahkan kredibilitas." },
    { en: "A tone so aggressive it alienates potential allies during unmoderated caucus.", id: "Nada terlalu agresif sampai mengasingkan calon sekutu saat unmoderated caucus." },
    { en: "Ignoring procedure, which immediately lowers your credibility with the chair.", id: "Mengabaikan tata tertib, yang langsung menurunkan kredibilitas di mata ketua sidang." },
    { en: "Writing resolution clauses too vague to actually be executed.", id: "Menulis klausa resolusi terlalu kabur untuk benar-benar bisa dieksekusi." },
    { en: "Not reading other countries' position papers before caucus — arriving with no map of the room at all.", id: "Tidak membaca position paper negara lain sebelum caucus — datang tanpa peta blok sama sekali." },
  ];
  const awards = [
    { name: "Best Delegate", en: "The most outstanding overall performance: substance, procedure, and diplomacy together.", id: "Performa paling menonjol secara keseluruhan: substansi, prosedur, dan diplomasi bersama." },
    { name: "Outstanding Delegate", en: "One tier below Best Delegate — very solid but not the most dominant.", id: "Satu tingkat di bawah Best Delegate — sangat solid namun tidak paling dominan." },
    { name: "Honorable Mention", en: "Recognition for consistently good contribution throughout the session.", id: "Pengakuan atas kontribusi baik yang konsisten sepanjang sidang." },
    { name: "Diplomacy Award", en: "For the most collaborative and collegial delegate — not the loudest. At international level, this criterion is often weighed equally or higher than sheer dominance.", id: "Untuk delegasi paling kolaboratif dan kolegial — bukan yang paling dominan. Di level internasional, kriteria ini sering dinilai setara atau lebih tinggi daripada sekadar kelantangan." },
  ];
  const glossary = [
    { term: "Floor", en: "The right to speak, granted by the chair to one delegate at a time.", id: "Hak bicara yang diberikan ketua sidang kepada satu delegasi pada satu waktu." },
    { term: "Yield", en: "Handing your remaining speaking time to the chair, to a Q&A round, or to another delegate.", id: "Menyerahkan sisa waktu bicara ke ketua, ke sesi tanya-jawab, atau ke delegasi lain." },
    { term: "Chamber", en: "The room in session, or a collective term for all delegates present with voting rights.", id: "Ruang sidang, atau istilah kolektif untuk seluruh delegasi hadir yang punya hak suara." },
    { term: "GSL", en: "General Speakers List — the order of formal opening speeches.", id: "General Speakers List — urutan pidato pembukaan formal." },
    { term: "Dais", en: "The committee staff: chair, vice-chair, and rapporteur.", id: "Panitia sidang: ketua, wakil ketua, dan notulis." },
    { term: "Sponsor / Signatory", en: "A sponsor writes and can amend a resolution; a signatory only allows it onto the floor.", id: "Sponsor menulis dan bisa mengubah resolusi; signatory hanya mengizinkannya masuk lantai sidang." },
    { term: "Binding / Non-binding", en: "Legally enforceable (usually Security Council) vs. recommendation only (usually General Assembly).", id: "Mengikat secara hukum (umumnya Dewan Keamanan) vs. hanya rekomendasi (umumnya Majelis Umum)." },
    { term: "BATNA", en: "Best Alternative to a Negotiated Agreement — your best option if negotiation fails.", id: "Best Alternative to a Negotiated Agreement — opsi terbaik jika negosiasi gagal mencapai sepakat." },
    { term: "ZOPA", en: "Zone of Possible Agreement — the range of outcomes all negotiating parties could still accept.", id: "Zone of Possible Agreement — rentang hasil yang masih bisa diterima semua pihak berunding." },
    { term: "Jus cogens", en: "A peremptory international legal norm that no treaty can override.", id: "Norma hukum internasional yang bersifat memaksa dan tidak dapat disimpangi traktat apa pun." },
    { term: "Erga omnes", en: "A legal obligation owed to all states, not only treaty parties.", id: "Kewajiban hukum yang berlaku terhadap seluruh negara, bukan hanya pihak dalam suatu perjanjian." },
    { term: "Opinio juris", en: "A state's belief that a practice is followed out of legal obligation, not mere habit.", id: "Keyakinan negara bahwa suatu praktik dijalankan karena kewajiban hukum, bukan sekadar kebiasaan." },
    { term: "FPIC", en: "Free, Prior, and Informed Consent — central in indigenous-rights and environmental issues.", id: "Free, Prior, and Informed Consent — prinsip persetujuan bebas, didahulukan, dan berdasar informasi, terutama untuk isu masyarakat adat dan lingkungan." },
  ];

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode="REF/FIELD-MANUAL" title={t.fieldManualCard} subtitle={t.fieldManualSub} Icon={BookMarked} />

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Hierarki Verba Operative" : "The Operative Verb Hierarchy"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, opacity: 0.8, marginBottom: 10 }}>{L === "id" ? "Menulis 'decides' untuk hal yang sebenarnya non-binding membuat resolusimu terlihat naif secara hukum, bukan kuat." : "Writing 'decides' for something that's actually non-binding makes your resolution look legally naive, not strong."}</p>
        <div style={{ display: "grid", gap: 6 }}>
          {verbTable.map((v) => (
            <div key={v.verb} style={{ display: "flex", gap: 12, background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "10px 14px", alignItems: "baseline", flexWrap: "wrap" }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 600, color: COLORS.seal, minWidth: 100 }}>{v.verb}</span>
              <span style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, flex: 1 }}>{v[L]}</span>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.gold, opacity: 0.85 }}>{v.ctx[L]}</span>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Motions dan Points" : "Motions & Points"}</h3>
        <div style={{ display: "grid", gap: 6 }}>
          {motions.map((m) => (
            <div key={m.name} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "10px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.ink }}>{m.name}</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.gold }}>{m.vote}</span>
              </div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginTop: 2 }}>{m[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Buku Frasa Prosedural — Contoh Kalimat Persis" : "Procedural Phrasebook — Exact Sample Lines"}</h3>
        <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, opacity: 0.75, marginBottom: 10, fontStyle: "italic" }}>{L === "id" ? "Kalimat siap pakai untuk tiap momen prosedural — termasuk saat masih ada waktu tersisa setelah GSL." : "Ready-to-use lines for each procedural moment — including when time remains after GSL."}</p>
        <div style={{ display: "grid", gap: 12 }}>
          {phrasebook.map((group, gi) => (
            <div key={group.cat.en} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 14 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, fontWeight: 600, color: COLORS.seal, textTransform: "uppercase", marginBottom: 8 }}>{group.cat[L]}</div>
              <div style={{ display: "grid", gap: 6 }}>
                {group.lines.map((item, i) => {
                  const key = `${gi}-${i}`;
                  const open = openPhrase === key;
                  return (
                    <div key={i}>
                      <button onClick={() => setOpenPhrase(open ? null : key)} style={{
                        width: "100%", textAlign: "left", cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: COLORS.charcoal, lineHeight: 1.6,
                        background: open ? "rgba(140,47,43,0.06)" : COLORS.parchment, border: `1px dashed ${open ? COLORS.seal : COLORS.line}`, borderRadius: 3, padding: "8px 10px",
                        display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8,
                      }}>
                        <span>{item.line}</span>
                        <ChevronRight size={13} style={{ flexShrink: 0, transform: open ? "rotate(90deg)" : "none", transition: "transform 0.15s", color: COLORS.gold }} />
                      </button>
                      {open && (
                        <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, lineHeight: 1.6, padding: "8px 10px 2px 12px", fontStyle: "italic" }}>
                          {item.when[L]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Sistem Timing" : "Timing System"}</h3>
        <div style={{ display: "grid", gap: 6 }}>
          {timing.map((tm) => (
            <div key={tm.stage} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "10px 14px" }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.ink }}>{tm.stage}</span>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginTop: 2 }}>{tm[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Teknik Pidato & Retorika" : "Speech & Rhetoric Technique"}</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {speechTech.map((s) => (
            <div key={s.title.en} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 14 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 14.5, marginBottom: 4 }}>{s.title[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.65 }}>{s[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Teknik Negosiasi & Coalition-Building" : "Negotiation & Coalition-Building Technique"}</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {negoTech.map((s) => (
            <div key={s.title.en} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 14 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 14.5, marginBottom: 4 }}>{s.title[L]}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.65 }}>{s[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 22, background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 16 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 16, marginTop: 0 }}>{L === "id" ? "Kesalahan Umum yang Menjatuhkan Nilai" : "Common Mistakes That Cost Points"}</h3>
        <ol style={{ margin: 0, paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.8 }}>
          {mistakes.map((m, i) => <li key={i}>{m[L]}</li>)}
        </ol>
      </section>

      <section style={{ marginBottom: 22 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Kategori Penghargaan" : "Award Categories"}</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {awards.map((a) => (
            <div key={a.name} style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 14 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.gold, marginBottom: 4 }}>{a.name}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.6 }}>{a[L]}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 17 }}>{L === "id" ? "Glosarium" : "Glossary"}</h3>
        <div style={{ display: "grid", gap: 4 }}>
          {glossary.map((g) => (
            <div key={g.term} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: `1px dashed ${COLORS.line}` }}>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 600, color: COLORS.ink, minWidth: 130 }}>{g.term}</span>
              <span style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, lineHeight: 1.6 }}>{g[L]}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
/* ---------- English & Debate Lab ---------- */
async function generateEnglishQuestions({ skills, topic, levelDepth, useSearch, n }) {
  const skillList = skills.map((s) => s.en).join("; ");
  const result = await callClaude({
    useSearch,
    system: `You are an English-for-debate exercise designer in the style of an intensive workbook combining language mechanics (sentence architecture, precision vocabulary, rhetoric) and critical-reading/debate technique (thesis identification, fallacies, rebuttal). Target depth: ${levelDepth}. Topic context to use where natural: "${topic}".`,
    user: `Create exactly ${n} multiple-choice or fill-in-blank style questions testing these skills, distributed across them: ${skillList}. Each question must be objectively gradable with one correct option. Keep every field short and compact to avoid truncation. Respond with ONLY this JSON, no markdown fences:
{"questions": [{"skill": "short skill label", "q": "question text, max 25 words", "options": ["max 8 words", "max 8 words", "max 8 words", "max 8 words"], "correct": 0, "why": "max 18 words explaining the correct answer"}] }`,
  });
  return result.questions || [];
}

function QuizBlock({ t, lang, questions, onDone }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);

  const allAnswered = questions.every((_, i) => answers[i] !== undefined);
  const score = checked ? questions.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0) : 0;

  const check = () => {
    if (!allAnswered) return;
    setChecked(true);
    const bySkill = {};
    questions.forEach((q, i) => {
      const ok = answers[i] === q.correct;
      const key = q.skill || "General";
      if (!bySkill[key]) bySkill[key] = { correct: 0, total: 0 };
      bySkill[key].total += 1;
      if (ok) bySkill[key].correct += 1;
    });
    onDone(questions.reduce((acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0), 0), questions.length, bySkill);
  };

  return (
    <div>
      <div style={{ display: "grid", gap: 16 }}>
        {questions.map((q, i) => (
          <div key={i} style={{ background: COLORS.parchmentDark, border: `1px solid ${checked ? (answers[i] === q.correct ? COLORS.sage : COLORS.seal) : COLORS.line}`, borderRadius: 4, padding: 16 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.gold, textTransform: "uppercase", marginBottom: 6 }}>{q.skill}</div>
            <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14.5, color: COLORS.charcoal, fontWeight: 600, marginBottom: 10 }}>{i + 1}. {q.q}</div>
            <div style={{ display: "grid", gap: 6 }}>
              {q.options.map((opt, oi) => {
                const isSelected = answers[i] === oi;
                const isCorrectOpt = checked && oi === q.correct;
                const isWrongSelected = checked && isSelected && oi !== q.correct;
                return (
                  <button key={oi} disabled={checked} onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))} style={{
                    textAlign: "left", padding: "8px 12px", borderRadius: 3, cursor: checked ? "default" : "pointer",
                    border: `1.5px solid ${isCorrectOpt ? COLORS.sage : isWrongSelected ? COLORS.seal : isSelected ? COLORS.gold : COLORS.line}`,
                    background: isCorrectOpt ? "rgba(95,111,82,0.12)" : isWrongSelected ? "rgba(140,47,43,0.08)" : isSelected ? "rgba(169,130,47,0.1)" : COLORS.parchment,
                    fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, display: "flex", alignItems: "center", gap: 8,
                  }}>
                    {checked && isCorrectOpt && <CheckCircle2 size={14} color={COLORS.sage} />}
                    {checked && isWrongSelected && <XCircle size={14} color={COLORS.seal} />}
                    {opt}
                  </button>
                );
              })}
            </div>
            {checked && <div style={{ marginTop: 10, fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, opacity: 0.85, fontStyle: "italic" }}><b>{t.explanationLabel}:</b> {q.why}</div>}
          </div>
        ))}
      </div>
      {!checked && (
        <div style={{ marginTop: 18 }}>
          <Button onClick={check} disabled={!allAnswered}><ListChecks size={14} /> {t.checkAnswers}</Button>
          {!allAnswered && <div style={{ marginTop: 8, fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, opacity: 0.6 }}>{t.selectAnswer}</div>}
        </div>
      )}
      {checked && (
        <div style={{ marginTop: 18, background: COLORS.ink, color: COLORS.parchment, borderRadius: 4, padding: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <Percent size={18} color={COLORS.gold} />
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 14 }}>{t.yourScore}: {score} / {questions.length}</span>
        </div>
      )}
    </div>
  );
}

function EnglishStagePlayer({ t, lang, level, skill, topic, nav, onComplete }) {
  const [phase, setPhase] = useState("intro");
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState(null);
  const [finished, setFinished] = useState(false);

  const begin = async () => {
    setPhase("loading"); setError(null); setFinished(false);
    try {
      const qs = await generateEnglishQuestions({ skills: [skill], topic, levelDepth: ENGLISH_LEVELS.find((l) => l.id === level).depth.en, useSearch: level === "advanced", n: 5 });
      setQuestions(qs); setPhase("quiz");
    } catch (e) { setError(e.message || t.errorNote); setPhase("intro"); }
  };

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode={`ENG/${level.toUpperCase()}/S${skill.id}`} title={lang === "id" ? skill.id_ : skill.en} subtitle={topic} Icon={Brain} />
      {phase === "intro" && (
        <div>
          <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.7, marginBottom: 18 }}>{skill.note[lang]}</p>
          <Button onClick={begin}><Sparkles size={14} /> {t.generateQuestions}</Button>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error} <Button variant="ghost" onClick={begin} style={{ marginLeft: 8 }}><RotateCcw size={12} /> {t.retry}</Button></div>}
        </div>
      )}
      {phase === "loading" && <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ink, fontFamily: "'Source Serif 4', serif" }}><Loader2 size={16} className="spin" /> {t.loading}</div>}
      {phase === "quiz" && questions.length > 0 && (
        <div>
          <QuizBlock t={t} lang={lang} questions={questions} onDone={(score, total) => { onComplete(skill.id, score, total); setFinished(true); }} />
          {finished && <div style={{ marginTop: 18 }}><Button variant="ink" onClick={nav.back}>{t.continueToNext} <ChevronRight size={14} /></Button></div>}
        </div>
      )}
    </div>
  );
}

function EnglishFinalTestPlayer({ t, lang, level, nav, onComplete }) {
  const [phase, setPhase] = useState("intro");
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [finalScore, setFinalScore] = useState(null);
  const [finished, setFinished] = useState(false);

  const depth = ENGLISH_LEVELS.find((l) => l.id === level).depth.en;
  const topics = ENGLISH_TOPICS[level];

  const begin = async () => {
    setPhase("loading"); setError(null); setFinished(false);
    try {
      const batches = [];
      for (let b = 0; b < 5; b++) {
        const skillsForBatch = ENGLISH_SKILLS.slice(b * 3, b * 3 + 3);
        const topic = topics[b % topics.length];
        batches.push(generateEnglishQuestions({ skills: skillsForBatch, topic, levelDepth: depth, useSearch: level === "advanced", n: 5 }));
      }
      const results = await Promise.all(batches);
      const all = results.flat();
      setQuestions(all); setPhase("quiz");
    } catch (e) { setError(e.message || t.errorNote); setPhase("intro"); }
  };

  const handleDone = (score, total, bySkill) => {
    const pct = Math.round((score / total) * 100);
    setFinalScore({ score, total, pct });
    setBreakdown(bySkill);
    onComplete(pct, bySkill);
    setFinished(true);
  };

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode={`ENG/${level.toUpperCase()}/FINAL`} title={t.finalTestLabel} subtitle={`${level} · ${t.finalTestDesc}`} Icon={GraduationCap} />
      {phase === "intro" && (
        <div>
          <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, marginBottom: 8 }}>{t.finalTestDesc}</p>
          <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: COLORS.gold, marginBottom: 18 }}>{t.passThreshold}</p>
          <Button onClick={begin}><Sparkles size={14} /> {t.takeTest}</Button>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error} <Button variant="ghost" onClick={begin} style={{ marginLeft: 8 }}><RotateCcw size={12} /> {t.retry}</Button></div>}
        </div>
      )}
      {phase === "loading" && <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ink, fontFamily: "'Source Serif 4', serif" }}><Loader2 size={16} className="spin" /> {t.loading}</div>}
      {phase === "quiz" && questions.length > 0 && <QuizBlock t={t} lang={lang} questions={questions} onDone={handleDone} />}
      {finished && finalScore && (
        <div>
          <div style={{ background: finalScore.pct >= 70 ? COLORS.sage : COLORS.seal, color: "#fff", borderRadius: 4, padding: 18, marginBottom: 20, textAlign: "center" }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 600 }}>{finalScore.score} / {finalScore.total} ({finalScore.pct}%)</div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, marginTop: 6 }}>{finalScore.pct >= 70 ? t.passedUnlocked : t.needsRetry}</div>
          </div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.ink, opacity: 0.7, marginBottom: 10 }}>{t.bySkillLabel}</div>
          <div style={{ display: "grid", gap: 6, marginBottom: 20 }}>
            {breakdown && Object.entries(breakdown).map(([skillName, v]) => (
              <div key={skillName} style={{ display: "flex", justifyContent: "space-between", background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "8px 12px", fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal }}>
                <span>{skillName}</span><span style={{ fontFamily: "'IBM Plex Mono', monospace", color: COLORS.gold }}>{v.correct}/{v.total}</span>
              </div>
            ))}
          </div>
          <Button variant="ink" onClick={nav.back}>{t.continueToNext} <ChevronRight size={14} /></Button>
        </div>
      )}
    </div>
  );
}

function EnglishHome({ t, lang, progress, nav, onOpenStage, onOpenFinal }) {
  const [level, setLevel] = useState("beginner");
  const lp = progress[level] || { completedStages: [], scores: {}, finalTest: null };
  const unlocked = ["beginner", "intermediate", "advanced"].filter((lv, i) => i === 0 || ((progress[["beginner", "intermediate", "advanced"][i - 1]] || {}).finalTest || {}).pct >= 70);

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode="ENG/LAB" title={t.englishLabTitle} subtitle={t.englishLabSub} Icon={GraduationCap} />
      <div style={{ display: "flex", gap: 10, marginBottom: 22, flexWrap: "wrap" }}>
        {ENGLISH_LEVELS.map((lv) => {
          const isUnlocked = unlocked.includes(lv.id);
          return (
            <button key={lv.id} disabled={!isUnlocked} onClick={() => isUnlocked && setLevel(lv.id)} style={{ flex: "1 1 160px", padding: 12, borderRadius: 4, cursor: isUnlocked ? "pointer" : "not-allowed", border: `1.5px solid ${level === lv.id ? COLORS.seal : COLORS.line}`, background: level === lv.id ? "rgba(140,47,43,0.08)" : COLORS.parchmentDark, opacity: isUnlocked ? 1 : 0.5, textAlign: "left" }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>{lv.label} {!isUnlocked && <Lock size={11} />}</div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.charcoal, opacity: 0.7 }}>{lv.count} {t.stagesLabel}</div>
            </button>
          );
        })}
      </div>
      <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, opacity: 0.8, marginBottom: 16, fontStyle: "italic" }}>{ENGLISH_LEVELS.find((l) => l.id === level).depth[lang]}</p>
      <div style={{ display: "grid", gap: 8, marginBottom: 20 }}>
        {ENGLISH_SKILLS.map((skill) => {
          const done = lp.completedStages.includes(skill.id);
          const isNext = !done && (skill.id === 1 || lp.completedStages.includes(skill.id - 1));
          const stepLocked = !done && !isNext;
          return (
            <button key={skill.id} disabled={stepLocked} onClick={() => !stepLocked && onOpenStage(level, skill)} title={stepLocked ? t.stageLocked : ""} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 4, textAlign: "left",
              border: `1px solid ${done ? COLORS.sage : isNext ? COLORS.seal : COLORS.line}`,
              background: done ? "rgba(95,111,82,0.08)" : isNext ? "rgba(140,47,43,0.05)" : COLORS.parchmentDark,
              cursor: stepLocked ? "not-allowed" : "pointer", opacity: stepLocked ? 0.5 : 1,
            }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: done ? COLORS.sage : "transparent", border: `1.5px solid ${done ? COLORS.sage : COLORS.line}`, color: done ? "#fff" : COLORS.charcoal, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                {done ? <CheckCircle2 size={14} /> : stepLocked ? <Lock size={11} /> : skill.id}
              </div>
              <div style={{ flex: 1, fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, fontWeight: done || isNext ? 600 : 400 }}>{lang === "id" ? skill.id_ : skill.en}</div>
              {done && lp.scores[skill.id] != null && <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: COLORS.gold }}>{lp.scores[skill.id]}/5</span>}
            </button>
          );
        })}
      </div>
      {lp.completedStages.length >= 15 && (
        <div style={{ background: "rgba(169,130,47,0.1)", border: `1px solid ${COLORS.gold}`, borderRadius: 4, padding: 16 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 15, marginBottom: 6 }}>{t.finalTestLabel}</div>
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginBottom: 10 }}>{t.finalTestDesc}</div>
          {lp.finalTest && <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: COLORS.gold, marginBottom: 10 }}>{t.yourScore}: {lp.finalTest.pct}%</div>}
          <Button onClick={() => onOpenFinal(level)}><GraduationCap size={14} /> {t.takeTest}</Button>
        </div>
      )}
    </div>
  );
}

function Curriculum({ t, lang, council, level, setLevel, progress, nav, onOpenStep }) {
  const Icon = council.icon;
  const cp = progress[council.id] || {};
  const unlocked = LEVEL_META.filter((lv, i) => i === 0 || (() => {
    const prev = cp[LEVEL_META[i - 1].id];
    if (!prev || !prev.completedSteps || prev.completedSteps.length < LEVEL_META[i - 1].count) return false;
    const scores = Object.values(prev.scores || {});
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    return avg >= 70;
  })()).map((lv) => lv.id);

  const steps = CURRICULA[level];
  const lp = cp[level] || { completedSteps: [], scores: {} };

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode={`REF/${council.name.replace(/\s+/g, "")}/CURR`} title={`${t.curriculumFor} ${council.name}`} subtitle={council.full} Icon={Icon} />

      <div style={{ display: "flex", gap: 10, marginBottom: 22, flexWrap: "wrap" }}>
        {LEVEL_META.map((lv) => {
          const isUnlocked = unlocked.includes(lv.id);
          return (
            <button key={lv.id} disabled={!isUnlocked} onClick={() => isUnlocked && setLevel(lv.id)} title={!isUnlocked ? t.locked : ""} style={{ flex: "1 1 140px", padding: 12, borderRadius: 4, cursor: isUnlocked ? "pointer" : "not-allowed", border: `1.5px solid ${level === lv.id ? COLORS.seal : COLORS.line}`, background: level === lv.id ? "rgba(140,47,43,0.08)" : COLORS.parchmentDark, opacity: isUnlocked ? 1 : 0.5, textAlign: "left" }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>{lv.label} {!isUnlocked && <Lock size={11} />}</div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.charcoal, opacity: 0.7 }}>{lv.count} {t.steps}</div>
            </button>
          );
        })}
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {steps.map((step) => {
          const done = lp.completedSteps.includes(step.n);
          const isNext = !done && (step.n === 1 || lp.completedSteps.includes(step.n - 1));
          const stepLocked = !done && !isNext;
          return (
            <button key={step.n} disabled={stepLocked} onClick={() => !stepLocked && onOpenStep(step)} title={stepLocked ? t.stepLocked : ""} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 4, textAlign: "left",
              border: `1px solid ${done ? COLORS.sage : isNext ? COLORS.seal : COLORS.line}`,
              background: done ? "rgba(95,111,82,0.08)" : isNext ? "rgba(140,47,43,0.05)" : COLORS.parchmentDark,
              cursor: stepLocked ? "not-allowed" : "pointer", opacity: stepLocked ? 0.5 : 1,
            }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: done ? COLORS.sage : "transparent", border: `1.5px solid ${done ? COLORS.sage : COLORS.line}`, color: done ? "#fff" : COLORS.charcoal, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>
                {done ? <CheckCircle2 size={14} /> : stepLocked ? <Lock size={11} /> : step.n}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, fontWeight: done || isNext ? 600 : 400 }}>{lang === "id" ? step.id : step.en}</div>
              </div>
              <BloomBadge bloomKey={step.bloom} lang={lang} />
              {done && lp.scores[step.n] != null && <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: COLORS.gold, marginLeft: 6 }}>{lp.scores[step.n]}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Step player: intro -> task -> result ---------- */
function StepPlayer({ t, lang, council, level, step, progress, nav, onComplete }) {
  const [phase, setPhase] = useState("intro"); // intro, loading, chooseIssue, caucusIntro, modCaucus, modResult, unmodCaucus, unmodResult, task, grading, result
  const [content, setContent] = useState(null); // { role, roleBackground?, intro, task, issues? }
  const [chosenIssue, setChosenIssue] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);

  const [caucusPrompt, setCaucusPrompt] = useState(null); // { rivalLine }
  const [caucusAnswer, setCaucusAnswer] = useState("");
  const [caucusResult, setCaucusResult] = useState(null); // { floorReaction, tip }
  const [modDone, setModDone] = useState(false);

  const cp = (progress[council.id] || {})[level] || {};
  const existingRole = cp.assignedRole;
  const existingRoleBackground = cp.assignedRoleBackground;
  const needsCaucus = step.type === "full";

  const beginExercise = async () => {
    setPhase("loading"); setError(null);
    try {
      const stepLabel = lang === "id" ? step.id : step.en;
      const roleClause = existingRole
        ? `The student is already assigned the position of ${existingRole}; keep using that position, do not invent a new one.`
        : `Assign the student a real, plausible country or actor position for this exercise (a UN member state, or for NATO a member state's delegation), fitting for ${council.name}'s current agenda. Research that country's actual, real stance or track record relevant to ${council.name}'s mandate.`;
      const needsIssues = step.type === "full";
      const roleBgField = existingRole ? "" : `, "roleBackground": "3-4 sentence factual background on this country's real, researched position, policies, or track record relevant to ${council.name}'s mandate"`;
      const result = await callClaude({
        useSearch: true,
        system: `You are a MUN-style exercise designer for ${council.full} (${council.name}), mandate: ${council.theme}, register: ${council.register}. Design ONE short exercise for the curriculum step "${stepLabel}" (cognitive level: ${BLOOM[step.bloom].en}). ${roleClause}`,
        user: needsIssues
          ? `Provide TWO short real, current issue options (keep each field brief to stay compact). Respond with ONLY this JSON, no markdown fences:
{"role": "${existingRole || 'string, e.g. Delegate of France'}"${roleBgField}, "intro": "2-3 sentence scenario intro in English", "issues": [{"title":"string","summary":"1-2 sentences","tension":"1 sentence"},{"title":"string","summary":"1-2 sentences","tension":"1 sentence"}]}`
          : `Respond with ONLY this JSON, no markdown fences, keep it compact:
{"role": "${existingRole || 'string, e.g. Delegate of France'}"${roleBgField}, "intro": "2-3 sentence scenario intro in English", "task": "1-3 sentence specific instruction telling the student exactly what to write or answer, in English"}`,
      });
      setContent(result);
      setPhase(needsIssues ? "chooseIssue" : "task");
    } catch (e) { setError(e.message || t.errorNote); setPhase("intro"); }
  };

  const beginModCaucus = async () => {
    setPhase("loading"); setError(null);
    try {
      const result = await callClaude({
        useSearch: false,
        system: `You are chairing a moderated caucus for ${council.name} on "${chosenIssue.title}" (${chosenIssue.summary}). Student position: ${content.role}.`,
        user: `Give ONE short rival delegate's opening line (40-70 words, English) that the student, speaking next, must respond to on the floor. Respond with ONLY this JSON, no markdown fences: {"rivalLine": "string"}`,
      });
      setCaucusPrompt(result);
      setPhase("modCaucus");
    } catch (e) { setError(e.message || t.errorNote); setPhase("caucusIntro"); }
  };

  const submitModCaucus = async () => {
    if (!caucusAnswer.trim()) return;
    setPhase("loading"); setError(null);
    try {
      const explainLang = lang === "id" ? "Bahasa Indonesia" : "English";
      const result = await callClaude({
        useSearch: false,
        system: `You are the committee chair plus a rival delegate reacting, in a moderated caucus for ${council.name} on "${chosenIssue.title}". Student position: ${content.role}. Rival opened with: "${caucusPrompt.rivalLine}"`,
        user: `Student's floor statement:\n"""${caucusAnswer}"""\n\nRespond with ONLY this JSON, no markdown fences. Keep "floorReaction" in English. Write "tip" in ${explainLang}.
{"floorReaction": "80-120 word in-character reaction from the chair/rival delegate", "tip": "1 concise coaching note on position clarity or delivery"}`,
      });
      setCaucusResult(result); setModDone(true); setPhase("modResult");
    } catch (e) { setError(e.message || t.errorNote); setPhase("modCaucus"); }
  };

  const beginUnmodCaucus = async () => {
    setPhase("loading"); setError(null);
    try {
      const result = await callClaude({
        useSearch: false,
        system: `You are an allied bloc delegate approaching the student informally during unmoderated caucus for ${council.name} on "${chosenIssue.title}". Student position: ${content.role}.`,
        user: `Propose ONE short informal negotiation opener (30-60 words, English) — e.g. suggesting joint draft language or a trade. Respond with ONLY this JSON, no markdown fences: {"rivalLine": "string"}`,
      });
      setCaucusPrompt(result); setCaucusAnswer(""); setCaucusResult(null);
      setPhase("unmodCaucus");
    } catch (e) { setError(e.message || t.errorNote); setPhase("modResult"); }
  };

  const submitUnmodCaucus = async () => {
    if (!caucusAnswer.trim()) return;
    setPhase("loading"); setError(null);
    try {
      const explainLang = lang === "id" ? "Bahasa Indonesia" : "English";
      const result = await callClaude({
        useSearch: false,
        system: `You are an allied bloc delegate negotiating informally with the student in unmoderated caucus for ${council.name} on "${chosenIssue.title}". Student position: ${content.role}. You opened with: "${caucusPrompt.rivalLine}"`,
        user: `Student's negotiation response:\n"""${caucusAnswer}"""\n\nRespond with ONLY this JSON, no markdown fences. Keep "floorReaction" in English. Write "tip" in ${explainLang}.
{"floorReaction": "80-120 word in-character negotiation reply", "tip": "1 concise coaching note on negotiation strategy"}`,
      });
      setCaucusResult(result); setPhase("unmodResult");
    } catch (e) { setError(e.message || t.errorNote); setPhase("unmodCaucus"); }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setPhase("grading"); setError(null);
    try {
      const stepLabel = lang === "id" ? step.id : step.en;
      const explainLang = lang === "id" ? "Bahasa Indonesia" : "English";
      const taskText = step.type === "full" ? `${content.intro} Chosen issue: ${chosenIssue.title} — ${chosenIssue.summary} Tension: ${chosenIssue.tension}` : `${content.intro} Task: ${content.task}`;
      const result = await callClaude({
        useSearch: false,
        system: `You are grading a MUN-style curriculum step for ${council.name}, step "${stepLabel}" (${BLOOM[step.bloom].en} level). Student position: ${content.role}. Scenario: ${taskText}. Register: ${council.register}. Be a firm but fair committee grader appropriate to this level.`,
        user: `Student's answer:\n"""${answer}"""\n\nRespond with ONLY this JSON, no markdown fences. Keep "opponentResponse" and "correctedText" in English always. Write "strengths", "improvements", "languageNotes", and "fixNotes" in ${explainLang}. Keep every field concise to avoid truncation.
{"opponentResponse": "100-160 word in-character English response", "correctedText": "polished corrected English rewrite of the student's answer", "fixNotes": ["2-4 concise notes"], "strengths": ["2 concise strengths"], "improvements": ["2 concise improvements"], "languageNotes": ["1-2 concise notes"], "score": integer 0-100}`,
      });
      setFeedback(result);
      setPhase("result");
      const prevLevel = (progress[council.id] || {})[level] || { completedSteps: [], scores: {}, assignedRole: null, assignedRoleBackground: null };
      const newCompleted = prevLevel.completedSteps.includes(step.n) ? prevLevel.completedSteps : [...prevLevel.completedSteps, step.n];
      const newScores = { ...prevLevel.scores, [step.n]: result.score };
      onComplete({ ...prevLevel, completedSteps: newCompleted, scores: newScores, assignedRole: prevLevel.assignedRole || content.role, assignedRoleBackground: prevLevel.assignedRoleBackground || content.roleBackground || null });
    } catch (e) { setError(e.message || t.errorNote); setPhase("task"); }
  };

  const Icon = council.icon;
  const stepLabel = lang === "id" ? step.id : step.en;
  const roleBgToShow = existingRoleBackground || (content && content.roleBackground);

  return (
    <div>
      <NavBar t={t} onBack={nav.back} onDash={nav.dash} showBack={nav.canBack} />
      <Letterhead docCode={`${todayCode(council.name)}/S${step.n}`} title={stepLabel} subtitle={`${council.name} · ${level} · step ${step.n}`} Icon={Icon} />

      {phase === "intro" && (
        <div>
          <div style={{ marginBottom: 16 }}><BloomBadge bloomKey={step.bloom} lang={lang} /></div>
          {existingRole && (
            <div style={{ background: "rgba(169,130,47,0.1)", border: `1px solid ${COLORS.gold}`, borderRadius: 4, padding: "12px 14px", marginBottom: 16, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: existingRoleBackground ? 6 : 0 }}><Flag size={15} color={COLORS.gold} /> {t.yourRole}: <b>{existingRole}</b></div>
              {existingRoleBackground && <div style={{ marginTop: 6, paddingTop: 6, borderTop: `1px dashed ${COLORS.line}` }}><span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.gold, textTransform: "uppercase" }}>{t.yourRoleBackground}</span><div style={{ marginTop: 4, lineHeight: 1.6 }}>{existingRoleBackground}</div></div>}
            </div>
          )}
          <Button onClick={beginExercise}><Sparkles size={14} /> {t.start}</Button>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, display: "flex", gap: 6, alignItems: "center" }}><AlertCircle size={15} /> {error} <Button variant="ghost" onClick={beginExercise} style={{ marginLeft: 8 }}><RotateCcw size={12} /> {t.retry}</Button></div>}
        </div>
      )}

      {phase === "loading" && <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ink, fontFamily: "'Source Serif 4', serif" }}><Loader2 size={16} className="spin" /> {t.loading}</div>}

      {phase === "chooseIssue" && content && (
        <div>
          <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 16, marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: COLORS.gold }}><Flag size={13} /> {t.yourRole}: {content.role}</div>
            {roleBgToShow && <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, opacity: 0.85, marginBottom: 8, fontStyle: "italic" }}>{roleBgToShow}</div>}
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.7, margin: 0 }}>{content.intro}</p>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {content.issues.map((iss, i) => (
              <button key={i} onClick={() => { setChosenIssue(iss); setPhase(needsCaucus ? "caucusIntro" : "task"); }} style={{ textAlign: "left", background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 14, cursor: "pointer" }}>
                <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 15, marginBottom: 4 }}>{iss.title}</div>
                <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, marginBottom: 4 }}>{iss.summary}</div>
                <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.seal, fontStyle: "italic" }}>{iss.tension}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === "caucusIntro" && (
        <div>
          <h3 style={{ fontFamily: "'Fraunces', serif", color: COLORS.ink, fontSize: 18, marginBottom: 6 }}>{t.caucusIntroTitle}</h3>
          <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, marginBottom: 16 }}>{t.caucusIntroBody}</p>
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 14 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 15 }}>{t.modCaucusTitle}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, opacity: 0.8 }}>{t.modCaucusDesc}</div>
            </div>
            <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 14 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, color: COLORS.ink, fontSize: 15 }}>{t.unmodCaucusTitle}</div>
              <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, opacity: 0.8 }}>{t.unmodCaucusDesc}</div>
            </div>
          </div>
          <Button onClick={beginModCaucus}><Sparkles size={14} /> {t.enterCaucus}</Button>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error}</div>}
        </div>
      )}

      {phase === "modCaucus" && caucusPrompt && (
        <div>
          <div style={{ marginBottom: 12 }}><span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.seal, textTransform: "uppercase", border: `1px solid ${COLORS.seal}`, borderRadius: 2, padding: "2px 7px" }}>{t.modCaucusTitle}</span></div>
          <div style={{ background: COLORS.ink, color: COLORS.parchment, borderRadius: 4, padding: 16, marginBottom: 16, fontFamily: "'Source Serif 4', serif", fontSize: 14, fontStyle: "italic", lineHeight: 1.6 }}>{caucusPrompt.rivalLine}</div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.ink, opacity: 0.7, marginBottom: 8 }}>{t.yourStatement}</div>
          <textarea value={caucusAnswer} onChange={(e) => setCaucusAnswer(e.target.value)} style={{ width: "100%", minHeight: 120, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13.5, padding: 14, borderRadius: 4, border: `1.5px solid ${COLORS.line}`, background: COLORS.parchment, color: COLORS.charcoal, resize: "vertical", boxSizing: "border-box", lineHeight: 1.7 }} />
          <div style={{ marginTop: 12 }}><Button onClick={submitModCaucus} disabled={!caucusAnswer.trim()}><Radio size={14} /> {t.submitToFloor}</Button></div>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error}</div>}
        </div>
      )}

      {phase === "modResult" && caucusResult && (
        <div>
          <div style={{ background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 14, marginBottom: 12 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.seal, textTransform: "uppercase", marginBottom: 6 }}>{t.caucusFeedback}</div>
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, fontStyle: "italic", margin: 0 }}>{caucusResult.floorReaction}</p>
          </div>
          <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 14, marginBottom: 18 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.gold, textTransform: "uppercase", marginBottom: 6 }}>{t.caucusTip}</div>
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, margin: 0 }}>{caucusResult.tip}</p>
          </div>
          <Button onClick={beginUnmodCaucus}>{t.moveToUnmod} <ChevronRight size={14} /></Button>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error}</div>}
        </div>
      )}

      {phase === "unmodCaucus" && caucusPrompt && (
        <div>
          <div style={{ marginBottom: 12 }}><span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.sage, textTransform: "uppercase", border: `1px solid ${COLORS.sage}`, borderRadius: 2, padding: "2px 7px" }}>{t.unmodCaucusTitle}</span></div>
          <div style={{ background: COLORS.ink, color: COLORS.parchment, borderRadius: 4, padding: 16, marginBottom: 16, fontFamily: "'Source Serif 4', serif", fontSize: 14, fontStyle: "italic", lineHeight: 1.6 }}>{caucusPrompt.rivalLine}</div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.ink, opacity: 0.7, marginBottom: 8 }}>{t.yourStatement}</div>
          <textarea value={caucusAnswer} onChange={(e) => setCaucusAnswer(e.target.value)} style={{ width: "100%", minHeight: 120, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13.5, padding: 14, borderRadius: 4, border: `1.5px solid ${COLORS.line}`, background: COLORS.parchment, color: COLORS.charcoal, resize: "vertical", boxSizing: "border-box", lineHeight: 1.7 }} />
          <div style={{ marginTop: 12 }}><Button onClick={submitUnmodCaucus} disabled={!caucusAnswer.trim()}><Radio size={14} /> {t.submitToFloor}</Button></div>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error}</div>}
        </div>
      )}

      {phase === "unmodResult" && caucusResult && (
        <div>
          <div style={{ background: "rgba(95,111,82,0.1)", border: `1px solid ${COLORS.sage}`, borderRadius: 4, padding: 14, marginBottom: 12 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.sage, textTransform: "uppercase", marginBottom: 6 }}>{t.caucusFeedback}</div>
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, fontStyle: "italic", margin: 0 }}>{caucusResult.floorReaction}</p>
          </div>
          <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 14, marginBottom: 18 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: COLORS.gold, textTransform: "uppercase", marginBottom: 6 }}>{t.caucusTip}</div>
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, margin: 0 }}>{caucusResult.tip}</p>
          </div>
          <Button onClick={() => setPhase("task")}>{t.moveToDraft} <ChevronRight size={14} /></Button>
        </div>
      )}

      {phase === "task" && content && (
        <div>
          <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 16, marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: COLORS.gold }}><Flag size={13} /> {t.yourRole}: {content.role}</div>
            {roleBgToShow && <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: 12.5, color: COLORS.charcoal, opacity: 0.8, marginBottom: 8, fontStyle: "italic" }}>{roleBgToShow}</div>}
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, lineHeight: 1.7, margin: "0 0 8px" }}>{content.intro}</p>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: COLORS.seal, textTransform: "uppercase", marginBottom: 4 }}>{t.task}</div>
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14, color: COLORS.charcoal, fontWeight: 600, margin: 0 }}>{step.type === "full" ? `${chosenIssue.title} — ${chosenIssue.summary} (${chosenIssue.tension})` : content.task}</p>
          </div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", color: COLORS.ink, opacity: 0.7, marginBottom: 8 }}>{t.yourAnswer}</div>
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} style={{ width: "100%", minHeight: 180, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13.5, padding: 16, borderRadius: 4, border: `1.5px solid ${COLORS.line}`, background: COLORS.parchment, color: COLORS.charcoal, resize: "vertical", boxSizing: "border-box", lineHeight: 1.7 }} />
          <div style={{ marginTop: 14 }}><Button onClick={submitAnswer} disabled={!answer.trim()}><Radio size={14} /> {t.submitAnswer}</Button></div>
          {error && <div style={{ marginTop: 12, color: COLORS.seal, fontFamily: "'Source Serif 4', serif", fontSize: 13.5 }}>{error}</div>}
        </div>
      )}

      {phase === "grading" && <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ink, fontFamily: "'Source Serif 4', serif" }}><Loader2 size={16} className="spin" /> {t.grading}</div>}

      {phase === "result" && feedback && (
        <div>
          <div style={{ background: COLORS.ink, color: COLORS.parchment, borderRadius: 4, padding: 18, marginBottom: 20 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 1, color: COLORS.gold, textTransform: "uppercase", marginBottom: 8 }}>{t.inCharacter} · {feedback.score}/100</div>
            <p style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14.5, lineHeight: 1.7, margin: 0, fontStyle: "italic" }}>{feedback.opponentResponse}</p>
          </div>
          <div style={{ background: "rgba(169,130,47,0.08)", border: `1px solid ${COLORS.gold}`, borderRadius: 4, padding: 16, marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: COLORS.gold, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", marginBottom: 10 }}><Languages size={14} /> {t.correctionLab}</div>
            <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: COLORS.charcoal, lineHeight: 1.8, background: COLORS.parchment, padding: 12, borderRadius: 3, border: `1px dashed ${COLORS.line}`, whiteSpace: "pre-wrap" }}>{feedback.correctedText}</p>
            <ul style={{ margin: "10px 0 0", paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 13, color: COLORS.charcoal, lineHeight: 1.7 }}>{feedback.fixNotes.map((f, i) => <li key={i}>{f}</li>)}</ul>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 16 }}>
            <div style={{ background: "rgba(95,111,82,0.1)", border: `1px solid ${COLORS.sage}`, borderRadius: 4, padding: 14 }}><div style={{ display: "flex", alignItems: "center", gap: 6, color: COLORS.sage, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", marginBottom: 8 }}><CheckCircle2 size={14} /> {t.strengths}</div><ul style={{ margin: 0, paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7 }}>{feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
            <div style={{ background: "rgba(140,47,43,0.06)", border: `1px solid ${COLORS.seal}`, borderRadius: 4, padding: 14 }}><div style={{ display: "flex", alignItems: "center", gap: 6, color: COLORS.seal, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", marginBottom: 8 }}><AlertCircle size={14} /> {t.improve}</div><ul style={{ margin: 0, paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7 }}>{feedback.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
          </div>
          <div style={{ background: COLORS.parchmentDark, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 14, marginBottom: 20 }}><div style={{ display: "flex", alignItems: "center", gap: 6, color: COLORS.ink, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, textTransform: "uppercase", marginBottom: 8 }}><Info size={14} /> {t.langNotes}</div><ul style={{ margin: 0, paddingLeft: 18, fontFamily: "'Source Serif 4', serif", fontSize: 13.5, color: COLORS.charcoal, lineHeight: 1.7 }}>{feedback.languageNotes.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
          <Button variant="ink" onClick={nav.back}>{t.continueBtn} <ChevronRight size={14} /></Button>
        </div>
      )}
    </div>
  );
}

/* ---------- Root ---------- */
export default function DiplomaticAcademy() {
  const [lang, setLang] = useState("en");
  const [stack, setStack] = useState([{ view: "dashboard" }]);
  const [progress, setProgress] = useState({});
  const [englishProgress, setEnglishProgress] = useState({});
  const [ready, setReady] = useState(false);
  const [level, setLevel] = useState("beginner");
  const [saveError, setSaveError] = useState(null);
  const t = STRINGS[lang];
  const current = stack[stack.length - 1];

  useEffect(() => {
    (async () => {
      const loaded = {};
      for (const c of ACTIVE_COUNCILS) {
        try { const r = await storageGet(`progress:${c.id}`); if (r) loaded[c.id] = JSON.parse(r.value); } catch (e) { /* no saved progress yet for this council — expected on first visit */ }
      }
      setProgress(loaded);
      try { const r = await storageGet("englishLabProgress"); if (r) setEnglishProgress(JSON.parse(r.value)); } catch (e) { /* no saved progress yet — expected on first visit */ }
      setReady(true);
    })();
  }, []);

  const saveLevelProgress = useCallback(async (councilId, lvl, value) => {
    setProgress((prev) => {
      const next = { ...prev, [councilId]: { ...(prev[councilId] || {}), [lvl]: value } };
      storageSet(`progress:${councilId}`, JSON.stringify(next[councilId])).catch((e) => { console.error(e); setSaveError(lang === "id" ? "Progres tidak tersimpan — cek koneksi lalu ulangi langkah ini." : "Progress failed to save — check your connection and redo this step."); });
      return next;
    });
  }, [lang]);

  const saveEnglishStage = useCallback((lvl, skillId, score, total) => {
    setEnglishProgress((prev) => {
      const lp = prev[lvl] || { completedStages: [], scores: {}, finalTest: null };
      const completedStages = lp.completedStages.includes(skillId) ? lp.completedStages : [...lp.completedStages, skillId];
      const next = { ...prev, [lvl]: { ...lp, completedStages, scores: { ...lp.scores, [skillId]: score } } };
      storageSet("englishLabProgress", JSON.stringify(next)).catch((e) => { console.error(e); setSaveError(lang === "id" ? "Progres tidak tersimpan — cek koneksi lalu ulangi langkah ini." : "Progress failed to save — check your connection and redo this step."); });
      return next;
    });
  }, [lang]);

  const saveEnglishFinal = useCallback((lvl, pct, breakdown) => {
    setEnglishProgress((prev) => {
      const lp = prev[lvl] || { completedStages: [], scores: {}, finalTest: null };
      const next = { ...prev, [lvl]: { ...lp, finalTest: { pct, breakdown } } };
      storageSet("englishLabProgress", JSON.stringify(next)).catch((e) => { console.error(e); setSaveError(lang === "id" ? "Progres tidak tersimpan — cek koneksi lalu ulangi tes ini." : "Progress failed to save — check your connection and redo this test."); });
      return next;
    });
  }, [lang]);

  const push = (entry) => setStack((s) => [...s, entry]);
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const dash = () => setStack([{ view: "dashboard" }]);
  const nav = { back, dash, canBack: stack.length > 1 };

  return (
    <div style={{ minHeight: "100vh", background: COLORS.parchment, padding: "36px 20px", position: "relative" }}>
      <style>{FONTS}{`.spin { animation: spin 1s linear infinite; } @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } * { box-sizing: border-box; } button:focus-visible, textarea:focus-visible { outline: 2px solid ${COLORS.gold}; outline-offset: 2px; }`}</style>
      <LangToggle lang={lang} setLang={setLang} />
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        {saveError && (
          <div style={{ background: COLORS.seal, color: "#fff", borderRadius: 4, padding: "10px 14px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}><AlertCircle size={15} /> {saveError}</span>
            <button onClick={() => setSaveError(null)} style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", display: "flex" }}><X size={16} /></button>
          </div>
        )}
        {!ready ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: COLORS.ink, fontFamily: "'Source Serif 4', serif" }}><Loader2 size={16} className="spin" /> {t.openingFile}</div>
        ) : current.view === "dashboard" ? (
          <Dashboard t={t} lang={lang} progress={progress} onOpenCouncil={(c) => push({ view: "councilAbout", council: c })} onOpenTutorial={() => push({ view: "tutorial" })} onOpenAbout={() => push({ view: "aboutUN" })} onOpenManual={() => push({ view: "fieldManual" })} onOpenEnglish={() => push({ view: "englishHome" })} />
        ) : current.view === "tutorial" ? (
          <Tutorial t={t} lang={lang} nav={nav} />
        ) : current.view === "aboutUN" ? (
          <AboutUN t={t} lang={lang} nav={nav} />
        ) : current.view === "fieldManual" ? (
          <FieldManual t={t} lang={lang} nav={nav} />
        ) : current.view === "englishHome" ? (
          <EnglishHome t={t} lang={lang} progress={englishProgress} nav={nav} onOpenStage={(lvl, skill) => push({ view: "englishStage", level: lvl, skill, topic: ENGLISH_TOPICS[lvl][skill.id % ENGLISH_TOPICS[lvl].length] })} onOpenFinal={(lvl) => push({ view: "englishFinal", level: lvl })} />
        ) : current.view === "englishStage" ? (
          <EnglishStagePlayer t={t} lang={lang} level={current.level} skill={current.skill} topic={current.topic} nav={nav} onComplete={(skillId, score, total) => saveEnglishStage(current.level, skillId, score, total)} />
        ) : current.view === "englishFinal" ? (
          <EnglishFinalTestPlayer t={t} lang={lang} level={current.level} nav={nav} onComplete={(pct, breakdown) => saveEnglishFinal(current.level, pct, breakdown)} />
        ) : current.view === "councilAbout" ? (
          <CouncilAbout t={t} lang={lang} council={current.council} nav={nav} onStart={() => push({ view: "curriculum", council: current.council })} />
        ) : current.view === "curriculum" ? (
          <Curriculum t={t} lang={lang} council={current.council} level={level} setLevel={setLevel} progress={progress} nav={nav} onOpenStep={(step) => push({ view: "step", council: current.council, level, step })} />
        ) : current.view === "step" ? (
          <StepPlayer t={t} lang={lang} council={current.council} level={current.level} step={current.step} progress={progress} nav={nav} onComplete={(value) => saveLevelProgress(current.council.id, current.level, value)} />
        ) : null}
      </div>
    </div>
  );
}
