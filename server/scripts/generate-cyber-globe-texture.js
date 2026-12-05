import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

async function generateEquirectangularTexture() {
  console.log('Downloading Natural Earth 110m land GeoJSON...');
  const res = await fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson');
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  const geojson = await res.json();
  console.log(`Loaded ${geojson.features.length} land features.`);

  const width = 2048;
  const height = 1024;

  const toX = lon => ((lon + 180) / 360) * width;
  const toY = lat => ((90 - lat) / 180) * height;

  let pathsSvg = '';

  for (const feature of geojson.features) {
    const geom = feature.geometry;
    if (!geom) continue;

    const polygons = geom.type === 'Polygon' ? [geom.coordinates] : (geom.type === 'MultiPolygon' ? geom.coordinates : []);

    for (const polygon of polygons) {
      for (const ring of polygon) {
        if (!ring || ring.length < 3) continue;
        let d = '';
        for (let i = 0; i < ring.length; i++) {
          const [lon, lat] = ring[i];
          const x = toX(lon).toFixed(1);
          const y = toY(lat).toFixed(1);
          d += i === 0 ? `M ${x} ${y} ` : `L ${x} ${y} `;
        }
        d += 'Z';
        pathsSvg += `<path d="${d}" fill="#062e1c" stroke="#10b981" stroke-width="1.2" stroke-linejoin="round" />\n`;
      }
    }
  }

  // Generate cyber grid lines
  let gridSvg = '';
  // Longitude lines every 15 degrees
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = toX(lon).toFixed(1);
    const isMajor = lon === 0 || lon === 180 || lon === -180 || lon % 60 === 0;
    const color = isMajor ? 'rgba(34, 197, 94, 0.35)' : 'rgba(16, 185, 129, 0.12)';
    const width = isMajor ? '1.2' : '0.6';
    gridSvg += `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="${color}" stroke-width="${width}" />\n`;
  }
  // Latitude lines every 15 degrees
  for (let lat = -90; lat <= 90; lat += 15) {
    const y = toY(lat).toFixed(1);
    const isEquator = lat === 0;
    const isTropic = Math.abs(lat) === 30 || Math.abs(lat) === 60;
    const color = isEquator ? 'rgba(52, 211, 153, 0.5)' : (isTropic ? 'rgba(34, 197, 94, 0.25)' : 'rgba(16, 185, 129, 0.12)');
    const width = isEquator ? '1.5' : '0.6';
    const dash = Math.abs(lat) === 30 ? 'stroke-dasharray="4,4"' : '';
    gridSvg += `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="${color}" stroke-width="${width}" ${dash} />\n`;
  }

  // Hex / cyber tech dots pattern overlay on ocean
  const patternSvg = `
    <pattern id="cyberDots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="0.75" fill="rgba(16, 185, 129, 0.18)" />
    </pattern>
  `;

  const fullSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      ${patternSvg}
      <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#020806" />
        <stop offset="50%" stop-color="#03110c" />
        <stop offset="100%" stop-color="#020806" />
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <!-- Ocean Background -->
    <rect width="${width}" height="${height}" fill="url(#oceanGrad)" />
    <!-- Ocean Cyber Dots Grid -->
    <rect width="${width}" height="${height}" fill="url(#cyberDots)" opacity="0.6" />
    <!-- Tactical Lat/Lon Grid -->
    <g>${gridSvg}</g>
    <!-- Continents Landmasses -->
    <g filter="url(#glow)">${pathsSvg}</g>
  </svg>
  `;

  console.log('Rendering SVG to JPEG via Sharp...');
  const buffer = await sharp(Buffer.from(fullSvg))
    .jpeg({ quality: 92 })
    .toBuffer();

  const out1 = path.resolve('client/public/earth_cyber_map.jpg');
  const out2 = path.resolve('client/dist/earth_cyber_map.jpg');
  fs.writeFileSync(out1, buffer);
  if (fs.existsSync(path.dirname(out2))) {
    fs.writeFileSync(out2, buffer);
  }
  console.log(`Saved ${buffer.length} bytes to ${out1}`);
}

generateEquirectangularTexture().catch(err => {
  console.error(err);
  process.exit(1);
});

