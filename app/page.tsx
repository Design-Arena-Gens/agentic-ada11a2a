"use client";

import { FormEvent, useMemo, useState } from "react";
import styles from "./page.module.css";

type GenerationResult = {
  topic: string;
  title: string;
  shockAngle: string;
  researchSummary: string;
  hook: string;
  script: string;
  endingTwist: string;
  soraPrompt: string;
};

const EXAMPLE_TOPICS = [
  "The Tunguska explosion",
  "Dyatlov Pass incident",
  "Voynich manuscript",
  "Oklo natural nuclear reactor",
  "The Great Emu War",
  "Antikythera mechanism",
];

export default function HomePage() {
  const [topic, setTopic] = useState("The Tunguska explosion");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const canSubmit = useMemo(() => topic.trim().length > 3 && !loading, [topic, loading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ topic }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: GenerationResult;
        error?: string;
      };

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.error ?? "Generation failed");
      }

      setResult(payload.data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected failure generating output");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.wrapper}>
      <section className={styles.hero}>
        <span className={styles.badge}>FACeless shorts lab</span>
        <h1 className={styles.title}>Agentic YouTube Shorts Automation</h1>
        <p className={styles.subtitle}>
          Drop any topic. Instantly get a suspense-driven 60-second script, shocking hook, and a
          Sora-ready cinematic prompt engineered for virality.
        </p>
      </section>

      <section className={styles.card}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputRow}>
            <label htmlFor="topic">Topic</label>
            <input
              id="topic"
              name="topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Example: The silent city buried under the desert"
            />
          </div>
          <div className={styles.actions}>
            <button type="submit" className={styles.primaryButton} disabled={!canSubmit}>
              {loading ? "Generating..." : "Generate Viral Package"}
            </button>
            {lastUpdated && !loading ? (
              <span className={styles.status}>Updated {lastUpdated}</span>
            ) : null}
          </div>
          <div className={styles.suggestionGroup}>
            {EXAMPLE_TOPICS.map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                className={styles.suggestionChip}
                onClick={() => setTopic(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
          {error ? <p className={styles.error}>{error}</p> : null}
        </form>
      </section>

      {result ? (
        <section className={styles.outputGrid}>
          <article className={styles.section}>
            <h2 className={styles.sectionTitle}>Deep research angle</h2>
            <p>{result.shockAngle}</p>
            <div className={styles.monoBlock}>{result.researchSummary}</div>
          </article>

          <article className={styles.section}>
            <h2 className={styles.sectionTitle}>Hook</h2>
            <div className={styles.monoBlock}>{result.hook}</div>
          </article>

          <article className={styles.section}>
            <h2 className={styles.sectionTitle}>Script (45-60s)</h2>
            <div className={styles.monoBlock}>{result.script}</div>
          </article>

          <article className={styles.section}>
            <h2 className={styles.sectionTitle}>Ending Twist</h2>
            <div className={styles.monoBlock}>{result.endingTwist}</div>
          </article>

          <article className={styles.section}>
            <h2 className={styles.sectionTitle}>Sora 2 Prompt</h2>
            <div className={styles.monoBlock}>{result.soraPrompt}</div>
          </article>
        </section>
      ) : null}
    </main>
  );
}
