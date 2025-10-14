import React from 'react';
import styled from 'styled-components';
import { FiAlertCircle, FiCheckCircle, FiAlertTriangle, FiInfo } from 'react-icons/fi';

const PlagiarismAlert = styled.div`
  margin: 1.5rem 0;
  padding: 1.5rem;
  border-radius: 12px;
  border-left: 4px solid ${props => 
    props.level === 'high' ? '#dc3545' :
    props.level === 'moderate' ? '#ffc107' :
    props.level === 'low' ? '#28a745' : '#17a2b8'
  };
  background: ${props => 
    props.level === 'high' ? 'rgba(220, 53, 69, 0.1)' :
    props.level === 'moderate' ? 'rgba(255, 193, 7, 0.1)' :
    props.level === 'low' ? 'rgba(40, 167, 69, 0.1)' : 'rgba(23, 162, 184, 0.1)'
  };
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const AlertHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;

  svg {
    font-size: 1.5rem;
    color: ${props => 
      props.level === 'high' ? '#dc3545' :
      props.level === 'moderate' ? '#ffc107' :
      props.level === 'low' ? '#28a745' : '#17a2b8'
    };
  }
`;

const AlertTitle = styled.h4`
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: ${props => 
    props.level === 'high' ? '#721c24' :
    props.level === 'moderate' ? '#856404' :
    props.level === 'low' ? '#155724' : '#0c5460'
  };
`;

const AlertContent = styled.div`
  color: #333;
  font-size: 0.95rem;
  line-height: 1.6;
`;

const ScoreDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 1rem 0;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 8px;
`;

const ScoreBar = styled.div`
  flex: 1;
  height: 12px;
  background: #e9ecef;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
`;

const ScoreFill = styled.div`
  height: 100%;
  width: ${props => props.score}%;
  background: ${props => 
    props.score > 60 ? 'linear-gradient(90deg, #dc3545, #c82333)' :
    props.score > 40 ? 'linear-gradient(90deg, #ffc107, #e0a800)' :
    'linear-gradient(90deg, #28a745, #218838)'
  };
  transition: width 0.5s ease;
  border-radius: 6px;
`;

const ScoreText = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
  min-width: 60px;
  color: ${props => 
    props.score > 60 ? '#dc3545' :
    props.score > 40 ? '#ffc107' : '#28a745'
  };
`;

const MatchesList = styled.div`
  margin-top: 1rem;
`;

const MatchItem = styled.div`
  padding: 0.75rem;
  margin: 0.5rem 0;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  font-size: 0.9rem;
`;

const MatchTitle = styled.div`
  font-weight: 600;
  color: #495057;
  margin-bottom: 0.25rem;
`;

const MatchMeta = styled.div`
  font-size: 0.85rem;
  color: #6c757d;
`;

const Recommendation = styled.p`
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  font-weight: 500;
  font-style: italic;
  color: #495057;
`;

const CheckingLoader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: rgba(23, 162, 184, 0.1);
  border-radius: 8px;
  border-left: 4px solid #17a2b8;

  .spinner {
    width: 20px;
    height: 20px;
    border: 3px solid #e9ecef;
    border-top-color: #17a2b8;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const PlagiarismChecker = ({ result, isChecking, onCheck }) => {
  if (isChecking) {
    return (
      <CheckingLoader>
        <div className="spinner"></div>
        <span>Checking for plagiarism... This may take a moment.</span>
      </CheckingLoader>
    );
  }

  if (!result) {
    return null;
  }

  const { overallScore, isPlagiarized, matches, message, recommendation } = result;

  const getLevel = (score) => {
    if (score > 60) return 'high';
    if (score > 40) return 'moderate';
    if (score > 20) return 'low';
    return 'clear';
  };

  const getIcon = (level) => {
    switch (level) {
      case 'high': return <FiAlertCircle />;
      case 'moderate': return <FiAlertTriangle />;
      case 'low': return <FiInfo />;
      default: return <FiCheckCircle />;
    }
  };

  const getTitle = (level) => {
    switch (level) {
      case 'high': return 'High Plagiarism Detected';
      case 'moderate': return 'Moderate Similarity Detected';
      case 'low': return 'Low Similarity Detected';
      default: return 'Content Appears Original';
    }
  };

  const level = getLevel(overallScore);

  return (
    <PlagiarismAlert level={level}>
      <AlertHeader level={level}>
        {getIcon(level)}
        <AlertTitle level={level}>{getTitle(level)}</AlertTitle>
      </AlertHeader>

      <AlertContent>
        <p style={{ marginBottom: '0.5rem' }}>{message}</p>

        <ScoreDisplay>
          <ScoreText score={overallScore}>{overallScore.toFixed(1)}%</ScoreText>
          <ScoreBar>
            <ScoreFill score={overallScore} />
          </ScoreBar>
        </ScoreDisplay>

        {isPlagiarized && (
          <div style={{ 
            padding: '0.75rem', 
            background: 'rgba(220, 53, 69, 0.1)', 
            borderRadius: '6px',
            border: '1px solid rgba(220, 53, 69, 0.3)',
            marginTop: '0.75rem',
            fontWeight: 600,
            color: '#721c24'
          }}>
            ⚠️ This content cannot be published due to high plagiarism. Please rewrite with original content.
          </div>
        )}

        {matches && matches.length > 0 && (
          <MatchesList>
            <strong style={{ display: 'block', marginBottom: '0.5rem', color: '#495057' }}>
              Similar Content Found ({matches.length} matches):
            </strong>
            {matches.map((match, index) => (
              <MatchItem key={index}>
                <MatchTitle>{match.blogTitle}</MatchTitle>
                <MatchMeta>
                  By {match.author} • Similarity: {match.similarity.toFixed(1)}%
                  {match.titleSimilarity > 50 && ' • Title also similar'}
                </MatchMeta>
                {match.matchingSentences && match.matchingSentences.length > 0 && (
                  <div style={{ fontSize: '0.8rem', color: '#868e96', marginTop: '0.5rem' }}>
                    {match.matchingSentences.length} matching sentence(s) found
                  </div>
                )}
              </MatchItem>
            ))}
          </MatchesList>
        )}

        {recommendation && (
          <Recommendation>
            💡 {recommendation}
          </Recommendation>
        )}
      </AlertContent>
    </PlagiarismAlert>
  );
};

export default PlagiarismChecker;
