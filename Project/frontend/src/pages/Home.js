import React, { useState } from 'react';
import styled from 'styled-components';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { FiHeart, FiEye, FiClock } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';

const HomeContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Hero = styled.section`
  text-align: center;
  padding: 4rem 0;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.secondary});
  margin: -20px -20px 3rem -20px;
  color: white;
  border-radius: 0 0 20px 20px;
`;

const HeroTitle = styled.h1`
  font-size: 3rem;
  margin-bottom: 1rem;
  font-weight: bold;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  margin-bottom: 2rem;
  color: ${props => props.theme.colors.text};
`;

const BlogGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const BlogCard = styled.div`
  background-color: ${props => props.theme.colors.surface};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: ${props => props.theme.shadows.md};
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid ${props => props.theme.colors.border};

  &:hover {
    transform: translateY(-5px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const BlogImage = styled.div`
  height: 200px;
  background: linear-gradient(45deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.secondary});
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 3rem;
`;

const BlogContent = styled.div`
  padding: 1.5rem;
`;

const BlogTitle = styled.h3`
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: ${props => props.theme.colors.text};
  
  a {
    color: inherit;
    text-decoration: none;
    
    &:hover {
      color: ${props => props.theme.colors.primary};
    }
  }
`;

const BlogExcerpt = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 1rem;
  line-height: 1.6;
`;

const BlogMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const BlogAuthor = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const BlogStats = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
`;

const ErrorMessage = styled.div`
  text-align: center;
  color: ${props => props.theme.colors.error};
  padding: 2rem;
`;

const SearchContainer = styled.div`
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 300px;
  padding: 12px 16px;
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  font-size: 16px;
  background-color: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const FilterSelect = styled.select`
  padding: 12px 16px;
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: 8px;
  font-size: 16px;
  background-color: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  min-width: 150px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
  }
`;

const Home = () => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');

  const { data: featuredBlogs, isLoading: featuredLoading } = useQuery(
    'featuredBlogs',
    () => axios.get('/api/blogs/featured').then(res => res.data)
  );

  const { data: blogsData, isLoading: blogsLoading, error } = useQuery(
    ['blogs', searchQuery, categoryFilter, sortBy],
    () => axios.get(`/api/blogs?search=${searchQuery}&category=${categoryFilter}&sortBy=${sortBy}&limit=12`).then(res => res.data),
    { keepPreviousData: true }
  );

  const { data: trendingBlogs } = useQuery(
    'trendingBlogs',
    () => axios.get('/api/blogs/trending').then(res => res.data)
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const BlogCardComponent = ({ blog, showImage = true }) => (
    <BlogCard theme={theme}>
      {showImage && (
        <BlogImage theme={theme}>
          📝
        </BlogImage>
      )}
      <BlogContent>
        <BlogTitle theme={theme}>
          <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
        </BlogTitle>
        <BlogExcerpt theme={theme}>
          {blog.excerpt || blog.content?.substring(0, 150) + '...'}
        </BlogExcerpt>
        <BlogMeta theme={theme}>
          <BlogAuthor>
            <strong>{blog.author?.firstName} {blog.author?.lastName}</strong>
            <span>•</span>
            <span>{formatDate(blog.publishedAt || blog.createdAt)}</span>
          </BlogAuthor>
          <BlogStats>
            <StatItem>
              <FiEye />
              <span>{blog.views || 0}</span>
            </StatItem>
            <StatItem>
              <FiHeart />
              <span>{blog.likeCount || 0}</span>
            </StatItem>
            <StatItem>
              <FiClock />
              <span>{blog.readTime || 5}m</span>
            </StatItem>
          </BlogStats>
        </BlogMeta>
      </BlogContent>
    </BlogCard>
  );

  return (
    <HomeContainer>
      <Hero theme={theme}>
        <HeroTitle>Welcome to BlogPlatform</HeroTitle>
        <HeroSubtitle>
          Discover amazing stories, thinking, and expertise from writers on any topic.
          Share your ideas with the world and connect with readers who care about what you have to say.
        </HeroSubtitle>
      </Hero>

      {/* Featured Blogs */}
      {featuredBlogs?.blogs?.length > 0 && (
        <Section>
          <SectionTitle theme={theme}>Featured Stories</SectionTitle>
          {featuredLoading ? (
            <LoadingContainer>
              <div className="loading"></div>
            </LoadingContainer>
          ) : (
            <BlogGrid>
              {featuredBlogs.blogs.slice(0, 3).map(blog => (
                <BlogCardComponent key={blog._id} blog={blog} />
              ))}
            </BlogGrid>
          )}
        </Section>
      )}

      {/* Search and Filters */}
      <Section>
        <SearchContainer>
          <SearchInput
            type="text"
            placeholder="Search blogs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            theme={theme}
          />
          <FilterSelect
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            theme={theme}
          >
            <option value="">All Categories</option>
            <option value="technology">Technology</option>
            <option value="lifestyle">Lifestyle</option>
            <option value="business">Business</option>
            <option value="health">Health</option>
            <option value="travel">Travel</option>
            <option value="food">Food</option>
          </FilterSelect>
          <FilterSelect
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            theme={theme}
          >
            <option value="createdAt">Latest</option>
            <option value="views">Most Viewed</option>
            <option value="likes">Most Liked</option>
          </FilterSelect>
        </SearchContainer>
      </Section>

      {/* All Blogs */}
      <Section>
        <SectionTitle theme={theme}>
          {searchQuery || categoryFilter ? 'Search Results' : 'Latest Stories'}
        </SectionTitle>
        
        {blogsLoading ? (
          <LoadingContainer>
            <div className="loading"></div>
          </LoadingContainer>
        ) : error ? (
          <ErrorMessage theme={theme}>
            Failed to load blogs. Please try again later.
          </ErrorMessage>
        ) : blogsData?.blogs?.length === 0 ? (
          <ErrorMessage theme={theme}>
            No blogs found. Try adjusting your search criteria.
          </ErrorMessage>
        ) : (
          <BlogGrid>
            {blogsData?.blogs?.map(blog => (
              <BlogCardComponent key={blog._id} blog={blog} />
            ))}
          </BlogGrid>
        )}
      </Section>

      {/* Trending Blogs */}
      {trendingBlogs?.blogs?.length > 0 && !searchQuery && !categoryFilter && (
        <Section>
          <SectionTitle theme={theme}>Trending This Week</SectionTitle>
          <BlogGrid>
            {trendingBlogs.blogs.slice(0, 6).map(blog => (
              <BlogCardComponent key={blog._id} blog={blog} showImage={false} />
            ))}
          </BlogGrid>
        </Section>
      )}
    </HomeContainer>
  );
};

export default Home;
