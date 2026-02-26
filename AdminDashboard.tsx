import { useState, useRef } from 'react';
import {
  Lock,
  Unlock,
  Upload,
  Trash2,
  Edit3,
  Download,
  Star,
  Search,
  Plus,
  X,
  LogOut,
  Image as ImageIcon,
  FileText,
  BarChart3,
  Users,
  Eye,
  TrendingUp,
  DollarSign,
  MessageSquare,
  Megaphone,
  Crown,
  Loader2,
  CheckCircle2,
  AlertCircle,
  EyeOff,
} from 'lucide-react';
import type { Magazine, MagazineCategory } from '@/types';
import { mockMagazines, categories, mockSiteAnalytics } from '@/data/mockData';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface AdminDashboardProps {
  onClose: () => void;
}

type AdminView = 'magazines' | 'analytics' | 'monetization';

const AdminDashboard = ({ onClose }: AdminDashboardProps) => {
  const { user, isAuthenticated, isLoading: authLoading, login, logout } = useAuth();
  
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Admin view state
  const [currentView, setCurrentView] = useState<AdminView>('magazines');
  
  // Magazine management
  const [magazines, setMagazines] = useState<Magazine[]>(mockMagazines);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingMagazine, setEditingMagazine] = useState<Magazine | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'Lifestyle' as MagazineCategory,
    issueNumber: '',
    issueDate: '',
    allowDownload: true,
    isFeatured: false,
    isPremium: false,
    price: 2.99,
    hasAds: false,
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pageFiles, setPageFiles] = useState<File[]>([]);
  const [generatedThumbnail, setGeneratedThumbnail] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pagesInputRef = useRef<HTMLInputElement>(null);

  // Monetization settings
  const [adEnabled, setAdEnabled] = useState(true);
  const [adSlots, setAdSlots] = useState({
    header: true,
    sidebar: false,
    betweenContent: true,
    footer: false,
  });

  // Handle login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    
    const success = await login(email, password);
    
    if (success) {
      setEmail('');
      setPassword('');
    }
    
    setIsLoggingIn(false);
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    onClose();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this magazine? This action cannot be undone.')) {
      setMagazines(prev => prev.filter(m => m.id !== id));
      toast.success('Magazine deleted successfully');
    }
  };

  const handleToggleFeature = (id: string) => {
    setMagazines(prev => prev.map(m => ({
      ...m,
      isFeatured: m.id === id ? !m.isFeatured : false
    })));
    toast.success(magazines.find(m => m.id === id)?.isFeatured ? 'Removed from featured' : 'Set as featured');
  };

  const handleToggleDownload = (id: string) => {
    setMagazines(prev => prev.map(m =>
      m.id === id ? { ...m, allowDownload: !m.allowDownload } : m
    ));
    toast.success('Download permission updated');
  };

  const handleTogglePremium = (id: string) => {
    setMagazines(prev => prev.map(m =>
      m.id === id ? { ...m, isPremium: !m.isPremium, price: m.isPremium ? 0 : 2.99 } : m
    ));
    toast.success('Premium status updated');
  };

  const handleToggleAds = (id: string) => {
    setMagazines(prev => prev.map(m =>
      m.id === id ? { ...m, hasAds: !m.hasAds } : m
    ));
    toast.success('Ad settings updated');
  };

  const handleEditMagazine = (magazine: Magazine) => {
    setEditingMagazine(magazine);
    setUploadForm({
      title: magazine.title,
      description: magazine.description,
      category: magazine.category,
      issueNumber: magazine.issueNumber,
      issueDate: magazine.issueDate,
      allowDownload: magazine.allowDownload,
      isFeatured: magazine.isFeatured,
      isPremium: magazine.isPremium,
      price: magazine.price || 2.99,
      hasAds: magazine.hasAds,
    });
    setGeneratedThumbnail(magazine.coverImage);
    setShowUploadModal(true);
  };

  // Auto-generate thumbnail from PDF
  const generateThumbnailFromPDF = async (file: File): Promise<string | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Simulate PDF thumbnail generation delay
        setTimeout(() => {
          // For demo, create an object URL for the file
          const objectUrl = URL.createObjectURL(file);
          resolve(objectUrl);
        }, 1000);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      
      // If it's a PDF, generate thumbnail
      if (file.type === 'application/pdf') {
        toast.loading('Generating thumbnail from PDF...');
        const thumbnail = await generateThumbnailFromPDF(file);
        setGeneratedThumbnail(thumbnail);
        toast.dismiss();
        toast.success('Thumbnail generated!');
      } else {
        // For images, create preview
        const objectUrl = URL.createObjectURL(file);
        setGeneratedThumbnail(objectUrl);
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!uploadForm.title) {
      toast.error('Please enter a title');
      return;
    }

    setIsSubmitting(true);
    toast.loading(editingMagazine ? 'Updating magazine...' : 'Uploading magazine...');
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (editingMagazine) {
      // Update existing magazine
      setMagazines(prev => prev.map(m => 
        m.id === editingMagazine.id 
          ? {
              ...m,
              title: uploadForm.title,
              description: uploadForm.description,
              category: uploadForm.category,
              issueNumber: uploadForm.issueNumber || m.issueNumber,
              issueDate: uploadForm.issueDate || m.issueDate,
              allowDownload: uploadForm.allowDownload,
              isFeatured: uploadForm.isFeatured,
              isPremium: uploadForm.isPremium,
              price: uploadForm.isPremium ? uploadForm.price : 0,
              hasAds: uploadForm.hasAds,
              coverImage: generatedThumbnail || m.coverImage,
              updatedAt: new Date().toISOString(),
            }
          : m
      ));
      toast.dismiss();
      toast.success('Magazine updated successfully!');
    } else {
      // Create new magazine
      const newMagazine: Magazine = {
        id: Date.now().toString(),
        title: uploadForm.title,
        description: uploadForm.description,
        issueDate: uploadForm.issueDate || new Date().toISOString().split('T')[0],
        issueNumber: uploadForm.issueNumber || `Vol. 12, Issue ${magazines.length + 1}`,
        coverImage: generatedThumbnail || 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&q=80',
        pages: pageFiles.length > 0 
          ? pageFiles.map((file, idx) => ({
              id: `p${idx}`,
              pageNumber: idx + 1,
              imageUrl: URL.createObjectURL(file),
              type: 'png' as const
            }))
          : [
              { id: 'p1', pageNumber: 1, imageUrl: generatedThumbnail || 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&q=80', type: 'png' },
            ],
        category: uploadForm.category,
        isFeatured: uploadForm.isFeatured,
        allowDownload: uploadForm.allowDownload,
        views: 0,
        likes: 0,
        likedBy: [],
        isPremium: uploadForm.isPremium,
        price: uploadForm.isPremium ? uploadForm.price : 0,
        hasAds: uploadForm.hasAds,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setMagazines(prev => [newMagazine, ...prev]);
      toast.dismiss();
      toast.success('Magazine uploaded successfully!');
    }

    // Reset form
    resetForm();
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setEditingMagazine(null);
    setUploadForm({
      title: '',
      description: '',
      category: 'Lifestyle',
      issueNumber: '',
      issueDate: '',
      allowDownload: true,
      isFeatured: false,
      isPremium: false,
      price: 2.99,
      hasAds: false,
    });
    setCoverFile(null);
    setPageFiles([]);
    setGeneratedThumbnail(null);
    setShowUploadModal(false);
  };

  const filteredMagazines = magazines.filter(m =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalViews = magazines.reduce((sum, m) => sum + m.views, 0);
  const totalLikes = magazines.reduce((sum, m) => sum + m.likes, 0);
  const totalRevenue = magazines.reduce((sum, m) => sum + (m.isPremium ? (m.price || 0) * Math.floor(m.views / 10) : 0), 0);
  const premiumIssues = magazines.filter(m => m.isPremium).length;

  // Analytics View
  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Eye className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Total Views</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-cyan">{mockSiteAnalytics.totalViews.toLocaleString()}</div>
          <div className="text-cj-lime text-xs font-mono mt-1">+12% this week</div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Users className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Active Users</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-pink">{mockSiteAnalytics.activeUsers.toLocaleString()}</div>
          <div className="text-cj-lime text-xs font-mono mt-1">+8% this week</div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <MessageSquare className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Comments</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-lime">{mockSiteAnalytics.totalComments}</div>
          <div className="text-cj-lime text-xs font-mono mt-1">+23% this week</div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <DollarSign className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Revenue</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-yellow">${mockSiteAnalytics.totalRevenue.toFixed(2)}</div>
          <div className="text-cj-lime text-xs font-mono mt-1">+15% this week</div>
        </div>
      </div>

      {/* Top Magazines */}
      <div className="bg-cj-violet-light border border-white/10 rounded-lg p-6">
        <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-cj-pink" />
          Top Performing Issues
        </h3>
        <div className="space-y-3">
          {mockSiteAnalytics.topMagazines.map((mag, idx) => (
            <div key={mag.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
              <div className="font-display text-2xl font-black text-white/30 w-8">{idx + 1}</div>
              <img src={mag.coverImage} alt={mag.title} className="w-12 h-16 object-cover rounded" />
              <div className="flex-grow">
                <div className="font-display font-bold text-white">{mag.title}</div>
                <div className="text-white/50 text-sm font-mono">{mag.views.toLocaleString()} views</div>
              </div>
              <div className="flex items-center gap-4 text-sm font-mono">
                <div className="text-cj-pink flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  {mag.likes}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-cj-violet-light border border-white/10 rounded-lg p-6">
        <h3 className="font-display text-xl font-bold text-white mb-4">Recent Activity</h3>
        <div className="space-y-2">
          {mockSiteAnalytics.recentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center gap-3 p-2 text-sm hover:bg-white/5 rounded transition-colors">
              <div className={`w-2 h-2 rounded-full ${
                activity.type === 'like' ? 'bg-cj-pink' :
                activity.type === 'comment' ? 'bg-cj-cyan' :
                activity.type === 'purchase' ? 'bg-cj-lime' :
                activity.type === 'download' ? 'bg-cj-purple' :
                'bg-cj-yellow'
              }`} />
              <span className="text-white/70">
                <span className="text-white font-medium">{activity.userName}</span>
                {' '}{activity.type === 'like' ? 'liked' : 
                     activity.type === 'comment' ? 'commented on' :
                     activity.type === 'purchase' ? 'purchased' :
                     activity.type === 'download' ? 'downloaded' : 'viewed'}{' '}
                <span className="text-white font-medium">{activity.magazineTitle}</span>
              </span>
              <span className="text-white/40 text-xs ml-auto">
                {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Monetization View
  const renderMonetization = () => (
    <div className="space-y-6">
      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-cj-violet-light border border-white/10 p-6 rounded-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-cj-lime/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-cj-lime" />
            </div>
            <div>
              <div className="text-white/50 font-mono text-xs uppercase">Total Revenue</div>
              <div className="font-display text-3xl font-black text-white">${totalRevenue.toFixed(2)}</div>
            </div>
          </div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-6 rounded-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-cj-pink/20 rounded-lg flex items-center justify-center">
              <Crown className="w-6 h-6 text-cj-pink" />
            </div>
            <div>
              <div className="text-white/50 font-mono text-xs uppercase">Premium Issues</div>
              <div className="font-display text-3xl font-black text-white">{premiumIssues}</div>
            </div>
          </div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-6 rounded-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-cj-cyan/20 rounded-lg flex items-center justify-center">
              <Megaphone className="w-6 h-6 text-cj-cyan" />
            </div>
            <div>
              <div className="text-white/50 font-mono text-xs uppercase">Ad Revenue</div>
              <div className="font-display text-3xl font-black text-white">$45.20</div>
            </div>
          </div>
        </div>
      </div>

      {/* Ad Settings */}
      <div className="bg-cj-violet-light border border-white/10 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-cj-cyan" />
            Advertisement Settings
          </h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={adEnabled}
              onChange={(e) => setAdEnabled(e.target.checked)}
              className="w-5 h-5 accent-cj-cyan"
            />
            <span className="text-white font-medium">Enable Ads</span>
          </label>
        </div>
        
        {adEnabled && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(adSlots).map(([position, enabled]) => (
              <div key={position} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <div className="text-white font-medium capitalize">{position.replace(/([A-Z])/g, ' $1').trim()}</div>
                  <div className="text-white/50 text-sm">Display ads in {position.toLowerCase()} area</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setAdSlots(prev => ({ ...prev, [position]: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cj-cyan"></div>
                </label>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Premium Issues */}
      <div className="bg-cj-violet-light border border-white/10 rounded-lg p-6">
        <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Crown className="w-5 h-5 text-cj-pink" />
          Premium Issues
        </h3>
        <div className="space-y-2">
          {magazines.filter(m => m.isPremium).map(mag => (
            <div key={mag.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-3">
                <img src={mag.coverImage} alt={mag.title} className="w-10 h-14 object-cover rounded" />
                <div>
                  <div className="font-display font-bold text-white">{mag.title}</div>
                  <div className="text-cj-pink font-mono text-sm flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    ${mag.price?.toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="text-white/50 font-mono text-sm">
                {Math.floor(mag.views / 10)} sales
              </div>
            </div>
          ))}
          {magazines.filter(m => m.isPremium).length === 0 && (
            <div className="text-center py-8 text-white/50">
              <Crown className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No premium issues yet. Mark issues as premium to start earning!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Magazines View
  const renderMagazines = () => (
    <>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <FileText className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Total Issues</span>
          </div>
          <div className="font-display text-3xl font-black text-white">{magazines.length}</div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Eye className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Total Views</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-cyan">{totalViews.toLocaleString()}</div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Users className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Total Likes</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-pink">{totalLikes.toLocaleString()}</div>
        </div>
        
        <div className="bg-cj-violet-light border border-white/10 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Star className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Featured</span>
          </div>
          <div className="font-display text-3xl font-black text-cj-lime">{magazines.filter(m => m.isFeatured).length}</div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search magazines..."
            className="w-full pl-12 pr-4 py-3 bg-cj-violet-light border border-white/20 text-white placeholder:text-white/40 font-body focus:border-cj-pink focus:outline-none transition-colors rounded-lg"
          />
        </div>
        <button
          onClick={() => { resetForm(); setShowUploadModal(true); }}
          className="flex items-center justify-center gap-2 btn-primary rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Issue</span>
        </button>
      </div>

      {/* Magazines table */}
      <div className="bg-cj-violet-light border border-white/10 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left px-4 py-3 text-white/50 font-mono text-xs uppercase">Issue</th>
                <th className="text-left px-4 py-3 text-white/50 font-mono text-xs uppercase">Category</th>
                <th className="text-left px-4 py-3 text-white/50 font-mono text-xs uppercase">Views</th>
                <th className="text-left px-4 py-3 text-white/50 font-mono text-xs uppercase">Likes</th>
                <th className="text-left px-4 py-3 text-white/50 font-mono text-xs uppercase">Status</th>
                <th className="text-right px-4 py-3 text-white/50 font-mono text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMagazines.map((magazine) => (
                <tr key={magazine.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={magazine.coverImage}
                        alt={magazine.title}
                        className="w-12 h-16 object-cover rounded"
                      />
                      <div>
                        <div className="font-display text-sm font-bold text-white">{magazine.title}</div>
                        <div className="text-white/50 font-mono text-xs">{magazine.issueNumber}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2 py-1 text-xs font-mono uppercase border border-white/20 text-white/70 rounded">
                      {magazine.category}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-white/70 font-mono text-sm">{magazine.views.toLocaleString()}</td>
                  <td className="px-4 py-4 text-white/70 font-mono text-sm">{magazine.likes.toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      {magazine.isFeatured && (
                        <span className="px-2 py-1 text-xs font-mono uppercase bg-cj-lime/20 text-cj-lime rounded flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          Featured
                        </span>
                      )}
                      {magazine.isPremium && (
                        <span className="px-2 py-1 text-xs font-mono uppercase bg-cj-pink/20 text-cj-pink rounded flex items-center gap-1">
                          <Crown className="w-3 h-3" />
                          ${magazine.price}
                        </span>
                      )}
                      {magazine.allowDownload && (
                        <span className="px-2 py-1 text-xs font-mono uppercase bg-cj-cyan/20 text-cj-cyan rounded flex items-center gap-1">
                          <Download className="w-3 h-3" />
                          DL
                        </span>
                      )}
                      {magazine.hasAds && (
                        <span className="px-2 py-1 text-xs font-mono uppercase bg-cj-purple/20 text-cj-purple rounded flex items-center gap-1">
                          <Megaphone className="w-3 h-3" />
                          Ads
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleToggleFeature(magazine.id)}
                        className={`w-8 h-8 flex items-center justify-center transition-colors rounded ${
                          magazine.isFeatured ? 'text-cj-lime bg-cj-lime/20' : 'text-white/40 hover:text-white hover:bg-white/10'
                        }`}
                        title="Toggle featured"
                      >
                        <Star className={`w-4 h-4 ${magazine.isFeatured ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        onClick={() => handleToggleDownload(magazine.id)}
                        className={`w-8 h-8 flex items-center justify-center transition-colors rounded ${
                          magazine.allowDownload ? 'text-cj-cyan bg-cj-cyan/20' : 'text-white/40 hover:text-white hover:bg-white/10'
                        }`}
                        title="Toggle download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleTogglePremium(magazine.id)}
                        className={`w-8 h-8 flex items-center justify-center transition-colors rounded ${
                          magazine.isPremium ? 'text-cj-pink bg-cj-pink/20' : 'text-white/40 hover:text-white hover:bg-white/10'
                        }`}
                        title="Toggle premium"
                      >
                        <Crown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleAds(magazine.id)}
                        className={`w-8 h-8 flex items-center justify-center transition-colors rounded ${
                          magazine.hasAds ? 'text-cj-purple bg-cj-purple/20' : 'text-white/40 hover:text-white hover:bg-white/10'
                        }`}
                        title="Toggle ads"
                      >
                        <Megaphone className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditMagazine(magazine)}
                        className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors rounded"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(magazine.id)}
                        className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-cj-pink hover:bg-cj-pink/20 transition-colors rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredMagazines.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/50 font-body">No magazines found</p>
          </div>
        )}
      </div>
    </>
  );

  // Loading state
  if (authLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-cj-violet flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-cj-pink animate-spin mx-auto mb-4" />
          <p className="text-white/60 font-mono">Loading...</p>
        </div>
      </div>
    );
  }

  // Login view
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 bg-cj-violet flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="neon-border-cyan bg-cj-violet-light p-8 rounded-lg">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cj-pink/20 flex items-center justify-center">
                <Lock className="w-8 h-8 text-cj-pink" />
              </div>
              <h2 className="font-display text-2xl font-black text-white mb-2">
                Admin Login
              </h2>
              <p className="text-white/60 font-body text-sm">
                Sign in to manage your magazines
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-white/70 font-mono text-xs uppercase mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@campusjuzz.com"
                  className="w-full px-4 py-3 bg-white/5 border-2 border-white/20 text-white placeholder:text-white/40 font-body focus:border-cj-pink focus:outline-none transition-colors rounded-lg"
                  required
                />
              </div>
              
              <div>
                <label className="block text-white/70 font-mono text-xs uppercase mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-white/5 border-2 border-white/20 text-white placeholder:text-white/40 font-body focus:border-cj-pink focus:outline-none transition-colors rounded-lg pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-white/40 font-mono text-xs mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Demo: admin@campusjuzz.com / admin123
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border-2 border-white/20 text-white/70 font-mono text-sm uppercase tracking-wider hover:border-white/40 transition-colors rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="flex-1 btn-primary rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Main admin dashboard
  return (
    <div className="fixed inset-0 z-50 bg-cj-violet overflow-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-cj-violet/95 backdrop-blur-sm border-b border-white/10 px-4 md:px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-cj-pink/20 flex items-center justify-center rounded-lg">
              <Unlock className="w-5 h-5 text-cj-pink" />
            </div>
            <div>
              <h1 className="font-display text-xl font-black text-white">Admin Dashboard</h1>
              <p className="text-white/50 font-mono text-xs">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-cj-lime/20 rounded-full">
              <CheckCircle2 className="w-4 h-4 text-cj-lime" />
              <span className="text-cj-lime text-xs font-mono">Online</span>
            </div>
            <button
              onClick={handleLogout}
              className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-lg"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors rounded-lg"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-cj-violet-light border-b border-white/10 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex gap-1">
          {[
            { id: 'magazines', label: 'Magazines', icon: FileText },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'monetization', label: 'Monetization', icon: DollarSign },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id as AdminView)}
              className={`flex items-center gap-2 px-4 py-3 font-mono text-sm uppercase tracking-wider transition-colors border-b-2 ${
                currentView === tab.id
                  ? 'text-cj-pink border-cj-pink'
                  : 'text-white/50 border-transparent hover:text-white hover:border-white/20'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {currentView === 'magazines' && renderMagazines()}
        {currentView === 'analytics' && renderAnalytics()}
        {currentView === 'monetization' && renderMonetization()}
      </main>

      {/* Upload/Edit Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-auto">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-auto bg-cj-violet-light neon-border-cyan p-6 rounded-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-black text-white">
                {editingMagazine ? 'Edit Issue' : 'Upload New Issue'}
              </h2>
              <button
                onClick={() => { setShowUploadModal(false); resetForm(); }}
                className="w-10 h-10 flex items-center justify-center text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white/70 font-mono text-xs uppercase mb-2">Title *</label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 text-white placeholder:text-white/40 focus:border-cj-pink focus:outline-none rounded-lg"
                    placeholder="Enter magazine title"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-white/70 font-mono text-xs uppercase mb-2">Issue Number</label>
                  <input
                    type="text"
                    value={uploadForm.issueNumber}
                    onChange={(e) => setUploadForm({ ...uploadForm, issueNumber: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 text-white placeholder:text-white/40 focus:border-cj-pink focus:outline-none rounded-lg"
                    placeholder="e.g., Vol. 12, Issue 1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white/70 font-mono text-xs uppercase mb-2">Issue Date</label>
                  <input
                    type="date"
                    value={uploadForm.issueDate}
                    onChange={(e) => setUploadForm({ ...uploadForm, issueDate: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 text-white focus:border-cj-pink focus:outline-none rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-white/70 font-mono text-xs uppercase mb-2">Category</label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value as MagazineCategory })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 text-white focus:border-cj-pink focus:outline-none rounded-lg"
                  >
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat} className="bg-cj-violet">{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-white/70 font-mono text-xs uppercase mb-2">Description</label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 text-white placeholder:text-white/40 focus:border-cj-pink focus:outline-none resize-none rounded-lg"
                  placeholder="Enter a brief description"
                />
              </div>

              {/* Cover Image Upload with Thumbnail Generation */}
              <div>
                <label className="block text-white/70 font-mono text-xs uppercase mb-2">Cover Image *</label>
                <div className="flex items-start gap-4">
                  <div className="flex-grow">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center gap-2 px-4 py-3 border border-white/20 text-white/70 hover:border-cj-pink hover:text-cj-pink transition-colors rounded-lg"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span className="text-sm">{coverFile ? coverFile.name : 'Choose file (PNG, JPG, or PDF)'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleCoverFileChange}
                      className="hidden"
                    />
                    <p className="text-white/40 text-xs mt-2">
                      PDF files will automatically generate a thumbnail from the first page
                    </p>
                  </div>
                  {generatedThumbnail && (
                    <div className="w-20 h-28 rounded-lg overflow-hidden border border-white/20 flex-shrink-0">
                      <img src={generatedThumbnail} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-white/70 font-mono text-xs uppercase mb-2">Pages (PNG/PDF)</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => pagesInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-3 border border-white/20 text-white/70 hover:border-cj-cyan hover:text-cj-cyan transition-colors rounded-lg"
                  >
                    <Upload className="w-4 h-4" />
                    <span className="text-sm">{pageFiles.length > 0 ? `${pageFiles.length} files selected` : 'Upload pages'}</span>
                  </button>
                  <input
                    ref={pagesInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    onChange={(e) => setPageFiles(Array.from(e.target.files || []))}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Premium Settings */}
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={uploadForm.isPremium}
                      onChange={(e) => setUploadForm({ ...uploadForm, isPremium: e.target.checked })}
                      className="w-4 h-4 accent-cj-pink"
                    />
                    <span className="text-white font-medium flex items-center gap-2">
                      <Crown className="w-4 h-4 text-cj-pink" />
                      Premium Issue
                    </span>
                  </label>
                </div>
                
                {uploadForm.isPremium && (
                  <div className="mt-4">
                    <label className="block text-white/70 font-mono text-xs uppercase mb-2">Price ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.99"
                      value={uploadForm.price}
                      onChange={(e) => setUploadForm({ ...uploadForm, price: parseFloat(e.target.value) })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 text-white focus:border-cj-pink focus:outline-none rounded-lg"
                      placeholder="2.99"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadForm.allowDownload}
                    onChange={(e) => setUploadForm({ ...uploadForm, allowDownload: e.target.checked })}
                    className="w-4 h-4 accent-cj-cyan"
                  />
                  <span className="text-white/70 text-sm flex items-center gap-1">
                    <Download className="w-3 h-3" />
                    Allow downloads
                  </span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadForm.isFeatured}
                    onChange={(e) => setUploadForm({ ...uploadForm, isFeatured: e.target.checked })}
                    className="w-4 h-4 accent-cj-lime"
                  />
                  <span className="text-white/70 text-sm flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Set as featured
                  </span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadForm.hasAds}
                    onChange={(e) => setUploadForm({ ...uploadForm, hasAds: e.target.checked })}
                    className="w-4 h-4 accent-cj-purple"
                  />
                  <span className="text-white/70 text-sm flex items-center gap-1">
                    <Megaphone className="w-3 h-3" />
                    Show ads
                  </span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowUploadModal(false); resetForm(); }}
                  className="flex-1 px-4 py-3 border-2 border-white/20 text-white/70 font-mono text-sm uppercase tracking-wider hover:border-white/40 transition-colors rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 btn-primary rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {editingMagazine ? 'Updating...' : 'Uploading...'}
                    </>
                  ) : (
                    editingMagazine ? 'Update Issue' : 'Upload Issue'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
