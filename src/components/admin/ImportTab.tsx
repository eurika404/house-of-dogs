"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import * as XLSX from "xlsx";
import { importListings } from "@/lib/actions/import";

type ParsedRow = {
  name: string;
  city: string;
  region: string;
  address: string;
  zip: string;
  website: string;
  phone: string;
  email: string;
  latitude?: number;
  longitude?: number;
  coverImage: string;
  category: string;
  rating?: number;
  ratingCount?: number;
  services: string[];
  attributes: string[];
  existingDescription: string;
  temporarilyClosed: boolean;
  placeId: string;
};

// Column name → field mapping (handles Google Maps export format + generic)
const COLUMN_MAP: Record<string, string> = {
  title: "name", name: "name", "business name": "name",
  address_info_city: "city", city: "city", "city/town": "city", ort: "city",
  address_info_region: "region", region: "region", state: "region", bundesland: "region",
  address_info_address: "address", address: "address", street: "address", strasse: "address", "street address": "address",
  address_info_zip: "zip", zip: "zip", "zip code": "zip", "postal code": "zip", plz: "zip",
  address_info_country_code: "country", country: "country", land: "country",
  url: "website", website: "website", web: "website", "web site": "website",
  phone: "phone", telephone: "phone", telefon: "phone", "phone number": "phone",
  latitude: "latitude", lat: "latitude",
  longitude: "longitude", lng: "longitude", lon: "longitude", long: "longitude",
  main_image: "coverImage", image: "coverImage", "cover image": "coverImage", photo: "coverImage", bild: "coverImage",
  category: "category", type: "category", kategorie: "category",
  description: "existingDescription",
  place_id: "placeId", "place id": "placeId", "google place id": "placeId",
};

function safeJsonParse<T>(value: unknown): T | null {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function mapRow(raw: Record<string, unknown>): ParsedRow | null {
  const mapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    const field = COLUMN_MAP[key.toLowerCase().trim()];
    if (field) mapped[field] = value;
  }
  if (!mapped.name || String(mapped.name).trim().length < 2) return null;

  // Parse rating JSON: {"rating_type":"Max5","value":5,"votes_count":3}
  const ratingJson = safeJsonParse<{ value?: number; votes_count?: number }>(raw.rating);

  // Parse contact_info JSON: [{"type":"mail","value":"..."}]
  const contactInfo = safeJsonParse<{ type: string; value: string }[]>(raw.contact_info);
  const email = contactInfo?.find((c) => c.type === "mail")?.value ?? "";

  // Parse services JSON: [{"title":"Dog boarding",...}]
  const servicesJson = safeJsonParse<{ title?: string }[]>(raw.services);
  const services = servicesJson
    ?.map((s) => s.title)
    .filter((t): t is string => typeof t === "string") ?? [];

  // Parse attributes JSON: {"available_attributes":{"from_the_business":["is_owned_by_women"]}}
  const attrJson = safeJsonParse<{
    available_attributes?: Record<string, string[]>;
  }>(raw.attributes);
  const attributes: string[] = [];
  if (attrJson?.available_attributes) {
    for (const values of Object.values(attrJson.available_attributes)) {
      if (Array.isArray(values)) attributes.push(...values);
    }
  }

  // Parse work_time for temporarily_closed
  const workTime = safeJsonParse<{
    work_hours?: { current_status?: string };
  }>(raw.work_time);
  const temporarilyClosed = workTime?.work_hours?.current_status === "temporarily_closed";

  // Clean phone (may come as number)
  let phone = String(mapped.phone ?? "").trim();
  if (phone && /^\d+$/.test(phone) && phone.length > 8) {
    phone = `+${phone}`;
  }

  return {
    name: String(mapped.name).trim(),
    city: String(mapped.city ?? "").trim(),
    region: String(mapped.region ?? "").trim(),
    address: String(mapped.address ?? "").trim(),
    zip: String(mapped.zip ?? "").trim(),
    website: String(mapped.website ?? "").trim(),
    phone,
    email,
    latitude: typeof mapped.latitude === "number" ? mapped.latitude : undefined,
    longitude: typeof mapped.longitude === "number" ? mapped.longitude : undefined,
    coverImage: String(mapped.coverImage ?? "").trim(),
    category: String(mapped.category ?? "").trim(),
    rating: ratingJson?.value,
    ratingCount: ratingJson?.votes_count,
    services,
    attributes: attributes.slice(0, 10),
    existingDescription: String(mapped.existingDescription ?? "").trim(),
    temporarilyClosed,
    placeId: String(mapped.placeId ?? "").trim(),
  };
}

export function ImportTab({
  locales,
}: {
  locales: { code: string; nativeName: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [invalidRows, setInvalidRows] = useState(0);
  const [message, setMessage] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [importResult, setImportResult] = useState<{
    created: number;
    skipped: number;
    errors: string[];
    jobIds?: string[];
    categoriesCreated?: string[];
  } | null>(null);

  const [selectedLocales, setSelectedLocales] = useState<string[]>(["en"]);
  const [autoQueueAi, setAutoQueueAi] = useState(true);

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setImportResult(null);
    setMessage(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

        const parsed: ParsedRow[] = [];
        let invalid = 0;
        for (const raw of jsonRows) {
          const mapped = mapRow(raw);
          if (mapped) parsed.push(mapped);
          else invalid++;
        }
        setRows(parsed);
        setInvalidRows(invalid);
        setMessage({
          kind: "info",
          text: `Parsed ${parsed.length} valid rows${invalid > 0 ? ` (${invalid} skipped: missing name)` : ""} from ${file.name}.`,
        });
      } catch (err) {
        setMessage({
          kind: "error",
          text: `Failed to parse file: ${err instanceof Error ? err.message : "unknown error"}`,
        });
        setRows([]);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function handleImport() {
    if (!rows.length) return;
    startTransition(async () => {
      setMessage(null);
      const result = await importListings({
        rows: rows as unknown as Record<string, unknown>[],
        locales: selectedLocales,
        autoQueueAi,
        batchSize: 10,
      });
      if (result.ok) {
        setImportResult(result);
        const catInfo = result.categoriesCreated?.length
          ? ` Categories created: ${result.categoriesCreated.join(", ")}.`
          : "";
        setMessage({
          kind: "ok",
          text: `Imported ${result.created} listings (${result.skipped} duplicates skipped).${
            result.jobIds?.length ? ` ${result.jobIds.length} AI generation jobs queued.` : ""
          }${catInfo}`,
        });
        router.refresh();
      } else {
        setMessage({ kind: "error", text: result.error ?? "Import failed." });
      }
    });
  }

  const toggleLocale = (code: string) =>
    setSelectedLocales((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );

  const cities = [...new Set(rows.map((r) => r.city).filter(Boolean))].sort();
  const detectedCategories = new Map<string, number>();
  for (const r of rows) {
    if (r.category) {
      detectedCategories.set(r.category, (detectedCategories.get(r.category) ?? 0) + 1);
    }
  }
  const categoriesWithoutCategory = rows.filter((r) => !r.category).length;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: Upload + config */}
      <div className="space-y-4 lg:col-span-2">
        {message && (
          <p
            role="status"
            className={`rounded-lg px-3.5 py-2.5 text-sm ${
              message.kind === "ok"
                ? "bg-emerald-50 text-emerald-800"
                : message.kind === "error"
                  ? "bg-red-50 text-red-800"
                  : "bg-sky-50 text-sky-800"
            }`}
          >
            {message.text}
          </p>
        )}

        <div
          className="card cursor-pointer border-2 border-dashed p-8 text-center transition-colors hover:border-brand-400"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file) {
              const input = fileRef.current;
              if (input) {
                const dt = new DataTransfer();
                dt.items.add(file);
                input.files = dt.files;
                handleFile({ target: { files: input.files } } as React.ChangeEvent<HTMLInputElement>);
              }
            }
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={handleFile}
          />
          <div className="text-4xl">📄</div>
          <p className="mt-3 font-semibold">
            {fileName || "Drop .xlsx / .csv file here or click to browse"}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Supported columns: title/name, city, address, phone, website, rating, services,
            latitude, longitude, main_image, description, and more
          </p>
        </div>

        {rows.length > 0 && (
          <>
            {/* Preview stats */}
            <div className="card p-5">
              <h3 className="font-semibold">Preview: {rows.length} listings ready to import</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-2xl font-bold text-brand-700">{rows.length}</p>
                  <p className="text-xs text-stone-500">valid rows</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{cities.length}</p>
                  <p className="text-xs text-stone-500">unique cities</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{rows.filter((r) => r.website).length}</p>
                  <p className="text-xs text-stone-500">with website</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{rows.filter((r) => r.rating).length}</p>
                  <p className="text-xs text-stone-500">with rating</p>
                </div>
              </div>

              {/* First 5 rows preview table */}
              <div className="mt-4 max-h-48 overflow-auto rounded-lg border border-stone-200">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-stone-50">
                    <tr className="text-left text-stone-500">
                      <th className="px-3 py-2 font-medium">Name</th>
                      <th className="px-3 py-2 font-medium">City</th>
                      <th className="px-3 py-2 font-medium">Category</th>
                      <th className="px-3 py-2 font-medium">Rating</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {rows.slice(0, 8).map((row, i) => (
                      <tr key={i}>
                        <td className="max-w-40 truncate px-3 py-2 font-medium">{row.name}</td>
                        <td className="px-3 py-2">{row.city || "—"}</td>
                        <td className="px-3 py-2">{row.category || "—"}</td>
                        <td className="px-3 py-2">{row.rating ? `${row.rating}★` : "—"}</td>
                        <td className="px-3 py-2">
                          {row.temporarilyClosed ? (
                            <span className="text-red-600">closed</span>
                          ) : (
                            <span className="text-emerald-700">active</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > 8 && (
                <p className="mt-2 text-center text-xs text-stone-400">
                  … and {rows.length - 8} more rows
                </p>
              )}
            </div>

            {/* Import configuration */}
            <div className="card space-y-4 p-5">
              <h3 className="font-semibold">Import settings</h3>

              {/* Auto-detected categories from file */}
              <div>
                <p className="label">Categories (auto-detected from file)</p>
                {detectedCategories.size > 0 ? (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <ul className="space-y-1.5 text-sm">
                      {[...detectedCategories.entries()]
                        .sort((a, b) => b[1] - a[1])
                        .map(([name, count]) => (
                          <li key={name} className="flex items-center justify-between">
                            <span className="font-medium text-emerald-900">{name}</span>
                            <span className="text-xs text-emerald-700">
                              {count} listings → auto-created if not in system
                            </span>
                          </li>
                        ))}
                    </ul>
                    {categoriesWithoutCategory > 0 && (
                      <p className="mt-2 border-t border-emerald-200 pt-2 text-xs text-emerald-700">
                        {categoriesWithoutCategory} rows without category → imported without category
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-sm text-stone-600">
                    No category column detected in file — listings will be imported without categories.
                    You can assign them later in the Listings editor.
                  </p>
                )}
              </div>

              <div>
                <p className="label">Generate AI content in</p>
                <div className="flex flex-wrap gap-2">
                  {locales.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => toggleLocale(l.code)}
                      className={`badge border px-3 py-1.5 ${
                        selectedLocales.includes(l.code)
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      {l.nativeName} ({l.code.toUpperCase()})
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-brand-600"
                  checked={autoQueueAi}
                  onChange={(e) => setAutoQueueAi(e.target.checked)}
                />
                <span>
                  <span className="font-medium">Auto-generate descriptions with AI</span>
                  <span className="block text-xs text-stone-500">
                    Creates SEO-optimized descriptions (E-E-A-T compliant, local SEO keywords,
                    citable content) for each listing in the selected languages. Results are
                    saved as drafts for review.
                  </span>
                </span>
              </label>

              <button
                type="button"
                onClick={handleImport}
                disabled={pending || selectedLocales.length === 0}
                className="btn-primary w-full"
              >
                {pending
                  ? "Importing…"
                  : `Import ${rows.length} listings${autoQueueAi ? " + generate AI content" : ""}`}
              </button>
            </div>
          </>
        )}

        {importResult && (
          <div className="card p-5">
            <h3 className="font-semibold text-emerald-800">Import complete</h3>
            <p className="mt-2 text-sm">
              ✅ {importResult.created} listings created · {importResult.skipped} duplicates skipped
              {importResult.jobIds?.length ? ` · ${importResult.jobIds.length} AI jobs queued (batches of 10)` : ""}
            </p>
            {importResult.categoriesCreated && importResult.categoriesCreated.length > 0 && (
              <p className="mt-2 text-sm text-emerald-700">
                📂 Categories created: {importResult.categoriesCreated.join(", ")}
              </p>
            )}
            {importResult.errors.length > 0 && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-red-700">
                  {importResult.errors.length} errors — view details
                </summary>
                <ul className="mt-2 max-h-32 overflow-auto text-xs text-red-600">
                  {importResult.errors.slice(0, 20).map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </details>
            )}
            <p className="mt-3 text-xs text-stone-500">
              Listings are created as <strong>drafts</strong> — review them in the{" "}
              <a href="/admin/listings?status=draft" className="text-brand-700 underline">
                Listings
              </a>{" "}
              section, then publish when ready.
            </p>
          </div>
        )}
      </div>

      {/* Right: How it works */}
      <aside className="card h-fit space-y-4 p-5 text-sm text-stone-600">
        <h2 className="font-semibold text-ink">How bulk import works</h2>
        <ol className="list-decimal space-y-2.5 pl-4">
          <li>Upload a .xlsx or .csv file with your business data</li>
          <li>
            Columns are auto-mapped — Google Maps exports work out of the box
            (title, address_info_city, rating, services, etc.)
          </li>
          <li>Duplicate businesses are detected by Place ID or name+city</li>
          <li>
            AI generates unique, SEO-optimized descriptions per listing:
            <ul className="mt-1.5 list-disc pl-4 text-xs text-stone-500">
              <li>E-E-A-T: only uses provided facts</li>
              <li>Local SEO: city + service keywords naturally</li>
              <li>AI Search (GEO): citable, structured sentences</li>
              <li>Schema-ready: title, meta description, keywords</li>
            </ul>
          </li>
          <li>Everything is saved as <strong>draft</strong> for your review</li>
        </ol>

        <div className="rounded-lg bg-brand-50 p-3 text-xs text-brand-900">
          <p className="font-semibold">Batch processing</p>
          <p className="mt-1">
            AI generation runs in batches of 10 listings. For {rows.length || "N"} listings ×{" "}
            {selectedLocales.length} languages, expect ~{Math.ceil((rows.length * selectedLocales.length) / 10)} batches.
            Monitor progress in the jobs table below.
          </p>
        </div>
      </aside>
    </div>
  );
}
