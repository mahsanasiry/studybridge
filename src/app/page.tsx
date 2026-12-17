"use client";

import { useRef, useState } from "react";

type Quiz = {
  sentence: string;
  sourceSentence: string;
  answer: string;
  choices: string[];
};

const stopWords = new Set(
  "about after again against all also am an and any are as at be because been before being between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves a the".split(" ")
);

const definitions: Record<string, string> = {
  photosynthesis: "The process by which plants use light energy to make sugars from water and carbon dioxide.",
  plants: "Living organisms that usually make their own food using energy from sunlight.",
  chlorophyll: "The green pigment in plants that absorbs energy from sunlight.",
  glucose: "A simple sugar that cells can use as a source of energy.",
  energy: "The ability to cause change or do work.",
  oxygen: "A gas in the air that many living organisms need for respiration.",
  "carbon dioxide": "A gas in the air that plants use during photosynthesis.",
  sunlight: "Light and energy that come from the Sun.",
  water: "A substance essential for life, made of hydrogen and oxygen.",
  roots: "Plant structures that usually absorb water and minerals from the soil.",
  leaves: "Plant structures that often capture sunlight and carry out photosynthesis.",
  ecosystem: "A community of living organisms interacting with their environment.",
  democracy: "A system of government in which people have a role in making political decisions.",
  gravity: "The force of attraction between objects that have mass.",
  molecule: "A group of two or more atoms chemically bonded together.",
  cell: "The basic structural and functional unit of living organisms.",
  evolution: "The change in inherited characteristics of populations over generations.",
  algorithm: "A defined sequence of steps used to solve a problem.",
  hypothesis: "A proposed explanation that can be tested.",
  biodiversity: "The variety of living organisms in a particular area or on Earth.",
  climate: "The long-term pattern of weather conditions in a region.",
  evaporation: "The process in which a liquid changes into a gas.",

  "water vapor": "Water in its gas form, present in the air.",
  "vapor": "A substance in its gas form.",
  "evaporate": "To change from a liquid into a gas.",
  "condensation": "The process in which water vapor cools and changes into liquid droplets.",
  "condense": "To change from a gas into a liquid.",
  "precipitation": "Water that falls from clouds as rain, snow, sleet, or hail.",
  "runoff": "Water that flows over land into rivers, lakes, and other bodies of water.",
  "groundwater": "Water stored beneath Earth's surface.",
  "transpiration": "The release of water vapor from plants into the air.",
  "infiltration": "The process in which water enters and moves through soil.",
  "atmosphere": "The layer of gases surrounding Earth.",
  "droplet": "A very small drop of liquid.",
  "cloud": "A visible collection of tiny water droplets or ice crystals in the atmosphere.",
  "ocean": "A very large body of salt water.",
  "river": "A natural stream of flowing water.",
  "lake": "A body of water surrounded by land.",
  "rain": "Liquid water that falls from clouds.",
  "snow": "Ice crystals that fall from clouds as snowflakes.",
  "heat": "Energy transferred from a warmer object or place to a cooler one.",
  "cycle": "A series of events that repeats in a regular pattern.",
  "collection": "The process of water gathering in bodies of water or other places.",
  "habitat": "The natural environment where an organism lives.",
  "organism": "An individual living thing.",
  "atom": "The smallest unit of an element that retains its chemical properties.",
  "weather": "The condition of the atmosphere at a particular time and place.",};

function analyzeText(input: string) {
  const sentences = input
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

  const words = input.toLowerCase().match(/[a-zA-Z]{4,}/g) || [];
  const frequency = new Map<string, number>();

  for (const word of words) {
    if (!stopWords.has(word)) {
      frequency.set(word, (frequency.get(word) || 0) + 1);
    }
  }

  const keywords = [...frequency.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word]) => word);

  // Rank distinct source sentences using educational and explanatory cues.
  const concepts = sentences
    .map((sentence, index) => {
      let score = 0;

      if (/\b(is the process|is defined as|refers to|means that|is important|consists of)\b/i.test(sentence)) {
        score += 5;
      }

      if (/\b(because|therefore|as a result|causes|leads to|allows|helps)\b/i.test(sentence)) {
        score += 3;
      }

      if (sentence.length >= 55 && sentence.length <= 240) {
        score += 2;
      } else if (sentence.length > 300) {
        score -= 2;
      }

      return { sentence, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 4)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);

  // Only show terms with an actual entry in the built-in glossary.
  const vocabulary = Object.entries(definitions)
    .filter(([term]) => new RegExp("\\b" + term + "\\b", "i").test(input))
    .slice(0, 8)
    .map(([word, definition]) => ({
      word,
      definition,
      sourceSentence:
        sentences.find((sentence) =>
          new RegExp("\\b" + word + "\\b", "i").test(sentence)
        ) ?? ""
    }));

  if (vocabulary.length === 0) {
    vocabulary.push({
      word: "No verified glossary match",
      definition: "This text does not contain a term from StudyBridge's built-in glossary. Check a trusted subject glossary for definitions.",
      sourceSentence: ""
    });
  }

  let quiz: Quiz | null = null;

  for (const sentence of [...sentences].sort((a, b) => b.length - a.length)) {
    const answer = keywords.find((word) =>
      new RegExp("\\b" + word + "\\b", "i").test(sentence)
    );

    if (answer && sentence.length < 350) {
      const choices = [
        answer,
        ...keywords.filter((word) => word !== answer)
      ].slice(0, 4);

      if (choices.length >= 2) {
        quiz = {
          sentence: sentence.replace(
            new RegExp("\\b" + answer + "\\b", "i"),
            "_____"
          ),
          answer,
          sourceSentence: sentence,
          choices: choices.sort((a, b) => a.localeCompare(b))
        };
        break;
      }
    }
  }

  return {
    sentences,
    concepts,
    vocabulary,
    quiz,
    wordCount: words.length
  };
}
export default function Home() {
  const [input, setInput] = useState("");
  const [study, setStudy] = useState<ReturnType<typeof analyzeText> | null>(null);
  const [selected, setSelected] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [readingIndex, setReadingIndex] = useState(0);
  const [fontSize, setFontSize] = useState(17);
  const [spacing, setSpacing] = useState(1.8);
  const [highContrast, setHighContrast] = useState(false);
  const [error, setError] = useState("");
  const [speechStatus, setSpeechStatus] = useState<"idle" | "playing" | "paused">("idle");
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  function createGuide() {
    setError("");
    setStudy(null);
    setSelected("");
    setRevealed(false);
    setReadingIndex(0);

    if (input.trim().length < 80) {
      setError("Please enter at least 80 characters so we have enough material to work with.");
      return;
    }

    if (input.length > 12000) {
      setError("Please keep your text under 12,000 characters.");
      return;
    }

    const result = analyzeText(input);

    if (result.sentences.length === 0) {
      setError("We couldn't identify enough complete sentences. Please check your text.");
      return;
    }

    setStudy(result);
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    speechRef.current = null;
    setSpeechStatus("idle");
  }

  function readAloud() {
    if (!study || !("speechSynthesis" in window)) {
      setError("Text-to-speech is not supported by this browser.");
      return;
    }

    if (speechStatus === "paused") {
      window.speechSynthesis.resume();
      setSpeechStatus("playing");
      return;
    }

    if (speechStatus === "playing") {
      return;
    }

    const sentence = study.sentences.slice(0, 12)[readingIndex];

    if (!sentence) {
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(sentence);
    speech.lang = "en-US";
    speech.rate = 0.9;

    speech.onend = () => {
      if (speechRef.current === speech) {
        speechRef.current = null;
        setSpeechStatus("idle");
      }
    };

    speech.onerror = () => {
      if (speechRef.current === speech) {
        speechRef.current = null;
        setSpeechStatus("idle");
      }
    };

    speechRef.current = speech;
    setSpeechStatus("playing");
    window.speechSynthesis.speak(speech);
  }

  function pauseSpeech() {
    if ("speechSynthesis" in window && speechStatus === "playing") {
      window.speechSynthesis.pause();
      setSpeechStatus("paused");
    }
  }

  function reset() {
    stopSpeech();
    setStudy(null);
    setInput("");
    setSelected("");
    setRevealed(false);
    setReadingIndex(0);
    setError("");
  }

  const page = highContrast
    ? "bg-black text-white"
    : "bg-[#f7f8f3] text-[#24352e]";

  const panel = highContrast
    ? "border-gray-500 bg-gray-950"
    : "border-[#e2e8df] bg-white";

  return (
    <main className={`min-h-screen ${page}`}>
      <header className="border-b border-current/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <a href="#" className="text-2xl font-bold tracking-tight text-[#287052]">
            StudyBridge<span className="text-[#e7a65a]">.</span>
          </a>
          <span className="rounded-full border border-current/20 px-3 py-1 text-xs">
            Accessible Education
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        {!study ? (
          <section className="mx-auto max-w-3xl">
            <div className="mb-8 text-center">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#287052]">
                Your personal study space
              </p>
              <h1 className="text-4xl font-bold leading-tight md:text-5xl">
                Learning should feel <span className="text-[#287052]">possible.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-7 opacity-75">
                Bring your learning material. Turn it into a structured reading
                guide, explore key ideas, and check your understanding.
              </p>
            </div>

            <div className={`rounded-3xl border p-5 shadow-sm md:p-8 ${panel}`}>
              <label htmlFor="source-text" className="mb-3 block font-semibold">
                Paste your learning material
              </label>
              <textarea
                id="source-text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste a paragraph or section from your textbook, notes, or learning material..."
                className={`min-h-64 w-full resize-y rounded-2xl border p-4 leading-7 outline-none focus:ring-2 focus:ring-[#287052] ${
                  highContrast
                    ? "border-gray-500 bg-black text-white"
                    : "border-[#dce4dc] bg-[#fbfcf9] text-[#24352e]"
                }`}
              />
              <div className="mt-3 flex items-center justify-between text-sm opacity-65">
                <span>{input.trim().length.toString()} characters</span>
                <span>80–12,000 characters</span>
              </div>

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-800">
                  {error}
                </p>
              )}

              <button
                onClick={createGuide}
                className="mt-6 w-full rounded-xl bg-[#287052] px-5 py-4 font-semibold text-white transition hover:bg-[#1d5b41] focus:outline-none focus:ring-4 focus:ring-[#9bc9ae]"
              >
                Create my study guide →
              </button>

              <p className="mt-4 text-center text-xs opacity-60">
                Your text is processed locally in this browser in this version.
                It is not sent to an AI service.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["01", "Explore ideas", "Identify important sentences and concepts."],
                ["02", "Build vocabulary", "Find recurring terms in your material."],
                ["03", "Check understanding", "Practice with a question based on your text."]
              ].map(([number, title, description]) => (
                <div key={number} className={`rounded-2xl border p-5 ${panel}`}>
                  <span className="text-sm font-bold text-[#287052]">{number}</span>
                  <h2 className="mt-3 font-semibold">{title}</h2>
                  <p className="mt-2 text-sm leading-6 opacity-70">{description}</p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-[#287052]">
                  Your study guide
                </p>
                <h1 className="mt-2 text-3xl font-bold">Let&apos;s understand this together.</h1>
                <p className="mt-2 text-sm opacity-65">
                  {study.wordCount} words analyzed · Rule-based reading support
                </p>
              </div>
              <button
                onClick={reset}
                className="rounded-xl border border-current/20 px-4 py-2 text-sm font-semibold hover:bg-current/5"
              >
                ← New material
              </button>
            </div>

            <div className={`mb-6 rounded-2xl border p-5 ${panel}`}>
              <h2 className="font-bold">Reading accessibility</h2>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                  className="rounded-lg border border-current/20 px-3 py-2"
                  aria-label="Decrease font size"
                >
                  A−
                </button>
                <span className="text-sm">{fontSize}px</span>
                <button
                  onClick={() => setFontSize((s) => Math.min(25, s + 1))}
                  className="rounded-lg border border-current/20 px-3 py-2"
                  aria-label="Increase font size"
                >
                  A+
                </button>
                <button
                  onClick={() => setSpacing((s) => (s === 1.8 ? 2.2 : 1.8))}
                  className="rounded-lg border border-current/20 px-3 py-2 text-sm"
                >
                  Line spacing: {spacing}
                </button>
                <button
                  onClick={() => setHighContrast((v) => !v)}
                  className="rounded-lg border border-current/20 px-3 py-2 text-sm"
                  aria-pressed={highContrast}
                >
                  {highContrast ? "Standard contrast" : "High contrast"}
                </button>
</div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
              <div className="space-y-6">
                <article className={`rounded-2xl border p-6 ${panel}`}>
                  <p className="text-sm font-semibold text-[#287052]">01 · Guided reading</p>
                  <h2 className="mt-2 text-2xl font-bold">Your material, in smaller steps</h2>
                  <p className="mt-2 text-sm opacity-65">
                    These are original sentences from your text, separated to make reading and review easier.
                  </p>
                  <div className="mt-5 rounded-2xl bg-current/[0.04] p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#287052]">
                        Focus reading
                      </span>
                      <span className="text-sm opacity-65" aria-live="polite">
                        Sentence {readingIndex + 1} of {Math.min(study.sentences.length, 12)}
                      </span>
                    </div>

                    <div
                      aria-live="polite"
                      aria-atomic="true"
                      className="min-h-32 rounded-xl border border-current/10 p-5"
                    >
                      <p
                        className="mb-3 text-xs font-bold text-[#287052]"
                        aria-hidden="true"
                      >
                        {String(readingIndex + 1).padStart(2, "0")}
                      </p>
                      <p style={{ fontSize, lineHeight: spacing }}>
                        {study.sentences.slice(0, 12)[readingIndex]}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => { stopSpeech(); setReadingIndex((current) => Math.max(0, current - 1)); }}
                        disabled={readingIndex === 0}
                        className="rounded-lg border border-current/20 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        Previous sentence
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setReadingIndex((current) =>
                            Math.min(Math.min(study.sentences.length, 12) - 1, current + 1)
                          )
                        }
                        disabled={readingIndex >= Math.min(study.sentences.length, 12) - 1}
                        className="rounded-lg bg-[#287052] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        Next sentence
                      </button>
                    </div>
                    <p className="mt-3 text-xs opacity-60">
                      Move at your own pace. The original sentence is kept unchanged.
                    </p>                    <div className="mt-4 flex flex-wrap gap-2" aria-label="Read aloud controls">
                      {speechStatus === "playing" ? (
                        <button
                          type="button"
                          onClick={pauseSpeech}
                          className="rounded-lg bg-[#287052] px-4 py-2 text-sm font-semibold text-white"
                        >
                          Pause
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={readAloud}
                          className="rounded-lg bg-[#287052] px-4 py-2 text-sm font-semibold text-white"
                        >
                          {speechStatus === "paused" ? "Resume" : "Read aloud"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={stopSpeech}
                        disabled={speechStatus === "idle"}
                        className="rounded-lg border border-current/20 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        Stop
                      </button>
                      <span className="self-center text-xs opacity-60" aria-live="polite">
                        {speechStatus === "playing" ? "Reading this sentence..." : speechStatus === "paused" ? "Reading paused" : "Ready to read"}
                      </span>
                    </div>
                  </div>
                </article>

                <article className={`rounded-2xl border p-6 ${panel}`}>
                  <p className="text-sm font-semibold text-[#287052]">02 · Key ideas</p>
                  <h2 className="mt-2 text-2xl font-bold">Important concepts to review</h2>
                  <div className="mt-5 space-y-3">
                    {study.concepts.map((concept, i) => (
                      <div key={i} className="flex gap-3 rounded-xl bg-current/[0.04] p-4">
                        <span className="font-bold text-[#287052]">{i + 1}.</span>
                        <p style={{ fontSize, lineHeight: spacing }}>{concept}</p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className={`rounded-2xl border p-6 ${panel}`}>
                  <p className="text-sm font-semibold text-[#287052]">03 · Practice</p>
                  <h2 className="mt-2 text-2xl font-bold">Check your understanding</h2>
                  {study.quiz ? (
                    <>
                      <p className="mt-4 leading-7">
                        Complete the missing term in this sentence:
                      </p>
                      <p className="my-4 rounded-xl bg-current/[0.05] p-4 text-lg font-medium leading-8">
                        {study.quiz.sentence}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {study.quiz.choices.map((choice) => (
                          <button
                            key={choice}
                            onClick={() => {
                              if (!revealed) setSelected(choice);
                            }}
                            disabled={revealed}
                            className={`rounded-xl border p-3 text-left ${
                              revealed && study.quiz && choice.toLowerCase() === study.quiz.answer.toLowerCase()
                                ? "border-green-600 bg-green-500/15 text-green-800 dark:text-green-300"
                                : revealed && selected === choice
                                  ? "border-red-600 bg-red-500/15 text-red-800 dark:text-red-300"
                                  : selected === choice
                                    ? "border-blue-500 bg-blue-500/10"
                                    : "border-current/15"
                            }`}
                          >
                            {choice}
                          </button>
                        ))}
                      </div>
                      {!revealed ? (
                        <button
                          disabled={!selected}
                          onClick={() => setRevealed(true)}
                          className="mt-4 rounded-xl bg-[#287052] px-5 py-3 font-semibold text-white disabled:opacity-40"
                        >
                          Check my answer
                        </button>
                      ) : (
                        <div
                          role="status"
                          className="mt-4 rounded-xl border border-current/15 p-4"
                        >
                          <p className="font-bold">
                            {selected.toLowerCase() === study.quiz.answer.toLowerCase()
                              ? "Correct! Well done."
                              : "Not quite. Let's review."}
                          </p>
                          <p className="mt-3 text-sm font-semibold">
                            Original source sentence
                          </p>
                          <blockquote className="mt-2 rounded-xl bg-current/[0.05] p-4 text-sm leading-7">
                            {study.quiz.sourceSentence}
                          </blockquote>
                          {definitions[study.quiz.answer] && (
                            <p className="mt-3 text-sm leading-6">
                              <span className="font-semibold">Glossary meaning: </span>
                              {definitions[study.quiz.answer]}
                            </p>
                          )}
                          <p className="mt-3 text-xs leading-5 opacity-65">
                            Compare the answer with the original sentence to review the evidence.
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mt-4 text-sm leading-6 opacity-70">
                      We could not create a reliable fill-in-the-blank question
                      from this material. Review the key ideas above instead.
                    </p>
                  )}
                </article>
              </div>

              <aside className="space-y-6">
                <article className={`rounded-2xl border p-6 ${panel}`}>
                  <p className="text-sm font-semibold text-[#287052]">04 · Vocabulary</p>
                  <h2 className="mt-2 text-xl font-bold">Words to know</h2>
                  <div className="mt-5 space-y-4">
                    {study.vocabulary.map(({ word, definition, sourceSentence }) => (
                      <div key={word} className="border-b border-current/10 pb-3 last:border-0">
                        <h3 className="font-semibold capitalize">{word}</h3>
                        <p className="mt-1 text-sm leading-6 opacity-70">{definition}</p>
                        {sourceSentence && (
                          <p className="mt-2 rounded-lg bg-current/[0.04] p-3 text-xs leading-5 opacity-80">
                            <span className="font-semibold">Original context: </span>
                            &ldquo;{sourceSentence}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </article>

                <article className={`rounded-2xl border p-6 ${panel}`}>
                  <h2 className="font-bold">A note about accuracy</h2>
                  <p className="mt-3 text-sm leading-6 opacity-70">
                    StudyBridge currently uses local text-processing rules.
                    It does not generate expert explanations or verify factual
                    accuracy. Some vocabulary descriptions are general
                    definitions; others are review prompts. Always check the
                    original learning material.
                  </p>
                </article>
              </aside>
            </div>
          </section>
        )}
      </div>

      <footer className="border-t border-current/10 px-5 py-7 text-center text-sm opacity-60">
        StudyBridge · Making learning more accessible, one step at a time.
      </footer>
    </main>
  );
}
