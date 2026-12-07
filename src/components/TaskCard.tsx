import { useEffect, useRef } from "react";
import type { Column, ColumnId, Task } from "../types";

interface TaskCardProps {
  task: Task;
  previous?: Column;
  next?: Column;
  /** Set right after this card was moved with a button, so focus can follow it. */
  focusDirection?: "previous" | "next";
  onFocusHandled?: () => void;
  onMove: (to: ColumnId, direction: "previous" | "next") => void;
  onDelete: (taskId: string) => void;
  onDropBefore: (taskId: string) => void;
}

export function TaskCard({
  task,
  previous,
  next,
  focusDirection,
  onFocusHandled,
  onMove,
  onDelete,
  onDropBefore,
}: TaskCardProps) {
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!focusDirection) {
      return;
    }
    // Keep going the same way if possible; at either end, offer the way back.
    const target =
      focusDirection === "next"
        ? (nextRef.current ?? previousRef.current)
        : (previousRef.current ?? nextRef.current);
    target?.focus();
    onFocusHandled?.();
  }, [focusDirection, onFocusHandled]);

  return (
    <li
      className="card"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      onDrop={(event) => {
        // Handle the drop here so the column does not also append the card.
        event.preventDefault();
        event.stopPropagation();
        const draggedId = event.dataTransfer.getData("text/plain");
        if (draggedId) {
          onDropBefore(draggedId);
        }
      }}
    >
      <div className="card-top">
        <span className={`priority priority-${task.priority}`}>
          <span className="visually-hidden">Priority:</span> {task.priority}
        </span>
        <button
          type="button"
          className="icon-button"
          aria-label={`Delete ${task.title}`}
          onClick={() => onDelete(task.id)}
        >
          ×
        </button>
      </div>
      <h3 className="card-title">{task.title}</h3>
      {task.description && <p className="card-description">{task.description}</p>}
      <div className="card-actions">
        {previous && (
          <button
            type="button"
            ref={previousRef}
            aria-label={`Move "${task.title}" to ${previous.title}`}
            onClick={() => onMove(previous.id, "previous")}
          >
            <span aria-hidden="true">← </span>
            {previous.title}
          </button>
        )}
        {next && (
          <button
            type="button"
            ref={nextRef}
            aria-label={`Move "${task.title}" to ${next.title}`}
            onClick={() => onMove(next.id, "next")}
          >
            {next.title}
            <span aria-hidden="true"> →</span>
          </button>
        )}
      </div>
    </li>
  );
}
