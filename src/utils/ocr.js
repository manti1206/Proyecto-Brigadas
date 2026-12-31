import { readFileAsDataURL } from './formatters.js';

export async function extractActaDataFromImage(file, db) {
  const base64data = await readFileAsDataURL(file);
  const { default: Tesseract } = await import('tesseract.js');
  const { data: { text } } = await Tesseract.recognize(base64data, 'spa');
  const lowerText = text.toLowerCase();

  let foundGrams = '';
  let foundSectorId = '';
  let foundAreaId = '';
  let foundControladorId = '';

  const gramsMatch =
    lowerText.match(/(?:peso\s*bruto|peso\s*total|peso|gramos|total)[^\d]*(\d+(?:[.,]\d+)?)/) ||
    lowerText.match(/(\d+(?:[.,]\d+)?)[^\d]*(?:g|gr|gramos)/);

  if (gramsMatch && gramsMatch[1]) {
    foundGrams = gramsMatch[1].replace(',', '.');
  }

  if (db.controladores_campo) {
    for (const c of db.controladores_campo) {
      if (
        (c.cedula && lowerText.includes(c.cedula.toLowerCase())) ||
        (c.nombre && lowerText.includes(c.nombre.toLowerCase().split(' ')[0]))
      ) {
        foundControladorId = c.id;
        if (!foundAreaId) foundAreaId = c.area_id;
        break;
      }
    }
  }

  if (db.sectores) {
    for (const s of db.sectores) {
      const empresa = db.empresas?.find(e => e.sector_id === s.id);
      if (
        (empresa &&
          ((empresa.rif && lowerText.includes(empresa.rif.toLowerCase())) ||
            (empresa.nombre && lowerText.includes(empresa.nombre.toLowerCase())))) ||
        (s.responsable_cedula && lowerText.includes(s.responsable_cedula.toLowerCase())) ||
        (s.nombre && lowerText.includes(s.nombre.toLowerCase()))
      ) {
        foundSectorId = s.id;
        foundAreaId = s.area_id;
        break;
      }
    }
  }

  if (!foundAreaId && db.areas) {
    for (const a of db.areas) {
      if (a.nombre && lowerText.includes(a.nombre.toLowerCase())) {
        foundAreaId = a.id;
        break;
      }
    }
  }

  return {
    base64data,
    foundGrams,
    foundSectorId,
    foundAreaId,
    foundControladorId,
  };
}
