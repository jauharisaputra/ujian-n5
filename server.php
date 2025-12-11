<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $pdo = new PDO('mysql:host=localhost;dbname=ujian_n5', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $stmt = $pdo->prepare("
        INSERT INTO results (student_id, student_name, total_score, total_correct, 
                           bunpou, goi, kanji, dokkai, start_time, end_time, penalty)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $stmt->execute([
        $input['id'],
        $input['name'],
        $input['finalScore'],
        $input['totalCorrect'],
        $input['sectionScores']['bunpou'],
        $input['sectionScores']['goi'],
        $input['sectionScores']['kanji'],
        $input['sectionScores']['dokkai'],
        $input['startTime'],
        $input['endTime'],
        $input['penalty']
    ]);
    
    echo json_encode(['status' => 'success']);
}
?>
