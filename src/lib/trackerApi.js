import { api } from "./api";

// Client for the student tracker sheet. `sheetId` names a sheet (for example "strivers-a2z")
// and `problemId` names one problem on it. The list of problems lives in the frontend.
// status is one of: "todo", "in_progress", "solved", "revisit".

const enc = encodeURIComponent;

/** The signed-in student's rows for a sheet: { sheetId, summary, entries } */
export const getSheet = (sheetId) => api(`/api/tracker/${enc(sheetId)}`);

/** Create or update one row. patch is { status?, notes? }. Resolves with { entry }. */
export const saveEntry = (sheetId, problemId, patch) =>
  api(`/api/tracker/${enc(sheetId)}/${enc(problemId)}`, { method: "PUT", body: patch });

export const removeEntry = (sheetId, problemId) =>
  api(`/api/tracker/${enc(sheetId)}/${enc(problemId)}`, { method: "DELETE" });

/** Teachers and admins only: every student with their counts. */
export const getRoster = (sheetId) => api(`/api/tracker/${enc(sheetId)}/students`);
