export function parseDrop(body: string, tagList: string) {
  if (!body) return { error: "Write something first" };
  if (body.length > 10_000) return { error: "Drops can be up to 10,000 characters" };
  if (/!\[\s*\]\(/.test(body)) return { error: "Describe each image: ![what it shows](link)" };
  const tags = [
    ...new Set(
      tagList
        .split(/[\s,]+/)
        .map((t) => t.replace(/^#/, "").toLowerCase())
        .filter((t) => /^[a-z0-9-]{1,32}$/.test(t)),
    ),
  ].slice(0, 10);
  return { body, tags };
}
