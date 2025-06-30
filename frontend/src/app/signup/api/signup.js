import httpClient from '@/lib/httpClient';

export const signup = async (data) => {
  const response = await httpClient.post('/api/signup', data);
  return response.data;
};

export const getIdealQuestionTemplates = async () => {
  const response = await httpClient.get('/api/v1/user-ideal-preferences/');
  console.log('response', response);
  return response.data;
};
