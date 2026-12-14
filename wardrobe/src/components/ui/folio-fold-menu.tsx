"use client"

import * as React from "react"

export type FoldLink = {
  label: string
  href?: string
}

export type FolioFoldMenuProps = {
  links: FoldLink[]
  /** Wordmark in the top bar (string or node). */
  brand?: React.ReactNode
  /** Right-side extra action (e.g. Bag button). */
  rightAction?: React.ReactNode
  /** The page itself. It folds away when the menu opens. */
  children?: React.ReactNode
  /** The open button's fill. */
  accent?: string
  /** Stage height. Defaults to "auto" for full-page scroll, or a definite length. */
  height?: string
  defaultOpen?: boolean
  className?: string
  onNavigate?: (link: FoldLink, index: number) => void
  onOpenChange?: (open: boolean) => void
}

export function foldPose(reduced: boolean) {
  return reduced
    ? { y: "34vh", scale: 1, rotationX: 0, borderRadius: 20 }
    : { y: "34vh", scale: 0.94, rotationX: 10, borderRadius: 20 }
}

export function linkStagger(n: number): number {
  if (n <= 1) return 0
  return Math.min(0.05, 0.25 / (n - 1))
}

export function foldTiming(reduced: boolean) {
  return reduced
    ? { open: 0.25, close: 0.2, linksAt: 0.05, linkIn: 0.2, linkOut: 0.1, closeAt: 0 }
    : { open: 0.6, close: 0.3, linksAt: 0.18, linkIn: 0.32, linkOut: 0.14, closeAt: 0.08 }
}

const CSS =
  ".ffm-root{position:relative;width:100%;min-height:100svh;isolation:isolate;background:#0d0c0a;color:#f3eee5;container-type:inline-size;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}" +
  ".ffm-serif{font-family:'Instrument Serif',Georgia,'Times New Roman',serif;font-weight:400}" +
  ".ffm-bar{position:fixed;z-index:50;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:12px clamp(18px,3cqw,40px);background:rgba(13,12,10,0.78);backdrop-filter:blur(12px);border-bottom:1px solid rgba(243,238,229,0.08);pointer-events:none}" +
  ".ffm-bar>*{pointer-events:auto}" +
  ".ffm-brand{font-size:14px;letter-spacing:.22em;text-transform:uppercase;font-weight:800;color:#f6f1e8;text-decoration:none}" +
  ".ffm-actions{display:flex;align-items:center;gap:12px}" +
  ".ffm-btn{display:inline-flex;align-items:center;gap:10px;height:38px;padding:0 4px 0 14px;border:0;border-radius:999px;background:rgba(246,241,232,0.08);color:#f6f1e8;font:500 13px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;transition:transform .2s cubic-bezier(.2,.8,.2,1),background .2s}" +
  ".ffm-btn:hover{background:rgba(246,241,232,0.14)}" +
  ".ffm-btn:active{transform:scale(.96)}" +
  ".ffm-btn:focus-visible{outline:2px solid var(--ffm-accent);outline-offset:3px}" +
  ".ffm-btnlabel{position:relative;display:block;height:14px;overflow:hidden}" +
  ".ffm-btnlabel>span{display:block;height:14px;line-height:14px;transition:transform .4s cubic-bezier(.2,.8,.2,1)}" +
  ".ffm-root[data-open] .ffm-btnlabel>span{transform:translateY(-100%)}" +
  ".ffm-burger{position:relative;width:30px;height:30px;border-radius:999px;background:#f6f1e8;transition:background .3s}" +
  ".ffm-root[data-open] .ffm-burger{background:var(--ffm-accent)}" +
  ".ffm-burger>i{position:absolute;left:9px;right:9px;height:1.6px;border-radius:2px;background:#15130f;transition:transform .4s cubic-bezier(.2,.8,.2,1),top .4s cubic-bezier(.2,.8,.2,1)}" +
  ".ffm-burger>i:first-child{top:11.5px}.ffm-burger>i:last-child{top:17px}" +
  ".ffm-root[data-open] .ffm-burger>i:first-child{top:14.2px;transform:rotate(45deg)}" +
  ".ffm-root[data-open] .ffm-burger>i:last-child{top:14.2px;transform:rotate(-45deg)}" +
  ".ffm-menu{position:fixed;z-index:49;left:0;right:0;top:63px;display:flex;align-items:center;justify-content:center;padding:18px clamp(18px,3cqw,40px);background:rgba(13,12,10,0.94);backdrop-filter:blur(14px);border-bottom:1px solid rgba(243,238,229,0.12);opacity:0;transform:translateY(-10px);pointer-events:none;transition:opacity .22s ease,transform .22s cubic-bezier(.2,.8,.2,1)}" +
  ".ffm-root[data-open] .ffm-menu{opacity:1;transform:translateY(0);pointer-events:auto}" +
  ".ffm-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;column-gap:clamp(24px,4cqw,52px);row-gap:8px}" +
  ".ffm-li{will-change:transform,opacity}" +
  ".ffm-link{display:block;padding:6px 4px;color:#f3eee5;text-decoration:none;outline:none;font-size:13px;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;text-transform:uppercase;letter-spacing:.18em;font-weight:500;transition:opacity .2s ease,color .2s ease}" +
  ".ffm-links:hover .ffm-link{opacity:.48}" +
  ".ffm-links:hover .ffm-link:hover,.ffm-link:focus-visible{opacity:1;color:#fff}" +
  ".ffm-link:focus-visible{outline:1px solid rgba(243,238,229,.45);outline-offset:4px;border-radius:6px}" +
  ".ffm-page{position:relative;z-index:2;width:100%;min-height:100svh;background:var(--background,#f6f1e9)}" +
  "@container (max-width:640px){.ffm-links{flex-direction:column;align-items:center;row-gap:10px}.ffm-link{font-size:14px}}" +
  "@media (prefers-reduced-motion:reduce){.ffm-btnlabel>span,.ffm-burger,.ffm-burger>i,.ffm-link,.ffm-menu{transition-duration:.01ms}}"

export default function FolioFoldMenu({
  links,
  brand = "Roar & Ridge",
  rightAction,
  children,
  accent = "#e8b77a",
  height,
  defaultOpen = false,
  className,
  onNavigate,
  onOpenChange,
}: FolioFoldMenuProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const root = React.useRef<HTMLDivElement | null>(null)
  const menu = React.useRef<HTMLElement | null>(null)
  const btn = React.useRef<HTMLButtonElement | null>(null)
  const byKey = React.useRef(false)
  const id = React.useId()

  const set = React.useCallback(
    (next: boolean) => {
      setOpen(next)
      onOpenChange?.(next)
    },
    [onOpenChange]
  )

  React.useEffect(() => {
    menu.current?.toggleAttribute("inert", !open)
    if (open && byKey.current) {
      const a = menu.current?.querySelector("a")
      window.setTimeout(() => (a as HTMLElement | null)?.focus({ preventScroll: true }), 120)
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        set(false)
        btn.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, set])

  return (
    <div
      ref={root}
      className={"ffm-root" + (className ? " " + className : "")}
      style={{ ...(height ? { height } : {}), ["--ffm-accent" as string]: accent }}
      data-open={open ? "" : undefined}
    >
      <style>{CSS}</style>

      <nav ref={menu} id={id} className="ffm-menu" aria-label="Main" aria-hidden={!open}>
        <ul className="ffm-links">
          {links.map((link, i) => (
            <li key={link.label + i} className="ffm-li">
              <a
                className="ffm-link"
                href={link.href ?? "#"}
                onClick={(e) => {
                  if (!link.href) e.preventDefault()
                  set(false)
                  onNavigate?.(link, i)
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="ffm-page" onClick={open ? () => set(false) : undefined}>
        {children}
      </div>

      <header className="ffm-bar">
        <a href="#hero" className="ffm-brand">{brand}</a>
        <div className="ffm-actions">
          {rightAction}
          <button
            ref={btn}
            type="button"
            className="ffm-btn"
            aria-expanded={open}
            aria-controls={id}
            onClick={(e) => {
              byKey.current = e.detail === 0
              set(!open)
            }}
          >
            <span className="ffm-btnlabel">
              <span>Menu</span>
              <span aria-hidden="true">Close</span>
            </span>
            <span className="ffm-burger" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>
    </div>
  )
}
