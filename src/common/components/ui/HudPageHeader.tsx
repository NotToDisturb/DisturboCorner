interface HudPageHeaderProps {
  tag: string;
  title: string;
}

export function HudPageHeader({ tag, title }: HudPageHeaderProps) {
  return (
    <div>
      <div className="font-mono-hud text-xs text-accent">{tag}</div>
      <h1 className="font-display text-2xl font-bold uppercase text-ink">{title}</h1>
    </div>
  );
}
