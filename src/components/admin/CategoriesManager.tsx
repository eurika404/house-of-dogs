"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCategory, saveCategory } from "@/lib/actions/categories";

export type CategoryRow = {
  id: string;
  type: string;
  translations: Record<string, { name: string; description?: string | null }>;
  usage: number;
};

export function CategoriesManager({
  categories,
  locales,
}: {
  categories: CategoryRow[];
  locales: { code: string; nativeName: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) {
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        setMessage({ kind: "ok", text: okText });
        setEditing(null);
        router.refresh();
      } else {
        setMessage({ kind: "error", text: result.error ?? "Something went wrong." });
      }
    });
  }

  return (
    <div>
      {message && (
        <p
          role="status"
          className={`mb-4 rounded-lg px-3.5 py-2.5 text-sm ${
            message.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {(["listing", "article"] as const).map((type) => (
          <div key={type}>
            <h2 className="font-display text-lg font-bold capitalize">
              {type === "listing" ? "Directory categories" : "Article categories"}
            </h2>
            <div className="card mt-3 divide-y divide-stone-100">
              {categories.filter((c) => c.type === type).length === 0 && (
                <p className="px-4 py-6 text-sm text-stone-500">No categories yet.</p>
              )}
              {categories
                .filter((c) => c.type === type)
                .map((cat) => (
                  <div key={cat.id} className="p-4">
                    {editing === cat.id ? (
                      <CategoryForm
                        locales={locales}
                        pending={pending}
                        initial={cat}
                        onCancel={() => setEditing(null)}
                        onSubmit={(values) =>
                          run(
                            () => saveCategory({ id: cat.id, type, translations: values }),
                            "Category saved.",
                          )
                        }
                      />
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium">
                            {cat.translations[locales[0]?.code ?? "en"]?.name ?? cat.id}
                          </p>
                          <p className="text-xs text-stone-500">
                            {Object.entries(cat.translations)
                              .map(([code, t]) => `${code.toUpperCase()}: ${t.name}`)
                              .join(" · ")}{" "}
                            · {cat.usage} assigned
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            className="btn-ghost px-2.5 text-xs"
                            onClick={() => setEditing(cat.id)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={pending}
                            className="btn-ghost px-2.5 text-xs text-red-700"
                            onClick={() => run(() => deleteCategory({ id: cat.id }), "Category deleted.")}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              <div className="p-4">
                {editing === `new-${type}` ? (
                  <CategoryForm
                    locales={locales}
                    pending={pending}
                    initial={null}
                    onCancel={() => setEditing(null)}
                    onSubmit={(values) =>
                      run(() => saveCategory({ type, translations: values }), "Category created.")
                    }
                  />
                ) : (
                  <button
                    type="button"
                    className="btn-secondary text-sm"
                    onClick={() => setEditing(`new-${type}`)}
                  >
                    + Add category
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryForm({
  locales,
  pending,
  initial,
  onSubmit,
  onCancel,
}: {
  locales: { code: string; nativeName: string }[];
  pending: boolean;
  initial: CategoryRow | null;
  onSubmit: (values: { locale: string; name: string; description?: string }[]) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(
    locales.map((l) => ({
      locale: l.code,
      name: initial?.translations[l.code]?.name ?? "",
      description: initial?.translations[l.code]?.description ?? "",
    })),
  );

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
      }}
    >
      {values.map((v, idx) => (
        <div key={v.locale} className="grid gap-2 sm:grid-cols-2">
          <div>
            <label className="label text-xs">Name ({v.locale.toUpperCase()})</label>
            <input
              className="input text-sm"
              value={v.name}
              autoFocus={idx === 0}
              onChange={(e) =>
                setValues((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
              }
            />
          </div>
          <div>
            <label className="label text-xs">Description (optional)</label>
            <input
              className="input text-sm"
              value={v.description ?? ""}
              onChange={(e) =>
                setValues((prev) => prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
              }
            />
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="btn-primary text-sm">
          {pending ? "Saving…" : "Save category"}
        </button>
        <button type="button" className="btn-secondary text-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
