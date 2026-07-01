import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import * as analysisService from '../../services/analysisService';

export interface AnalysisReport {
  id: string;
  user_id: string;
  repo_name: string;
  pr_number: number;
  pr_title: string;
  summary: string;
  security_report: string;
  test_report: string;
  review_report: string;
  risk_score: number;
  status: string;
  error_message?: string;
  created_at: string;
}

interface AnalysisState {
  analyses: AnalysisReport[];
  selectedAnalysis: AnalysisReport | null;
  loading: boolean;
  error: string | null;
}

const initialState: AnalysisState = {
  analyses: [],
  selectedAnalysis: null,
  loading: false,
  error: null,
};

export const fetchAnalyses = createAsyncThunk(
  'analysis/fetchAnalyses',
  async (_, { rejectWithValue }) => {
    try {
      return await analysisService.fetchAnalyses();
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.detail || 'Failed to fetch analysis history.'
      );
    }
  }
);

export const fetchAnalysisById = createAsyncThunk(
  'analysis/fetchAnalysisById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await analysisService.fetchAnalysisById(id);
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.detail || 'Failed to fetch analysis details.'
      );
    }
  }
);

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    clearSelectedAnalysis: (state) => {
      state.selectedAnalysis = null;
    },
    clearAnalysisError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchAnalyses
      .addCase(fetchAnalyses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAnalyses.fulfilled,
        (state, action: PayloadAction<AnalysisReport[]>) => {
          state.loading = false;
          state.analyses = action.payload || [];
        }
      )
      .addCase(fetchAnalyses.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'An unexpected error occurred.';
      })
      // fetchAnalysisById
      .addCase(fetchAnalysisById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAnalysisById.fulfilled,
        (state, action: PayloadAction<AnalysisReport>) => {
          state.loading = false;
          state.selectedAnalysis = action.payload;
        }
      )
      .addCase(fetchAnalysisById.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'An unexpected error occurred.';
      });
  },
});

export const { clearSelectedAnalysis, clearAnalysisError } = analysisSlice.actions;
export default analysisSlice.reducer;
