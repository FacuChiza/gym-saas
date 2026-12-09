import "server-only";
import ExcelJS from "exceljs";

export type Column = { header: string; key: string; width?: number };

/** Arma un .xlsx de una hoja con encabezado destacado y filtros. */
export async function buildWorkbook(
  sheet: string,
  columns: Column[],
  rows: Record<string, unknown>[],
  color = "#111827",
) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "GymApp";
  const ws = wb.addWorksheet(sheet, {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  ws.columns = columns.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.width ?? 18,
  }));
  ws.addRows(rows);
  const header = ws.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: `FF${color.slice(1).toUpperCase()}` },
  };
  header.height = 22;
  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: columns.length },
  };
  return { wb, ws };
}

export async function xlsxResponse(wb: ExcelJS.Workbook, filename: string) {
  const buffer = await wb.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

export function normalizeHeader(h: string) {
  return h
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Valor de celda como texto o fecha, sin importar si viene como fórmula, link o texto enriquecido. */
export function cellValue(value: ExcelJS.CellValue): string | Date | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object") {
    if ("result" in value) return cellValue(value.result as ExcelJS.CellValue);
    if ("richText" in value) return value.richText.map((r) => r.text).join("");
    if ("text" in value) return String(value.text);
    return null;
  }
  return String(value).trim();
}

/** Lee la primera hoja de un .xlsx o un .csv como filas de objetos con encabezados normalizados. */
export async function readSheet(
  file: File,
): Promise<Record<string, string | Date | null>[]> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".csv")) {
    const text = (await file.text()).replace(/^﻿/, "");
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
    if (lines.length === 0) return [];
    const sep =
      (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0)
        ? ";"
        : ",";
    const split = (line: string) => {
      const out: string[] = [];
      let cur = "";
      let quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"' && line[i + 1] === '"' && quoted) {
          cur += '"';
          i++;
        } else if (ch === '"') quoted = !quoted;
        else if (ch === sep && !quoted) {
          out.push(cur);
          cur = "";
        } else cur += ch;
      }
      out.push(cur);
      return out.map((v) => v.trim());
    };
    const headers = split(lines[0]).map(normalizeHeader);
    return lines.slice(1).map((line) => {
      const cells = split(line);
      return Object.fromEntries(headers.map((h, i) => [h, cells[i] || null]));
    });
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const headers: string[] = [];
  ws.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => {
    headers[col] = normalizeHeader(String(cellValue(cell.value) ?? ""));
  });
  const rows: Record<string, string | Date | null>[] = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const obj: Record<string, string | Date | null> = {};
    let empty = true;
    row.eachCell({ includeEmpty: true }, (cell, col) => {
      const h = headers[col];
      if (!h) return;
      const v = cellValue(cell.value);
      if (v !== null && v !== "") empty = false;
      obj[h] = v === "" ? null : v;
    });
    if (!empty) rows.push(obj);
  });
  return rows;
}

/** Acepta fecha de Excel, dd/mm/aaaa o aaaa-mm-dd. Devuelve aaaa-mm-dd o null. */
export function parseDate(v: string | Date | null): string | null {
  if (!v) return null;
  if (v instanceof Date)
    return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  const dmy = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (dmy) {
    const y = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
    const iso = `${y}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    return Number.isNaN(Date.parse(iso)) ? null : iso;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))) return v;
  return null;
}
