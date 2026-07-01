import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Repository {
  owner: string;
  name: string;
}

export interface PRUser {
  login: string;
  avatar_url?: string;
}

export interface PullRequest {
  number: number;
  title: string;
  user: PRUser;
  state: string;
  created_at: string;
}

export interface AnalysisReport {
  id: string;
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

interface GithubState {
  selectedRepository: Repository | null;
  selectedPullRequest: PullRequest | null;
  latestAnalysis: AnalysisReport | null;
}

const initialState: GithubState = {
  selectedRepository: null,
  selectedPullRequest: null,
  latestAnalysis: null,
};

const githubSlice = createSlice({
  name: 'github',
  initialState,
  reducers: {
    setSelectedRepository: (state, action: PayloadAction<Repository | null>) => {
      state.selectedRepository = action.payload;
    },
    setSelectedPullRequest: (state, action: PayloadAction<PullRequest | null>) => {
      state.selectedPullRequest = action.payload;
    },
    setLatestAnalysis: (state, action: PayloadAction<AnalysisReport | null>) => {
      state.latestAnalysis = action.payload;
    },
    clearGithubState: (state) => {
      state.selectedRepository = null;
      state.selectedPullRequest = null;
      state.latestAnalysis = null;
    },
  },
});

export const {
  setSelectedRepository,
  setSelectedPullRequest,
  setLatestAnalysis,
  clearGithubState,
} = githubSlice.actions;

export default githubSlice.reducer;
