// Stories the server sent with the page (appShell in api/_lib/seo.js). The
// first page shows them at once; the app then checks the database as usual.

let data;
const read = () => {
  if (data === undefined) {
    try {
      data = JSON.parse(document.getElementById("tcoefs-data")?.textContent || "null");
    } catch {
      data = null;
    }
  }
  return data;
};

/** Story summaries, newest first (no body text), or an empty list. */
export const preloadedStories = () => read()?.list || [];

/** The full story for this address, if the page was opened on it. */
export const preloadedStory = (slug) => {
  const story = read()?.article;
  return story && story.slug === slug ? story : null;
};
