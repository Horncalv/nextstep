import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabaseClient";

const CATEGORIES = ["all", "food", "housing", "essentials", "health", "jobs", "legal"];

export default function App() {
  const [budget, setBudget] = useState(0);
  const [category, setCategory] = useState("all");
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);
      setErr("");

      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .order("cost_min", { ascending: true });

      if (!alive) return;

      if (error) {
        setErr(error.message);
        setResources([]);
      } else {
        setResources(data || []);
      }

      setLoading(false);
    }

    load();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const catOk = category === "all" || r.category === category;

      const minOk = typeof r.cost_min === "number" ? r.cost_min <= budget : true;
      const maxOk =
        r.cost_max === null || typeof r.cost_max !== "number" ? true : budget <= r.cost_max;

      return catOk && minOk && maxOk;
    });
  }, [resources, budget, category]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto max-w-3xl p-6">
        <header className="mb-6">
          <h1 className="text-3xl font-black">NextStep</h1>
          <p className="text-zinc-600">Enter your budget and find resources.</p>
        </header>

        <div className="rounded-2xl bg-white p-5 shadow-sm border border-zinc-200 mb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2">Budget: ${budget}</label>
              <input
                type="range"
                min={0}
                max={100}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-zinc-500 mt-1">
                <span>$0</span>
                <span>$100</span>
              </div>
            </div>

            <div className="w-full sm:w-56">
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All" : c[0].toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm border border-zinc-200">
          {loading && <p className="text-zinc-600">Loading resources…</p>}
          {err && <p className="text-red-600">Error: {err}</p>}

          {!loading && !err && (
            <>
              <p className="text-sm text-zinc-600 mb-4">
                Showing <span className="font-semibold">{filtered.length}</span> results
              </p>

              <div className="space-y-3">
                {filtered.map((r) => (
                  <div key={r.id} className="rounded-xl border border-zinc-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-semibold">{r.name}</h2>
                        <p className="text-sm text-zinc-600">
                          {r.category} •{" "}
                          {r.cost_min === 0 && (r.cost_max === 0 || r.cost_max === null)
                            ? "Free"
                            : `$${r.cost_min}${r.cost_max != null ? `–$${r.cost_max}` : "+"}`}
                        </p>

                        {(r.address || r.city || r.state) && (
                          <p className="text-sm text-zinc-600 mt-1">
                            {[r.address, r.city, r.state].filter(Boolean).join(", ")}
                          </p>
                        )}

                        {r.hours && <p className="text-sm text-zinc-600 mt-1">Hours: {r.hours}</p>}
                        {r.notes && <p className="text-sm text-zinc-600 mt-1">{r.notes}</p>}
                      </div>

                      {r.url && (
                        <a
                          className="shrink-0 rounded-xl bg-zinc-900 text-white px-3 py-2 text-sm hover:bg-zinc-800"
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open
                        </a>
                      )}
                    </div>
                  </div>
                ))}

                {filtered.length === 0 && (
                  <p className="text-zinc-600">No results for that budget/category.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
