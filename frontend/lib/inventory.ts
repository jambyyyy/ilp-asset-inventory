import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
const API = process.env.NEXT_PUBLIC_API;

export const fetchAssets = createAsyncThunk(
  "inventory/fetch",
  async (p: { type?: string; q?: string; needsReview?: boolean }) => {
    const qs = new URLSearchParams();
    if (p.type) qs.set("type", p.type);
    if (p.q) qs.set("q", p.q);
    if (p.needsReview) qs.set("needs_review", "true");
    return (await fetch(`${API}/assets/?${qs}`)).json();
  },
);

export const resolveAsset = createAsyncThunk(
  "inventory/resolve",
  async (a: {
    id: number;
    section?: number;
    needs_review: boolean;
    review_note: string;
  }) => {
    const { id, ...changes } = a;
    const r = await fetch(`${API}/assets/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });
    if (!r.ok) throw new Error("Save failed");
    return r.json();
  },
);

const slice = createSlice({
  name: "inventory",
  initialState: { items: [] as any[], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchAssets.pending, (s) => {
      s.loading = true;
    });
    b.addCase(fetchAssets.fulfilled, (s, a) => {
      s.loading = false;
      s.items = Array.isArray(a.payload) ? a.payload : [];
    });
    b.addCase(resolveAsset.fulfilled, (s, a) => {
      s.items = s.items.filter((i) => i.id !== a.payload.id);
    });
  },
});
export default slice.reducer;
