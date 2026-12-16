<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/../config/activity.php';
guard('anak');
checkPost();
go('skor/hasil.php?id=' . finishActivity('kuis'));
