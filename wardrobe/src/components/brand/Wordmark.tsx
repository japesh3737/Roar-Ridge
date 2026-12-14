import { Link } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { SITE } from "@/config/site";
import "./Wordmark.css";

export interface WordmarkProps {
  /** "a" links home. */
  as?: "h1" | "span" | "a";
  withEmblem?: boolean;
  size?: "nav" | "hero";
  className?: string;
}

/** "Roar & Ridge" in the display face. The hero's <h1> (ARCHITECTURE §14). */
export function Wordmark({ as = "span", withEmblem = false, size = "nav", className }: WordmarkProps) {
  const content = (
    <>
      {withEmblem && <SnowLeopardEmblem className="wordmark-emblem" />}
      <span className="wordmark-text">{SITE.name}</span>
    </>
  );
  const cls = `wordmark ${className ?? ""}`;
  if (as === "a") {
    return (
      <Link to="/" className={cls} data-size={size}>
        {content}
      </Link>
    );
  }
  const Tag = as;
  return (
    <Tag className={cls} data-size={size}>
      {content}
    </Tag>
  );
}
