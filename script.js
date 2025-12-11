let currentQuestion = 0;
let timeLeft = 70 * 60; // 70 minutes
let timerInterval;
let answers = {};
let studentData = {};
let examStarted = false;

const sections = {
    bunpou: {
        start: 0,
        end: 24,
        max: 25
    },
    goi: {
        start: 25,
        end: 49,
        max: 25
    },
    kanji: {
        start: 50,
        end: 64,
        max: 15
    },
    dokkai: {
        start: 65,
        end: 79,
        max: 15
    }
};

// ================== Anti‑cheat ==================
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('selectstart', e => e.preventDefault());
document.addEventListener('dragstart', e => e.preventDefault());
document.addEventListener('keydown', e => {
    if (e.ctrlKey && (e.key === 'c' || e.key === 'a' || e.key === 'u' || e.key === 's')) {
        e.preventDefault();
    }
    if (e.key === 'F12') e.preventDefault();
});

// Tab / window blur (anggap sebagai “screenshot/tab out”)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && examStarted) {
        showWarning('Tab disembunyikan! Kembali ke tab ujian.');
    }
});

// ================== Start Exam ==================
function startExam() {
    const id = document.getElementById('studentId').value.trim();
    const name = document.getElementById('studentName').value.trim();

    if (!id || !name) {
        alert('Masukkan NIM dan Nama lengkap!');
        return;
    }

    studentData = {
        id,
        name,
        startTime: new Date().toISOString(),
        penalty: 0 // inisialisasi penalti
    };

    document.getElementById('welcomeScreen').classList.remove('active');
    document.getElementById('welcomeScreen').classList.add('hidden');
    document.getElementById('examScreen').classList.remove('hidden');
    document.getElementById('examScreen').classList.add('active');

    examStarted = true;
    startTimer();
    loadQuestion(0);

    // Request fullscreen (jika gagal, abaikan)
    if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
    }
}

// ================== Timer ==================
function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        document.getElementById('timer').textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (timeLeft <= 0) {
            submitExam();
        }

        // 5 min warning
        if (timeLeft === 5 * 60) {
            showWarning('⏰ 5 menit tersisa!');
        }
    }, 1000);
}

// ================== Soal & Navigasi ==================
function loadQuestion(index) {
    currentQuestion = index;
    const q = questions[index];

    document.getElementById('questionNum').textContent = index + 1;
    document.getElementById('questionText').innerHTML = q.question;

    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';

    q.options.forEach((option, i) => {
        const div = document.createElement('div');
        div.className = 'option';
        div.innerHTML = option;
        div.onclick = () => selectOption(i);
        optionsDiv.appendChild(div);
    });

    // Load jawaban sebelumnya
    if (answers[index] !== undefined) {
        const optEls = document.querySelectorAll('.option');
        if (optEls[answers[index]]) {
            optEls[answers[index]].classList.add('selected');
        }
    }

    updateNavigation();
    updateLiveScore();
}

function selectOption(index) {
    const options = document.querySelectorAll('.option');
    options.forEach(opt => opt.classList.remove('selected'));
    options[index].classList.add('selected');
    answers[currentQuestion] = index;
    updateLiveScore();
}

function updateNavigation() {
    document.getElementById('prevBtn').disabled = currentQuestion === 0;
    document.getElementById('nextBtn').style.display = 'inline-block';
    document.getElementById('submitBtn').classList.add('hidden');

    if (currentQuestion === questions.length - 1) {
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('submitBtn').classList.remove('hidden');
    }
}

function prevQuestion() {
    if (currentQuestion > 0) {
        loadQuestion(currentQuestion - 1);
    }
}

function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        loadQuestion(currentQuestion + 1);
    }
}

// ================== Skor Live ==================
function updateLiveScore() {
    let score = 0;
    Object.keys(answers).forEach(qIndex => {
        if (answers[qIndex] === questions[qIndex].correct) {
            score++;
        }
    });
    document.getElementById('liveScore').textContent = score;
    updateSectionScores();
}

function updateSectionScores() {
    const scores = {
        bunpou: 0,
        goi: 0,
        kanji: 0,
        dokkai: 0
    };

    Object.keys(answers).forEach(qIndex => {
        const q = parseInt(qIndex, 10);
        if (answers[qIndex] === questions[qIndex].correct) {
            if (q <= 24) scores.bunpou++;
            else if (q <= 49) scores.goi++;
            else if (q <= 64) scores.kanji++;
            else scores.dokkai++;
        }
    });

    document.getElementById('bunpouScore').textContent = scores.bunpou;
    document.getElementById('goiScore').textContent = scores.goi;
    document.getElementById('kanjiScore').textContent = scores.kanji;
    document.getElementById('dokkaiScore').textContent = scores.dokkai;
}

// ================== Submit & Hasil ==================
function submitExam() {
    clearInterval(timerInterval);

    // hitung benar
    let totalCorrect = 0;
    Object.keys(answers).forEach(qIndex => {
        if (answers[qIndex] === questions[qIndex].correct) {
            totalCorrect++;
        }
    });

    const rawScore = (totalCorrect / questions.length) * 100;
    const sectionScores = calculateSectionScores();

    // pastikan penalty sudah angka
    if (typeof studentData.penalty !== 'number') {
        studentData.penalty = 0;
    }
    const penalty = studentData.penalty;
    const finalScore = Math.max(0, rawScore - penalty); // 10% per pelanggaran

    studentData.finalScore = finalScore;
    studentData.rawScore = rawScore;
    studentData.totalCorrect = totalCorrect;
    studentData.sectionScores = sectionScores;
    studentData.endTime = new Date().toISOString();

    showResults(finalScore, sectionScores, totalCorrect, penalty);
    saveToDatabase(studentData);
}

function calculateSectionScores() {
    const scores = {
        bunpou: 0,
        goi: 0,
        kanji: 0,
        dokkai: 0
    };

    Object.keys(answers).forEach(qIndex => {
        const q = parseInt(qIndex, 10);
        if (answers[qIndex] === questions[qIndex].correct) {
            if (q <= 24) scores.bunpou++;
            else if (q <= 49) scores.goi++;
            else if (q <= 64) scores.kanji++;
            else scores.dokkai++;
        }
    });

    return scores;
}

function showResults(finalScore, sectionScores, totalCorrect, penalty) {
    document.getElementById('examScreen').classList.remove('active');
    document.getElementById('examScreen').classList.add('hidden');
    document.getElementById('resultScreen').classList.remove('hidden');
    document.getElementById('resultScreen').classList.add('active');

    document.getElementById('finalScore').textContent = finalScore.toFixed(1) + '%';
    document.getElementById('finalBunpou').textContent = `${sectionScores.bunpou}/25`;
    document.getElementById('finalGoi').textContent = `${sectionScores.goi}/25`;
    document.getElementById('finalKanji').textContent = `${sectionScores.kanji}/15`;
    document.getElementById('finalDokkai').textContent = `${sectionScores.dokkai}/15`;

    const gradeEl = document.getElementById('grade');
    const statusEl = document.getElementById('status');
    const titleEl = document.getElementById('resultTitle');

    const lulus = finalScore >= 70;

    if (lulus) {
        gradeEl.textContent = '🎉 LULUS';
        gradeEl.className = 'grade pass';
        statusEl.textContent =
            `Selamat! Anda lulus ujian kenaikan N5. Penalti: ${penalty}%`;
        titleEl.textContent = '🎊 SELAMAT LULUS!';
    } else {
        gradeEl.textContent = '📚 BELUM LULUS';
        gradeEl.className = 'grade fail';
        statusEl.textContent =
            `Perlu remedial. Skor Anda: ${totalCorrect}/${questions.length} soal benar. ` +
            `Target minimal ≈ 70% (${Math.ceil(questions.length * 0.7)} soal). Penalti: ${penalty}%`;
        titleEl.textContent = 'Hasil Ujian';
    }
}

// ================== Simpan ke Database ==================
function saveToDatabase(data) {
    fetch('server.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    }).catch(err => console.error('Database error:', err));
}

// ================== Overlay Peringatan ==================
function showWarning(message) {
    document.getElementById('warningText').textContent = message;
    document.getElementById('antiCheatOverlay').classList.remove('hidden');
}

function closeWarning() {
    console.log('closeWarning dipanggil'); // DEBUG

    const overlay = document.getElementById('antiCheatOverlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }

    if (!studentData || typeof studentData !== 'object') {
        studentData = {};
    }
    if (typeof studentData.penalty !== 'number') {
        studentData.penalty = 0;
    }
    studentData.penalty += 10;

    if (window.focus) {
        window.focus();
    }
}