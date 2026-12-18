import { forwardRef } from "react";

type Props = { label: string; options: readonly string[]; error?: string } & React.SelectHTMLAttributes<HTMLSelectElement>;

const SelectField = forwardRef<HTMLSelectElement, Props>(({ label, options, error, ...rest }, ref) => (
  <label className="block text-sm font-medium">
    {label}
    <select ref={ref} {...rest} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900">
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
    {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
  </label>
));
SelectField.displayName = "SelectField";
export default SelectField;
