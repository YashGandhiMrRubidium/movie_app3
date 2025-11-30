import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Dimensions, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  getTrendingMovies, 
  getPopularMovies, 
  getTopRatedMovies, 
  getNowPlayingMovies, 
  getUpcomingMovies,
  getImageUrl, 
  Movie 
} from '../../lib/tmdb';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const POSTER_WIDTH = width * 0.32;
const POSTER_HEIGHT = POSTER_WIDTH * 1.5;

interface MovieSection {
  title: string;
  movies: Movie[];
  loading: boolean;
}

export default function HomeScreen() {
  const [sections, setSections] = useState<MovieSection[]>([
    { title: 'Trending Now', movies: [], loading: true },
    { title: 'Popular', movies: [], loading: true },
    { title: 'Top Rated', movies: [], loading: true },
    { title: 'Now Playing', movies: [], loading: true },
    { title: 'Upcoming', movies: [], loading: true },
  ]);
  const router = useRouter();

  useEffect(() => {
    loadAllSections();
  }, []);

  const loadAllSections = async () => {
    const [trending, popular, topRated, nowPlaying, upcoming] = await Promise.all([
      getTrendingMovies(),
      getPopularMovies(),
      getTopRatedMovies(),
      getNowPlayingMovies(),
      getUpcomingMovies(),
    ]);

    setSections([
      { title: 'Trending Now', movies: trending, loading: false },
      { title: 'Popular', movies: popular, loading: false },
      { title: 'Top Rated', movies: topRated, loading: false },
      { title: 'Now Playing', movies: nowPlaying, loading: false },
      { title: 'Upcoming', movies: upcoming, loading: false },
    ]);
  };

  const renderMovieItem = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      style={styles.movieCard}
      onPress={() => router.push(`/movie/${item.id}`)}
    >
      {item.poster_path ? (
        <Image
          source={{ uri: getImageUrl(item.poster_path, 'w342') }}
          style={styles.poster}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.poster, styles.noPoster]}>
          <Ionicons name="film-outline" size={32} color="#666" />
        </View>
      )}
      <View style={styles.movieInfo}>
        <Text style={styles.movieTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.rating}>
          <Ionicons name="star" size={12} color="#ffd700" />
          <Text style={styles.ratingText}>{item.vote_average.toFixed(1)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderSection = (section: MovieSection, index: number) => (
    <View key={index} style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      {section.loading ? (
        <View style={styles.sectionLoading}>
          <ActivityIndicator size="small" color="#fff" />
        </View>
      ) : (
        <FlatList
          data={section.movies}
          renderItem={renderMovieItem}
          keyExtractor={(item) => `${section.title}-${item.id}`}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        />
      )}
    </View>
  );

  const allLoading = sections.every(section => section.loading);

  if (allLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {sections.map((section, index) => renderSection(section, index))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 16,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionLoading: {
    height: POSTER_HEIGHT + 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  movieCard: {
    width: POSTER_WIDTH,
    marginRight: 12,
  },
  poster: {
    width: POSTER_WIDTH,
    height: POSTER_HEIGHT,
    borderRadius: 8,
    backgroundColor: '#1a1a1a',
  },
  noPoster: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  movieInfo: {
    marginTop: 8,
  },
  movieTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    color: '#999',
  },
});
