import { useState, useRef, useEffect, useCallback } from 'react';
import { gsap } from 'gsap';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  Download,
  Heart,
  Share2,
  BookOpen,
  MessageSquare,
  Send,
  Facebook,
  Twitter,
  Link2,
  Crown,
  Trash2
} from 'lucide-react';
import type { Magazine, Comment } from '@/types';
import { getCommentsByMagazineId } from '@/data/mockData';
import { toast } from 'sonner';

interface MagazineReaderProps {
  magazine: Magazine;
  onClose: () => void;
}

const MagazineReader = ({ magazine, onClose }: MagazineReaderProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(magazine.likes);
  const [isFlipping, setIsFlipping] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(!magazine.isPremium);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const totalPages = magazine.pages.length;
  const currentPageData = magazine.pages[currentPage];

  // Load comments
  useEffect(() => {
    const loadedComments = getCommentsByMagazineId(magazine.id);
    setComments(loadedComments);
  }, [magazine.id]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showComments) {
          setShowComments(false);
        } else if (isFullscreen) {
          toggleFullscreen();
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        nextPage();
      } else if (e.key === 'ArrowLeft') {
        prevPage();
      } else if (e.key === '+' || e.key === '=') {
        zoomIn();
      } else if (e.key === '-') {
        zoomOut();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, isFullscreen, zoom, showComments]);

  // Track views
  useEffect(() => {
    console.log(`Viewing magazine: ${magazine.title}`);
  }, [magazine]);

  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (!isFullscreen && !showComments) {
        setShowControls(false);
      }
    }, 3000);
  }, [isFullscreen, showComments]);

  const nextPage = () => {
    if (!hasPurchased && currentPage >= 1) {
      toast.info('Purchase this issue to read more!');
      return;
    }
    if (currentPage < totalPages - 1 && !isFlipping) {
      setIsFlipping(true);
      
      if (pageRef.current) {
        gsap.to(pageRef.current, {
          rotateY: -90,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: () => {
            setCurrentPage(prev => prev + 1);
            gsap.set(pageRef.current, { rotateY: 90 });
            gsap.to(pageRef.current, {
              rotateY: 0,
              duration: 0.3,
              ease: 'power2.out',
              onComplete: () => setIsFlipping(false)
            });
          }
        });
      } else {
        setCurrentPage(prev => prev + 1);
        setIsFlipping(false);
      }
    }
  };

  const prevPage = () => {
    if (currentPage > 0 && !isFlipping) {
      setIsFlipping(true);
      
      if (pageRef.current) {
        gsap.to(pageRef.current, {
          rotateY: 90,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: () => {
            setCurrentPage(prev => prev - 1);
            gsap.set(pageRef.current, { rotateY: -90 });
            gsap.to(pageRef.current, {
              rotateY: 0,
              duration: 0.3,
              ease: 'power2.out',
              onComplete: () => setIsFlipping(false)
            });
          }
        });
      } else {
        setCurrentPage(prev => prev - 1);
        setIsFlipping(false);
      }
    }
  };

  const zoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const zoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      try {
        await containerRef.current?.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.error('Fullscreen error:', err);
      }
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch (err) {
        console.error('Exit fullscreen error:', err);
      }
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    toast.success(isLiked ? 'Removed from favorites' : 'Added to favorites!');
  };

  const handleShare = async (platform?: string) => {
    const shareUrl = window.location.href;
    const shareText = `Check out "${magazine.title}" on Campus Juzz!`;

    try {
      if (platform === 'twitter') {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
      } else if (platform === 'facebook') {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
      } else if (navigator.share) {
        await navigator.share({
          title: magazine.title,
          text: magazine.description,
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Share error:', err);
    }
    setShowShareMenu(false);
  };

  const handleDownload = () => {
    if (magazine.isPremium && !hasPurchased) {
      toast.info('Please purchase this issue to download');
      return;
    }
    if (magazine.allowDownload) {
      toast.success('Download started!');
    } else {
      toast.error('Download not available for this issue');
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `c${Date.now()}`,
      magazineId: magazine.id,
      userId: 'current-user',
      userName: 'You',
      userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
      content: newComment,
      likes: 0,
      likedBy: [],
      createdAt: new Date().toISOString(),
      isDeleted: false,
    };

    setComments(prev => [comment, ...prev]);
    setNewComment('');
    toast.success('Comment added!');
  };

  const handleDeleteComment = (commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
    toast.success('Comment deleted');
  };

  const handlePurchase = () => {
    // Simulate purchase
    toast.loading('Processing payment...');
    setTimeout(() => {
      setHasPurchased(true);
      toast.dismiss();
      toast.success(`Successfully purchased ${magazine.title}!`);
    }, 1500);
  };

  // Touch/swipe handling
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextPage();
      } else {
        prevPage();
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-cj-violet flex flex-col"
      onMouseMove={showControlsTemporarily}
    >
      {/* Premium Overlay */}
      {!hasPurchased && (
        <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-cj-violet-light neon-border-pink p-8 rounded-lg max-w-md text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cj-pink/20 flex items-center justify-center">
              <Crown className="w-8 h-8 text-cj-pink" />
            </div>
            <h2 className="font-display text-2xl font-black text-white mb-2">Premium Issue</h2>
            <p className="text-white/60 mb-6">
              Get full access to <span className="text-white font-medium">{magazine.title}</span> and support Campus Juzz
            </p>
            <div className="font-display text-4xl font-black text-cj-pink mb-6">
              ${magazine.price?.toFixed(2)}
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 border-2 border-white/20 text-white/70 font-mono text-sm uppercase tracking-wider hover:border-white/40 transition-colors rounded-lg"
              >
                Maybe Later
              </button>
              <button
                onClick={handlePurchase}
                className="flex-1 btn-primary rounded-lg flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4" />
                Purchase
              </button>
            </div>
            <p className="text-white/40 text-xs mt-4">
              Preview: 1 page free • {totalPages} pages total
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 md:px-6 py-4 bg-cj-violet/95 backdrop-blur-sm border-b border-white/10 transition-transform duration-300 ${
          showControls ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="hidden md:block">
            <h2 className="font-display text-lg font-bold text-white leading-tight flex items-center gap-2">
              {magazine.title}
              {magazine.isPremium && <Crown className="w-4 h-4 text-cj-pink" />}
            </h2>
            <p className="text-white/50 font-mono text-xs">
              {magazine.issueNumber} • Page {currentPage + 1} of {totalPages}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowComments(true)}
            className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full relative"
          >
            <MessageSquare className="w-5 h-5" />
            {comments.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-cj-pink rounded-full text-xs flex items-center justify-center font-bold">
                {comments.length}
              </span>
            )}
          </button>
          
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 px-3 py-2 rounded-full transition-colors ${
              isLiked ? 'text-cj-pink bg-cj-pink/20' : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span className="text-sm font-mono">{likeCount}</span>
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full"
            >
              <Share2 className="w-5 h-5" />
            </button>
            
            {showShareMenu && (
              <div className="absolute right-0 top-full mt-2 bg-cj-violet-light border border-white/20 rounded-lg p-2 shadow-xl z-50">
                <button
                  onClick={() => handleShare('twitter')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                  <span className="text-sm">Twitter</span>
                </button>
                <button
                  onClick={() => handleShare('facebook')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                  <span className="text-sm">Facebook</span>
                </button>
                <button
                  onClick={() => handleShare()}
                  className="flex items-center gap-2 w-full px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors"
                >
                  <Link2 className="w-4 h-4" />
                  <span className="text-sm">Copy Link</span>
                </button>
              </div>
            )}
          </div>
          
          {magazine.allowDownload && (
            <button
              onClick={handleDownload}
              className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full"
            >
              <Download className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Main content area */}
      <div
        className="flex-grow relative overflow-hidden flex items-center justify-center p-4 md:p-8"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Navigation arrows */}
        <button
          onClick={prevPage}
          disabled={currentPage === 0 || isFlipping}
          className={`absolute left-2 md:left-6 z-10 w-12 h-12 flex items-center justify-center bg-cj-violet-light/90 border border-white/20 text-white rounded-full transition-all ${
            currentPage === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-cj-pink hover:border-cj-pink'
          }`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={nextPage}
          disabled={currentPage === totalPages - 1 || isFlipping}
          className={`absolute right-2 md:right-6 z-10 w-12 h-12 flex items-center justify-center bg-cj-violet-light/90 border border-white/20 text-white rounded-full transition-all ${
            currentPage === totalPages - 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-cj-pink hover:border-cj-pink'
          }`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Page display */}
        <div
          ref={pageRef}
          className="relative preserve-3d transition-transform duration-300"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center'
          }}
        >
          {currentPageData?.imageUrl ? (
            <div className="relative shadow-2xl">
              <img
                src={currentPageData.imageUrl}
                alt={`Page ${currentPage + 1}`}
                className="max-w-full max-h-[80vh] object-contain"
                style={{
                  maxWidth: 'min(90vw, 1200px)',
                  maxHeight: 'min(80vh, 1000px)'
                }}
              />
              {/* Page shadow overlay */}
              <div className="absolute inset-0 pointer-events-none shadow-[inset_-20px_0_40px_rgba(0,0,0,0.3)]" />
              
              {/* Premium badge */}
              {magazine.isPremium && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-cj-pink/90 text-white text-xs font-mono uppercase rounded flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  Premium
                </div>
              )}
            </div>
          ) : (
            <div className="w-[600px] h-[800px] bg-cj-violet-light flex items-center justify-center border-2 border-white/20">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/50 font-mono">Page not available</p>
              </div>
            </div>
          )}
        </div>

        {/* Page indicator dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {magazine.pages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (!hasPurchased && idx > 0) {
                  toast.info('Purchase to read more pages');
                  return;
                }
                setCurrentPage(idx);
              }}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentPage ? 'bg-cj-pink w-6' : 'bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom toolbar */}
      <div
        className={`flex items-center justify-between px-4 md:px-6 py-3 bg-cj-violet/95 backdrop-blur-sm border-t border-white/10 transition-transform duration-300 ${
          showControls ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Zoom controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={zoomOut}
            disabled={zoom <= 0.5}
            className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full disabled:opacity-30"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <span className="text-white/70 font-mono text-sm min-w-[60px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          
          <button
            onClick={zoomIn}
            disabled={zoom >= 3}
            className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full disabled:opacity-30"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {/* Page counter */}
        <div className="text-white/50 font-mono text-sm">
          {currentPage + 1} / {totalPages}
        </div>

        {/* Fullscreen toggle */}
        <button
          onClick={toggleFullscreen}
          className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-full"
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>
      </div>

      {/* Comments Sidebar */}
      {showComments && (
        <div className="absolute right-0 top-0 bottom-0 w-full md:w-96 bg-cj-violet-light border-l border-white/10 z-40 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-cj-cyan" />
              Comments ({comments.length})
            </h3>
            <button
              onClick={() => setShowComments(false)}
              className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Comments list */}
          <div className="flex-grow overflow-auto p-4 space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-white/50">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No comments yet. Be the first!</p>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="bg-white/5 rounded-lg p-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={comment.userAvatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80'}
                      alt={comment.userName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="flex-grow">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white text-sm">{comment.userName}</span>
                        <span className="text-white/40 text-xs">{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-white/70 text-sm mt-1">{comment.content}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <button className="flex items-center gap-1 text-white/40 hover:text-cj-pink text-xs">
                          <Heart className="w-3 h-3" />
                          {comment.likes}
                        </button>
                        {comment.userId === 'current-user' && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-white/40 hover:text-cj-pink text-xs"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={commentsEndRef} />
          </div>

          {/* Add comment */}
          <form onSubmit={handleAddComment} className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-grow px-4 py-2 bg-white/5 border border-white/20 text-white placeholder:text-white/40 text-sm rounded-lg focus:border-cj-pink focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="w-10 h-10 flex items-center justify-center bg-cj-pink text-white rounded-lg disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Click outside to close share menu */}
      {showShareMenu && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setShowShareMenu(false)}
        />
      )}
    </div>
  );
};

export default MagazineReader;
