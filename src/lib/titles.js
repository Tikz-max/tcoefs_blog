// Page titles and the front page's words for search results. No imports:
// shared by the browser app and the server pages, so both always agree.

export const HOME_TITLE = "Food Security in Nigeria: News and Research | TCoEFS Blog";
export const HOME_DESCRIPTION =
  "News and research on food security in Nigeria from TCoEFS, University of Jos: field trials, livestock genetics, training and partnerships on the Jos Plateau.";

/** Search results cut titles at about 60 characters, so a long headline goes without the blog's name. */
export const pageTitle = (title) => {
  if (!title) return HOME_TITLE;
  const full = `${title} | TCoEFS Blog`;
  return full.length <= 65 ? full : title;
};

export const topicTitle = (topic) => `${topic.name}: food security in Nigeria`;
