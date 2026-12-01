import { useState, type FormEvent } from "react";
import { site } from "@/content/site";

const SERVICE_OPTIONS = [
  "AI agent",
  "Website or web app",
  "Workflow automation",
  "Not sure yet",
] as const;

interface CountryOption {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  placeholder: string;
  minDigits: number;
  maxDigits: number;
  stripLeadingZero: boolean;
  pattern: RegExp;
  errorMessage: string;
}

const COUNTRIES: readonly CountryOption[] = [
  {
    code: "IN",
    name: "India",
    flag: "🇮🇳",
    dialCode: "+91",
    placeholder: "98765 43210",
    minDigits: 10,
    maxDigits: 10,
    stripLeadingZero: true,
    pattern: /^[6-9]\d{9}$/,
    errorMessage: "Enter a valid 10-digit Indian mobile number (starts with 6–9).",
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    dialCode: "+1",
    placeholder: "555 234 5678",
    minDigits: 10,
    maxDigits: 10,
    stripLeadingZero: false,
    pattern: /^[2-9]\d{9}$/,
    errorMessage: "Enter a valid 10-digit US phone number.",
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    dialCode: "+44",
    placeholder: "7700 900123",
    minDigits: 9,
    maxDigits: 10,
    stripLeadingZero: true,
    pattern: /^[12378]\d{8,9}$/,
    errorMessage: "Enter a valid 9–10 digit UK phone number.",
  },
  {
    code: "CA",
    name: "Canada",
    flag: "🇨🇦",
    dialCode: "+1",
    placeholder: "416 555 0198",
    minDigits: 10,
    maxDigits: 10,
    stripLeadingZero: false,
    pattern: /^[2-9]\d{9}$/,
    errorMessage: "Enter a valid 10-digit Canadian phone number.",
  },
  {
    code: "AU",
    name: "Australia",
    flag: "🇦🇺",
    dialCode: "+61",
    placeholder: "412 345 678",
    minDigits: 9,
    maxDigits: 9,
    stripLeadingZero: true,
    pattern: /^[23478]\d{8}$/,
    errorMessage: "Enter a valid 9-digit Australian phone number.",
  },
  {
    code: "AE",
    name: "UAE",
    flag: "🇦🇪",
    dialCode: "+971",
    placeholder: "50 123 4567",
    minDigits: 8,
    maxDigits: 9,
    stripLeadingZero: true,
    pattern: /^(?:5\d{8}|[2-4679]\d{7})$/,
    errorMessage: "Enter a valid UAE number (9-digit mobile or 8-digit landline).",
  },
  {
    code: "SG",
    name: "Singapore",
    flag: "🇸🇬",
    dialCode: "+65",
    placeholder: "8123 4567",
    minDigits: 8,
    maxDigits: 8,
    stripLeadingZero: false,
    pattern: /^[3689]\d{7}$/,
    errorMessage: "Enter a valid 8-digit Singapore number (starts with 3, 6, 8, or 9).",
  },
  {
    code: "DE",
    name: "Germany",
    flag: "🇩🇪",
    dialCode: "+49",
    placeholder: "151 2345 6789",
    minDigits: 10,
    maxDigits: 11,
    stripLeadingZero: true,
    pattern: /^[1-9]\d{9,10}$/,
    errorMessage: "Enter a valid 10–11 digit German phone number.",
  },
  {
    code: "NL",
    name: "Netherlands",
    flag: "🇳🇱",
    dialCode: "+31",
    placeholder: "6 1234 5678",
    minDigits: 9,
    maxDigits: 9,
    stripLeadingZero: true,
    pattern: /^[1-9]\d{8}$/,
    errorMessage: "Enter a valid 9-digit Dutch phone number.",
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    flag: "🇸🇦",
    dialCode: "+966",
    placeholder: "50 123 4567",
    minDigits: 9,
    maxDigits: 9,
    stripLeadingZero: true,
    pattern: /^[15]\d{8}$/,
    errorMessage: "Enter a valid 9-digit Saudi number (starts with 5 or 1).",
  },
  {
    code: "QA",
    name: "Qatar",
    flag: "🇶🇦",
    dialCode: "+974",
    placeholder: "5512 3456",
    minDigits: 8,
    maxDigits: 8,
    stripLeadingZero: false,
    pattern: /^[34567]\d{7}$/,
    errorMessage: "Enter a valid 8-digit Qatar phone number.",
  },
];

function validatePhone(raw: string, country: CountryOption): { valid: boolean; normalized: string; error: string } {
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, "");
  const dialDigits = country.dialCode.slice(1);

  if ((trimmed.startsWith("+") || digits.length > country.maxDigits) && digits.startsWith(dialDigits)) {
    digits = digits.slice(dialDigits.length);
  }
  if (country.stripLeadingZero && digits.startsWith("0") && digits.length > country.minDigits) {
    digits = digits.slice(1);
  }

  if (!digits || !country.pattern.test(digits)) {
    return { valid: false, normalized: "", error: country.errorMessage };
  }
  return { valid: true, normalized: `${country.dialCode} ${digits}`, error: "" };
}

export default function DreiFooter() {
  const [service, setService] = useState<(typeof SERVICE_OPTIONS)[number]>(SERVICE_OPTIONS[0]);
  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState("IN");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [submitted, setSubmitted] = useState<{
    service: string;
    name: string;
    phone: string;
  } | null>(null);

  const selectedCountry = COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const result = validatePhone(phone, selectedCountry);
    if (!result.valid) {
      setPhoneError(result.error);
      return;
    }

    setPhoneError("");
    setSubmitted({ service, name: trimmedName, phone: result.normalized });
  };

  return (
    <footer id="contact" className="contact-footer relative overflow-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-96 max-w-3xl rounded-full bg-primary-soft/10 blur-[120px]"
      />

      <div className="portfolio-wrap relative">
        <div className="contact-layout">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-background/70 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-primary-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-soft" />
              <span>Get in touch · Replies within 24h</span>
            </div>

            <h2 className="mx-auto mt-5">Let’s talk about your project.</h2>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
              Choose what you need and leave your number. I’ll call you back to discuss the details.
            </p>
          </div>

          <div className="mx-auto mt-10 w-full max-w-xl rounded-3xl border border-white/80 bg-[#ffffff] p-6 text-[#101216] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)] sm:p-9">
            {submitted ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#101216] text-[#f5f4f0]">
                  <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden>
                    <path
                      d="m5 10.5 3.2 3.2L15 7"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#101216]">
                  Request received
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#4f545f]">
                  Thanks, <span className="font-medium text-[#101216]">{submitted.name}</span>. I’ll
                  reach out at <span className="font-medium text-[#101216]">{submitted.phone}</span>{" "}
                  about <span className="font-medium text-[#101216]">{submitted.service}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    setName("");
                    setPhone("");
                    setPhoneError("");
                  }}
                  className="mt-6 inline-flex items-center justify-center rounded-xl border border-[#d6d9e0] bg-[#f6f7f9] px-4 py-2 text-xs font-medium text-[#101216] transition-colors hover:bg-[#eceef2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101216]"
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#555a65]"
                    >
                      What do you need?
                    </label>
                    <div className="relative mt-2">
                      <select
                        id="contact-service"
                        value={service}
                        onChange={(e) =>
                          setService(e.target.value as (typeof SERVICE_OPTIONS)[number])
                        }
                        className="h-12 w-full appearance-none rounded-xl border border-[#d6d9e0] bg-[#f8f9fb] px-4 pr-10 text-sm font-medium text-[#101216] transition-colors hover:border-[#b5bac4] focus:border-[#101216] focus:bg-white focus:ring-2 focus:ring-[#101216]/10 focus:outline-none"
                      >
                        {SERVICE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555a65]"
                      >
                        <path
                          d="m5.5 7.5 4.5 4.5 4.5-4.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#555a65]"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="mt-2 h-12 w-full rounded-xl border border-[#d6d9e0] bg-[#f8f9fb] px-4 text-sm text-[#101216] placeholder:text-[#8b919d] transition-colors hover:border-[#b5bac4] focus:border-[#101216] focus:bg-white focus:ring-2 focus:ring-[#101216]/10 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="grid gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <label
                        htmlFor="contact-country"
                        className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#555a65]"
                      >
                        Country
                      </label>
                      <div className="relative mt-2">
                        <select
                          id="contact-country"
                          value={countryCode}
                          onChange={(e) => {
                            const nextCode = e.target.value;
                            setCountryCode(nextCode);
                            if (phoneError) {
                              const nextCountry =
                                COUNTRIES.find((c) => c.code === nextCode) ?? COUNTRIES[0];
                              const check = validatePhone(phone, nextCountry);
                              setPhoneError(check.valid ? "" : check.error);
                            }
                          }}
                          className="h-12 w-full appearance-none rounded-xl border border-[#d6d9e0] bg-[#f8f9fb] px-3.5 pr-9 text-sm font-medium text-[#101216] transition-colors hover:border-[#b5bac4] focus:border-[#101216] focus:bg-white focus:ring-2 focus:ring-[#101216]/10 focus:outline-none"
                        >
                          {COUNTRIES.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.flag} {country.name} ({country.dialCode})
                            </option>
                          ))}
                        </select>
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          aria-hidden
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555a65]"
                        >
                          <path
                            d="m5.5 7.5 4.5 4.5 4.5-4.5"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <label
                        htmlFor="contact-phone"
                        className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#555a65]"
                      >
                        Phone number
                      </label>
                      <div className="relative mt-2 flex items-center">
                        <span className="pointer-events-none absolute left-3.5 select-none font-mono text-xs font-medium text-[#555a65]">
                          {selectedCountry.dialCode}
                        </span>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          autoComplete="tel-national"
                          value={phone}
                          aria-invalid={Boolean(phoneError)}
                          aria-describedby={phoneError ? "contact-phone-error" : undefined}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPhone(val);
                            if (phoneError) {
                              const check = validatePhone(val, selectedCountry);
                              setPhoneError(check.valid ? "" : check.error);
                            }
                          }}
                          onBlur={() => {
                            if (phone.trim()) {
                              const check = validatePhone(phone, selectedCountry);
                              setPhoneError(check.valid ? "" : check.error);
                            }
                          }}
                          placeholder={selectedCountry.placeholder}
                          className={`h-12 w-full rounded-xl border bg-[#f8f9fb] pr-4 text-sm text-[#101216] placeholder:text-[#8b919d] transition-colors focus:bg-white focus:ring-2 focus:outline-none ${
                            selectedCountry.dialCode.length >= 4 ? "pl-14" : "pl-12"
                          } ${
                            phoneError
                              ? "border-[#dc2626] focus:border-[#dc2626] focus:ring-[#dc2626]/15"
                              : "border-[#d6d9e0] hover:border-[#b5bac4] focus:border-[#101216] focus:ring-[#101216]/10"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                  {phoneError && (
                    <p
                      id="contact-phone-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-[#dc2626]"
                    >
                      {phoneError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="group relative flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#101216] px-6 text-sm font-semibold text-[#f5f4f0] shadow-[0_14px_30px_-12px_rgba(16,18,22,0.75)] transition-all duration-200 hover:bg-[#1d2027] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101216]"
                >
                  <span>Request a callback</span>
                  <span
                    aria-hidden
                    className="font-mono transition-transform duration-200 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </button>

                <p className="text-center font-mono text-[11px] text-[#6b707b]">
                  Direct conversation · No obligation
                </p>
              </form>
            )}
          </div>
        </div>

        <div className="contact-meta">
          <div>
            <p className="wordmark">{site.name}</p>
            <p>{site.role}</p>
          </div>
          <ul>
            {site.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
