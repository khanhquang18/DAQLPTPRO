import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Header } from '../components/Header';
import Messaging from '../components/Messaging';
import { supabase } from '../lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { 
  Building,
  LayoutDashboard,
  Bed,
  FileText,
  MessageSquare,
  User,
  LogOut,
  DoorOpen,
  MapPin,
  Wallet,
  Calendar,
  Wrench,
  Droplets,
  Wind,
  PlusCircle,
  ChevronRight,
  MessageCircle, Search, Users, Phone, Video, Info, ImageIcon, Smile, 
  Send, Mail, PhoneCall, Ban, ShieldAlert, Edit3, Settings,
  Maximize2, Layers, CheckCircle, Home, Zap, ShieldCheck, X
} from 'lucide-react';

interface TenantPageProps {
  onNavigate: (page: string) => void;
  user: SupabaseUser | null;
  onLogout: () => void;
  initialParams?: any;
}

export const TenantPage = ({ onNavigate, user, onLogout, initialParams }: TenantPageProps) => {
  const [activeTab, setActiveTab] = useState(initialParams?.tab || 'overview');
  const [activeChatUser, setActiveChatUser] = useState<any>(initialParams?.activeChat || null);
  const [tenantRooms, setTenantRooms] = useState<any[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);

  // Support Requests states
  const [supportRequestsData, setSupportRequestsData] = useState<any[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [showAddRequestModal, setShowAddRequestModal] = useState(false);
  const [newRequestForm, setNewRequestForm] = useState({ roomId: '', title: '', description: '' });
  const [submittingRequest, setSubmittingRequest] = useState(false);

  useEffect(() => {
    if (initialParams?.tab) {
      setActiveTab(initialParams.tab);
    }
  }, [initialParams]);

  // Fetch rooms assigned to this tenant via contracts
  useEffect(() => {
    if (user) {
      fetchTenantRooms();
      fetchSupportRequests();
    }
  }, [user]);

  const fetchSupportRequests = async () => {
    if (!user) return;
    setLoadingRequests(true);
    try {
      const { data, error } = await supabase
        .from('support_requests')
        .select(`*, rooms(title)`)
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setSupportRequestsData(data || []);
    } catch (err) {
      console.error('Error fetching support requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleSubmitRequest = async () => {
    if (!newRequestForm.roomId || !newRequestForm.title || !newRequestForm.description) return;
    
    setSubmittingRequest(true);
    try {
      // get owner_id from rooms directly
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('owner_id')
        .eq('id', newRequestForm.roomId)
        .single();
        
      if (roomError || !roomData?.owner_id) {
        alert('Không tìm thấy thông tin phòng/chủ trọ. Vui lòng thử lại.');
        setSubmittingRequest(false);
        return;
      }
      
      const landlordId = roomData.owner_id;

      const { error } = await supabase.from('support_requests').insert({
        tenant_id: user?.id,
        room_id: newRequestForm.roomId,
        landlord_id: landlordId,
        title: newRequestForm.title,
        description: newRequestForm.description,
        status: 'pending'
      });
      if (error) throw error;
      setShowAddRequestModal(false);
      setNewRequestForm({ roomId: '', title: '', description: '' });
      await fetchSupportRequests();
    } catch (err) {
      console.error('Error submitting request:', err);
      alert('Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setSubmittingRequest(false);
    }
  };

  const fetchTenantRooms = async () => {
    if (!user) return;
    setLoadingRooms(true);
    try {
      // Get current user's phone from profiles
      const { data: myProfile, error: profileError } = await supabase
        .from('profiles')
        .select('phone')
        .eq('id', user.id)
        .single();

      console.log('[TenantRooms] My profile:', myProfile, 'Error:', profileError);

      const myPhone = myProfile?.phone || null;
      if (!myPhone) {
        console.log('[TenantRooms] No phone found in profile');
        setTenantRooms([]);
        return;
      }

      // Call RPC function (bypasses RLS with SECURITY DEFINER)
      const { data: rooms, error: rpcError } = await supabase
        .rpc('get_tenant_rooms', { tenant_phone: myPhone });

      console.log('[TenantRooms] RPC result:', rooms, 'Error:', rpcError);

      if (rpcError) {
        console.error('[TenantRooms] RPC error:', rpcError);
        setTenantRooms([]);
        return;
      }

      if (rooms && rooms.length > 0) {
        const mapped = rooms.map((r: any) => ({
          id: r.room_id,
          title: r.room_title,
          price: r.room_price,
          type: r.room_type,
          area: r.room_area,
          status: r.room_status,
          image_url: r.room_image_url,
          note: r.room_note,
          contract_id: r.contract_id,
          contract_start: r.contract_start,
          contract_end: r.contract_end,
          deposit: r.contract_deposit,
          landlord_name: r.landlord_name || 'Chủ trọ',
          landlord_phone: r.landlord_phone || '',
          electricity_price: r.electricity_price,
          water_price: r.water_price,
          service_fee: r.service_fee,
          owner_id: r.owner_id
        }));
        console.log('[TenantRooms] Mapped rooms:', mapped);
        setTenantRooms(mapped);
      } else {
        setTenantRooms([]);
      }
    } catch (error) {
      console.error('[TenantRooms] Error:', error);
    } finally {
      setLoadingRooms(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'rooms', label: 'Phòng của tôi', icon: Bed },
    { id: 'contracts', label: 'Hợp đồng', icon: FileText },
    { id: 'messages', label: 'Tin nhắn', icon: MessageSquare, badge: 3 },
    { id: 'account', label: 'Tài khoản', icon: User },
  ];

  const currentYear = new Date().getFullYear().toString();

  // Mocks based on the HTML
  const monthlyElectric = [
    { month: 'T5', height: '60%' },
    { month: 'T6', height: '85%' },
    { month: 'T7', height: '40%' },
    { month: 'T8', height: '30%' },
    { month: 'T9', height: '55%' },
    { month: 'T10', height: '70%', isCurrent: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <Header user={user} onLogout={onLogout} onNavigate={onNavigate as any} activePath="tenant" />

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 flex-col sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-3 text-primary mb-8 cursor-pointer" onClick={() => onNavigate('home')}>
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Building className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-display">Tenant Portal</h2>
            </div>
            
            <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                  activeTab === item.id 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto bg-primary text-white text-[10px] px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Welcome Section */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Chào, {user?.user_metadata?.full_name?.split(' ').pop() || 'bạn'}! 👋</h2>
                  <p className="text-slate-500">Hôm nay là {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <button 
                  onClick={() => {
                    if (tenantRooms.length > 0) {
                      setNewRequestForm(f => ({ ...f, roomId: tenantRooms[0].id }));
                    }
                    setShowAddRequestModal(true);
                  }}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <PlusCircle className="w-5 h-5" />
                  Gửi yêu cầu hỗ trợ
                </button>
              </div>

              {/* Quick Stats */}
              {tenantRooms.length > 0 ? (() => {
                const room = tenantRooms[0]; // Primary room
                const contractEnd = room.contract_end ? new Date(room.contract_end) : null;
                const daysLeft = contractEnd ? Math.max(0, Math.ceil((contractEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 0;
                const currentMonth = new Date().toLocaleDateString('vi-VN', { month: 'numeric' });

                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Room Info */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-600">
                          <DoorOpen className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Phòng hiện tại</p>
                          <h3 className="text-xl font-bold">{room.title}</h3>
                        </div>
                      </div>
                      <div className="text-sm text-slate-500 flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        {room.type || 'Phòng trọ'} • {room.area ? `${room.area} m²` : ''}
                      </div>
                    </div>

                    {/* Payment Status */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                          <Wallet className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tiền thuê tháng {currentMonth}</p>
                          <h3 className="text-xl font-bold">{Number(room.price).toLocaleString()}đ</h3>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-500 flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>Chủ trọ: {room.landlord_name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Contract */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center text-green-600">
                          <Calendar className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Hết hạn hợp đồng</p>
                          <h3 className="text-xl font-bold">{contractEnd ? contractEnd.toLocaleDateString('vi-VN') : 'N/A'}</h3>
                        </div>
                      </div>
                      <div className="text-sm text-slate-500">
                        Còn <strong className="text-slate-700 dark:text-slate-300">{daysLeft} ngày</strong> hiệu lực
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 md:col-span-3 text-center py-12">
                    <DoorOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="font-bold text-slate-400">Chưa có phòng nào. Liên hệ chủ trọ để được thêm vào phòng.</p>
                  </div>
                </div>
              )}

              {/* Usage Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-lg font-bold">Tiêu thụ Điện (kWh)</h3>
                      <p className="text-sm text-slate-500">Trung bình 142 kWh/tháng</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-primary">150</span>
                      <span className="text-sm text-slate-400"> kWh</span>
                    </div>
                  </div>
                  <div className="flex items-end justify-between h-48 gap-2">
                    {monthlyElectric.map((item, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 flex-1 group relative">
                        <div 
                          className={`w-full rounded-t-lg transition-all ${item.isCurrent ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-primary/20 group-hover:bg-primary/40'}`} 
                          style={{ height: item.height }}
                        ></div>
                        <span className={`text-[10px] font-bold ${item.isCurrent ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                          {item.month}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-lg font-bold">Tiêu thụ Nước (m3)</h3>
                      <p className="text-sm text-slate-500">Trung bình 10 m3/tháng</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-primary">12</span>
                      <span className="text-sm text-slate-400"> m3</span>
                    </div>
                  </div>
                  <div className="relative h-48 w-full flex items-end">
                    <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                      <path d="M0,80 Q20,20 40,60 T80,30 T100,50 L100,100 L0,100 Z" fill="rgba(255, 140, 0, 0.1)"></path>
                      <path d="M0,80 Q20,20 40,60 T80,30 T100,50" fill="none" stroke="#FF8C00" strokeLinecap="round" strokeWidth="2"></path>
                    </svg>
                    <div className="absolute bottom-[-24px] w-full flex justify-between px-1">
                      {monthlyElectric.map((item, i) => (
                        <span key={i} className={`text-[10px] font-bold ${item.isCurrent ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                          {item.month}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Support Requests */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Yêu cầu hỗ trợ gần đây</h3>
                  <button 
                    onClick={() => {
                      if (tenantRooms.length > 0) {
                        setNewRequestForm(f => ({ ...f, roomId: tenantRooms[0].id }));
                      }
                      setShowAddRequestModal(true);
                    }}
                    className="text-sm font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    <PlusCircle className="w-4 h-4" /> Gửi yêu cầu
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loadingRequests ? (
                    <div className="p-8 flex justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
                  ) : supportRequestsData.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 font-bold text-sm">Chưa có yêu cầu hỗ trợ nào.</div>
                  ) : supportRequestsData.slice(0, 5).map((req) => {
                    const statusText = req.status === 'pending' ? 'Đã gửi' : req.status === 'processing' ? 'Đang xử lý' : 'Hoàn thành';
                    const statusColor = req.status === 'pending' ? 'bg-slate-100 text-slate-700 border-slate-200' : req.status === 'processing' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-green-100 text-green-700 border-green-200';
                    const iconBg = req.status === 'pending' ? 'bg-slate-100' : req.status === 'processing' ? 'bg-amber-100' : 'bg-green-100';
                    const Icon = req.status === 'pending' ? MessageCircle : req.status === 'processing' ? Wrench : CheckCircle;
                    const date = new Date(req.created_at).toLocaleDateString('vi-VN');
                    
                    return (
                    <div key={req.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group cursor-pointer gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
                          <Icon className={`w-5 h-5 ${req.status === 'pending' ? 'text-slate-600' : req.status === 'processing' ? 'text-amber-600' : 'text-green-600'}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{req.title}</p>
                          <p className="text-xs text-slate-500">Phòng: {req.rooms?.title} &bull; {date}</p>
                        </div>
                      </div>
                      <div className="flex items-center self-start md:self-auto shrink-0">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusColor}`}>
                          {statusText}
                        </span>
                      </div>
                    </div>
                  )})}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <Messaging user={user} role="tenant" initialActiveChat={activeChatUser} />
          )}

          {/* Rooms Tab - Real Data */}
          {activeTab === 'rooms' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Phòng của tôi</h2>
                  <p className="text-slate-500 font-medium">Danh sách các phòng bạn đang thuê.</p>
                </div>
              </div>

              {loadingRooms ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-500 font-bold mt-4 animate-pulse">Đang tải dữ liệu...</p>
                </div>
              ) : tenantRooms.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6">
                    <Home className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Chưa có phòng nào</h3>
                  <p className="text-slate-500 max-w-sm">Bạn chưa được gán vào phòng nào. Vui lòng liên hệ chủ trọ để được thêm vào phòng.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {tenantRooms.map((room) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-all group"
                    >
                      {/* Room Image */}
                      <div className="aspect-video relative overflow-hidden">
                        <img 
                          src={room.image_url || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=600'}
                          alt={room.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-4 left-4">
                          <span className="bg-green-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                            Đang thuê
                          </span>
                        </div>
                      </div>

                      {/* Room Info */}
                      <div className="p-8">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-xl font-black text-slate-900 font-display">{room.title}</h3>
                          <span className="text-xl font-black text-primary">{Number(room.price).toLocaleString()}đ</span>
                        </div>

                        <div className="space-y-3 mb-6">
                          {room.type && (
                            <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                              <Layers className="w-4 h-4 text-slate-400" />
                              <span>{room.type}</span>
                            </div>
                          )}
                          {room.area && (
                            <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                              <Maximize2 className="w-4 h-4 text-slate-400" />
                              <span>{room.area} m²</span>
                            </div>
                          )}
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                            <User className="w-4 h-4 text-slate-400" />
                            <span>Chủ trọ: {room.landlord_name}</span>
                          </div>
                          {room.landlord_phone && (
                            <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                              <Phone className="w-4 h-4 text-slate-400" />
                              <span>{room.landlord_phone}</span>
                            </div>
                          )}
                        </div>
                        {/* Utilities Info */}
                        <div className="bg-indigo-50/50 rounded-2xl p-5 mb-6">
                          <div className="flex items-center gap-2 mb-4 text-indigo-900">
                            <Zap className="w-4 h-4" />
                            <h4 className="font-black text-sm">Chi phí phụ & Phân tích rủi ro</h4>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-sm">
                              <div className="flex items-center gap-2 mb-1 text-slate-500 text-xs font-bold">
                                <Zap className="w-3.5 h-3.5 text-yellow-500" /> Điện
                              </div>
                              <div className="font-black text-slate-900 text-sm">{Number(room.electricity_price || 3500).toLocaleString()} đ/kwh</div>
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-sm">
                              <div className="flex items-center gap-2 mb-1 text-slate-500 text-xs font-bold">
                                <Droplets className="w-3.5 h-3.5 text-blue-500" /> Nước
                              </div>
                              <div className="font-black text-slate-900 text-sm">{Number(room.water_price || 20000).toLocaleString()} đ/khối</div>
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-sm">
                              <div className="flex items-center gap-2 mb-1 text-slate-500 text-xs font-bold">
                                <ShieldCheck className="w-3.5 h-3.5 text-green-500" /> Dịch vụ
                              </div>
                              <div className="font-black text-slate-900 text-sm">{Number(room.service_fee || 150000).toLocaleString()} đ/tháng</div>
                            </div>
                          </div>
                        </div>

                        {/* Contract Info */}
                        <div className="bg-slate-50 rounded-2xl p-4 space-y-2">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thông tin hợp đồng</p>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500 font-medium">Thời hạn:</span>
                            <span className="font-bold text-slate-700">
                              {new Date(room.contract_start).toLocaleDateString('vi-VN')} - {new Date(room.contract_end).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                          {room.deposit > 0 && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-slate-500 font-medium">Tiền cọc:</span>
                              <span className="font-bold text-slate-700">{Number(room.deposit).toLocaleString()}đ</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500 font-medium">Trạng thái:</span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-100 text-green-700">
                              <CheckCircle className="w-3 h-3" />
                              Đang hiệu lực
                            </span>
                          </div>
                        </div>

                        {/* Action */}
                        <div className="flex gap-3 mt-6">
                          <button 
                            onClick={() => {
                              if (room.owner_id) {
                                setActiveChatUser({ id: room.owner_id, full_name: room.landlord_name, name: room.landlord_name });
                              }
                              setActiveTab('messages');
                            }}
                            className="flex-1 py-3 rounded-xl bg-primary/10 text-primary font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
                          >
                            Nhắn tin chủ trọ
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Contracts Tab - Real Data */}
          {activeTab === 'contracts' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Hợp đồng thuê</h2>
                  <p className="text-slate-500 font-medium">Danh sách hợp đồng thuê phòng của bạn.</p>
                </div>
              </div>

              {loadingRooms ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-500 font-bold mt-4 animate-pulse">Đang tải dữ liệu...</p>
                </div>
              ) : tenantRooms.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6">
                    <FileText className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Chưa có hợp đồng</h3>
                  <p className="text-slate-500 max-w-sm">Bạn chưa có hợp đồng thuê nào. Khi chủ trọ thêm bạn vào phòng, hợp đồng sẽ hiển thị tại đây.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {tenantRooms.map((room) => {
                    const startDate = room.contract_start ? new Date(room.contract_start) : null;
                    const endDate = room.contract_end ? new Date(room.contract_end) : null;
                    const daysLeft = endDate ? Math.max(0, Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 0;
                    const totalDays = startDate && endDate ? Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) : 1;
                    const progress = totalDays > 0 ? Math.min(100, Math.round(((totalDays - daysLeft) / totalDays) * 100)) : 0;

                    return (
                      <motion.div
                        key={room.contract_id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
                      >
                        {/* Contract Header */}
                        <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary flex-shrink-0">
                              <FileText className="w-7 h-7" />
                            </div>
                            <div>
                              <h3 className="text-lg font-black text-slate-900">Hợp đồng - {room.title}</h3>
                              <p className="text-sm text-slate-500 font-medium">Mã HĐ: #{room.contract_id?.slice(0, 8).toUpperCase()}</p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-100 text-green-700 border border-green-200 self-start">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Đang hiệu lực
                          </span>
                        </div>

                        {/* Contract Details */}
                        <div className="p-6 md:p-8 space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phòng</p>
                              <p className="font-bold text-slate-900 flex items-center gap-2">
                                <Bed className="w-4 h-4 text-slate-400" />
                                {room.title}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chủ trọ</p>
                              <p className="font-bold text-slate-900 flex items-center gap-2">
                                <User className="w-4 h-4 text-slate-400" />
                                {room.landlord_name}
                              </p>
                              {room.landlord_phone && (
                                <p className="text-xs text-slate-500 flex items-center gap-2 ml-6">
                                  <Phone className="w-3 h-3" /> {room.landlord_phone}
                                </p>
                              )}
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiền thuê/tháng</p>
                              <p className="font-black text-primary text-lg">{Number(room.price).toLocaleString()}đ</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiền cọc</p>
                              <p className="font-bold text-slate-900">{room.deposit > 0 ? `${Number(room.deposit).toLocaleString()}đ` : 'Không yêu cầu'}</p>
                            </div>
                          </div>

                          {/* Timeline */}
                          <div className="bg-slate-50 rounded-2xl p-6 space-y-4">
                            <div className="flex items-center justify-between">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời hạn hợp đồng</p>
                              <span className="text-xs font-bold text-slate-500">Còn {daysLeft} ngày</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-bold text-slate-700">
                                <Calendar className="w-4 h-4 inline mr-1 text-slate-400" />
                                {startDate?.toLocaleDateString('vi-VN')}
                              </span>
                              <span className="font-bold text-slate-700">
                                {endDate?.toLocaleDateString('vi-VN')}
                                <Calendar className="w-4 h-4 inline ml-1 text-slate-400" />
                              </span>
                            </div>
                            {/* Progress Bar */}
                            <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                              <div 
                                className="bg-gradient-to-r from-primary to-orange-400 h-full rounded-full transition-all duration-500"
                                style={{ width: `${progress}%` }}
                              ></div>
                            </div>
                            <p className="text-xs text-center text-slate-500 font-bold">Đã qua {progress}% thời hạn</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Placeholder for other tabs */}
          {activeTab !== 'overview' && activeTab !== 'messages' && activeTab !== 'rooms' && activeTab !== 'contracts' && (
            <div className="flex flex-col items-center justify-center h-96 text-slate-400">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                {activeTab === 'account' && <User className="w-8 h-8" />}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Tính năng đang phát triển</h3>
              <p className="text-sm">Trang {navItems.find(i => i.id === activeTab)?.label} sẽ sớm ra mắt.</p>
            </div>
          )}
        </main>
      </div>

      {/* Add Support Request Modal */}
      {showAddRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pb-20 sm:pb-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 font-display">Gửi yêu cầu hỗ trợ</h3>
                <p className="text-xs font-bold text-slate-400 mt-1">Thông báo sửa chữa, sự cố đến chủ trọ</p>
              </div>
              <button onClick={() => setShowAddRequestModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-8 py-6 overflow-y-auto">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phòng gặp sự cố *</label>
                  <select
                    value={newRequestForm.roomId}
                    onChange={e => setNewRequestForm(f => ({ ...f, roomId: e.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none appearance-none"
                  >
                    <option value="">Chọn phòng...</option>
                    {tenantRooms.map(room => (
                      <option key={room.id} value={room.id}>{room.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tiêu đề *</label>
                  <input
                    type="text"
                    value={newRequestForm.title}
                    onChange={e => setNewRequestForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="VD: Hư bóng đèn nhà tắm"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mô tả chi tiết *</label>
                  <textarea
                    value={newRequestForm.description}
                    onChange={e => setNewRequestForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Mô tả cụ thể tình trạng sự cố để chủ trọ dễ dàng nắm bắt..."
                    rows={4}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-4">
              <button
                onClick={() => setShowAddRequestModal(false)}
                className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all bg-slate-200 text-slate-500 hover:bg-slate-300"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmitRequest}
                disabled={submittingRequest || !newRequestForm.roomId || !newRequestForm.title || !newRequestForm.description}
                className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-white hover:bg-primary-hover shadow-lg shadow-orange-100 flex justify-center items-center gap-2"
              >
                {submittingRequest ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : 'Gửi yêu cầu'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
