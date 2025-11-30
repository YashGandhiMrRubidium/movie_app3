import axios from 'axios';

const TMDB_API_KEY = '3406c10b71da1ab29ee99578486e4280';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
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

const tmdbApi = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

export const getTrendingMovies = async (): Promise<Movie[]> => {
  try {
    const response = await tmdbApi.get('/trending/movie/day');
    return response.data.results;
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
};

export const getPopularMovies = async (): Promise<Movie[]> => {
  try {
    const response = await tmdbApi.get('/movie/popular');
    return response.data.results || [];
  } catch (error: any) {
    console.error('Error fetching popular movies:', error?.message || error);
    // Return empty array on error to prevent app crash
    return [];
  }
};

export const getTopRatedMovies = async (): Promise<Movie[]> => {
  try {
    const response = await tmdbApi.get('/movie/top_rated');
    return response.data.results || [];
  } catch (error: any) {
    console.error('Error fetching top rated movies:', error?.message || error);
    return [];
  }
};

export const getNowPlayingMovies = async (): Promise<Movie[]> => {
  try {
    const response = await tmdbApi.get('/movie/now_playing');
    return response.data.results || [];
  } catch (error: any) {
    console.error('Error fetching now playing movies:', error?.message || error);
    return [];
  }
};

export const getUpcomingMovies = async (): Promise<Movie[]> => {
  try {
    const response = await tmdbApi.get('/movie/upcoming');
    return response.data.results || [];
  } catch (error: any) {
    console.error('Error fetching upcoming movies:', error?.message || error);
    return [];
  }
};

export const searchMovies = async (query: string): Promise<Movie[]> => {
  if (!query.trim()) return [];
  
  try {
    const response = await tmdbApi.get('/search/movie', {
      params: { query },
    });
    return response.data.results;
  } catch (error) {
    console.error('Error searching movies:', error);
    return [];
  }
};

export const getMovieDetails = async (id: number): Promise<Movie | null> => {
  try {
    const response = await tmdbApi.get(`/movie/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    return null;
  }
};

export const getImageUrl = (path: string | null, size: string = 'w500'): string => {
  if (!path) return '';
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
};
