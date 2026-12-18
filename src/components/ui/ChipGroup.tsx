"use client";

type Props = { label: string; options: readonly string[]; value: string[]; onChange: (v: string[]) => void; multiple?: boolean; error?: string };

export default function ChipGroup({ label, options, value, onChange, multiple, error }: Props) {
  const toggle = (o: string) => onChange(multiple ? (value.includes(o) ? value.filter((x) => x !== o) : [...value, o]) : [o]);
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button key={o} type="button" aria-pressed={on} onClick={() => toggle(o)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300"}`}>
              {o}
            </button>
          );
        })}
      </div>
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </fieldset>
  );
}
