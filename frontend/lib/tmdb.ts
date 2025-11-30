import axios from 'axios';
import Constants from 'expo-constants';

// Use backend proxy to avoid CORS issues
const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || 'https://cineview-77.preview.emergentagent.com';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
}

const apiClient = axios.create({
  baseURL: `${BACKEND_URL}/api/movies`,
  timeout: 10000,
});

export const getTrendingMovies = async (): Promise<Movie[]> => {
  try {
    const response = await apiClient.get('/trending');
    return response.data || [];
  } catch (error: any) {
    console.error('Error fetching trending movies:', error?.message || error);
    return [];
  }
};

export const getPopularMovies = async (): Promise<Movie[]> => {
  try {
    const response = await apiClient.get('/popular');
    return response.data || [];
  } catch (error: any) {
    console.error('Error fetching popular movies:', error?.message || error);
    return [];
  }
};

export const getTopRatedMovies = async (): Promise<Movie[]> => {
  try {
    const response = await apiClient.get('/top-rated');
    return response.data || [];
  } catch (error: any) {
    console.error('Error fetching top rated movies:', error?.message || error);
    return [];
  }
};

export const getNowPlayingMovies = async (): Promise<Movie[]> => {
  try {
    const response = await apiClient.get('/now-playing');
    return response.data || [];
  } catch (error: any) {
    console.error('Error fetching now playing movies:', error?.message || error);
    return [];
  }
};

export const getUpcomingMovies = async (): Promise<Movie[]> => {
  try {
    const response = await apiClient.get('/upcoming');
    return response.data || [];
  } catch (error: any) {
    console.error('Error fetching upcoming movies:', error?.message || error);
    return [];
  }
};

export const searchMovies = async (query: string): Promise<Movie[]> => {
  if (!query.trim()) return [];
  
  try {
    const response = await apiClient.get('/search', {
      params: { query },
    });
    return response.data || [];
  } catch (error: any) {
    console.error('Error searching movies:', error?.message || error);
    return [];
  }
};

export const getMovieDetails = async (id: number): Promise<Movie | null> => {
  try {
    const response = await apiClient.get(`/${id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching movie details:', error?.message || error);
    return null;
  }
};

export const getImageUrl = (path: string | null, size: string = 'w500'): string => {
  if (!path) return '';
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
};
