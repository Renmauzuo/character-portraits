/**
 * Extracts the artist's combined SVG into individual per-variant SVG files.
 * Each variant gets its own self-contained SVG with only the images it references.
 *
 * Output structure:
 *   ../shoulders/shoulders-default.svg
 *   ../shirt/shirt-default.svg
 *   ../neck/neck-default.svg
 *   ../head/head-default.svg
 *   ../chin/chin-00.svg, chin-01.svg
 *   ../eyes/eyes-00.svg, eyes-01.svg
 *   ../nose/nose-00.svg, nose-01.svg
 *   ../brows/brows-00.svg, brows-01.svg
 *   ../horns/horns-right.svg, horns-left.svg
 *   ../hair/hair-00.svg (short), hair-01.svg (long)
 *   ../mouth/mouth-00.svg, mouth-01.svg, mouth-02.svg
 *   ../ears/ears-00.svg, ears-01.svg, ears-02.svg, ears-03.svg
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';

const svgPath = resolve(dirname(new URL(import.meta.url).pathname.slice(1)), 'tznv2x4.svg');
const assetsDir = resolve(dirname(new URL(import.meta.url).pathname.slice(1)), '..');

const svgContent = readFileSync(svgPath, 'utf-8');

// Parse out all image defs
const imgDefs = {};
const imgRegex = /<image\s+width="(\d+)"\s+height="(\d+)"\s+id="(img\d+)"\s+href="([^"]+)"\s*\/>/g;
let match;
while ((match = imgRegex.exec(svgContent)) !== null) {
  imgDefs[match[3]] = {
    width: parseInt(match[1]),
    height: parseInt(match[2]),
    id: match[3],
    href: match[4],
  };
}

console.log(`Found ${Object.keys(imgDefs).length} image defs`);

// Parse all groups - we need to extract from the SVG structure
// The viewBox is 0 0 400 500
const VIEWBOX = '0 0 400 500';
const WIDTH = 400;
const HEIGHT = 500;

/**
 * Creates a self-contained SVG for a set of <use> elements
 */
function createSvg(uses) {
  const referencedImages = [];
  for (const use of uses) {
    const imgId = use.href;
    if (imgDefs[imgId]) {
      referencedImages.push(imgDefs[imgId]);
    }
  }

  const defs = referencedImages.map(img =>
    `    <image width="${img.width}" height="${img.height}" id="${img.id}" href="${img.href}"/>`
  ).join('\n');

  const useElements = uses.map(use =>
    `  <use href="#${use.href}" x="${use.x}" y="${use.y}"/>`
  ).join('\n');

  return `<svg version="1.2" xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" width="${WIDTH}" height="${HEIGHT}">
  <defs>
${defs}
  </defs>
${useElements}
</svg>`;
}

/**
 * Parse <use> elements from a string, extracting href (img ref), x, y
 */
function parseUses(text) {
  const uses = [];
  const useRegex = /<use\s+[^>]*href="#(img\d+)"\s+x="(\d+)"\s+y="(\d+)"\s*\/>/g;
  let m;
  while ((m = useRegex.exec(text)) !== null) {
    uses.push({ href: m[1], x: parseInt(m[2]), y: parseInt(m[3]) });
  }
  return uses;
}

/**
 * More flexible use parser that handles various attribute orders
 */
function parseUsesFlexible(text) {
  const uses = [];
  // Match any <use> element and extract its attributes
  const useRegex = /<use\s+([^>]*)\/>/g;
  let m;
  while ((m = useRegex.exec(text)) !== null) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/href="#(img\d+)"/);
    const xMatch = attrs.match(/x="(\d+)"/);
    const yMatch = attrs.match(/y="(\d+)"/);
    if (hrefMatch && xMatch && yMatch) {
      uses.push({ href: hrefMatch[1], x: parseInt(xMatch[1]), y: parseInt(yMatch[1]) });
    }
  }
  return uses;
}

function writeLayer(folder, filename, uses) {
  const dir = resolve(assetsDir, folder);
  mkdirSync(dir, { recursive: true });
  const filePath = resolve(dir, filename);
  const svg = createSvg(uses);
  writeFileSync(filePath, svg, 'utf-8');
  console.log(`  Written: ${folder}/${filename} (${uses.length} images)`);
}

// Now extract each layer group manually based on the known structure

// Shoulders: img1 (base) + img2 (detail)
console.log('\nExtracting: shoulders');
writeLayer('shoulders', 'shoulders-default.svg', [
  { href: 'img1', x: 50, y: 389 },
  { href: 'img2', x: 50, y: 386 },
]);

// Shirt: img3 (base) + img4 (detail)
console.log('\nExtracting: shirt');
writeLayer('shirt', 'shirt-default.svg', [
  { href: 'img3', x: 95, y: 389 },
  { href: 'img4', x: 92, y: 392 },
]);

// Neck: img5 (base) + img6 (detail)
console.log('\nExtracting: neck');
writeLayer('neck', 'neck-default.svg', [
  { href: 'img5', x: 159, y: 337 },
  { href: 'img6', x: 159, y: 335 },
]);

// Head: img7 (base) + img8 (detail)
console.log('\nExtracting: head');
writeLayer('head', 'head-default.svg', [
  { href: 'img7', x: 105, y: 186 },
  { href: 'img8', x: 103, y: 186 },
]);

// Chin: variant 00 (img10 base + img11 detail), variant 01 (img9)
console.log('\nExtracting: chin');
writeLayer('chin', 'chin-00.svg', [
  { href: 'img10', x: 100, y: 285 },
  { href: 'img11', x: 98, y: 288 },
]);
writeLayer('chin', 'chin-01.svg', [
  { href: 'img9', x: 102, y: 291 },
]);

// Eyes: variant 00 (img15 white + img16 iris + img17 outline), variant 01 (img12 base + img13 iris + img14 eyes)
console.log('\nExtracting: eyes');
writeLayer('eyes', 'eyes-00.svg', [
  { href: 'img15', x: 105, y: 275 },
  { href: 'img16', x: 110, y: 277 },
  { href: 'img17', x: 104, y: 270 },
]);
writeLayer('eyes', 'eyes-01.svg', [
  { href: 'img12', x: 106, y: 277 },
  { href: 'img13', x: 109, y: 279 },
  { href: 'img14', x: 103, y: 272 },
]);

// Nose: variant 00 (img20 base + img21 detail), variant 01 (img18 base + img19 detail)
console.log('\nExtracting: nose');
writeLayer('nose', 'nose-00.svg', [
  { href: 'img20', x: 105, y: 289 },
  { href: 'img21', x: 102, y: 290 },
]);
writeLayer('nose', 'nose-01.svg', [
  { href: 'img18', x: 106, y: 288 },
  { href: 'img19', x: 105, y: 287 },
]);

// Brows: variant 00 (img23 base + img24 detail), variant 01 (img22)
console.log('\nExtracting: brows');
writeLayer('brows', 'brows-00.svg', [
  { href: 'img23', x: 106, y: 244 },
  { href: 'img24', x: 104, y: 243 },
]);
writeLayer('brows', 'brows-01.svg', [
  { href: 'img22', x: 105, y: 245 },
]);

// Horns: right (img25 base + img26 detail), left (img45 base + img46 detail)
console.log('\nExtracting: horns');
writeLayer('horns', 'horns-right.svg', [
  { href: 'img25', x: 84, y: 183 },
  { href: 'img26', x: 83, y: 180 },
]);
writeLayer('horns', 'horns-left.svg', [
  { href: 'img45', x: 184, y: 184 },
  { href: 'img46', x: 182, y: 180 },
]);

// Hair: variant 01 / long (img27 base + img28 detail), variant 00 / short (img29 base + img30 detail)
console.log('\nExtracting: hair');
writeLayer('hair', 'hair-long.svg', [
  { href: 'img27', x: 50, y: 151 },
  { href: 'img28', x: 47, y: 149 },
]);
writeLayer('hair', 'hair-short.svg', [
  { href: 'img29', x: 123, y: 186 },
  { href: 'img30', x: 125, y: 207 },
]);

// Mouth: variant 00 (img35 base + img36 detail), variant 01 (img34), variant 02 (img31 base + img32 teeth + img33 mouth)
console.log('\nExtracting: mouth');
writeLayer('mouth', 'mouth-00.svg', [
  { href: 'img35', x: 113, y: 338 },
  { href: 'img36', x: 107, y: 326 },
]);
writeLayer('mouth', 'mouth-01.svg', [
  { href: 'img34', x: 106, y: 334 },
]);
writeLayer('mouth', 'mouth-02.svg', [
  { href: 'img31', x: 95, y: 344 },
  { href: 'img32', x: 96, y: 321 },
  { href: 'img33', x: 94, y: 319 },
]);

// Ears: variant 00 (img43 base + img44 detail), variant 01 (img41 + img42), variant 02 (img39 + img40), variant 03 (img37 + img38)
console.log('\nExtracting: ears');
writeLayer('ears', 'ears-00.svg', [
  { href: 'img43', x: 217, y: 266 },
  { href: 'img44', x: 220, y: 266 },
]);
writeLayer('ears', 'ears-01.svg', [
  { href: 'img41', x: 225, y: 269 },
  { href: 'img42', x: 224, y: 267 },
]);
writeLayer('ears', 'ears-02.svg', [
  { href: 'img39', x: 221, y: 256 },
  { href: 'img40', x: 225, y: 255 },
]);
writeLayer('ears', 'ears-03.svg', [
  { href: 'img37', x: 223, y: 273 },
  { href: 'img38', x: 224, y: 273 },
]);

console.log('\nDone! All layers extracted.');
