import { useEffect, useRef, useState } from "react";
import type { Column as ColumnModel, ColumnId, Task } from "../types";
import type { FocusRequest } from "./Board";
import { NewTaskForm, type NewTaskValues } from "./NewTaskForm";
import { TaskCard } from "./TaskCard";

interface ColumnProps {
  column: ColumnModel;
  tasks: Task[];
  previous?: ColumnModel;
  next?: ColumnModel;
  focusRequest?: FocusRequest | null;
  onFocusHandled?: () => void;
  onAdd: (values: NewTaskValues) => void;
  onDelete: (taskId: string) => void;
  /**
   * Moves a task into `to`, before `beforeTaskId`, or to the end when it is omitted.
   * `direction` is set when a move button was used, so focus can follow the card.
   */
  onMove: (
    taskId: string,
    to: ColumnId,
    beforeTaskId?: string,
    direction?: "previous" | "next",
  ) => void;
}

export function Column({
  column,
  tasks,
  previous,
  next,
  focusRequest,
  onFocusHandled,
  onAdd,
  onDelete,
  onMove,
}: ColumnProps) {
  const [adding, setAdding] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusRequest?.kind === "column" && focusRequest.columnId === column.id) {
      headingRef.current?.focus();
      onFocusHandled?.();
    }
  }, [focusRequest, column.id, onFocusHandled]);

  function closeForm() {
    setAdding(false);
    // The form is about to unmount; hand focus back to the button that opened it.
    requestAnimationFrame(() => addButtonRef.current?.focus());
  }

  function handleDrop(taskId: string) {
    setDropActive(false);
    if (taskId) {
      onMove(taskId, column.id);
    }
  }

  return (
    <section
      className={`column${dropActive ? " column-drop-active" : ""}`}
      aria-labelledby={`column-${column.id}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDropActive(true);
      }}
      onDragLeave={() => setDropActive(false)}
      onDrop={(event) => {
        event.preventDefault();
        handleDrop(event.dataTransfer.getData("text/plain"));
      }}
    >
      <header className="column-header">
        <h2 id={`column-${column.id}`} ref={headingRef} tabIndex={-1}>
          {column.title}{" "}
          <span className="count">
            {tasks.length}{" "}
            <span className="visually-hidden">{tasks.length === 1 ? "task" : "tasks"}</span>
          </span>
        </h2>
        <button
          type="button"
          className="ghost"
          ref={addButtonRef}
          aria-expanded={adding}
          onClick={() => (adding ? closeForm() : setAdding(true))}
        >
          {adding ? "Close" : "+ Add"}{" "}
          <span className="visually-hidden">task to {column.title}</span>
        </button>
      </header>

      {adding && (
        <NewTaskForm
          onSubmit={(values) => {
            onAdd(values);
            closeForm();
          }}
          onCancel={closeForm}
        />
      )}

      <ul className="cards">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            previous={previous}
            next={next}
            focusDirection={
              focusRequest?.kind === "card" && focusRequest.taskId === task.id
                ? focusRequest.direction
                : undefined
            }
            onFocusHandled={onFocusHandled}
            onMove={(to, direction) => onMove(task.id, to, undefined, direction)}
            onDelete={onDelete}
            onDropBefore={(draggedId) => onMove(draggedId, column.id, task.id)}
          />
        ))}
      </ul>

      {tasks.length === 0 && <p className="empty">Nothing here yet.</p>}
    </section>
  );
}
