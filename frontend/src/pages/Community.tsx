import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useUserStore } from '../stores/userStore'
import { fetchCommunityPosts, type CommunityPost, incrementView, toggleLike, deletePost } from '../hooks/useCommunityApi'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Heart, X, Zap, Maximize2, Search, ChevronLeft, ChevronRight, ArrowUpDown, Trash2, Repeat } from 'lucide-react'

type SortBy = 'createdAt' | 'likes' | 'views'
type SortOrder = 1 | -1

function Community() {
  const navigate = useNavigate()
  const visitorId = useUserStore((state) => state.visitorId)
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('createdAt')
  const [sortOrder, setSortOrder] = useState<SortOrder>(-1)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 8

  useEffect(() => {
    if (visitorId) {
      loadPosts()
    }
  }, [visitorId, currentPage, searchQuery, sortBy, sortOrder])

  const loadPosts = async () => {
    try {
      setIsLoading(true)
      const response = await fetchCommunityPosts(visitorId!, currentPage, limit, searchQuery, sortBy, sortOrder)
      console.log('커뮤니티 포스트 로드:', response.posts.map(p => ({ 
        _id: p._id, 
        isRemix: p.isRemix, 
        originalImageUrl: p.originalImageUrl,
        originalPrompt: p.originalPrompt,
        inputImageUrl: p.inputImageUrl 
      })))
      setPosts(response.posts)
      setTotalPages(response.pagination.totalPages)
      setTotal(response.pagination.total)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
  }

  const handleSortChange = (newSortBy: SortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === -1 ? 1 : -1)
    } else {
      setSortBy(newSortBy)
      setSortOrder(-1)
    }
    setCurrentPage(1)
  }

  const handlePostClick = async (post: CommunityPost) => {
    console.log('선택된 포스트:', { 
      _id: post._id, 
      isRemix: post.isRemix, 
      originalImageUrl: post.originalImageUrl,
      originalPrompt: post.originalPrompt,
      inputImageUrl: post.inputImageUrl 
    })
    setSelectedPost(post)
    if (visitorId) {
        try {
            const updatedPost = await incrementView(visitorId, post._id)
            console.log('업데이트된 포스트:', { 
              _id: updatedPost._id, 
              isRemix: updatedPost.isRemix, 
              originalImageUrl: updatedPost.originalImageUrl,
              originalPrompt: updatedPost.originalPrompt,
              inputImageUrl: updatedPost.inputImageUrl 
            })
            
            setPosts(prev => prev.map(p => 
                p._id === post._id ? updatedPost : p
            ))
            
            setSelectedPost(updatedPost)
        } catch (error) {
            console.error('Failed to increment view:', error)
        }
    }
  }

  const handleLike = async (e: React.MouseEvent, post: CommunityPost) => {
    e.stopPropagation()
    if (!visitorId) return

    try {
        const updatedPost = await toggleLike(visitorId, post._id)
        
        setPosts(prev => prev.map(p => 
            p._id === post._id ? updatedPost : p
        ))

        if (selectedPost && selectedPost._id === post._id) {
            setSelectedPost(updatedPost)
        }
    } catch (error) {
        console.error('Failed to toggle like:', error)
    }
  }

  const handleDelete = async (e: React.MouseEvent, post: CommunityPost) => {
    e.stopPropagation()
    if (!visitorId) return

    const hasInteractions = (post.likes && post.likes > 0) || (post.views && post.views > 1)
    
    let confirmMessage = '정말 이 게시글을 삭제하시겠습니까?'
    if (hasInteractions) {
      const likesText = post.likes ? `${post.likes}명이 좋아요` : ''
      const viewsText = post.views ? `${post.views}명이 조회` : ''
      const interactionText = [likesText, viewsText].filter(Boolean).join(', ')
      confirmMessage = `이 게시글은 ${interactionText}했습니다.\n정말 삭제하시겠습니까?`
    }

    if (!confirm(confirmMessage)) return

    try {
        await deletePost(visitorId, post._id)
        
        setPosts(prev => prev.filter(p => p._id !== post._id))
        
        if (selectedPost && selectedPost._id === post._id) {
            setSelectedPost(null)
        }

        if (posts.length === 1 && currentPage > 1) {
            setCurrentPage(prev => prev - 1)
        } else {
            loadPosts()
        }
    } catch (error) {
        console.error('Failed to delete post:', error)
        alert('게시글 삭제에 실패했습니다.')
    }
  }

  const handleRemix = async (e: React.MouseEvent, post: CommunityPost) => {
    e.stopPropagation()
    
    let targetImageUrl = post.imageUrl;

    // 리믹스된 이미지인 경우 원본 이미지를 사용
    if (post.isRemix) {
      if (post.originalImageUrl) {
        targetImageUrl = post.originalImageUrl;
      } else if (post.inputImageUrl) {
        targetImageUrl = post.inputImageUrl;
      } else {
        alert('원본 이미지를 찾을 수 없어 리믹스할 수 없습니다.')
        return
      }
    }
    
    // 이미지 URL을 Base64로 변환
    try {
      const response = await fetch(targetImageUrl, { mode: 'cors' });
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result;
        navigate('/', { 
          state: { 
            remixImage: base64data, 
            remixPrompt: post.prompt,
            remixImageUrl: targetImageUrl,
            remixModel: post.model
          } 
        });
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      console.error('이미지 로드 실패:', error);
      alert('이미지를 불러오는 중 오류가 발생했습니다. CORS 정책을 확인해주세요.');
    }
  }

  return (
    <div className="h-full bg-black text-white overflow-y-auto">
      <div className="p-4 pb-20 md:p-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold mb-2">커뮤니티</h1>
            <p className="text-gray-400">다른 사용자들이 만든 이미지를 구경하세요</p>
          </motion.div>
      
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="프롬프트, 모델, 사용자 검색..."
                className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white transition-colors"
              />
      </div>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-5 h-5 text-gray-400" />
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [newSortBy, newSortOrder] = e.target.value.split('-')
                  setSortBy(newSortBy as SortBy)
                  setSortOrder(parseInt(newSortOrder) as SortOrder)
                  setCurrentPage(1)
                }}
                className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-white transition-colors"
          >
                <option value="createdAt--1">최신순</option>
                <option value="createdAt-1">오래된순</option>
                <option value="likes--1">인기순 (좋아요)</option>
                <option value="likes-1">좋아요 적은순</option>
                <option value="views--1">조회수 높은순</option>
                <option value="views-1">조회수 낮은순</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="text-gray-500">로딩중...</div>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex justify-center py-20">
              <div className="text-gray-500 text-center">
                <p className="text-lg mb-2">검색 결과가 없습니다</p>
                <p className="text-sm">다른 검색어를 시도해보세요</p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-400">
                총 {total.toLocaleString()}개의 게시글 (페이지 {currentPage} / {totalPages})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                {posts.map((post) => (
              <motion.div
                key={post._id}
                layoutId={`post-${post._id}`}
                whileHover={{ y: -5 }}
                onClick={() => handlePostClick(post)}
                className="bg-gray-900 rounded-xl overflow-hidden cursor-pointer border border-gray-800 hover:border-gray-700 transition-colors group"
              >
                <div className="aspect-square relative overflow-hidden bg-gray-800">
                  <img
                    src={post.imageUrl}
                    alt={post.prompt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  {(post.isRemix === true || post.isRemix) && (
                    <div className="absolute top-2 left-2 px-2 py-1 bg-purple-600/90 text-white rounded-lg text-xs font-medium flex items-center gap-1 z-10">
                      <Repeat className="w-3 h-3" />
                      멀티턴
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-300 line-clamp-2 mb-3 font-medium">
                    {post.prompt}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-medium text-gray-400">{post.nickname}</span>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {post.views}
                      </span>
                      <button 
                        onClick={(e) => handleLike(e, post)}
                        className={`flex items-center gap-1 hover:text-red-400 transition-colors ${post.isLiked ? 'text-red-500' : ''}`}
                      >
                        <Heart className={`w-3 h-3 ${post.isLiked ? 'fill-current' : ''}`} />
                        {post.likes}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8 mb-8">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors text-sm font-medium"
                    aria-label="이전 페이지"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {(() => {
                      const pages: (number | string)[] = []
                      
                      if (totalPages <= 7) {
                        for (let i = 1; i <= totalPages; i++) {
                          pages.push(i)
                        }
                      } else {
                        pages.push(1)
                        
                        if (currentPage <= 4) {
                          for (let i = 2; i <= 5; i++) {
                            pages.push(i)
                          }
                          pages.push('...')
                          pages.push(totalPages)
                        } else if (currentPage >= totalPages - 3) {
                          pages.push('...')
                          for (let i = totalPages - 4; i <= totalPages; i++) {
                            pages.push(i)
                          }
                        } else {
                          pages.push('...')
                          for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                            pages.push(i)
                          }
                          pages.push('...')
                          pages.push(totalPages)
                        }
                      }
                      
                      return pages.map((page, index) => {
                        if (page === '...') {
                          return (
                            <span key={`ellipsis-${index}`} className="px-2 text-gray-500">
                              ...
                            </span>
                          )
                        }
                        
                        const pageNum = page as number
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`min-w-[40px] px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                              currentPage === pageNum
                                ? 'bg-white text-black font-semibold'
                                : 'bg-gray-900 border border-gray-800 hover:bg-gray-800 text-white'
                            }`}
                          >
                            {pageNum}
                          </button>
                        )
                      })
                    })()}
                  </div>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors text-sm font-medium"
                    aria-label="다음 페이지"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}

        <AnimatePresence>
          {selectedPost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
              onClick={() => setSelectedPost(null)}
            >
              <motion.div
                layoutId={`post-${selectedPost._id}`}
                className="bg-gray-900 rounded-2xl overflow-hidden max-w-5xl w-full max-h-[90vh] flex flex-col md:flex-row shadow-2xl border border-gray-800"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex-1 bg-black flex items-center justify-center p-4 md:p-0 min-h-[300px] md:min-h-0 relative group">
                    <img
                        src={selectedPost.imageUrl}
                        alt={selectedPost.prompt}
                        className="max-w-full max-h-[50vh] md:max-h-full object-contain"
                    />
                    <a 
                        href={selectedPost.imageUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="absolute bottom-4 right-4 p-2 bg-black/50 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Maximize2 className="w-5 h-5" />
                    </a>
                </div>

                <div className="w-full md:w-96 flex flex-col border-l border-gray-800 bg-gray-900">
                  <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-bold">
                            {selectedPost.nickname.slice(0, 1).toUpperCase()}
                        </div>
                        <span className="font-semibold">{selectedPost.nickname}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {visitorId && selectedPost.visitorId === visitorId && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            if (confirm('정말 이 게시글을 삭제하시겠습니까?')) {
                              handleDelete(e, selectedPost)
                            }
                          }}
                          className="p-2 hover:bg-red-600/20 text-red-400 rounded-full transition-colors"
                          title="삭제"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedPost(null)}
                        className="p-2 hover:bg-gray-800 rounded-full transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {(selectedPost.isRemix === true || selectedPost.isRemix) && (
                      <div className="bg-purple-950/30 border border-purple-800/50 rounded-lg p-4 space-y-3">
                        <div className="flex items-center gap-2 text-purple-400 font-medium text-sm">
                          <Repeat className="w-4 h-4" />
                          멀티턴 리믹스
                        </div>
                        {selectedPost.originalImageUrl && (
                          <div>
                            <div className="text-xs text-gray-400 mb-2">원본 이미지</div>
                            <img 
                              src={selectedPost.originalImageUrl} 
                              alt="Original" 
                              className="h-32 w-auto rounded border border-purple-800/50 object-cover" 
                            />
                          </div>
                        )}
                        {selectedPost.originalPrompt && (
                          <div>
                            <div className="text-xs text-gray-400 mb-2">원본 프롬프트</div>
                            <p className="text-gray-300 text-xs whitespace-pre-wrap bg-gray-900/50 p-3 rounded border border-purple-800/30">
                              {selectedPost.originalPrompt}
                            </p>
                          </div>
                        )}
                        {selectedPost.inputImageUrl && (
                          <div>
                            <div className="text-xs text-gray-400 mb-2">입력 이미지</div>
                            <img 
                              src={selectedPost.inputImageUrl} 
                              alt="Input" 
                              className="h-32 w-auto rounded border border-purple-800/50 object-cover" 
                            />
                          </div>
                        )}
                        {!selectedPost.originalImageUrl && !selectedPost.originalPrompt && !selectedPost.inputImageUrl && (
                          <div className="text-xs text-gray-400">
                            멀티턴 이미지 정보가 없습니다.
                          </div>
                        )}
                      </div>
                    )}
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        {(selectedPost.isRemix === true || selectedPost.isRemix) ? '멀티턴 프롬프트' : '프롬프트'}
                      </h3>
                      <p className="text-gray-200 leading-relaxed text-sm whitespace-pre-wrap bg-gray-950 p-4 rounded-lg border border-gray-800">
                        {selectedPost.prompt}
                      </p>
                    </div>

                    <div className="space-y-3 pb-4 border-b border-gray-800">
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={(e) => handleLike(e, selectedPost)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                                    selectedPost.isLiked 
                                        ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
                                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-red-400'
                                }`}
                            >
                                <Heart className={`w-4 h-4 ${selectedPost.isLiked ? 'fill-current' : ''}`} />
                                <span className="text-sm font-medium">{selectedPost.likes}</span>
                            </button>
                            <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-gray-400 rounded-lg">
                                <Eye className="w-4 h-4" />
                                <span className="text-sm font-medium">{selectedPost.views}</span>
                            </div>
                        </div>
                        <button
                            onClick={(e) => handleRemix(e, selectedPost)}
                            className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                            title={selectedPost.isRemix ? '원본 이미지를 사용하여 다시 리믹스합니다' : '이 이미지와 프롬프트 활용하기'}
                        >
                            <Repeat className="w-4 h-4" />
                            {selectedPost.isRemix ? '원본으로 다시 리믹스' : '활용하기 (Remix)'}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-950 p-3 rounded-lg border border-gray-800">
                            <h3 className="text-xs font-medium text-gray-500 mb-1">모델</h3>
                            <p className="text-sm font-medium">{selectedPost.model}</p>
                        </div>
                        <div className="bg-gray-950 p-3 rounded-lg border border-gray-800">
                             <h3 className="text-xs font-medium text-gray-500 mb-1">사용 토큰</h3>
                             <div className="flex items-center gap-1.5">
                                <Zap className="w-3.5 h-3.5 text-yellow-500" />
                                <p className="text-sm font-medium">{selectedPost.tokensUsed?.toLocaleString()}</p>
                             </div>
                        </div>
                    </div>

                    {selectedPost.generationOptions && Object.keys(selectedPost.generationOptions).length > 0 && (
                        <div className="bg-gray-950 p-4 rounded-lg border border-gray-800 space-y-3">
                            <h3 className="text-sm font-medium text-gray-500">생성 옵션</h3>
                            <div className="grid grid-cols-2 gap-y-2 text-sm">
                                {selectedPost.generationOptions.aspectRatio && (
                                    <>
                                        <span className="text-gray-500">비율</span>
                                        <span className="text-right">{selectedPost.generationOptions.aspectRatio}</span>
                                    </>
                                )}
                                {selectedPost.generationOptions.imageSize && (
                                    <>
                                        <span className="text-gray-500">해상도</span>
                                        <span className="text-right">{selectedPost.generationOptions.imageSize}</span>
                                    </>
                                )}
                                {selectedPost.generationOptions.seed && (
                                    <>
                                        <span className="text-gray-500">Seed</span>
                                        <span className="text-right">{selectedPost.generationOptions.seed}</span>
                                    </>
                                )}
                                {selectedPost.generationOptions.stylePreset && (
                                    <>
                                        <span className="text-gray-500">스타일</span>
                                        <span className="text-right">{selectedPost.generationOptions.stylePreset}</span>
                                    </>
                                )}
                                {selectedPost.generationOptions.promptEnhancement && (
                                    <>
                                        <span className="text-gray-500">프롬프트 강화</span>
                                        <span className="text-right">{selectedPost.generationOptions.promptEnhancement ? '사용' : '미사용'}</span>
                                    </>
                                )}
                            </div>
                            {selectedPost.generationOptions.negativePrompt && (
                                <div className="mt-3 pt-3 border-t border-gray-800">
                                    <h4 className="text-xs font-medium text-gray-500 mb-2">네거티브 프롬프트</h4>
                                    <p className="text-sm text-gray-300 whitespace-pre-wrap bg-gray-900 p-3 rounded border border-gray-800">
                                        {selectedPost.generationOptions.negativePrompt}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    
                    <div className="pt-2 text-xs text-gray-600 text-center">
                        {new Date(selectedPost.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default Community
