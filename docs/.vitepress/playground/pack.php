<?php

declare(strict_types=1);

// Build only the in-browser filesystem. The local Composer installation stays intact.
$files = [];
foreach (['src' => '../../../src', 'vendor' => 'vendor'] as $target => $directory) {
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        $path = $target.'/'.str_replace('\\', '/', $iterator->getSubPathname());
        $key = '/app/'.$path;

        if ($file->getFilename() === 'LICENSE' || $path === 'vendor/symfony/translation/Resources/data/parents.json') {
            $files[$key] = file_get_contents($file->getPathname());
            continue;
        }

        // Framework, analysis and CLI integrations have no runtime in the playground.
        if ($file->getExtension() !== 'php'
            || preg_match('~^(src/(Laravel|PHPStan)|vendor/nesbot/carbon/src/Carbon/(Cli|Laravel|PHPStan)|vendor/carbonphp/carbon-doctrine-types)/~', $path)) {
            continue;
        }

        $files[$key] = $target === 'vendor'
            ? php_strip_whitespace($file->getPathname())
            : file_get_contents($file->getPathname());
    }
}

$files['/app/LICENSE'] = file_get_contents('../../../LICENSE');
$files['/app/PHP-WASM-LICENSE'] = file_get_contents($argv[1]);
$files['/app/FZSTD-LICENSE'] = file_get_contents($argv[2]);
ksort($files);
echo json_encode($files, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
