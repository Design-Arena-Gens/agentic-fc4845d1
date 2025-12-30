'use client';

import { FormEvent, useMemo, useState } from "react";
import clsx from "clsx";

type UploadState =
  | { status: "idle" }
  | { status: "submitting"; step: string }
  | {
      status: "success";
      title: string;
      description: string;
      tags: string[];
      youtubeUrl: string | null;
    }
  | { status: "error"; message: string };

const categories = [
  { id: "1", label: "फिल्म और एनीमेशन" },
  { id: "2", label: "ऑटो और वाहन" },
  { id: "10", label: "संगीत" },
  { id: "17", label: "खेल" },
  { id: "19", label: "यात्रा और इवेंट्स" },
  { id: "20", label: "गेमिंग" },
  { id: "22", label: "लोग और ब्लॉग्स" },
  { id: "23", label: "कॉमेडी" },
  { id: "24", label: "मनोरंजन" },
  { id: "25", label: "समाचार और राजनीति" },
  { id: "26", label: "शिक्षा" },
  { id: "27", label: "विज्ञान और टेक्नोलॉजी" },
  { id: "28", label: "गैर-लाभकारी" },
];

export default function Home() {
  const [mode, setMode] = useState<"upload" | "drive">("upload");
  const [scheduleType, setScheduleType] = useState<"now" | "scheduled">("now");
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [log, setLog] = useState<string[]>([]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setState({ status: "submitting", step: "AI मेटाडेटा तैयार हो रहा है..." });
    setLog([
      "AI शीर्षक और विवरण तैयार कर रहा है...",
      "वीडियो YouTube पर अपलोड के लिए तैयार किया जा रहा है...",
    ]);

    const response = await fetch("/api/videos", {
      method: "POST",
      body: formData,
    });

    const body = await response.json();

    if (!response.ok) {
      setState({
        status: "error",
        message: body?.error ?? "अज्ञात त्रुटि हुई।",
      });
      setLog((prev) => [
        ...prev,
        `❌ अपलोड असफल: ${body?.error ?? "अज्ञात त्रुटि"}`,
      ]);
      return;
    }

    setState({
      status: "success",
      title: body.metadata.title,
      description: body.metadata.description,
      tags: body.metadata.tags,
      youtubeUrl: body.youtube?.url ?? null,
    });
    setLog((prev) => [
      ...prev,
      "✅ मेटाडेटा तैयार किया गया।",
      "✅ वीडियो सफलतापूर्वक YouTube पर अपलोड हो गया।",
    ]);
    form.reset();
    setMode("upload");
    setScheduleType("now");
  };

  const statusBanner = useMemo(() => {
    switch (state.status) {
      case "idle":
        return null;
      case "submitting":
        return (
          <div className="rounded-lg border border-dashed border-blue-400 bg-blue-50 p-4 text-sm text-blue-700">
            <p>{state.step}</p>
            <p className="mt-1 text-xs text-blue-600">
              कृपया पेज बंद न करें, प्रक्रिया चल रही है।
            </p>
          </div>
        );
      case "success":
        return (
          <div className="rounded-lg border border-green-400 bg-green-50 p-4 text-sm text-green-700">
            <p>वीडियो सफलतापूर्वक अपलोड हो चुका है।</p>
            {state.youtubeUrl ? (
              <p className="mt-1">
                नया लिंक:{" "}
                <a
                  href={state.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {state.youtubeUrl}
                </a>
              </p>
            ) : null}
          </div>
        );
      case "error":
        return (
          <div className="rounded-lg border border-red-400 bg-red-50 p-4 text-sm text-red-700">
            <p>अपलोड असफल रहा:</p>
            <p className="mt-1 font-medium">{state.message}</p>
          </div>
        );
      default:
        return null;
    }
  }, [state]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/60 px-4 py-1 text-xs uppercase tracking-[0.2em] text-slate-400">
            Auto YouTube Agent
          </div>
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
            एक ही क्लिक में AI से YouTube वीडियो टाइटल, डिस्क्रिप्शन और शेड्यूल्ड
            अपलोड।
          </h1>
          <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
            बस वीडियो या Google Drive लिंक दें। हमारा एजेंट AI से मेटाडेटा तैयार
            करता है और तय समय पर वीडियो सीधे आपके चैनल पर अपलोड कर देता है।
          </p>
        </header>

        {statusBanner}

        <form
          onSubmit={handleSubmit}
          className="grid gap-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-slate-950/40 backdrop-blur"
        >
          <section className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-sm font-semibold text-slate-200">
                वीडियो स्रोत चुनें
              </p>
              <div className="grid gap-3 text-sm">
                <label
                  className={clsx(
                    "flex cursor-pointer items-center justify-between rounded-lg border p-4 transition",
                    mode === "upload"
                      ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-200"
                      : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700",
                  )}
                >
                  <span>
                    <span className="font-semibold">सीधा अपलोड</span>
                    <br />
                    <span className="text-xs text-slate-400">
                      अपने कंप्यूटर से MP4, MOV आदि फाइल चुनें।
                    </span>
                  </span>
                  <input
                    className="hidden"
                    type="radio"
                    name="mode"
                    value="upload"
                    checked={mode === "upload"}
                    onChange={() => setMode("upload")}
                  />
                </label>

                <label
                  className={clsx(
                    "flex cursor-pointer items-center justify-between rounded-lg border p-4 transition",
                    mode === "drive"
                      ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-200"
                      : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700",
                  )}
                >
                  <span>
                    <span className="font-semibold">Google Drive लिंक</span>
                    <br />
                    <span className="text-xs text-slate-400">
                      साझा करने योग्य डायरेक्ट डाउनलोड लिंक प्रदान करें।
                    </span>
                  </span>
                  <input
                    className="hidden"
                    type="radio"
                    name="mode"
                    value="drive"
                    checked={mode === "drive"}
                    onChange={() => setMode("drive")}
                  />
                </label>
              </div>

              {mode === "upload" ? (
                <div className="space-y-2 text-sm">
                  <label
                    htmlFor="videoFile"
                    className="font-semibold text-slate-300"
                  >
                    वीडियो फ़ाइल
                  </label>
                  <input
                    required
                    id="videoFile"
                    name="videoFile"
                    type="file"
                    accept="video/*"
                    className="block w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-300 file:mr-4 file:rounded-md file:border-0 file:bg-emerald-500 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-950 hover:file:bg-emerald-400"
                  />
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <label
                    htmlFor="driveUrl"
                    className="font-semibold text-slate-300"
                  >
                    Google Drive लिंक
                  </label>
                  <input
                    required
                    id="driveUrl"
                    name="driveUrl"
                    type="url"
                    placeholder="https://drive.google.com/uc?export=download&id=..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-sm text-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-5">
              <p className="text-sm font-semibold text-slate-200">
                पब्लिश शेड्यूल
              </p>
              <div className="flex gap-3 text-sm">
                <label
                  className={clsx(
                    "flex-1 cursor-pointer rounded-lg border p-4 text-center transition",
                    scheduleType === "now"
                      ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-200"
                      : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700",
                  )}
                >
                  <span className="font-semibold">तुरंत प्रकाशित करें</span>
                  <input
                    className="hidden"
                    type="radio"
                    name="scheduleType"
                    value="now"
                    checked={scheduleType === "now"}
                    onChange={() => setScheduleType("now")}
                  />
                </label>
                <label
                  className={clsx(
                    "flex-1 cursor-pointer rounded-lg border p-4 text-center transition",
                    scheduleType === "scheduled"
                      ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-200"
                      : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700",
                  )}
                >
                  <span className="font-semibold">
                    निर्धारित समय पर प्रकाशित करें
                  </span>
                  <input
                    className="hidden"
                    type="radio"
                    name="scheduleType"
                    value="scheduled"
                    checked={scheduleType === "scheduled"}
                    onChange={() => setScheduleType("scheduled")}
                  />
                </label>
              </div>

              {scheduleType === "scheduled" ? (
                <div className="space-y-2 text-sm">
                  <label
                    htmlFor="scheduleTime"
                    className="font-semibold text-slate-300"
                  >
                    शेड्यूल समय (ISO datetime)
                  </label>
                  <input
                    required
                    id="scheduleTime"
                    name="scheduleTime"
                    type="datetime-local"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-sm text-slate-200 outline-none focus:border-emerald-500"
                  />
                </div>
              ) : null}

              <div className="space-y-2 text-sm">
                <label htmlFor="categoryId" className="font-semibold">
                  YouTube श्रेणी
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  defaultValue="22"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-sm text-slate-200 outline-none focus:border-emerald-500"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3 text-sm">
              <label htmlFor="topic" className="font-semibold text-slate-300">
                वीडियो का विवरण बताएं
              </label>
              <textarea
                required
                id="topic"
                name="topic"
                rows={6}
                placeholder="वीडियो किस बारे में है? मुख्य बिंदु, CTA, दर्शकों का दर्द बिंदु आदि…"
                className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-4 text-sm leading-relaxed text-slate-200 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid gap-4">
              <div className="space-y-2 text-sm">
                <label
                  htmlFor="keywords"
                  className="font-semibold text-slate-300"
                >
                  प्रमुख कीवर्ड्स (वैकल्पिक)
                </label>
                <input
                  id="keywords"
                  name="keywords"
                  type="text"
                  placeholder="उदाहरण: हाईवे ड्राइविंग टिप्स, लेटेस्ट EV कार"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-sm text-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2 text-sm">
                <label htmlFor="tone" className="font-semibold text-slate-300">
                  वांछित टोन (वैकल्पिक)
                </label>
                <input
                  id="tone"
                  name="tone"
                  type="text"
                  placeholder="जैसे प्रेरक, प्रोफेशनल, मसालेदार आदि"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-sm text-slate-200 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2 text-sm">
                <label
                  htmlFor="language"
                  className="font-semibold text-slate-300"
                >
                  मेटाडेटा भाषा
                </label>
                <select
                  id="language"
                  name="language"
                  defaultValue="hi-IN"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-sm text-slate-200 outline-none focus:border-emerald-500"
                >
                  <option value="hi-IN">Hindi (hi-IN)</option>
                  <option value="hi">Hindi (hi)</option>
                  <option value="en-IN">English India (en-IN)</option>
                  <option value="en">English (en)</option>
                </select>
              </div>
            </div>
          </section>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold tracking-wide text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={state.status === "submitting"}
          >
            {state.status === "submitting" ? "प्रक्रिया जारी है..." : "AI से अपलोड कराएं"}
          </button>
        </form>

        <section className="grid gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold text-slate-100">
            एजेंट एक्टिविटी लॉग
          </h2>
          <div className="grid gap-2 text-sm text-slate-300">
            {log.length === 0 ? (
              <p className="text-slate-500">
                जब आप कोई वीडियो शेड्यूल करेंगे तो यहां सारी प्रगति दिखाई देगी।
              </p>
            ) : (
              log.map((entry, index) => (
                <p key={index} className="rounded bg-slate-950/80 px-3 py-2">
                  {entry}
                </p>
              ))
            )}
          </div>
        </section>

        {state.status === "success" ? (
          <section className="grid gap-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-6">
            <h2 className="text-lg font-semibold text-emerald-200">
              AI द्वारा तैयार किया गया मेटाडेटा
            </h2>
            <div className="grid gap-5 text-sm text-emerald-100">
              <div>
                <h3 className="font-semibold uppercase tracking-wide text-xs text-emerald-300">
                  YouTube शीर्षक
                </h3>
                <p className="mt-2 text-base font-medium text-emerald-100">
                  {state.title}
                </p>
              </div>
              <div>
                <h3 className="font-semibold uppercase tracking-wide text-xs text-emerald-300">
                  विवरण
                </h3>
                <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-emerald-500/40 bg-slate-950/60 p-4 text-sm leading-relaxed text-emerald-100">
                  {state.description}
                </pre>
              </div>
              {state.tags.length > 0 ? (
                <div>
                  <h3 className="font-semibold uppercase tracking-wide text-xs text-emerald-300">
                    सुझाए गए टैग्स
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {state.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
