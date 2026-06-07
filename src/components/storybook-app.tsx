"use client";

import { FormEvent, useMemo, useState } from "react";
import { fallbackStory, sanitizeStoryRequest, type StoryBook, type StoryRequest } from "@/lib/story";

const starterRequest: StoryRequest = sanitizeStoryRequest({
  heroName: "Luna",
  age: "6",
  theme: "a floating library in the clouds",
  friend: "a sleepy fox with silver glasses",
  lesson: "sharing ideas and listening kindly",
});

const themes = [
  "a floating library in the clouds",
  "a rainbow forest after bedtime",
  "an underwater bakery for turtles",
  "a moon garden full of music flowers",
];

export function StorybookApp() {
  const [form, setForm] = useState<StoryRequest>(starterRequest);
  const [story, setStory] = useState<StoryBook>(() => fallbackStory(starterRequest));
  const [page, setPage] = useState(0);
  const [path, setPath] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [source, setSource] = useState("local-demo");
  const currentPage = story.pages[page];
  const progress = useMemo(() => `${page + 1} / ${story.pages.length}`, [page, story.pages.length]);

  async function generateStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setPath([]);
    setPage(0);

    try {
      const response = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as { story?: StoryBook; source?: string; note?: string; error?: string };
      if (!response.ok || !payload.story) throw new Error(payload.error ?? "Story generation failed");
      setStory(payload.story);
      setSource(payload.source ?? "vertex-ai");
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setStory(fallbackStory(form));
      setSource("local-demo");
      setStatus("error");
    }
  }

  function choose(choice: string) {
    setPath((previous) => [...previous, choice]);
    setPage((previous) => Math.min(previous + 1, story.pages.length - 1));
  }

  function restart() {
    setPage(0);
    setPath([]);
  }

  function update<K extends keyof StoryRequest>(key: K, value: StoryRequest[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#fff7df] text-[#2f241d]">
      <section className="storybook-shell">
        <div className="hero-copy">
          <p className="eyebrow">Interactive AI Story Studio</p>
          <h1>Make magical story books for kids, with illustrated pages and choices.</h1>
          <p className="hero-text">
            Type a hero, pick a world, and let Vertex AI / Gemini draft a gentle four-page adventure. The app turns each
            page into a colorful HTML/CSS illustration so kids can read, choose, and replay.
          </p>
          <div className="hero-badges" aria-label="App highlights">
            <span>Next.js</span>
            <span>Vertex AI API key</span>
            <span>Kid-safe prompts</span>
            <span>HTML/CSS art</span>
          </div>
        </div>

        <form className="story-form" onSubmit={generateStory}>
          <label>
            Hero name
            <input value={form.heroName} onChange={(event) => update("heroName", event.target.value)} maxLength={40} />
          </label>
          <label>
            Child age
            <input value={form.age} onChange={(event) => update("age", event.target.value)} maxLength={12} />
          </label>
          <label className="wide-field">
            Story world
            <select value={form.theme} onChange={(event) => update("theme", event.target.value)}>
              {themes.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </select>
          </label>
          <label>
            Friendly companion
            <input value={form.friend} onChange={(event) => update("friend", event.target.value)} maxLength={70} />
          </label>
          <label>
            Lesson
            <input value={form.lesson} onChange={(event) => update("lesson", event.target.value)} maxLength={80} />
          </label>
          <button disabled={status === "loading"} className="primary-button">
            {status === "loading" ? "Writing story…" : "Generate story book"}
          </button>
          <p className="form-note">
            API status: <strong>{source === "vertex-ai" ? "Vertex AI generated" : "local demo fallback"}</strong>
          </p>
        </form>
      </section>

      <section className="book-stage" aria-live="polite">
        <article className="book-card">
          <div className="book-toolbar">
            <span>{story.ageRange}</span>
            <span>{story.readingTime}</span>
            <span>Page {progress}</span>
          </div>

          <div className="book-layout">
            <Illustration page={currentPage} title={story.title} />
            <div className="page-copy">
              <p className="eyebrow">{story.moral}</p>
              <h2>{story.title}</h2>
              <p className="story-text">{currentPage.text}</p>
              <div className="choice-grid">
                {page < story.pages.length - 1 ? (
                  <>
                    <button onClick={() => choose(currentPage.choiceA)}>{currentPage.choiceA}</button>
                    <button onClick={() => choose(currentPage.choiceB)}>{currentPage.choiceB}</button>
                  </>
                ) : (
                  <>
                    <button onClick={restart}>Read again</button>
                    <button onClick={() => setStatus("idle")}>Change the idea</button>
                  </>
                )}
              </div>
              {path.length > 0 && (
                <div className="path-list">
                  <strong>Your choices:</strong>
                  {path.map((choice, index) => (
                    <span key={`${choice}-${index}`}>{choice}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}

function Illustration({ page, title }: { page: StoryBook["pages"][number]; title: string }) {
  return (
    <div className="illustration" data-scene={page.scene} data-palette={page.palette} role="img" aria-label={page.illustrationPrompt}>
      <div className="sun-or-moon" />
      <div className="cloud cloud-one" />
      <div className="cloud cloud-two" />
      <div className="storybook-character">
        <span className="face">•ᴗ•</span>
      </div>
      <div className="friend-creature">✦</div>
      <div className="scene-shape scene-shape-one" />
      <div className="scene-shape scene-shape-two" />
      <div className="caption-card">
        <strong>{title}</strong>
        <span>{page.scene} · {page.palette}</span>
      </div>
    </div>
  );
}
