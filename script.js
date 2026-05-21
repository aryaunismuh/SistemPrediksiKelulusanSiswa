/* ============================================================
   script.js — Simulasi Decision Tree Prediksi Kelulusan Siswa
   MID TEST Kecerdasan Buatan
   ============================================================ */

// ── Update badge nilai pada slider ──────────────────────────
function updateBadge(id, value) {
  document.getElementById('badge-' + id).textContent = value;
}

// ── Klasifikasi nilai ke label teks ─────────────────────────
function labelNilai(nilai) {
  if (nilai >= 85) return 'Sangat Baik';
  if (nilai >= 75) return 'Baik';
  if (nilai >= 60) return 'Cukup';
  if (nilai >= 50) return 'Kurang';
  return 'Sangat Kurang';
}

// ── Warna progress bar per atribut ──────────────────────────
const COLORS = {
  tugas : '#1a56db',
  ujian : '#e02424',
  hadir : '#0e9f6e',
  aktif : '#f59e0b'
};

// ============================================================
//   INTI: Algoritma Decision Tree Manual
// ============================================================
/**
 * Menjalankan Decision Tree sederhana berbasis aturan (rule-based)
 * yang mensimulasikan pohon keputusan dengan 3 internal node.
 *
 * Struktur pohon:
 *   Node 1 (Root) : Nilai Ujian ≥ 60?
 *     → YA  → Node 2 : Nilai Tugas ≥ 60?
 *               → YA  → Node 3 : Kehadiran ≥ 75?
 *                         → YA  → LULUS
 *                         → TIDAK → REMEDIAL
 *               → TIDAK → REMEDIAL
 *     → TIDAK → TIDAK LULUS
 *
 * @param {number} tugas   - Nilai tugas (0–100)
 * @param {number} ujian   - Nilai ujian (0–100)
 * @param {number} hadir   - Kehadiran % (0–100)
 * @param {number} aktif   - Nilai keaktifan (0–100)
 * @returns {{ hasil: string, kelas: string, langkah: Array }}
 */
function decisionTree(tugas, ujian, hadir, aktif) {
  const langkah = [];

  // ── Hitung Skor Komposit (weighted average) ──────────────
  const bobotTugas = 0.25;
  const bobotUjian = 0.40;
  const bobotHadir = 0.20;
  const bobotAktif = 0.15;

  const kontribTugas = tugas * bobotTugas;
  const kontribUjian = ujian * bobotUjian;
  const kontribHadir = hadir * bobotHadir;
  const kontribAktif = aktif * bobotAktif;
  const skorKomposit = kontribTugas + kontribUjian + kontribHadir + kontribAktif;

  langkah.push({
    no     : 1,
    judul  : 'Hitung Skor Komposit (Weighted Score)',
    detail :
      `Rumus: (Tugas × 0.25) + (Ujian × 0.40) + (Kehadiran × 0.20) + (Keaktifan × 0.15)<br>` +
      `= (${tugas} × 0.25) + (${ujian} × 0.40) + (${hadir} × 0.20) + (${aktif} × 0.15)<br>` +
      `= ${kontribTugas.toFixed(2)} + ${kontribUjian.toFixed(2)} + ${kontribHadir.toFixed(2)} + ${kontribAktif.toFixed(2)}<br>` +
      `= <strong>${skorKomposit.toFixed(2)}</strong>`,
    tipe : 'info'
  });

  // ── Node 1 (Root): Nilai Ujian ≥ 60? ─────────────────────
  const node1 = ujian >= 60;
  langkah.push({
    no     : 2,
    judul  : 'Node 1 (Root) — Cek Nilai Ujian ≥ 60?',
    detail :
      `Nilai Ujian = <strong>${ujian}</strong> → ${ujian} ≥ 60? ` +
      `<span class="badge ${node1 ? 'bg-success' : 'bg-danger'} ms-1">` +
      `${node1 ? '✅ YA → lanjut ke Node 2' : '❌ TIDAK → Pohon berhenti'}</span>`,
    tipe : node1 ? 'yes' : 'no'
  });

  if (!node1) {
    langkah.push({
      no     : 3,
      judul  : 'Keputusan Akhir (Leaf Node)',
      detail : `Nilai ujian di bawah batas minimum (${ujian} < 60). Siswa <strong>tidak memenuhi syarat kelulusan</strong>.`,
      tipe   : 'final'
    });
    return { hasil: 'Tidak Lulus', kelas: 'gagal', langkah, skorKomposit };
  }

  // ── Node 2: Nilai Tugas ≥ 60? ─────────────────────────────
  const node2 = tugas >= 60;
  langkah.push({
    no     : 3,
    judul  : 'Node 2 — Cek Nilai Tugas ≥ 60?',
    detail :
      `Nilai Tugas = <strong>${tugas}</strong> → ${tugas} ≥ 60? ` +
      `<span class="badge ${node2 ? 'bg-success' : 'bg-warning text-dark'} ms-1">` +
      `${node2 ? '✅ YA → lanjut ke Node 3' : '⚠️ TIDAK → Pohon berhenti'}</span>`,
    tipe : node2 ? 'yes' : 'no'
  });

  if (!node2) {
    langkah.push({
      no     : 4,
      judul  : 'Keputusan Akhir (Leaf Node)',
      detail : `Nilai tugas di bawah batas (${tugas} < 60). Siswa perlu <strong>remedial tugas</strong> agar dapat lulus.`,
      tipe   : 'final'
    });
    return { hasil: 'Remedial', kelas: 'remedial', langkah, skorKomposit };
  }

  // ── Node 3: Kehadiran ≥ 75? ───────────────────────────────
  const node3 = hadir >= 75;
  langkah.push({
    no     : 4,
    judul  : 'Node 3 — Cek Kehadiran ≥ 75%?',
    detail :
      `Kehadiran = <strong>${hadir}%</strong> → ${hadir} ≥ 75? ` +
      `<span class="badge ${node3 ? 'bg-success' : 'bg-warning text-dark'} ms-1">` +
      `${node3 ? '✅ YA → Leaf Node LULUS' : '⚠️ TIDAK → Leaf Node REMEDIAL'}</span>`,
    tipe : node3 ? 'yes' : 'no'
  });

  // ── Bonus: cek keaktifan untuk skor tambahan ─────────────
  const bonusAktif = aktif >= 70;

  if (node3) {
    langkah.push({
      no     : 5,
      judul  : 'Bonus — Cek Keaktifan ≥ 70?',
      detail :
        `Keaktifan = <strong>${aktif}</strong> → ${aktif} ≥ 70? ` +
        `<span class="badge ${bonusAktif ? 'bg-success' : 'bg-secondary'} ms-1">` +
        `${bonusAktif ? '✅ YA → Kategori Lulus Dengan Pujian' : '⚪ TIDAK → Kategori Lulus Biasa'}</span>`,
      tipe : bonusAktif ? 'yes' : 'info'
    });

    const hasilFinal = bonusAktif ? 'Lulus Dengan Pujian' : 'Lulus';
    langkah.push({
      no     : 6,
      judul  : 'Keputusan Akhir (Leaf Node)',
      detail : `Semua kondisi utama terpenuhi. Skor komposit: <strong>${skorKomposit.toFixed(2)}</strong>. Siswa dinyatakan <strong>${hasilFinal}</strong>.`,
      tipe   : 'final'
    });
    return { hasil: hasilFinal, kelas: 'lulus', langkah, skorKomposit };
  } else {
    langkah.push({
      no     : 5,
      judul  : 'Keputusan Akhir (Leaf Node)',
      detail : `Kehadiran di bawah batas (${hadir}% < 75%). Meskipun nilai tugas & ujian cukup, siswa perlu <strong>remedial kehadiran</strong>.`,
      tipe   : 'final'
    });
    return { hasil: 'Remedial', kelas: 'remedial', langkah, skorKomposit };
  }
}

// ============================================================
//   RENDER: tampilkan hasil prediksi ke halaman
// ============================================================
function prosesPrediksi() {
  const tugas = parseInt(document.getElementById('tugasRange').value);
  const ujian = parseInt(document.getElementById('ujianRange').value);
  const hadir = parseInt(document.getElementById('hadirRange').value);
  const aktif = parseInt(document.getElementById('aktifRange').value);

  const { hasil, kelas, langkah, skorKomposit } = decisionTree(tugas, ujian, hadir, aktif);

  // Sembunyikan placeholder
  document.getElementById('placeholder').classList.add('d-none');

  // ── Render: Kotak Hasil Prediksi ─────────────────────────
  const resultBox   = document.getElementById('resultBox');
  const resultIcon  = document.getElementById('resultIcon');
  const resultTitle = document.getElementById('resultTitle');
  const resultDesc  = document.getElementById('resultDesc');

  resultBox.className = 'card border-0 shadow mb-4 ' + kelas;

  const icons = {
    lulus    : '🎓',
    remedial : '📋',
    gagal    : '❌'
  };

  const descs = {
    lulus    : `Selamat! Skor komposit <strong>${skorKomposit.toFixed(2)}</strong>. Siswa memenuhi semua kriteria kelulusan.`,
    remedial : `Skor komposit <strong>${skorKomposit.toFixed(2)}</strong>. Siswa perlu mengikuti program remedial sebelum dinyatakan lulus.`,
    gagal    : `Skor komposit <strong>${skorKomposit.toFixed(2)}</strong>. Siswa belum memenuhi syarat minimum kelulusan.`
  };

  resultIcon.textContent  = icons[kelas] || '❓';
  resultTitle.textContent = hasil;
  resultDesc.innerHTML    = descs[kelas] || '';
  resultBox.classList.remove('d-none');

  // ── Render: Skor Per Atribut ──────────────────────────────
  const scoreDetails = document.getElementById('scoreDetails');
  scoreDetails.innerHTML = renderScoreBar('Nilai Tugas',  tugas, COLORS.tugas) +
                           renderScoreBar('Nilai Ujian',  ujian, COLORS.ujian) +
                           renderScoreBar('Kehadiran',    hadir, COLORS.hadir) +
                           renderScoreBar('Keaktifan',    aktif, COLORS.aktif);
  document.getElementById('scoreBox').classList.remove('d-none');

  // ── Render: Langkah-Langkah Decision Tree ────────────────
  const stepsContent = document.getElementById('stepsContent');
  stepsContent.innerHTML = langkah.map(l => `
    <div class="step-block step-${l.tipe}">
      <div class="step-num">${l.no}</div>
      <div class="step-body">
        <strong>${l.judul}</strong><br>
        <small>${l.detail}</small>
      </div>
    </div>
  `).join('');
  document.getElementById('stepsBox').classList.remove('d-none');

  // Scroll ke hasil
  document.getElementById('resultBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Helper: render satu baris progress bar ──────────────────
function renderScoreBar(label, nilai, color) {
  return `
    <div class="score-row">
      <div class="score-label">${label}</div>
      <div class="score-bar-wrap">
        <div class="score-bar" style="width:0%; background:${color}"
             data-width="${nilai}%"></div>
      </div>
      <div class="score-value" style="color:${color}">${nilai}</div>
    </div>
  `;
}

// ── Animasikan progress bar setelah DOM update ───────────────
document.addEventListener('DOMContentLoaded', () => {
  // Observer untuk animasi bar saat muncul
  const observer = new MutationObserver(() => {
    document.querySelectorAll('.score-bar[data-width]').forEach(bar => {
      requestAnimationFrame(() => {
        bar.style.width = bar.dataset.width;
      });
    });
  });
  observer.observe(document.getElementById('scoreDetails'), { childList: true, subtree: true });

  // Navbar active-link highlight saat scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 80) current = s.getAttribute('id');
    });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  });
});
