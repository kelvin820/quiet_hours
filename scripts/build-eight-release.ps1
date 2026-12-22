param([string]$OutputDirectory = '.release/eight-scenes')
$ErrorActionPreference = 'Stop'
$repoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$distRoot = Join-Path $repoRoot 'dist'
$releasePath = [IO.Path]::GetFullPath((Join-Path $repoRoot $OutputDirectory))
if (-not $releasePath.StartsWith($repoRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Release output must remain in this repository.' }

Add-Type -AssemblyName System.Drawing
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$settings = [System.Drawing.Imaging.EncoderParameters]::new(1)
$settings.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [long]86)
$sceneIds = @('midnight','dawn','breakfast','morning','noon','afternoon','sunset','evening')
$originalBytes = 0L
$webBytes = 0L
try {
  foreach ($city in @('paris','taipei')) {
    foreach ($scene in $sceneIds) {
      $sourcePath = Join-Path $distRoot "$city-eight/$scene.png"
      $webPath = Join-Path $distRoot "$city-eight/$scene.jpg"
      $originalBytes += (Get-Item -LiteralPath $sourcePath).Length
      $picture = [System.Drawing.Image]::FromFile($sourcePath)
      try { $picture.Save($webPath, $encoder, $settings) } finally { $picture.Dispose() }
      $webBytes += (Get-Item -LiteralPath $webPath).Length
      $portraitSource = Join-Path $repoRoot "artwork/portrait-eight/$city/$scene.png"
      $portraitFolder = Join-Path $distRoot "$city-eight/portrait"
      New-Item -ItemType Directory -Force -Path $portraitFolder | Out-Null
      $portraitWeb = Join-Path $portraitFolder "$scene.jpg"
      $picture = [System.Drawing.Image]::FromFile($portraitSource)
      try {
        if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "Portrait ratio must be 8:9: $portraitSource" }
        $picture.Save($portraitWeb, $encoder, $settings)
      } finally { $picture.Dispose() }
    }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/shanghai-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "Shanghai art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "shanghai-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/sydney-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "Sydney art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "sydney-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/istanbul-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "Istanbul art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "istanbul-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/venice-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "Venice art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "venice-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/kyoto-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "Kyoto art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "kyoto-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/nyc-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "New York art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "nyc-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot 'artwork/london-eight') -Filter *.png)) {
    $picture = [System.Drawing.Image]::FromFile($source.FullName)
    try {
      if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "London art must be 8:9: $($source.FullName)" }
      $picture.Save((Join-Path $distRoot "london-eight/portrait/$($source.BaseName).jpg"), $encoder, $settings)
    } finally { $picture.Dispose() }
  }
  foreach ($city in @('sf','taipei')) {
    $destinationFolder = if ($city -eq 'sf') { 'sf-eight/portrait' } else { 'taipei-sixteen/portrait' }
    New-Item -ItemType Directory -Force -Path (Join-Path $distRoot $destinationFolder) | Out-Null
    foreach ($source in (Get-ChildItem -LiteralPath (Join-Path $repoRoot "artwork/city-expansion/$city") -Filter *.png)) {
      $picture = [System.Drawing.Image]::FromFile($source.FullName)
      try {
        if ([Math]::Abs($picture.Width / $picture.Height - 8.0/9) -gt .002) { throw "New artwork must be 8:9: $($source.FullName)" }
        $picture.Save((Join-Path $distRoot "$destinationFolder/$($source.BaseName).jpg"), $encoder, $settings)
      } finally { $picture.Dispose() }
    }
  }
  # One sheet of the 88 cats, loaded only when the album is opened.
  $faces = @(& node (Join-Path $PSScriptRoot 'cat-faces.mjs'))
  if ($LASTEXITCODE -ne 0 -or $faces.Count -ne 88) { throw "Expected 88 cats, found $($faces.Count)." }
  $tile = 144
  $sheet = [System.Drawing.Bitmap]::new($tile * 11, $tile * 8)
  $canvas = [System.Drawing.Graphics]::FromImage($sheet)
  try {
    $canvas.InterpolationMode = 'HighQualityBicubic'
    $canvas.PixelOffsetMode = 'HighQuality'
    for ($i = 0; $i -lt $faces.Count; $i++) {
      $part = $faces[$i].Split('|')
      $box = $part[1..4] | ForEach-Object { [double]::Parse($_, [Globalization.CultureInfo]::InvariantCulture) }
      $picture = [System.Drawing.Image]::FromFile((Join-Path $distRoot $part[0]))
      try {
        $side = [Math]::Min($picture.Width, 1.12 * [Math]::Max(($box[2] - $box[0]) * $picture.Width, ($box[3] - $box[1]) * $picture.Height))
        $left = [Math]::Max(0, [Math]::Min($picture.Width - $side, ($box[0] + $box[2]) / 2 * $picture.Width - $side / 2))
        $top = [Math]::Max(0, [Math]::Min($picture.Height - $side, ($box[1] + $box[3]) / 2 * $picture.Height - $side / 2))
        $target = [System.Drawing.Rectangle]::new(($i % 11) * $tile, [Math]::Floor($i / 11) * $tile, $tile, $tile)
        $canvas.DrawImage($picture, $target, [single]$left, [single]$top, [single]$side, [single]$side, [System.Drawing.GraphicsUnit]::Pixel)
      } finally { $picture.Dispose() }
    }
    $sheet.Save((Join-Path $distRoot 'assets/cats.jpg'), $encoder, $settings)
  } finally { $canvas.Dispose(); $sheet.Dispose() }
} finally { $settings.Dispose() }

# The root is the real full-viewport player, not a redirect or a landing page.
$rootHtml = [IO.File]::ReadAllText((Join-Path $distRoot 'two-cities/index.html'), [Text.UTF8Encoding]::new($false))
$rootHtml = [regex]::Replace($rootHtml, '(src|href)="([a-z-]+\.(?:js|css))"', '$1="two-cities/$2"').Replace('data-base="../"','data-base="./"')
$rootHtml = $rootHtml.Replace('href="../','href="').Replace('src="../','src="')
[IO.File]::WriteAllText((Join-Path $distRoot 'index.html'), $rootHtml, [Text.UTF8Encoding]::new($false))

New-Item -ItemType Directory -Force -Path $releasePath | Out-Null
foreach ($folder in @('paris-eight','taipei-eight','two-cities','assets')) { New-Item -ItemType Directory -Force -Path (Join-Path $releasePath $folder) | Out-Null }
Copy-Item -LiteralPath (Join-Path $distRoot 'index.html') -Destination (Join-Path $releasePath 'index.html')
foreach ($city in @('paris','taipei')) {
  New-Item -ItemType Directory -Force -Path (Join-Path $releasePath "$city-eight/portrait") | Out-Null
  foreach ($scene in $sceneIds) { Copy-Item -LiteralPath (Join-Path $distRoot "$city-eight/portrait/$scene.jpg") -Destination (Join-Path $releasePath "$city-eight/portrait/$scene.jpg") }
  foreach ($file in @('index.html','scene-model.js') + ($sceneIds | ForEach-Object { "$_.jpg" })) {
    Copy-Item -LiteralPath (Join-Path $distRoot "$city-eight/$file") -Destination (Join-Path $releasePath "$city-eight/$file")
  }
}
foreach ($file in @('paris.css','paris.js','portrait-art.js')) { Copy-Item -LiteralPath (Join-Path $distRoot "paris-eight/$file") -Destination (Join-Path $releasePath "paris-eight/$file") }
New-Item -ItemType Directory -Force -Path (Join-Path $releasePath 'portrait-gallery') | Out-Null
foreach ($file in @('index.html','gallery.css')) { Copy-Item -LiteralPath (Join-Path $distRoot "portrait-gallery/$file") -Destination (Join-Path $releasePath "portrait-gallery/$file") }
foreach ($file in @('index.html','paired.css','paired-model.js','paired.js','city-catalog.js','city-model.js','day-plan.js','window-label.js','album.js','postcard.js','ambience.js','visit.js','screen-care.js','screen-care.css','weather-now.js')) { Copy-Item -LiteralPath (Join-Path $distRoot "two-cities/$file") -Destination (Join-Path $releasePath "two-cities/$file") }
New-Item -ItemType Directory -Force -Path (Join-Path $releasePath 'assets/music') | Out-Null
foreach ($file in @('manifest.webmanifest','assets/quiet-hours-mark.svg','assets/share-card.jpg','assets/cats.jpg','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable-512.png','assets/music/paris-afternoon-seine.mp3','assets/music/taipei-riverside-dusk.mp3')) { Copy-Item -LiteralPath (Join-Path $distRoot $file) -Destination (Join-Path $releasePath $file) }
foreach ($folder in @('sf-eight','taipei-sixteen','london-eight','nyc-eight','kyoto-eight','venice-eight','istanbul-eight','sydney-eight','shanghai-eight')) {
  New-Item -ItemType Directory -Force -Path (Join-Path $releasePath "$folder/portrait") | Out-Null
  foreach ($file in @('index.html','scene-model.js')) { Copy-Item -LiteralPath (Join-Path $distRoot "$folder/$file") -Destination (Join-Path $releasePath "$folder/$file") }
  Get-ChildItem -LiteralPath (Join-Path $distRoot "$folder/portrait") -File -Filter *.jpg | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $releasePath "$folder/portrait/$($_.Name)") }
}
# Match the LF text bytes stored in Git and checked out on Vercel Linux builds.
Get-ChildItem -LiteralPath $releasePath -Recurse -File | Where-Object Extension -in @('.html','.css','.js','.svg','.webmanifest') | ForEach-Object {
 $canonicalText = [IO.File]::ReadAllText($_.FullName).Replace("`r`n","`n")
 [IO.File]::WriteAllText($_.FullName, $canonicalText, [Text.UTF8Encoding]::new($false))
}
$manifest = Get-ChildItem -LiteralPath $releasePath -Recurse -File | Where-Object Name -ne 'release-manifest.json' | ForEach-Object {
  @{path=$_.FullName.Substring($releasePath.Length + 1).Replace([IO.Path]::DirectorySeparatorChar,[char]'/');bytes=$_.Length;sha256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
}
$portraitBytes = (Get-ChildItem (Join-Path $distRoot 'paris-eight/portrait'),(Join-Path $distRoot 'taipei-eight/portrait'),(Join-Path $distRoot 'shanghai-eight/portrait'),(Join-Path $distRoot 'sydney-eight/portrait'),(Join-Path $distRoot 'istanbul-eight/portrait'),(Join-Path $distRoot 'venice-eight/portrait'),(Join-Path $distRoot 'kyoto-eight/portrait'),(Join-Path $distRoot 'nyc-eight/portrait'),(Join-Path $distRoot 'london-eight/portrait'),(Join-Path $distRoot 'sf-eight/portrait'),(Join-Path $distRoot 'taipei-sixteen/portrait') -Filter *.jpg | Measure-Object Length -Sum).Sum
$releaseInfo = @{schema=2;target='quiet-hours.vercel.app';builtAtUtc=[DateTime]::UtcNow.ToString('o');originalArtworkBytes=$originalBytes;webArtworkBytes=$webBytes;portraitArtworkBytes=$portraitBytes;files=@($manifest)}
[IO.File]::WriteAllText((Join-Path $releasePath 'release-manifest.json'), ($releaseInfo | ConvertTo-Json -Depth 5), [Text.UTF8Encoding]::new($false))
[PSCustomObject]@{Output=$releasePath;Files=@($manifest).Count;OriginalArtworkBytes=$originalBytes;WebArtworkBytes=$webBytes;PortraitArtworkBytes=$portraitBytes;ReductionPercent=[Math]::Round((1-$webBytes/$originalBytes)*100,1)} | Format-List
