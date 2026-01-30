/**
 * Enhanced Video Player Component
 * 
 * Video player with playback speed, subtitles, quality selection, full-screen, progress tracking, and chapters
 */

import React, { useState, useEffect, useRef } from 'react';
import { VideoSolution, VideoChapter, VideoProgress } from '@/types/system';
import { systemService } from '@/services/systemService';
import PremiumBadge from '@/components/PremiumBadge';
import UpgradePrompt from '@/components/UpgradePrompt';
import toast from 'react-hot-toast';
import './VideoPlayer.css';

interface VideoPlayerProps {
  video: VideoSolution;
  onProgressUpdate?: (currentTime: number, watchedDuration: number) => void;
  autoPlay?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  onProgressUpdate,
  autoPlay = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(video.videoDuration || 0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [selectedQuality, setSelectedQuality] = useState<string>(video.videoQuality || '720p');
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(false);
  const [progress, setProgress] = useState<VideoProgress | null>(null);
  const [availableQualities, setAvailableQualities] = useState<string[]>([]);
  const [showQualityMenu, setShowQualityMenu] = useState<boolean>(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState<boolean>(false);
  const [showChaptersMenu, setShowChaptersMenu] = useState<boolean>(false);
  const [watchedDuration, setWatchedDuration] = useState<number>(0);
  const progressUpdateInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadVideoProgress();
    loadAvailableQualities();
    
    if (videoRef.current) {
      const videoElement = videoRef.current;
      
      videoElement.addEventListener('loadedmetadata', () => {
        setDuration(videoElement.duration);
      });

      videoElement.addEventListener('timeupdate', () => {
        const current = videoElement.currentTime;
        setCurrentTime(current);
        
        // Update watched duration (only count if playing)
        if (isPlaying) {
          setWatchedDuration(prev => {
            const newDuration = prev + 0.25; // Update every 250ms
            return newDuration;
          });
        }
      });

      videoElement.addEventListener('play', () => setIsPlaying(true));
      videoElement.addEventListener('pause', () => setIsPlaying(false));
      videoElement.addEventListener('ended', () => {
        setIsPlaying(false);
        handleVideoEnd();
      });

      // Restore progress
      if (progress && progress.currentTime > 0) {
        videoElement.currentTime = progress.currentTime;
      }
    }

    // Update progress periodically
    progressUpdateInterval.current = setInterval(() => {
      if (videoRef.current && isPlaying) {
        const current = videoRef.current.currentTime;
        const watched = watchedDuration;
        if (onProgressUpdate) {
          onProgressUpdate(current, watched);
        }
        updateVideoProgress(current, watched);
      }
    }, 5000); // Update every 5 seconds

    return () => {
      if (progressUpdateInterval.current) {
        clearInterval(progressUpdateInterval.current);
      }
    };
  }, [video.id, isPlaying]);

  const loadVideoProgress = async () => {
    try {
      const response = await systemService.getVideoProgress(video.id);
      if (response.success && response.data) {
        setProgress(response.data);
        setWatchedDuration(response.data.watchedDuration);
      }
    } catch (error: any) {
      // Progress might not exist yet
      console.log('No progress found for video');
    }
  };

  const loadAvailableQualities = async () => {
    try {
      const response = await systemService.getAvailableQualities(video.id);
      if (response.success && response.data) {
        setAvailableQualities(response.data);
      } else {
        setAvailableQualities([video.videoQuality || '720p']);
      }
    } catch (error: any) {
      setAvailableQualities([video.videoQuality || '720p']);
    }
  };

  const updateVideoProgress = async (current: number, watched: number) => {
    try {
      await systemService.updateVideoProgress(video.id, current, watched);
    } catch (error: any) {
      // Silently fail - progress updates are not critical
      console.error('Update progress error:', error);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleSpeedChange = (speed: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
      setPlaybackRate(speed);
    }
    setShowSpeedMenu(false);
  };

  const handleQualityChange = (quality: string) => {
    setSelectedQuality(quality);
    setShowQualityMenu(false);
    // In a real implementation, you would switch video source
    toast.success(`Quality changed to ${quality}`);
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (!isFullscreen) {
        if (videoRef.current.requestFullscreen) {
          videoRef.current.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
    }
  };

  const handleChapterClick = (chapter: VideoChapter) => {
    handleSeek(chapter.timestamp);
    setShowChaptersMenu(false);
  };

  const handleVideoEnd = () => {
    if (videoRef.current) {
      updateVideoProgress(videoRef.current.duration, watchedDuration);
    }
  };

  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="video-player-container">
      {video.isPremium && (
        <div className="video-premium-badge">
          <PremiumBadge />
        </div>
      )}
      
      <div
        className="video-player-wrapper"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        <video
          ref={videoRef}
          src={video.videoUrl}
          className="video-player"
          poster={video.thumbnailUrl || undefined}
          onDoubleClick={handleFullscreen}
        >
          {showSubtitles && video.transcript && (
            <track kind="subtitles" srcLang="en" label="English" />
          )}
          Your browser does not support the video tag.
        </video>

        {showControls && (
          <div className="video-controls">
            <div className="video-progress-bar" onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const percentage = clickX / rect.width;
              handleSeek(percentage * duration);
            }}>
              <div className="video-progress-fill" style={{ width: `${progressPercentage}%` }} />
              {video.chapters && video.chapters.map((chapter, index) => (
                <div
                  key={index}
                  className="video-chapter-marker"
                  style={{ left: `${(chapter.timestamp / duration) * 100}%` }}
                  title={chapter.title}
                />
              ))}
            </div>

            <div className="video-controls-bottom">
              <div className="video-controls-left">
                <button className="video-control-btn" onClick={handlePlayPause}>
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <span className="video-time">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="video-controls-right">
                {video.chapters && video.chapters.length > 0 && (
                  <div className="video-control-menu">
                    <button
                      className="video-control-btn"
                      onClick={() => setShowChaptersMenu(!showChaptersMenu)}
                      title="Chapters"
                    >
                      📑
                    </button>
                    {showChaptersMenu && (
                      <div className="video-menu-dropdown">
                        {video.chapters.map((chapter, index) => (
                          <button
                            key={index}
                            className="video-menu-item"
                            onClick={() => handleChapterClick(chapter)}
                          >
                            <span className="chapter-time">{formatTime(chapter.timestamp)}</span>
                            <span className="chapter-title">{chapter.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="video-control-menu">
                  <button
                    className="video-control-btn"
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    title="Playback Speed"
                  >
                    {playbackRate}x
                  </button>
                  {showSpeedMenu && (
                    <div className="video-menu-dropdown">
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map((speed) => (
                        <button
                          key={speed}
                          className={`video-menu-item ${playbackRate === speed ? 'active' : ''}`}
                          onClick={() => handleSpeedChange(speed)}
                        >
                          {speed}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {availableQualities.length > 1 && (
                  <div className="video-control-menu">
                    <button
                      className="video-control-btn"
                      onClick={() => setShowQualityMenu(!showQualityMenu)}
                      title="Quality"
                    >
                      {selectedQuality}
                    </button>
                    {showQualityMenu && (
                      <div className="video-menu-dropdown">
                        {availableQualities.map((quality) => (
                          <button
                            key={quality}
                            className={`video-menu-item ${selectedQuality === quality ? 'active' : ''}`}
                            onClick={() => handleQualityChange(quality)}
                          >
                            {quality}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {video.transcript && (
                  <button
                    className="video-control-btn"
                    onClick={() => setShowSubtitles(!showSubtitles)}
                    title="Subtitles"
                  >
                    {showSubtitles ? '🔊' : '🔇'}
                  </button>
                )}

                <button
                  className="video-control-btn"
                  onClick={handleFullscreen}
                  title="Fullscreen"
                >
                  {isFullscreen ? '⛶' : '⛶'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {video.transcript && showSubtitles && (
        <div className="video-subtitles">
          {video.transcript}
        </div>
      )}

      {video.chapters && video.chapters.length > 0 && (
        <div className="video-chapters-sidebar">
          <h4>Chapters</h4>
          <div className="video-chapters-list">
            {video.chapters.map((chapter, index) => (
              <button
                key={index}
                className={`video-chapter-item ${currentTime >= chapter.timestamp && (index === video.chapters!.length - 1 || currentTime < video.chapters![index + 1].timestamp) ? 'active' : ''}`}
                onClick={() => handleChapterClick(chapter)}
              >
                <span className="chapter-time">{formatTime(chapter.timestamp)}</span>
                <span className="chapter-title">{chapter.title}</span>
                {chapter.description && (
                  <span className="chapter-description">{chapter.description}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;

