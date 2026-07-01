import api from './api';

export const fetchAnalyses = async () => {
  const response = await api.get('/github/analyses');
  return response.data;
};

export const fetchAnalysisById = async (id: string) => {
  const response = await api.get(`/github/analyses/${id}`);
  return response.data;
};
