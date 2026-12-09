<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Privacy-first security guidance to help you understand digital risks and take your next step with confidence.">
  <title>SecureCheck — Your digital security, all in one place</title>
  <link rel="stylesheet" href="/assets/css/site.css">
</head>
<body>
<?php
$homeMarkup = file_get_contents(__DIR__ . '/home.php');
if ($homeMarkup === false) {
    throw new RuntimeException('The SecureCheck homepage could not be loaded.');
}
$homeMarkup = preg_replace('/©(?:\s*<!--\s*-->\s*)?\s*\d{4}(?:\s*<!--\s*-->\s*)?\s*SecureCheck/', '© ' . date('Y') . ' SecureCheck', $homeMarkup, 1);
echo $homeMarkup;
?>
<script src="/assets/js/app.js" defer></script>
</body>
</html>
