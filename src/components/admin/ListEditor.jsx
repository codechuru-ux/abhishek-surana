import { Plus } from "lucide-react";
import Button from "../ui/Button";
import { EmptyState } from "../ui/States";
import { MoveButtons, move } from "./ui";

/* Array editor: each item rendered by `render`, with reorder and remove. */
export default function ListEditor({
  items,
  onChange,
  render,
  blank,
  addLabel,
  emptyTitle,
  emptyHint,
  itemLabel = "item",
  max = 100,
}) {
  const update = (index, patch) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-4">
      {items.length === 0 && <EmptyState title={emptyTitle}>{emptyHint}</EmptyState>}
      {items.map((item, index) => (
        <div key={index} className="rounded-md border border-line bg-paper p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-mute">
              {itemLabel} {index + 1}
            </span>
            <MoveButtons
              index={index}
              count={items.length}
              label={itemLabel}
              onMove={(from, to) => onChange(move(items, from, to))}
              onRemove={(i) => onChange(items.filter((_, x) => x !== i))}
            />
          </div>
          {render(item, (patch) => update(index, patch), index)}
        </div>
      ))}
      {items.length < max && (
        <Button
          variant="secondary"
          onClick={() => onChange([...items, typeof blank === "function" ? blank() : { ...blank }])}
        >
          <Plus size={16} aria-hidden="true" /> {addLabel}
        </Button>
      )}
    </div>
  );
}
