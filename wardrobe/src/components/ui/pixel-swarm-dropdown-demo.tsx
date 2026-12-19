import PixelSwarmDropdown from "@/components/ui/pixel-swarm-dropdown";

export default function PixelSwarmDropdownDemo() {
  return (
    <div
      className="w-full h-screen min-h-[520px] flex items-center justify-center"
      style={{ background: "var(--p-psd-bg)" }}
    >
      <PixelSwarmDropdown
        background="var(--p-psd-bg)"
        label="Vibe"
        size={421}
        cellSize={3}
        speed={20}
        autoplay={true}
        openSpeed={50}
        closeSpeed={50}
        options={[
          { label: "Aurora Veil", color: "var(--p-psd-opt-1)" },
          { label: "Ember Rite", color: "var(--p-psd-opt-2)" },
          { label: "Obsidian Omen", color: "var(--p-psd-opt-3)" },
          { label: "Tidecaller", color: "var(--p-psd-opt-4)" },
          { label: "Verdant Sigil", color: "var(--p-psd-opt-5)" },
        ]}
      />
    </div>
  );
}
