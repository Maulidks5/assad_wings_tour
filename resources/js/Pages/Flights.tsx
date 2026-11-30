import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowRight, CheckCircle2, Plane } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { Footer } from "@/Components/Footer";
import { Navbar } from "@/Components/Navbar";

const inputClass = "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return <label className="block space-y-1.5 text-sm font-semibold">
        <span>{label}</span>
        {children}
        {error && <span className="block font-normal text-red-700">{error}</span>}
    </label>;
}

export default function Flights({ cabins, today, submittedReference }: {
    cabins: Record<string, string>;
    today: string;
    submittedReference: string | null;
}) {
    const form = useForm({
        trip_type: "return", origin: "", destination: "", departure_date: "", return_date: "",
        adults: 1, children: 0, infants: 0, cabin: "economy",
        name: "", email: "", phone: "", notes: "", consent: false, website: "",
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post("/flights", { onSuccess: () => form.reset() });
    }

    return <>
        <Head>
            <title>Flights & Air Tickets</title>
            <meta name="description" content="Request a quote for domestic and international flights from Assad Wings Tours and Travel in Zanzibar." />
        </Head>
        <Navbar />
        <main className="bg-[var(--sand)]">
            <section className="bg-[var(--ocean)] text-white">
                <div className="relative isolate mx-auto max-w-7xl overflow-hidden px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
                    <Plane aria-hidden="true" className="pointer-events-none absolute -right-4 -top-6 -z-10 h-64 w-64 -rotate-12 text-white/10 sm:right-14" strokeWidth={0.75} />
                    <h1 className="max-w-3xl text-4xl font-extrabold sm:text-6xl">Flights &amp; Air Tickets</h1>
                    <p className="mt-4 max-w-xl text-base leading-7 text-white/85 sm:text-lg">Tell us where you want to go. Our Zanzibar team will check domestic or international flight options and send you a quote.</p>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:px-10 lg:py-14">
                {submittedReference ? <div role="status" className="rounded-3xl border bg-white p-7 shadow-sm">
                    <CheckCircle2 className="h-8 w-8 text-primary" />
                    <h2 className="mt-4 text-2xl font-extrabold">Flight request received</h2>
                    <p className="mt-3">Your reference is <strong>{submittedReference}</strong>. Keep it handy if you contact our office.</p>
                    <p className="mt-2 text-slate-600">Our team will check flight options and contact you. No payment is due at this stage.</p>
                    <Link href="/flights" className="mt-6 inline-block font-bold text-primary underline">Request another quote</Link>
                </div> : <form onSubmit={submit} className="space-y-7 rounded-3xl border bg-white p-5 shadow-sm sm:p-8">
                    <h2 className="text-2xl font-extrabold sm:text-3xl">Request a flight quote</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Trip type" error={form.errors.trip_type}>
                            <select className={inputClass} value={form.data.trip_type} onChange={e => form.setData("trip_type", e.target.value)}>
                                <option value="return">Return</option><option value="one_way">One way</option>
                            </select>
                        </Field>
                        <Field label="Cabin" error={form.errors.cabin}>
                            <select className={inputClass} value={form.data.cabin} onChange={e => form.setData("cabin", e.target.value)}>
                                {Object.entries(cabins).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </Field>
                        <Field label="Departure city or airport" error={form.errors.origin}><input className={inputClass} placeholder="e.g. Zanzibar (ZNZ)" maxLength={100} required value={form.data.origin} onChange={e => form.setData("origin", e.target.value)} /></Field>
                        <Field label="Destination city or airport" error={form.errors.destination}><input className={inputClass} placeholder="e.g. Dar es Salaam (DAR)" maxLength={100} required value={form.data.destination} onChange={e => form.setData("destination", e.target.value)} /></Field>
                        <Field label="Departure date" error={form.errors.departure_date}><input className={inputClass} type="date" min={today} required value={form.data.departure_date} onChange={e => form.setData("departure_date", e.target.value)} /></Field>
                        {form.data.trip_type === "return" && <Field label="Return date" error={form.errors.return_date}><input className={inputClass} type="date" min={form.data.departure_date || today} required value={form.data.return_date} onChange={e => form.setData("return_date", e.target.value)} /></Field>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        {([["adults", "Adults", 1], ["children", "Children", 0], ["infants", "Infants", 0]] as const).map(([key, label, min]) =>
                            <Field key={key} label={label} error={form.errors[key]}>
                                <input className={inputClass} type="number" min={min} max={key === "infants" ? form.data.adults : 50} required value={form.data[key]} onChange={e => form.setData(key, e.target.valueAsNumber)} />
                            </Field>
                        )}
                    </div>
                    <fieldset className="border-t border-slate-200 pt-5">
                        <legend className="pr-3 text-lg font-extrabold">Contact details</legend>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Full name" error={form.errors.name}><input className={inputClass} autoComplete="name" maxLength={120} required value={form.data.name} onChange={e => form.setData("name", e.target.value)} /></Field>
                            <Field label="Email" error={form.errors.email}><input className={inputClass} type="email" autoComplete="email" maxLength={190} required value={form.data.email} onChange={e => form.setData("email", e.target.value)} /></Field>
                            <Field label="Phone / WhatsApp (optional)" error={form.errors.phone}><input className={inputClass} type="tel" autoComplete="tel" maxLength={40} value={form.data.phone} onChange={e => form.setData("phone", e.target.value)} /></Field>
                            <div className="sm:col-span-2"><Field label="Travel preferences (optional)" error={form.errors.notes}><textarea className={inputClass} rows={3} maxLength={1500} placeholder="Flexible dates, preferred airlines or baggage needs" value={form.data.notes} onChange={e => form.setData("notes", e.target.value)} /></Field></div>
                        </div>
                    </fieldset>
                    <input aria-hidden="true" tabIndex={-1} autoComplete="off" className="hidden" value={form.data.website} onChange={e => form.setData("website", e.target.value)} />
                    <div>
                        <label className="flex items-start gap-2 text-sm leading-6 text-slate-700">
                            <input className="mt-1.5" type="checkbox" required checked={form.data.consent} onChange={e => form.setData("consent", e.target.checked)} />
                            <span>I agree to be contacted about this flight request.</span>
                        </label>
                        <Link href="/privacy-policy" className="ml-5 text-sm font-semibold text-primary underline">Privacy policy</Link>
                        {form.errors.consent && <p className="mt-1 text-sm text-red-700">{form.errors.consent}</p>}
                        {form.errors.website && <p role="alert" className="mt-1 text-sm text-red-700">{form.errors.website}</p>}
                    </div>
                    <button disabled={form.processing} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--ocean)] px-5 py-3 font-bold text-white hover:bg-primary disabled:opacity-60 sm:w-auto">
                        {form.processing ? "Sending…" : "Send flight request"}<ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </button>
                </form>}
                <aside className="self-start rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-xl font-extrabold">What happens next?</h2>
                    <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-700">
                        <li>We check fares and availability for your trip.</li>
                        <li>We send a quote with baggage allowance and fare conditions.</li>
                        <li>If you accept, we recheck the fare, arrange payment and coordinate ticket issuance.</li>
                    </ol>
                </aside>
            </section>
        </main>
        <Footer />
    </>;
}
