import {
  configureStore,
  createSlice,
  createAsyncThunk,
  PayloadAction,
} from "@reduxjs/toolkit";
import { AssetType } from "./config";
import inventory from "./inventory";

const API = process.env.NEXT_PUBLIC_API;

export const loadDepartments = createAsyncThunk(
  "wizard/departments",
  async () => (await fetch(`${API}/departments/`)).json(),
);

export const saveAsset = createAsyncThunk(
  "wizard/save",
  async (_: void, { getState, rejectWithValue }) => {
    const s = (getState() as RootState).wizard;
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
  departments: [] as any[],
  departmentId: "",
  sectionId: "",
  type: "" as AssetType | "",
  details: {} as Record<string, string>,
  observed: "",
  hasIssue: false,
  remarks: "",
  errors: [] as string[],
  result: null as any,
  saved: 0,
  loading: false,
};

const slice = createSlice({
  name: "wizard",
  initialState: init,
  reducers: {
    set: (s, a: PayloadAction<Partial<typeof init>>) => {
      Object.assign(s, a.payload);
    },
    setDetail: (s, a: PayloadAction<[string, string]>) => {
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
      s.errors = (a.payload as string[]) || ["Save failed"];
    });
  },
});

export const actions = slice.actions;
export const store = configureStore({
  reducer: { wizard: slice.reducer, inventory },
});
export type RootState = ReturnType<typeof store.getState>;
