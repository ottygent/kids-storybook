export type StoryPage = {
  text: string;
  choiceA: string;
  choiceB: string;
  illustrationPrompt: string;
  scene: "forest" | "space" | "ocean" | "castle" | "garden" | "mountain";
  palette: "sunrise" | "moonlight" | "candy" | "meadow" | "ocean";
};

export type StoryBook = {
  title: string;
  ageRange: string;
  readingTime: string;
  moral: string;
  pages: StoryPage[];
};

export type StoryRequest = {
  heroName: string;
  age: string;
  theme: string;
  friend: string;
  lesson: string;
};

const scenes: StoryPage["scene"][] = ["forest", "space", "ocean", "castle", "garden", "mountain"];
const palettes: StoryPage["palette"][] = ["sunrise", "moonlight", "candy", "meadow", "ocean"];

export function sanitizeStoryRequest(input: Partial<StoryRequest>): StoryRequest {
  return {
    heroName: clean(input.heroName, "Milo"),
    age: clean(input.age, "6"),
    theme: clean(input.theme, "a magical bedtime forest"),
    friend: clean(input.friend, "a tiny dragon"),
    lesson: clean(input.lesson, "being brave and kind"),
  };
}

function clean(value: unknown, fallback: string) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().slice(0, 80);
  return trimmed.length ? trimmed : fallback;
}

export function fallbackStory(request: StoryRequest): StoryBook {
  const hero = request.heroName || "Milo";
  const friend = request.friend || "a tiny dragon";
  const lesson = request.lesson || "being brave and kind";
  const theme = request.theme || "a magical bedtime forest";

  return {
    title: `${hero} and the Starlight Story Door`,
    ageRange: `Ages ${request.age || "4-8"}`,
    readingTime: "3 minute read",
    moral: lesson,
    pages: [
      {
        text: `${hero} found a tiny glowing door tucked inside ${theme}. When ${friend} knocked three times, the door giggled and opened into a room full of floating picture stars.`,
        choiceA: "Peek through the star-shaped window",
        choiceB: "Ask the door a polite question",
        illustrationPrompt: `${hero} and ${friend} discovering a glowing story door in ${theme}, whimsical children book art`,
        scene: "forest",
        palette: "moonlight",
      },
      {
        text: `Inside, every star showed a child helping someone. ${hero} noticed one dim star that felt shy. “Maybe it needs encouragement,” whispered ${friend}.`,
        choiceA: "Give the shy star a cheer",
        choiceB: "Draw the star a silly smile",
        illustrationPrompt: `${hero} comforting a shy little star with ${friend}, cozy storybook scene`,
        scene: "space",
        palette: "candy",
      },
      {
        text: `The star brightened and painted a path across the sky. It led to a wobbly bridge where a moon-mouse was afraid to cross. ${hero} remembered the lesson: ${lesson}.`,
        choiceA: "Hold the moon-mouse's paw",
        choiceB: "Sing a gentle crossing song",
        illustrationPrompt: `${hero}, ${friend}, and a moon-mouse crossing a glowing bridge, soft magical illustration`,
        scene: "castle",
        palette: "sunrise",
      },
      {
        text: `Step by step, the moon-mouse crossed. The whole sky clapped with twinkles. ${hero} learned that big adventures can begin with one kind little choice.`,
        choiceA: "Read the story again",
        choiceB: "Make a brand-new adventure",
        illustrationPrompt: `happy ending with ${hero}, ${friend}, stars, and a moon-mouse celebrating kindness, picture book art`,
        scene: "garden",
        palette: "meadow",
      },
    ],
  };
}

export function normalizeStory(value: unknown, request: StoryRequest): StoryBook {
  if (!value || typeof value !== "object") return fallbackStory(request);
  const candidate = value as Partial<StoryBook>;
  const fallback = fallbackStory(request);
  const pages = Array.isArray(candidate.pages)
    ? candidate.pages.slice(0, 5).map((page, index) => normalizePage(page, fallback.pages[index % fallback.pages.length]))
    : fallback.pages;

  return {
    title: typeof candidate.title === "string" && candidate.title.trim() ? candidate.title.trim().slice(0, 90) : fallback.title,
    ageRange: typeof candidate.ageRange === "string" && candidate.ageRange.trim() ? candidate.ageRange.trim().slice(0, 30) : fallback.ageRange,
    readingTime: typeof candidate.readingTime === "string" && candidate.readingTime.trim() ? candidate.readingTime.trim().slice(0, 30) : fallback.readingTime,
    moral: typeof candidate.moral === "string" && candidate.moral.trim() ? candidate.moral.trim().slice(0, 90) : fallback.moral,
    pages: pages.length ? pages : fallback.pages,
  };
}

function normalizePage(value: unknown, fallback: StoryPage): StoryPage {
  const page = value && typeof value === "object" ? (value as Partial<StoryPage>) : {};
  const scene: StoryPage["scene"] = scenes.includes(page.scene as StoryPage["scene"])
    ? (page.scene as StoryPage["scene"])
    : fallback.scene;
  const palette: StoryPage["palette"] = palettes.includes(page.palette as StoryPage["palette"])
    ? (page.palette as StoryPage["palette"])
    : fallback.palette;

  return {
    text: typeof page.text === "string" && page.text.trim() ? page.text.trim().slice(0, 420) : fallback.text,
    choiceA: typeof page.choiceA === "string" && page.choiceA.trim() ? page.choiceA.trim().slice(0, 80) : fallback.choiceA,
    choiceB: typeof page.choiceB === "string" && page.choiceB.trim() ? page.choiceB.trim().slice(0, 80) : fallback.choiceB,
    illustrationPrompt:
      typeof page.illustrationPrompt === "string" && page.illustrationPrompt.trim()
        ? page.illustrationPrompt.trim().slice(0, 220)
        : fallback.illustrationPrompt,
    scene,
    palette,
  };
}
