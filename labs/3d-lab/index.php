<?php
// Language Logic
$lang = isset($_GET['lang']) ? $_GET['lang'] : 'th';
$valid_langs = ['th', 'en', 'cn'];
if (!in_array($lang, $valid_langs)) {
    $lang = 'th';
}

// Load Content
include "content/$lang/home.php";

?>
<!DOCTYPE html>
<html lang="<?php echo $lang; ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $content['title']; ?> - Modern Physics</title>
    <link rel="stylesheet" href="css/n8n.css">
    <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body>

    <header>
        <div class="lang-switcher">
            <a href="?lang=th" class="lang-btn <?php echo $lang == 'th' ? 'active' : ''; ?>">TH</a>
            <a href="?lang=en" class="lang-btn <?php echo $lang == 'en' ? 'active' : ''; ?>">EN</a>
            <a href="?lang=cn" class="lang-btn <?php echo $lang == 'cn' ? 'active' : ''; ?>">CN</a>
        </div>
        
        <div class="container">
            <h1><?php echo $content['title']; ?></h1>
            <p><?php echo $content['subtitle']; ?></p>
        </div>
    </header>

    <div class="container">
        <div class="section-header">
            <h2><?php echo $content['modules_title']; ?></h2>
        </div>

        <div class="grid">
            <?php foreach ($content['modules'] as $module): ?>
            <a href="<?php echo $module['link']; ?>" class="card">
                <?php if (!empty($module['image'])): ?>
                <div class="card-image-wrapper">
                    <?php if (isset($module['tag'])): ?>
                        <span class="badge <?php echo strtolower($module['tag']); ?>"><?php echo $module['tag']; ?></span>
                    <?php endif; ?>
                    <img src="<?php echo $module['image']; ?>" alt="<?php echo $module['title']; ?>" class="card-image" onerror="this.style.display='none'; this.parentElement.nextElementSibling.style.display='flex';">
                </div>
                <?php endif; ?>
                
                <div class="card-body">
                    <div class="card-icon" <?php echo !empty($module['image']) ? 'style="display:none;"' : ''; ?>>
                        <?php echo $module['icon']; ?>
                    </div>
                    <h3 class="card-title"><?php echo $module['title']; ?></h3>
                    <p class="card-desc"><?php echo $module['desc']; ?></p>
                </div>
                <div class="card-footer">
                    Start Experiment <span>→</span>
                </div>
            </a>
            <?php endforeach; ?>
        </div>
    </div>

    <footer>
        <p><?php echo $content['footer']; ?></p>
    </footer>

</body>
</html>
