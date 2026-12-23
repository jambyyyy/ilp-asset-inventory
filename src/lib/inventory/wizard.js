import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import inventory from "./assets";
const API = "/api/v1/inventory";
export const loadDepartments = createAsyncThunk(
  "wizard/departments",
  async () => (await fetch(`${API}/departments/`)).json(),
);
export const saveAsset = createAsyncThunk(
  "wizard/save",
  async (_, { getState, rejectWithValue }) => {
    const s = getState().wizard;
    const r = await fetch(`${API}/assets/review/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: s.sectionId,
        asset_type: s.type,
        details: s.details,
        observed_status: s.observed,
        has_issue: s.hasIssue,
        remarks: s.remarks,
      }),
    });
    const j = await r.json();
    return r.ok ? j : rejectWithValue(j.errors || ["Save failed"]);
  },
);
const init = {
  step: 0,
  departments: [],
  departmentId: "",
  sectionId: "",
  type: "",
  details: {},
  observed: "",
  hasIssue: false,
  remarks: "",
  errors: [],
  result: null,
  saved: 0,
  loading: false,
};
const slice = createSlice({
  name: "wizard",
  initialState: init,
  reducers: {
    set: (s, a) => {
      Object.assign(s, a.payload);
    },
    setDetail: (s, a) => {
      s.details[a.payload[0]] = a.payload[1];
    },
    next: (s) => {
      s.step += 1;
      s.errors = [];
    },
    back: (s) => {
      s.step -= 1;
      s.errors = [];
    },
    nextAsset: (s) => {
      Object.assign(s, { ...init, departments: s.departments, saved: s.saved });
    },
  },
  extraReducers: (b) => {
    b.addCase(loadDepartments.fulfilled, (s, a) => {
      s.departments = a.payload;
    });
    b.addCase(saveAsset.pending, (s) => {
      s.loading = true;
      s.errors = [];
    });
    b.addCase(saveAsset.fulfilled, (s, a) => {
      s.loading = false;
      s.result = a.payload;
      s.saved += 1;
      s.step = 4;
    });
    b.addCase(saveAsset.rejected, (s, a) => {
      s.loading = false;
      s.errors = a.payload || ["Save failed"];
    });
  },
});
export const actions = slice.actions;
export const wizardReducer = slice.reducer;
