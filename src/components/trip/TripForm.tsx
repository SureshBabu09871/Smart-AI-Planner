"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles } from "lucide-react";
import Field from "@/components/ui/Field";
import SelectField from "@/components/ui/SelectField";
import ChipGroup from "@/components/ui/ChipGroup";
import Reveal from "@/components/ui/Reveal";
import { Notice } from "@/components/auth/AuthShell";
import { tripSchema, type TripInput } from "@/utils/trip-schema";
import { CURRENCIES, DIETS, INTERESTS, STAYS, STYLES, TRANSPORT } from "@/utils/trip-options";

type Defaults = { from?: string; to?: string; start?: string };

export default function TripForm({ defaults, edit }: { defaults: Defaults; edit?: { tripId: string; initial: TripInput } }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<TripInput>({
    resolver: zodResolver(tripSchema),
    defaultValues: edit?.initial ?? {
      startingLocation: defaults.from ?? "", destination: defaults.to ?? "", startDate: defaults.start ?? "", endDate: "",
      adults: 1, children: 0, budget: undefined, currency: "USD", travelStyle: "Standard", interests: [],
      transportation: "Any", accommodation: "Any", dietary: [], notes: "",
    },
  });
  const [adults, children, style, interests, dietary] = watch(["adults", "children", "travelStyle", "interests", "dietary"]);
  const travelers = (Number(adults) || 0) + (Number(children) || 0);

  async function submit(v: TripInput, regenerate = true) {
    setError("");
    try {
      const res = edit
        ? await fetch(`/api/trips/${edit.tripId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, regenerate }) })
        : await fetch("/api/trips/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error ?? "Could not generate your trip. Please try again.");
      router.push(`/trips/${edit?.tripId ?? data.id}`);
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit((v) => submit(v))} className="space-y-6" noValidate>
      <Reveal className="card space-y-4">
        <h2 className="text-lg font-semibold">Where and when</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starting location" placeholder="e.g. Hyderabad" error={errors.startingLocation?.message} {...register("startingLocation")} />
          <Field label="Destination (city or country)" placeholder="e.g. Kyoto, Japan" error={errors.destination?.message} {...register("destination")} />
          <Field label="Departure date" type="date" min={today} error={errors.startDate?.message} {...register("startDate")} />
          <Field label="Return date" type="date" min={watch("startDate") || today} error={errors.endDate?.message} {...register("endDate")} />
        </div>
      </Reveal>

      <Reveal className="card space-y-4">
        <h2 className="text-lg font-semibold">Travelers and budget</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Adults" type="number" min={1} error={errors.adults?.message} {...register("adults", { valueAsNumber: true })} />
          <Field label="Children" type="number" min={0} error={errors.children?.message} {...register("children", { valueAsNumber: true })} />
          <div className="flex items-end pb-2 text-sm text-slate-500">Total travelers: <b className="ml-1 text-slate-900 dark:text-white">{travelers}</b></div>
          <div className="sm:col-span-2"><Field label="Total travel budget" type="number" min={1} step="any" placeholder="e.g. 2500" error={errors.budget?.message} {...register("budget", { valueAsNumber: true })} /></div>
          <SelectField label="Currency" options={CURRENCIES} {...register("currency")} />
        </div>
      </Reveal>

      <Reveal className="card space-y-5">
        <h2 className="text-lg font-semibold">Style and interests</h2>
        <ChipGroup label="Travel style" options={STYLES} value={[style]} onChange={(v) => setValue("travelStyle", v[0] as TripInput["travelStyle"], { shouldValidate: true })} />
        <ChipGroup label="Interests (pick one or more)" multiple options={INTERESTS} value={interests} onChange={(v) => setValue("interests", v as TripInput["interests"], { shouldValidate: true })} error={errors.interests?.message} />
      </Reveal>

      <Reveal className="card space-y-5">
        <h2 className="text-lg font-semibold">Preferences</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Transportation" options={TRANSPORT} {...register("transportation")} />
          <SelectField label="Accommodation" options={STAYS} {...register("accommodation")} />
        </div>
        <ChipGroup label="Dietary preferences (optional)" multiple options={DIETS} value={dietary} onChange={(v) => setValue("dietary", v as TripInput["dietary"])} />
        <label className="block text-sm font-medium">Additional instructions (optional)
          <textarea rows={3} placeholder="Mobility needs, must-see places, things to avoid…" {...register("notes")} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900" />
          {errors.notes && <span className="mt-1 block text-xs text-red-600">{errors.notes.message}</span>}
        </label>
      </Reveal>

      {error && <Notice type="error">{error}</Notice>}
      <button disabled={isSubmitting} className="btn-primary w-full gap-2 py-4 text-base">
        {isSubmitting ? <><Loader2 className="animate-spin" size={20} /> Generating your trip…</> : <><Sparkles size={20} /> {edit ? "Save and regenerate itinerary" : "Generate My Trip"}</>}
      </button>
      {edit && <button type="button" disabled={isSubmitting} onClick={handleSubmit((v) => submit(v, false))} className="w-full rounded-xl border border-slate-200 py-3 font-semibold">Save details only (keep current itinerary)</button>}
    </form>
  );
}
