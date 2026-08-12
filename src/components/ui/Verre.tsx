import { useRef, type ElementType, type ReactNode, type HTMLAttributes } from "react";

interface VerreProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  className?: string;
  intensite?: number;
  children?: ReactNode;
  href?: string;
  target?: string;
  rel?: string;
}

export function Verre({ as: Tag = "div", className = "", intensite = 1, children, ...props }: VerreProps) {
  const ref = useRef<HTMLElement>(null);
  const brillance = useRef<HTMLSpanElement>(null);

  const bouge = (e: React.MouseEvent) => {
    const el = ref.current, b = brillance.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    b.style.setProperty("--mx", `${e.clientX - r.left}px`);
    b.style.setProperty("--my", `${e.clientY - r.top}px`);
    b.style.opacity = String(0.9 * intensite);
  };
  const sort = () => { if (brillance.current) brillance.current.style.opacity = "0"; };

  const Comp = Tag as any;
  return (
    <Comp ref={ref} className={`verre ${className}`} onMouseMove={bouge} onMouseLeave={sort} {...props}>
      <span ref={brillance} className="verre__brillance" aria-hidden="true" />
      <span className="verre__liseré" aria-hidden="true" />
      {children}
    </Comp>
  );
}
