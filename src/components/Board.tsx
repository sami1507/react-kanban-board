import { useCallback, useState, type Dispatch } from "react";
import type { BoardAction } from "../state/boardReducer";
import { COLUMNS, type BoardState, type ColumnId, type Task } from "../types";
import { Column } from "./Column";

interface BoardProps {
  board: BoardState;
  dispatch: Dispatch<BoardAction>;
}

/** Where keyboard focus should land after the board re-renders. */
export type FocusRequest =
  | { kind: "card"; taskId: string; direction: "previous" | "next" }
  | { kind: "column"; columnId: ColumnId };

let nextTaskNumber = 0;

function createTaskId(): string {
  nextTaskNumber += 1;
  return `task-${Date.now().toString(36)}-${nextTaskNumber}`;
}

function columnTitle(id: ColumnId): string {
  return COLUMNS.find((column) => column.id === id)?.title ?? id;
}

export function Board({ board, dispatch }: BoardProps) {
  // A polite status message after each change, and a focus target so that
  // moving or deleting a card never drops keyboard focus onto <body>.
  const [announcement, setAnnouncement] = useState("");
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const clearFocusRequest = useCallback(() => setFocusRequest(null), []);

  return (
    <>
      <main className="board" aria-label="Task board">
        {COLUMNS.map((column, position) => {
          const tasks: Task[] = board.columns[column.id].map((id) => board.tasks[id]);
          return (
            <Column
              key={column.id}
              column={column}
              tasks={tasks}
              previous={position > 0 ? COLUMNS[position - 1] : undefined}
              next={position < COLUMNS.length - 1 ? COLUMNS[position + 1] : undefined}
              focusRequest={focusRequest}
              onFocusHandled={clearFocusRequest}
              onAdd={(values) => {
                dispatch({
                  type: "task/add",
                  column: column.id,
                  task: { id: createTaskId(), ...values },
                });
                setAnnouncement(`Added “${values.title}” to ${column.title}.`);
              }}
              onDelete={(taskId) => {
                const title = board.tasks[taskId]?.title ?? "task";
                dispatch({ type: "task/delete", taskId });
                setAnnouncement(`Deleted “${title}” from ${column.title}.`);
                setFocusRequest({ kind: "column", columnId: column.id });
              }}
              onMove={(taskId, to, beforeTaskId, direction) => {
                const title = board.tasks[taskId]?.title ?? "task";
                dispatch({ type: "task/move", taskId, to, beforeTaskId });
                if (to !== column.id) {
                  setAnnouncement(`Moved “${title}” to ${columnTitle(to)}.`);
                }
                if (direction) {
                  setFocusRequest({ kind: "card", taskId, direction });
                }
              }}
            />
          );
        })}
      </main>
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </>
  );
}
