"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Button, buttonClass, Input } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { commitImport, type PreviewState, previewImport } from "./actions";

export function ImportForm() {
  const [preview, action] = useActionState<PreviewState, FormData>(
    previewImport,
    {},
  );
  const [result, setResult] = useState<PreviewState>({});
  const [pending, start] = useTransition();
  const rows = preview.rows ?? [];
  const valid = rows.filter((r) => r.errors.length === 0);

  if (result.done) {
    return (
      <div className="grid gap-3">
        <Alert tone="success">{result.done}</Alert>
        <Link href="/panel/socios" className={buttonClass("primary", "w-fit")}>
          Ver socios
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <form action={action} className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-64 flex-1 gap-1.5">
          <label htmlFor="file" className="text-sm font-medium">
            Archivo (.xlsx o .csv)
          </label>
          <Input
            id="file"
            name="file"
            type="file"
            accept=".xlsx,.csv"
            required
            className="py-1.5"
          />
        </div>
        <SubmitButton pendingText="Leyendo…">Revisar archivo</SubmitButton>
      </form>
      {preview.error ? <Alert tone="error">{preview.error}</Alert> : null}

      {rows.length > 0 ? (
        <div className="grid gap-3">
          <p className="text-sm">
            <strong>{valid.length}</strong> filas listas para importar
            {rows.length - valid.length > 0 ? (
              <>
                {" "}
                ·{" "}
                <strong className="text-danger">
                  {rows.length - valid.length}
                </strong>{" "}
                con errores (se saltean)
              </>
            ) : null}
          </p>
          <div className="max-h-96 overflow-auto rounded-ui border border-border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface text-left text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Fila</th>
                  <th className="px-3 py-2 font-medium">Nombre</th>
                  <th className="px-3 py-2 font-medium">DNI</th>
                  <th className="px-3 py-2 font-medium">Plan</th>
                  <th className="px-3 py-2 font-medium">Pagado hasta</th>
                  <th className="px-3 py-2 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr
                    key={r.line}
                    className={r.errors.length ? "bg-danger/5" : ""}
                  >
                    <td className="px-3 py-2 tabular-nums text-muted">
                      {r.line}
                    </td>
                    <td className="px-3 py-2">{r.fullName || "—"}</td>
                    <td className="px-3 py-2 tabular-nums">{r.dni ?? "—"}</td>
                    <td className="px-3 py-2">{r.planName ?? "—"}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {r.paidUntil ? formatDate(r.paidUntil) : "—"}
                    </td>
                    <td className="px-3 py-2">
                      {r.errors.length ? (
                        <span className="text-danger">
                          {r.errors.join(". ")}
                        </span>
                      ) : (
                        "OK"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.error ? <Alert tone="error">{result.error}</Alert> : null}
          <Button
            type="button"
            className="w-fit"
            disabled={pending || valid.length === 0}
            onClick={() =>
              start(async () =>
                setResult(
                  await commitImport(
                    valid.map(
                      ({ fullName, dni, phone, email, planId, paidUntil }) => ({
                        fullName,
                        dni,
                        phone,
                        email,
                        planId,
                        paidUntil,
                      }),
                    ),
                  ),
                ),
              )
            }
          >
            {pending ? "Importando…" : `Importar ${valid.length} socios`}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
