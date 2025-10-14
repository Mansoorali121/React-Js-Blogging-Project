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
  padding: 5rem 0;
  background: linear-gradient(135deg, #1a365d 0%, #2d3748 50%, #4a5568 100%);
  margin: -20px -20px 3rem -20px;
  color: white;
  border-radius: 0 0 30px 30px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><linearGradient id="a"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.1"/><stop offset="100%" stop-color="%23ffffff" stop-opacity="0.05"/></linearGradient></defs><rect width="100" height="20" fill="url(%23a)"/></svg>');
    opacity: 0.3;
  }
`;

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -1px;
  text-shadow: 2px 4px 8px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.3rem;
  opacity: 0.95;
  max-width: 700px;
  margin: 0 auto;
  line-height: 1.7;
  font-weight: 400;
  text-shadow: 1px 2px 4px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const Section = styled.section`
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 2.2rem;
  margin-bottom: 2.5rem;
  color: #1a202c;
  font-weight: 800;
  text-align: center;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -12px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 4px;
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    border-radius: 2px;
  }

  @media (max-width: 768px) {
    font-size: 1.8rem;
  }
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
  background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(226, 232, 240, 0.8);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    border-radius: 16px 16px 0 0;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    transform: translateY(-8px) scale(1.02);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);

    &::before {
      opacity: 1;
    }
  }
`;

const BlogImage = styled.div`
  height: 220px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 3.5rem;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
    transform: translateX(-100%);
    transition: transform 0.6s ease;
  }

  &:hover::after {
    transform: translateX(100%);
  }
`;

const BlogContent = styled.div`
  padding: 2rem 1.8rem;
  position: relative;
`;

const BlogTitle = styled.h3`
  font-size: 1.4rem;
  margin-bottom: 0.8rem;
  color: #1a202c;
  font-weight: 700;
  line-height: 1.4;
  
  a {
    color: inherit;
    text-decoration: none;
    transition: color 0.3s ease;
    
    &:hover {
      color: #667eea;
      text-shadow: 0 1px 3px rgba(102, 126, 234, 0.3);
    }
  }
`;

const BlogExcerpt = styled.p`
  color: #4a5568;
  margin-bottom: 1.5rem;
  line-height: 1.7;
  font-size: 0.95rem;
  opacity: 0.9;
`;

const BlogMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: #718096;
  padding-top: 1rem;
  border-top: 1px solid rgba(226, 232, 240, 0.6);
`;

const BlogAuthor = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  color: #2d3748;
`;

const BlogStats = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  opacity: 0.8;
`;

const StatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  transition: color 0.2s ease;

  &:hover {
    color: #667eea;
  }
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
  padding: 16px 20px;
  border: 2px solid #e2e8f0;
  border-radius: 50px;
  font-size: 16px;
  background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
  color: #2d3748;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1), 0 8px 25px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }

  &::placeholder {
    color: #a0aec0;
    font-weight: 500;
  }
`;

const FilterSelect = styled.select`
  padding: 16px 20px;
  border: 2px solid #e2e8f0;
  border-radius: 50px;
  font-size: 16px;
  background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
  color: #2d3748;
  min-width: 180px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1), 0 8px 25px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }

  &:hover {
    border-color: #cbd5e0;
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

  const { data: statsData, isLoading: statsLoading } = useQuery(
    'platformStats',
    () => axios.get('/api/stats').then(res => res.data.stats),
    { 
      refetchInterval: 300000, // Refetch every 5 minutes
      staleTime: 240000 // Consider data stale after 4 minutes
    }
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const TrendingSection = styled.section`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    margin: 3rem -20px;
    padding: 3rem 20px;
    border-radius: 20px;
    color: white;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><defs><linearGradient id="a"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.1"/><stop offset="100%" stop-color="%23ffffff" stop-opacity="0.05"/></linearGradient></defs><rect width="100" height="20" fill="url(%23a)"/></svg>');
      opacity: 0.3;
    }
  `;

  const TrendingTitle = styled.h2`
    font-size: 2.5rem;
    font-weight: 800;
    text-align: center;
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    letter-spacing: -1px;
    position: relative;
    z-index: 1;
  `;

  const TrendingSubtitle = styled.p`
    text-align: center;
    font-size: 1.1rem;
    margin-bottom: 2rem;
    opacity: 0.9;
    position: relative;
    z-index: 1;
  `;

  const TrendingGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.5rem;
    position: relative;
    z-index: 1;
  `;

  const TrendingCard = styled.div`
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 12px;
    padding: 1.5rem;
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-5px);
      background: rgba(255, 255, 255, 0.2);
    }

    h4 {
      font-size: 1.1rem;
      margin-bottom: 0.5rem;
      font-weight: 600;

      a {
        color: white;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    p {
      font-size: 0.9rem;
      opacity: 0.9;
      line-height: 1.5;
    }
  `;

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
        <HeroTitle>The Daily Blog</HeroTitle>
        <HeroSubtitle>
          Stay informed with the latest insights, perspectives, and stories that matter. 
          Join our community of writers and readers shaping today's conversations.
        </HeroSubtitle>
        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          justifyContent: 'center', 
          marginTop: '2rem',
          flexWrap: 'wrap'
        }}>
          <Link 
            to="/blogs" 
            className="btn btn-primary btn-lg"
            style={{ 
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              color: 'white',
              fontWeight: '600'
            }}
          >
            Explore Stories
          </Link>
          <Link 
            to="/blog-editor" 
            className="btn btn-outline btn-lg"
            style={{ 
              background: 'transparent',
              border: '2px solid white',
              color: 'white',
              fontWeight: '600'
            }}
          >
            Start Writing
          </Link>
        </div>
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

      {/* Stats Section */}
      <Section>
        <div style={{
          background: 'linear-gradient(135deg, #1a365d 0%, #2d3748 100%)',
          borderRadius: '20px',
          padding: '3rem 2rem',
          margin: '3rem -20px',
          color: 'white',
          textAlign: 'center'
        }}>
          <h2 style={{
            fontSize: '2.2rem',
            fontWeight: '800',
            marginBottom: '2rem',
            textTransform: 'uppercase',
            letterSpacing: '-1px'
          }}>
            Join Our Growing Community
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem'
          }}>
            {statsLoading ? (
              // Loading skeleton
              [...Array(4)].map((_, index) => (
                <div key={index} style={{
                  padding: '1.5rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  animation: 'pulse 1.5s ease-in-out infinite'
                }}>
                  <div style={{ fontSize: '2.5rem', opacity: 0.5 }}>•••</div>
                  <div style={{ fontSize: '1rem', opacity: 0.5 }}>Loading...</div>
                </div>
              ))
            ) : (
              [
                { 
                  number: statsData?.monthlyReaders >= 1000 
                    ? `${(statsData.monthlyReaders / 1000).toFixed(1)}K+` 
                    : `${statsData?.monthlyReaders || 0}+`,
                  label: 'Monthly Readers' 
                },
                { 
                  number: statsData?.publishedBlogs >= 1000 
                    ? `${(statsData.publishedBlogs / 1000).toFixed(1)}K+` 
                    : `${statsData?.publishedBlogs || 0}+`,
                  label: 'Published Articles' 
                },
                { 
                  number: `${statsData?.activeWriters || 0}+`,
                  label: 'Active Writers' 
                },
                { 
                  number: `${statsData?.totalCategories || 0}+`,
                  label: 'Categories' 
                }
              ].map((stat, index) => (
                <div key={index} style={{
                  padding: '1.5rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                  <div style={{
                    fontSize: '2.5rem',
                    fontWeight: '900',
                    marginBottom: '0.5rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                    {stat.number}
                  </div>
                  <div style={{
                    fontSize: '1rem',
                    opacity: 0.9,
                    fontWeight: '600'
                  }}>
                    {stat.label}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Section>

      {/* Categories Section */}
      <Section>
        <SectionTitle theme={theme}>Browse by Category</SectionTitle>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          {[
            { name: 'Technology', icon: '💻', color: '#667eea' },
            { name: 'Lifestyle', icon: '🌟', color: '#764ba2' },
            { name: 'Business', icon: '💼', color: '#38a169' },
            { name: 'Health', icon: '🏥', color: '#e53e3e' },
            { name: 'Travel', icon: '✈️', color: '#d69e2e' },
            { name: 'Food', icon: '🍽️', color: '#ed8936' }
          ].map((category) => (
            <Link
              key={category.name}
              to={`/blogs?category=${category.name.toLowerCase()}`}
              style={{
                textDecoration: 'none',
                background: 'white',
                padding: '2rem 1.5rem',
                borderRadius: '16px',
                textAlign: 'center',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-5px)';
                e.target.style.boxShadow = `0 15px 40px ${category.color}20`;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.08)';
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                {category.icon}
              </div>
              <h3 style={{ 
                color: '#1a202c',
                fontWeight: '700',
                margin: '0',
                fontSize: '1.2rem'
              }}>
                {category.name}
              </h3>
            </Link>
          ))}
        </div>
      </Section>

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
        <TrendingSection>
          <TrendingTitle>Trending Now</TrendingTitle>
          <TrendingSubtitle>Most popular stories this week</TrendingSubtitle>
          <TrendingGrid>
            {trendingBlogs.blogs.slice(0, 6).map(blog => (
              <TrendingCard key={blog._id}>
                <h4>
                  <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                </h4>
                <p>{blog.excerpt || blog.content?.substring(0, 100) + '...'}</p>
              </TrendingCard>
            ))}
          </TrendingGrid>
        </TrendingSection>
      )}

      {/* Newsletter Section */}
      <Section>
        <div style={{
          background: 'linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%)',
          borderRadius: '20px',
          padding: '3rem 2rem',
          textAlign: 'center',
          margin: '3rem 0',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.05)'
        }}>
          <h2 style={{
            fontSize: '2rem',
            fontWeight: '800',
            color: '#1a202c',
            marginBottom: '1rem'
          }}>
            Never Miss a Story
          </h2>
          <p style={{
            fontSize: '1.1rem',
            color: '#4a5568',
            marginBottom: '2rem',
            maxWidth: '500px',
            margin: '0 auto 2rem'
          }}>
            Get the latest articles and insights delivered straight to your inbox. Join thousands of readers staying informed.
          </p>
          <div style={{
            display: 'flex',
            gap: '1rem',
            maxWidth: '400px',
            margin: '0 auto',
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}>
            <input
              type="email"
              placeholder="Enter your email"
              style={{
                flex: '1',
                minWidth: '250px',
                padding: '1rem 1.5rem',
                border: '2px solid #e2e8f0',
                borderRadius: '50px',
                fontSize: '1rem',
                background: 'white',
                transition: 'all 0.3s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              className="btn btn-primary"
              style={{
                padding: '1rem 2rem',
                whiteSpace: 'nowrap'
              }}
            >
              Subscribe
            </button>
          </div>
        </div>
      </Section>
    </HomeContainer>
  );
};

export default Home;
