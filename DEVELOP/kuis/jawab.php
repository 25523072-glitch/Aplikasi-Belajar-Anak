<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/../config/activity.php';
guard('anak');
checkPost();
submitAnswer('kuis');
go('kuis/soal.php?umpan=' . count($_SESSION['kuis']['answers']));
