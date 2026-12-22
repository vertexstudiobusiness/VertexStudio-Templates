#!/bin/sh
# Run from the Blender output directory. Requires ImageMagick.
set -eu
export MAGICK_THREAD_LIMIT=1
out="$(dirname "$0")/../gallery/studio"
for i do
  # Blend contact shadows near the base with the anti-aliased object pass.
  convert "view$i.png" \
    \( "mask$i.png" -alpha extract -blur 0x0.65 \
      \( +clone -resize 25% -blur 0x5.5 -resize 400% \
         \( -size 1000x750 gradient:black-white -level 55%,75% \) \
         -compose multiply -composite \) \
      -compose lighten -composite \) \
    -alpha off -compose copyopacity -composite -quality 86 "$out/view$i.webp"
done
# Preserve coordinates from Blender with the scene, including the default view.
node - "$out/../studio.js" <<'JS'
const fs = require('node:fs');
const script = process.argv[2];
const rows = [];
for (let i=-4; i<=4; i++) {
  const corners = JSON.parse(fs.readFileSync('view'+i+'.json'));
  rows.push('    "' + i + '": ' + JSON.stringify(corners));
}
const content = fs.readFileSync(script, 'utf8');
fs.writeFileSync(script, content.replace(/const views = [^;]+;/, 'const views = {\n' + rows.join(',\n') + '\n  };'));
JS
