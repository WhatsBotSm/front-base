import { useCallback, useRef, useState } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Box, Button, Typography } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DescriptionIcon from "@mui/icons-material/Description";

const ExcelFileHandler = ({
  columns = [],
  onDataLoaded,
  onError,
  maxFileSize = 5 * 1024 * 1024,
  allowedExtensions = [".xlsx"],
  templateFileName = "plantilla.xlsx",
  sheetName = "Datos",
  brandOptions = {
    name: "whatsbotsm.com",
    primaryColor: "FF048C5C",
    textColor: "FFFFFFFF",
  },
}) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;

      try {
        if (file.size > maxFileSize) {
          onError?.(`Archivo muy grande`);
          return;
        }

        const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
          onError?.(`Formato no permitido`);
          return;
        }

        const buffer = await file.arrayBuffer();
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);

        const worksheet = workbook.getWorksheet(sheetName) || workbook.worksheets[0];
        if (!worksheet) {
          onError?.("No se encontró la hoja de cálculo");
          return;
        }

        const rows = [];
        worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
          if (rowNumber === 1) return;
          const rowData = {};
          columns.forEach((col, idx) => {
            const cell = row.getCell(idx + 1);
            if (cell.value instanceof Date) {
              rowData[col.key] = cell.value.toISOString().split("T")[0]; // Formato YYYY-MM-DD
            } else {
              let value = cell?.value?.toString()?.split("*.(")?.[0]?.trim() || "";
              rowData[col.key] = value || cell.value;
            }
          });
          rows.push(Object.values(rowData).join("|"));
        });

        if (!rows.length) {
          onError?.("La hoja está vacía");
          return;
        }

        // const requiredKeys = columns.filter(c => c.required !== false).map(c => c.key);
        // const missingColumns = requiredKeys.filter(k => !(k in rows[0]));

        // if (missingColumns.length) {
        //   onError?.(`Columnas faltantes: ${missingColumns.join(', ')}`);
        //   return;
        // }

        onDataLoaded?.(rows.join("||"), file.name);
      } catch (error) {
        onError?.(`Error leyendo archivo: ${error.message}`);
      }
    },
    [columns, maxFileSize, allowedExtensions, onDataLoaded, onError],
  );

  const handleInputChange = (e) => {
    handleFile(e.target.files?.[0]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    },
    [handleFile],
  );

  const downloadTemplate = useCallback(async () => {
    try {
      if (!columns.length) {
        throw new Error("No hay columnas configuradas para generar la plantilla");
      }

      // 1. Inicializar workbook
      const workbook = new ExcelJS.Workbook();
      workbook.creator = brandOptions.name;
      workbook.created = new Date();
      workbook.modified = new Date();

      // 2. Configurar hojas
      const worksheetData = workbook.addWorksheet(sheetName);
      const worksheetLists = workbook.addWorksheet("Listas");
      worksheetLists.state = "hidden";

      // 3. Configurar columnas y estilos de cabecera
      worksheetData.columns = columns.map((col) => ({
        header: col.required ? `${col.label || col.key} *` : col.label || col.key,
        key: col.key,
        width: col.width || (col.type === "date" ? 20 : 30),
      }));

      // Aplicar estilos a la cabecera
      worksheetData.getRow(1).eachCell((cell) => {
        cell.font = { bold: true, color: { argb: brandOptions.textColor } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: brandOptions.primaryColor },
        };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = {
          top: { style: "thin", color: { argb: "FF048C5C" } },
          left: { style: "thin", color: { argb: "FF048C5C" } },
          bottom: { style: "thin", color: { argb: "FF048C5C" } },
          right: { style: "thin", color: { argb: "FF048C5C" } },
        };
      });
      worksheetData.autoFilter = {
        from: {
          row: 1,
          column: 1,
        },
        to: {
          row: 1,
          column: columns.length,
        },
      };
      // 4. Agregar fila de ejemplo
      const exampleRow = columns.map((col) => {
        if (col.exampleValue) return col.exampleValue;
        if (col.type === "date") return "01/01/2023";
        if (col.type === "email") return "ejemplo@dominio.com";
        if (Array.isArray(col.options) && col.options.length > 0)
          return `Seleccione ${col.label || col.key}`;
        return `ej_${col.label || col.key}`;
      });
      worksheetData.addRow(exampleRow);
      worksheetData.getRow(2).eachCell((cell) => {
        cell.font = { italic: true, color: { argb: "FF555555" } };
      });

      // 5. Procesar listas independientes
      const independentLists = columns.filter((c) => Array.isArray(c.options) && !c.parentKey);
      let currentListColumn = 1;

      independentLists.forEach((col) => {
        if (!col.options.length) return;

        // Escribir opciones en hoja Listas
        col.options.forEach((option, index) => {
          worksheetLists.getCell(index + 1, currentListColumn).value = option;
        });

        // Configurar rango nombrado
        const rangeName = `lista_${col.key}`;
        const columnLetter = String.fromCharCode(64 + currentListColumn);
        workbook.definedNames.add(
          `'Listas'!$${columnLetter}$1:$${columnLetter}$${col.options.length}`,
          rangeName,
        );

        // Aplicar validación a columna de datos
        const dataColumnIndex = columns.findIndex((c) => c.key === col.key) + 1;
        worksheetData.getColumn(dataColumnIndex).eachCell((cell, rowNumber) => {
          if (rowNumber > 1) {
            cell.dataValidation = {
              type: "list",
              allowBlank: !col.required,
              formulae: [rangeName],
              showErrorMessage: true,
              errorTitle: "Valor inválido",
              error: `Seleccione un valor válido para ${col.label || col.key}`,
            };
          }
        });

        currentListColumn++;
      });

      // 6. Procesar listas enlazadas (dependientes)
      const dependentLists = columns.filter((c) => c.parentKey);
      const parentChildrenMap = dependentLists.reduce((map, col) => {
        map[col.parentKey] = map[col.parentKey] || [];
        map[col.parentKey].push(col);
        return map;
      }, {});

      for (const [parentKey, children] of Object.entries(parentChildrenMap)) {
        const parentCol = columns.find((c) => c.key === parentKey);
        if (!parentCol?.options?.length) continue;

        // Configurar padre
        parentCol.options.forEach((option, index) => {
          worksheetLists.getCell(index + 1, currentListColumn).value = option;
        });

        const parentRangeName = `lista_${parentKey}`;
        const parentColLetter = String.fromCharCode(64 + currentListColumn);
        workbook.definedNames.add(
          `'Listas'!$${parentColLetter}$1:$${parentColLetter}$${parentCol.options.length}`,
          parentRangeName,
        );

        const parentDataColIndex = columns.findIndex((c) => c.key === parentKey) + 1;
        const parentExcelColLetter = String.fromCharCode(64 + parentDataColIndex);

        worksheetData.getColumn(parentDataColIndex).eachCell((cell, rowNumber) => {
          if (rowNumber > 1) {
            cell.dataValidation = {
              type: "list",
              allowBlank: !parentCol.required,
              formulae: [parentRangeName],
              showErrorMessage: true,
              errorTitle: "Valor inválido",
              error: `Seleccione un valor válido para ${parentCol.label || parentKey}`,
            };
          }
        });

        // Configurar hijos
        children.forEach((childCol) => {
          if (!childCol.linkedOptions) return;

          currentListColumn++;
          const childColLetter = String.fromCharCode(64 + currentListColumn);
          let rowOffset = 1;

          // Escribir opciones por cada valor padre
          Object.entries(childCol.linkedOptions).forEach(([parentValue, options]) => {
            if (!options?.length) return;

            const safeParentValue = parentValue.replace(/[^A-Za-z0-9_]/g, "_");
            options.forEach((option, index) => {
              worksheetLists.getCell(rowOffset + index, currentListColumn).value = option;
            });

            // Crear rango nombrado para estas opciones
            const childRangeName = `lista_${childCol.key}_${safeParentValue}`;
            workbook.definedNames.add(
              `'Listas'!$${childColLetter}$${rowOffset}:$${childColLetter}$${rowOffset + options.length - 1}`,
              childRangeName,
            );

            rowOffset += options.length;
          });

          // Aplicar validación dependiente
          const childDataColIndex = columns.findIndex((c) => c.key === childCol.key) + 1;
          worksheetData.getColumn(childDataColIndex).eachCell((cell, rowNumber) => {
            if (rowNumber > 1) {
              cell.dataValidation = {
                type: "list",
                allowBlank: !childCol.required,
                formulae: [
                  `INDIRECT("lista_${childCol.key}_" & SUBSTITUTE($${parentExcelColLetter}${rowNumber}," ","_"))`,
                ],
                showErrorMessage: true,
                errorTitle: "Valor inválido",
                error: `Seleccione un valor válido basado en ${parentCol.label || parentKey}`,
              };
            }
          });
        });

        currentListColumn++;
      }

      // 7. Generar y descargar archivo
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), templateFileName);
    } catch (error) {
      onError?.(`Error al generar la plantilla: ${error.message}`);
      console.error("Error generating template:", error);
    }
  }, [columns, templateFileName, brandOptions, sheetName, onError]);

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      style={{ position: "relative" }}
    >
      {isDragging && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            zIndex: 9999,
            backgroundColor: "rgba(0,0,0,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <Typography variant="h6" color="primary">
            Suelta el archivo Excel aquí
          </Typography>
        </div>
      )}

      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button component="label" variant="contained" startIcon={<CloudUploadIcon />}>
          Excel
          <input
            type="file"
            ref={fileInputRef}
            accept={allowedExtensions.join(",")}
            hidden
            onChange={handleInputChange}
          />
        </Button>

        {columns.length > 0 && (
          <Button variant="outlined" startIcon={<DescriptionIcon />} onClick={downloadTemplate}>
            Plantilla
          </Button>
        )}
      </Box>
    </div>
  );
};

export default ExcelFileHandler;
