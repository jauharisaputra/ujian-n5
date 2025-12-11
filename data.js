const questions = [
    // 文法 (0-24)
    {
        question: "ワヒュ先生：（　　　）にだれか、いますね。<br>ファリド：ええ。あのたてものの前にいますね。",
        options: ["そちら", "あれ", "こちら", "あそこ"],
        correct: 0,
        section: "bunpou"
    },
    {
        question: "この中で（　　　）しゃしんが、いちばんすきですか。",
        options: ["どの", "だれ", "どちら", "いくつ"],
        correct: 0,
        section: "bunpou"
    },
    // Tambahkan soal dari Excel file sesuai urutan
    // ... total 80 soal
];

// Generate dummy questions untuk testing (hapus setelah import real data)
for (let i = questions.length; i < 80; i++) {
    questions.push({
        question: `Soal ${i+1} (Placeholder)`,
        options: ["A. Jawaban 1", "B. Jawaban 2", "C. Jawaban 3", "D. Jawaban 4"],
        correct: 0,
        section: "bunpou"
    });
}