import React, { useState, useRef, useEffect } from "react";

interface ColumnMenuProps {
  currentTitle: string;
  currentLimit?: number;
  onRename: (newName: string) => void;
  onSetWip: (limit: number) => void;
  onDelete: () => void;
}

const ColumnMenu: React.FC<ColumnMenuProps> = ({
  currentTitle,
  currentLimit = 5,
  onRename,
  onSetWip,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(currentTitle);
  const [limit, setLimit] = useState<number>(currentLimit);

  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        setIsEditing(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onRename(trimmed);
    onSetWip(limit);
    setOpen(false);
    setIsEditing(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="p-1.5 rounded-full text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 
                   focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Column options menu"
      >
        ⋮
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Column actions"
          className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-lg border border-neutral-200 z-40 animate-fadeIn"
        >
          {!isEditing ? (
            <div className="py-1">
              <button
                onClick={() => setIsEditing(true)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-neutral-100 transition-colors"
              >
                ✏️ Rename / Set WIP
              </button>

              <button
                onClick={() => {
                  if (confirm("Delete this column and its tasks?")) onDelete();
                }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                🗑️ Delete Column
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="p-3 space-y-3">
              <div>
                <label
                  htmlFor="col-name"
                  className="block text-xs font-medium text-neutral-600 mb-1"
                >
                  Column Title
                </label>
                <input
                  id="col-name"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-2 py-1 border border-neutral-300 rounded text-sm 
                             focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="col-limit"
                  className="block text-xs font-medium text-neutral-600 mb-1"
                >
                  WIP Limit
                </label>
                <input
                  id="col-limit"
                  type="number"
                  min={1}
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="w-full px-2 py-1 border border-neutral-300 rounded text-sm 
                             focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="text-neutral-500 hover:text-neutral-700 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="text-primary-600 font-medium hover:text-primary-700 text-sm"
                >
                  Save
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default ColumnMenu;
