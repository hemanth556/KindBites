import { useEffect, useState } from "react";

export default function ModalPresence({ children }) {
  const content = children || null;
  const [previousContent, setPreviousContent] = useState(content);

  // Keep the last rendered modal intact while its exit animation plays.
  if (content && content !== previousContent) {
    setPreviousContent(content);
  }

  const closing = !content && previousContent !== null;
  useEffect(() => {
    if (!closing) return undefined;

    // Hidden tabs or user styles can suppress transitionend.
    const timer = window.setTimeout(() => setPreviousContent(null), 250);
    return () => window.clearTimeout(timer);
  }, [closing]);

  if (!content && !previousContent) return null;

  return (
    <div
      className="kb-modal-presence"
      data-closing={closing || undefined}
      inert={closing || undefined}
      aria-hidden={closing || undefined}
      onTransitionEnd={(event) => {
        if (closing && event.propertyName === "opacity" && event.target.classList.contains("kb-modal-backdrop")) {
          setPreviousContent(null);
        }
      }}
    >
      {content || previousContent}
    </div>
  );
}
