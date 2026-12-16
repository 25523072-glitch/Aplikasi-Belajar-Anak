<?php
require __DIR__ . '/../config/bootstrap.php';
checkPost();
$_SESSION = [];
session_regenerate_id(true);
go();
