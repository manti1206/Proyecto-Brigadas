import * as xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';

const outDir = path.resolve('formatos_excel');

if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

// Estructuras de carga masiva de acuerdo al esquema de la BD (SIGO MVP Minas)
const formats = {
  'SIGO_Masivo_Areas.xlsx': [
    ['nombre', 'activo'],
    ['Ej: UPATA', '1/0'],
    ['EL MANTECO', '1']
  ],
  'SIGO_Masivo_Sectores.xlsx': [
    ['area_nombre', 'nombre', 'responsable_nombre', 'responsable_cedula', 'empresa_responsable'],
    ['Escribe Nombre del Área a asignar', 'Nombre del nuevo sector', 'Nombre y Apellido', 'Ej: V-00000000', 'Razón Social Ejemplo C.A.'],
    ['AREA EJEMPLO', 'Sector Ejemplo', 'Responsable Ejemplo', 'V-00000000', 'Empresa Ejemplo C.A.']
  ],
  'SIGO_Masivo_Controladores.xlsx': [
    ['nombre', 'cedula', 'area_nombre'],
    ['Nombre Completo', 'Ej: V-00000000', 'Nombre del Área a asignar'],
    ['Controlador Ejemplo', 'V-00000000', 'AREA EJEMPLO']
  ],
  'SIGO_Masivo_Empresas.xlsx': [
    ['nombre', 'rif', 'responsable_nombre', 'responsable_cedula', 'sector_nombre'],
    ['Nombre Empresa', 'Ej: J-00000000-0', 'Nombre del Responsable', 'Cédula del Responsable', 'Escribe el Sector al que pertenece'],
    ['Empresa Ejemplo C.A.', 'J-00000000-0', 'Responsable Ejemplo', 'V-00000000', 'Sector Ejemplo']
  ],
  'SIGO_Masivo_UnidadesProduccion.xlsx': [
    ['sector_nombre', 'tipo_unidad', 'identificacion', 'nombre', 'representante_nombre'],
    ['Escribe el Sector', 'ALIANZA, PERSONA_NATURAL o MOLINO', 'RIF o Cédula', 'Nombre de la Unidad', 'Nombre del Representante'],
    ['Sector Ejemplo', 'ALIANZA', 'J-00000000-0', 'Unidad Ejemplo', 'Representante Ejemplo']
  ],
  'SIGO_Masivo_Insumos.xlsx': [
    ['descripcion', 'unidad_medida'],
    ['Que insumo es', 'Litros, Kilos, Tambores, etc.'],
    ['Gasolina', 'Litros'],
    ['Gasoil', 'Litros']
  ],
  'SIGO_Masivo_Usuarios.xlsx': [
    ['rol_nombre', 'username', 'password', 'activo'],
    ['Administrador, Supervisor o Operador', 'usuario_acceso', 'contraseña_plana (será hasheada por el sistema)', '1/0'],
    ['Operador', 'operador_ejemplo', 'CHANGE_ME', '1']
  ]
};

for (const [filename, data] of Object.entries(formats)) {
  const ws = xlsx.utils.aoa_to_sheet(data);
  
  // Establecer ancho de columnas
  const colWidths = data[0].map(() => ({ wch: 25 }));
  ws['!cols'] = colWidths;

  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, ws, 'CargaMasiva');
  
  const filePath = path.join(outDir, filename);
  xlsx.writeFile(wb, filePath);
  console.log(`Generado: ${filePath}`);
}

console.log("Todos los formatos de carga masiva han sido generados exitosamente en la carpeta seleccionada.");
