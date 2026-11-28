import {
  transactionSchema,
  type TransactionInput,
} from "@/lib/validations";

export const CSV_HEADERS = [
  "date",
  "type",
  "category",
  "amount",
  "description",
] as const;

export const MAX_CSV_ROWS = 500;

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateISO(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function transactionsToCsv(
  transactions: Array<{
    date: Date | string;
    type: string;
    category: string;
    amount: number;
    description: string;
  }>
): string {
  const headerLine = CSV_HEADERS.join(",");
  const rows = transactions.map((tx) =>
    [
      formatDateISO(tx.date),
      tx.type,
      tx.category,
      tx.amount,
      tx.description,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  // Thêm UTF-8 BOM để Excel hiển thị đúng tiếng Việt
  return `\uFEFF${[headerLine, ...rows].join("\r\n")}\r\n`;
}

/**
 * Tách 1 dòng CSV theo chuẩn RFC 4180 (hỗ trợ dấu phẩy trong ngoặc kép).
 */
export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }

  cells.push(current.trim());
  return cells;
}

export type CsvParseResult =
  | { ok: true; rows: TransactionInput[] }
  | { ok: false; errors: string[] };

export function parseTransactionsCsv(rawText: string): CsvParseResult {
  const cleaned = rawText.replace(/^\uFEFF/, "").trim();
  if (!cleaned) {
    return { ok: false, errors: ["File CSV đang trống."] };
  }

  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      ok: false,
      errors: ["File CSV cần có dòng tiêu đề và ít nhất 1 dòng dữ liệu."],
    };
  }

  if (lines.length - 1 > MAX_CSV_ROWS) {
    return {
      ok: false,
      errors: [`Chỉ hỗ trợ nhập tối đa ${MAX_CSV_ROWS} giao dịch mỗi lần.`],
    };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const missingHeaders = CSV_HEADERS.filter((h) => !headers.includes(h));
  if (missingHeaders.length > 0) {
    return {
      ok: false,
      errors: [
        `Thiếu cột bắt buộc: ${missingHeaders.join(", ")}. Yêu cầu đủ: ${CSV_HEADERS.join(", ")}.`,
      ],
    };
  }

  const indexOf = {
    date: headers.indexOf("date"),
    type: headers.indexOf("type"),
    category: headers.indexOf("category"),
    amount: headers.indexOf("amount"),
    description: headers.indexOf("description"),
  };

  const validRows: TransactionInput[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const lineNum = i + 1;
    const cols = parseCsvLine(lines[i]);

    const parsed = transactionSchema.safeParse({
      date: cols[indexOf.date] ?? "",
      type: (cols[indexOf.type] ?? "").toUpperCase(),
      category: (cols[indexOf.category] ?? "").toUpperCase(),
      amount: cols[indexOf.amount] ?? "",
      description: cols[indexOf.description] ?? "",
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ";
      errors.push(`Dòng ${lineNum}: ${firstIssue}`);
      if (errors.length >= 5) {
        errors.push("...và còn các dòng lỗi khác, vui lòng kiểm tra lại file.");
        break;
      }
    } else {
      validRows.push(parsed.data);
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, rows: validRows };
}