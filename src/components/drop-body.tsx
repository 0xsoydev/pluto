import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function DropBody({ body }: { body: string }) {
  return (
    <div className="prose">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: (p) => (
            <a href={p.href} title={p.title} rel="nofollow ugc noopener">
              {p.children}
            </a>
          ),
          img: (p) => (typeof p.src === "string" && p.src ? <img src={p.src} alt={p.alt ?? ""} title={p.title} loading="lazy" decoding="async" /> : null),
        }}
      >
        {body}
      </Markdown>
    </div>
  );
}
