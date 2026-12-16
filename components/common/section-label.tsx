export default function SectionLabel({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-9 text-[10px] font-normal uppercase ${light ? "text-light" : "text-muted"}`}
    >
      {children}
      <span aria-hidden="true" className="h-px w-9 bg-gold" />
    </p>
  );
}
