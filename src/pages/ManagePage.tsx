import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Header } from '../components/Header';
import Messaging from '../components/Messaging';
import { supabase } from '../lib/supabase';
import { 
  LayoutDashboard, 
  Home as HomeIcon, 
  FileText, 
  MessageSquare, 
  User, 
  Plus, 
  TrendingUp, 
  TrendingDown,
  Bed,
  Wallet,
  ChevronRight,
  LogOut,
  Home,
  Filter,
  ArrowUpDown,
  Maximize2,
  Users,
  MoreVertical,
  Construction,
  Info,
  Layers,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  ChevronLeft,
  Search,
  FileClock,
  Settings,
  Edit3,
  Phone,
  Video,
  PlusCircle,
  Image as ImageIcon,
  Smile,
  Send,
  MoreHorizontal,
  ShieldAlert,
  Ban,
  Mail,
  PhoneCall,
  MessageCircle,
  Shield,
  Lock,
  Camera,
  MapPin,
  Eye,
  EyeOff,
  BadgeCheck,
  X,
  Sparkles,
  ArrowLeft,
  Trash2,
  Zap,
  Droplets,
  ShieldCheck,
  Wrench
} from 'lucide-react';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface ManagePageProps {
  onNavigate: (page: string) => void;
  user: SupabaseUser | null;
  onLogout: () => void;
}

export const ManagePage = ({ onNavigate, user, onLogout }: ManagePageProps) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [roomFilter, setRoomFilter] = useState('all');
  const [contractFilter, setContractFilter] = useState('all');
  const [activeChat, setActiveChat] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  // Real data states
  const [roomsData, setRoomsData] = useState<any[]>([]);
  const [contractsData, setContractsData] = useState<any[]>([]);
  const [invoicesData, setInvoicesData] = useState<any[]>([]);
  const [tenantsData, setTenantsData] = useState<any[]>([]);
  const [listingsData, setListingsData] = useState<any[]>([]);
  const [supportRequestsData, setSupportRequestsData] = useState<any[]>([]);

  // Add Room Modal states
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [addRoomStep, setAddRoomStep] = useState<1 | 2>(1);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [addingRoom, setAddingRoom] = useState(false);
  const [newRoomForm, setNewRoomForm] = useState({
    title: '',
    price: '',
    type: 'Phòng trọ',
    area: '',
    status: 'empty',
    note: '',
    image_url: '',
    tenant_id: '',
    electricity_price: 3500,
    water_price: 20000,
    service_fee: 150000
  });

  // Edit Room Modal states
  const [showEditRoomModal, setShowEditRoomModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [savingRoomEdit, setSavingRoomEdit] = useState(false);
  const [editRoomForm, setEditRoomForm] = useState({
    title: '',
    price: '',
    type: 'Phòng trọ',
    area: '',
    status: 'empty',
    note: '',
    image_url: '',
    electricity_price: 3500,
    water_price: 20000,
    service_fee: 150000
  });

  // Tenant phone search states
  const [searchPhone, setSearchPhone] = useState('');
  const [searchingTenant, setSearchingTenant] = useState(false);
  const [foundTenant, setFoundTenant] = useState<any>(null);
  const [searchError, setSearchError] = useState('');

  // Tenant management states
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [showTenantProfile, setShowTenantProfile] = useState(false);
  const [editingTenant, setEditingTenant] = useState<any>(null);
  const [editForm, setEditForm] = useState({ full_name: '', phone: '', email: '' });
  const [savingEdit, setSavingEdit] = useState(false);
  const [showAddTenantModal, setShowAddTenantModal] = useState(false);
  const [addTenantPhone, setAddTenantPhone] = useState('');
  const [addingNewTenant, setAddingNewTenant] = useState(false);
  const [addTenantError, setAddTenantError] = useState('');
  const [addTenantFound, setAddTenantFound] = useState<any>(null);

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [
        { data: rooms },
        { data: contracts },
        { data: invoices },
        { data: tenants },
        { data: listings }
      ] = await Promise.all([
        supabase.from('rooms').select('*').eq('owner_id', user?.id),
        supabase.from('contracts').select('*, tenants(full_name), rooms(title)').eq('owner_id', user?.id),
        supabase.from('invoices').select('*, tenants(full_name), rooms(title)').eq('owner_id', user?.id),
        supabase.from('tenants').select('*').eq('owner_id', user?.id),
        supabase.from('listings').select('*').eq('owner_id', user?.id)
      ]);

      setRoomsData(rooms || []);
      setContractsData(contracts || []);
      setInvoicesData(invoices || []);
      setTenantsData(tenants || []);
      setListingsData(listings || []);
      
      // Fetch support requests separately so it doesn't break the whole dashboard if the join fails
      const { data: supportRequests, error: supportError } = await supabase
        .from('support_requests')
        .select('*, rooms(title)')
        .eq('landlord_id', user?.id)
        .order('created_at', { ascending: false });
        
      if (supportError) {
        console.error('Error fetching support requests:', supportError);
      }
      
      // If we got support requests, try to fetch profiles manually since joining profiles directly via auth.users FK requires special views
      if (supportRequests && supportRequests.length > 0) {
        const tenantIds = [...new Set(supportRequests.map(req => req.tenant_id))];
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, phone')
          .in('id', tenantIds);
          
        const mappedRequests = supportRequests.map(req => ({
          ...req,
          profiles: profilesData?.find(p => p.id === req.tenant_id) || null
        }));
        setSupportRequestsData(mappedRequests);
      } else {
        setSupportRequestsData([]);
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAddRoomModal = () => {
    setShowAddRoomModal(true);
    setAddRoomStep(1);
    setSelectedListingId(null);
    setNewRoomForm({ title: '', price: '', type: 'Phòng trọ', area: '', status: 'empty', note: '', image_url: '', tenant_id: '', electricity_price: 3500, water_price: 20000, service_fee: 150000 });
    setSearchPhone('');
    setFoundTenant(null);
    setSearchError('');
  };

  const selectListingForRoom = (listing: any) => {
    setSelectedListingId(listing.id);
    setNewRoomForm({
      title: listing.title || '',
      price: listing.price?.toString() || '',
      type: listing.type || 'Phòng trọ',
      area: listing.area?.toString() || '',
      status: 'empty',
      note: '',
      image_url: listing.image_url || (listing.images && listing.images[0]) || '',
      tenant_id: '',
      electricity_price: listing.electricity_price || 3500,
      water_price: listing.water_price || 20000,
      service_fee: listing.service_fee || 150000
    });
    setAddRoomStep(2);
  };

  const skipToManualEntry = () => {
    setSelectedListingId(null);
    setNewRoomForm({ title: '', price: '', type: 'Phòng trọ', area: '', status: 'empty', note: '', image_url: '', tenant_id: '', electricity_price: 3500, water_price: 20000, service_fee: 150000 });
    setAddRoomStep(2);
  };

  const handleAddRoom = async () => {
    if (!newRoomForm.title || !newRoomForm.price || !newRoomForm.tenant_id) return;
    setAddingRoom(true);
    try {
      // 1. Create the room with status 'occupied' since tenant is assigned
      const { data: newRoom, error: roomError } = await supabase.from('rooms').insert({
        owner_id: user?.id,
        title: newRoomForm.title,
        price: Number(newRoomForm.price),
        type: newRoomForm.type,
        area: newRoomForm.area ? Number(newRoomForm.area) : null,
        status: 'occupied',
        note: newRoomForm.note || null,
        image_url: newRoomForm.image_url || null,
        electricity_price: Number(newRoomForm.electricity_price) || 3500,
        water_price: Number(newRoomForm.water_price) || 20000,
        service_fee: Number(newRoomForm.service_fee) || 150000
      }).select().single();
      if (roomError) throw roomError;

      // 2. Create a contract linking tenant to this room
      if (newRoom) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setFullYear(endDate.getFullYear() + 1); // 1-year contract

        const { error: contractError } = await supabase.from('contracts').insert({
          owner_id: user?.id,
          tenant_id: newRoomForm.tenant_id,
          room_id: newRoom.id,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          deposit: 0,
          status: 'active'
        });
        if (contractError) console.error('Error creating contract:', contractError);
      }

      setShowAddRoomModal(false);
      await fetchDashboardData();
    } catch (err) {
      console.error('Error adding room:', err);
    } finally {
      setAddingRoom(false);
    }
  };

  const handleUpdateSupportRequest = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase.from('support_requests').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
      setSupportRequestsData(prev => prev.map(req => req.id === id ? { ...req, status: newStatus } : req));
    } catch (err) {
      console.error('Error updating support request:', err);
      alert('Không thể cập nhật yêu cầu. Vui lòng thử lại.');
    }
  };

  const openEditRoomModal = (roomId: string) => {
    const r = roomsData.find(x => x.id === roomId);
    if (!r) return;
    setEditingRoomId(r.id);
    setEditRoomForm({
      title: r.title || '',
      price: r.price?.toString() || '',
      type: r.type || 'Phòng trọ',
      area: r.area?.toString() || '',
      status: r.status || 'empty',
      note: r.note || '',
      image_url: r.image_url || '',
      electricity_price: r.electricity_price || 3500,
      water_price: r.water_price || 20000,
      service_fee: r.service_fee || 150000
    });
    setShowEditRoomModal(true);
  };

  const handleSaveRoomEdit = async () => {
    if (!editingRoomId || !editRoomForm.title || !editRoomForm.price) return;
    setSavingRoomEdit(true);
    try {
      const { error } = await supabase.from('rooms').update({
        title: editRoomForm.title,
        price: Number(editRoomForm.price),
        type: editRoomForm.type,
        area: editRoomForm.area ? Number(editRoomForm.area) : null,
        status: editRoomForm.status,
        note: editRoomForm.note || null,
        image_url: editRoomForm.image_url || null,
        electricity_price: Number(editRoomForm.electricity_price) || 3500,
        water_price: Number(editRoomForm.water_price) || 20000,
        service_fee: Number(editRoomForm.service_fee) || 150000
      }).eq('id', editingRoomId);
      
      if (error) throw error;
      
      setShowEditRoomModal(false);
      await fetchDashboardData();
    } catch (err) {
      console.error('Error updating room:', err);
      alert('Đã có lỗi khi cập nhật phòng.');
    } finally {
      setSavingRoomEdit(false);
    }
  };

  const searchTenantByPhone = async () => {
    if (!searchPhone.trim()) return;
    setSearchingTenant(true);
    setSearchError('');
    setFoundTenant(null);
    setNewRoomForm(f => ({ ...f, tenant_id: '' }));
    try {
      // Search in profiles table by phone
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, avatar_url, role')
        .eq('phone', searchPhone.trim())
        .single();

      if (error || !profile) {
        setSearchError('Không tìm thấy người dùng với số điện thoại này. Vui lòng kiểm tra lại.');
        return;
      }

      // Check if a tenant record already exists for this user under this landlord
      let tenantId = '';
      const { data: existingTenant } = await supabase
        .from('tenants')
        .select('id')
        .eq('owner_id', user?.id)
        .eq('phone', profile.phone)
        .single();

      if (existingTenant) {
        tenantId = existingTenant.id;
      } else {
        // Auto-create a tenant record
        const { data: newTenant, error: tenantError } = await supabase
          .from('tenants')
          .insert({
            owner_id: user?.id,
            user_id: profile.id,
            full_name: profile.full_name || 'Người thuê',
            email: null,
            phone: profile.phone,
            avatar_url: profile.avatar_url
          })
          .select()
          .single();
        if (tenantError) throw tenantError;
        tenantId = newTenant.id;
        // Refresh tenants data
        const { data: updatedTenants } = await supabase.from('tenants').select('*').eq('owner_id', user?.id);
        setTenantsData(updatedTenants || []);
      }

      // Check if this tenant already has an active contract (room assigned)
      const { data: activeContract } = await supabase
        .from('contracts')
        .select('id, rooms(title)')
        .eq('tenant_id', tenantId)
        .eq('status', 'active')
        .eq('owner_id', user?.id)
        .single();

      if (activeContract) {
        const roomName = (activeContract as any).rooms?.title || 'một phòng';
        setSearchError(`Người thuê này đã được gán vào "${roomName}". Mỗi số điện thoại chỉ được thuê 1 phòng.`);
        return;
      }

      setFoundTenant(profile);
      setNewRoomForm(f => ({ ...f, tenant_id: tenantId }));
    } catch (err) {
      console.error('Error searching tenant:', err);
      setSearchError('Đã có lỗi xảy ra khi tìm kiếm.');
    } finally {
      setSearchingTenant(false);
    }
  };

  const handleDeleteRoom = async (roomId: string, roomTitle: string) => {
    if (!confirm(`Bạn có chắc muốn xoá phòng "${roomTitle}"? Hợp đồng liên quan cũng sẽ bị xoá.`)) return;
    try {
      await supabase.from('contracts').delete().eq('room_id', roomId).eq('owner_id', user?.id);
      const { error } = await supabase.from('rooms').delete().eq('id', roomId).eq('owner_id', user?.id);
      if (error) throw error;
      await fetchDashboardData();
    } catch (err) {
      console.error('Error deleting room:', err);
      alert('Đã có lỗi khi xoá phòng.');
    }
  };

  const handleViewProfile = (tenant: any) => {
    setSelectedTenant(tenant);
    setShowTenantProfile(true);
  };

  const handleEditTenant = (tenant: any) => {
    setEditingTenant(tenant);
    setEditForm({ full_name: tenant.name, phone: tenant.phone || '', email: tenant.email || '' });
  };

  const handleSaveEdit = async () => {
    if (!editingTenant) return;
    setSavingEdit(true);
    try {
      const { error } = await supabase.from('tenants').update({
        full_name: editForm.full_name,
        phone: editForm.phone || null,
        email: editForm.email || null
      }).eq('id', editingTenant.id);
      if (error) throw error;
      setEditingTenant(null);
      await fetchDashboardData();
    } catch (err) {
      console.error('Error updating tenant:', err);
      alert('Đã có lỗi khi cập nhật.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteTenant = async (tenantId: string, tenantName: string) => {
    if (!confirm(`Xoá người thuê "${tenantName}"? Hợp đồng và hoá đơn liên quan cũng sẽ bị xoá.`)) return;
    try {
      await supabase.from('contracts').delete().eq('tenant_id', tenantId).eq('owner_id', user?.id);
      await supabase.from('invoices').delete().eq('tenant_id', tenantId).eq('owner_id', user?.id);
      const { error } = await supabase.from('tenants').delete().eq('id', tenantId).eq('owner_id', user?.id);
      if (error) throw error;
      await fetchDashboardData();
    } catch (err) {
      console.error('Error deleting tenant:', err);
      alert('Đã có lỗi khi xoá.');
    }
  };

  const handleAddNewTenant = async () => {
    if (!addTenantPhone.trim()) return;
    setAddingNewTenant(true);
    setAddTenantError('');
    setAddTenantFound(null);
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, avatar_url, role')
        .eq('phone', addTenantPhone.trim())
        .single();

      if (error || !profile) {
        setAddTenantError('Không tìm thấy người dùng với số này.');
        return;
      }

      const { data: existing } = await supabase.from('tenants').select('id').eq('owner_id', user?.id).eq('phone', profile.phone).single();
      if (existing) {
        setAddTenantError('Người thuê này đã có trong danh sách.');
        return;
      }

      const { error: insertErr } = await supabase.from('tenants').insert({
        owner_id: user?.id,
        user_id: profile.id,
        full_name: profile.full_name || 'Người thuê',
        phone: profile.phone,
        avatar_url: profile.avatar_url
      });
      if (insertErr) throw insertErr;

      setShowAddTenantModal(false);
      setAddTenantPhone('');
      await fetchDashboardData();
    } catch (err) {
      console.error('Error adding tenant:', err);
      setAddTenantError('Đã có lỗi xảy ra.');
    } finally {
      setAddingNewTenant(false);
    }
  };

  const calculateMonthlyRevenue = () => {
    // Initialize an array of 6 months ending at current month or Dec of selected year
    const currentYear = new Date().getFullYear();
    const isCurrentYear = selectedYear === currentYear.toString();
    const endMonth = isCurrentYear ? new Date().getMonth() : 11; // 0-indexed
    
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      let d = new Date(Number(selectedYear), endMonth - i, 1);
      last6Months.push({
        month: d.getMonth() + 1,
        year: d.getFullYear(),
        label: `T${d.getMonth() + 1}`,
        revenue: 0
      });
    }

    // Filter paid invoices in the selected year
    const paidInvoices = invoicesData.filter(inv => inv.status === 'paid' && new Date(inv.due_date).getFullYear().toString() === selectedYear);

    // Aggregate revenue to matching months
    paidInvoices.forEach(inv => {
      const invDate = new Date(inv.due_date);
      const invMonth = invDate.getMonth() + 1;
      const invYear = invDate.getFullYear();
      
      const targetMonth = last6Months.find(m => m.month === invMonth && m.year === invYear);
      if (targetMonth) {
        targetMonth.revenue += Number(inv.amount);
      }
    });

    // Calculate chart height relative to max revenue (minimum 5M to have some height)
    const maxRevenue = Math.max(...last6Months.map(m => m.revenue), 5000000);
    
    return last6Months.map(m => ({
      ...m,
      height: m.revenue > 0 ? Math.max((m.revenue / maxRevenue) * 100, 10) : 5, // minimum 5% height to be visible
      displayValue: (m.revenue / 1000000).toFixed(1) + 'M'
    }));
  };

  const chartData = calculateMonthlyRevenue();

  const navItems = [
    { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'rooms', label: 'Danh sách phòng', icon: HomeIcon },
    { id: 'tenants', label: 'Người thuê', icon: Users },
    { id: 'contracts', label: 'Hợp đồng', icon: FileText },
    { id: 'invoices', label: 'Hóa đơn', icon: Wallet },
    { id: 'support', label: 'Yêu cầu hỗ trợ', icon: Wrench, badge: supportRequestsData.filter(r => r.status === 'pending').length || undefined },
    { id: 'listings', label: 'Bài đăng', icon: ImageIcon },
    { id: 'messages', label: 'Tin nhắn', icon: MessageSquare },
    { id: 'account', label: 'Tài khoản', icon: User },
  ];

  const stats = [
    { 
      label: 'Tổng số phòng', 
      value: roomsData.length.toString(), 
      change: '+0%', 
      trend: 'up', 
      icon: HomeIcon,
      color: 'bg-primary/10 text-primary',
      badge: 'bg-green-100 text-green-700'
    },
    { 
      label: 'Phòng đang trống', 
      value: roomsData.filter(r => r.status === 'empty').length.toString(), 
      change: `${roomsData.filter(r => r.status === 'empty').length} trống`, 
      trend: 'neutral', 
      icon: Bed,
      color: 'bg-orange-100 text-orange-600',
      badge: 'bg-orange-100 text-orange-700'
    },
    { 
      label: 'Doanh thu tháng này', 
      value: `${invoicesData.filter(inv => inv.status === 'paid').reduce((acc, inv) => acc + Number(inv.amount), 0).toLocaleString()}đ`, 
      change: '+0%', 
      trend: 'up', 
      icon: Wallet,
      color: 'bg-emerald-100 text-emerald-600',
      badge: 'bg-green-100 text-green-700'
    },
  ];

  const recentListings = listingsData.slice(0, 3).map(l => ({
    id: l.id,
    title: l.title,
    price: `${Number(l.price).toLocaleString()}đ`,
    status: l.is_active ? 'Đang hiển thị' : 'Tạm ẩn',
    statusColor: l.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600',
    image: l.image_url || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=200'
  }));

  const quickActions = [
    { label: 'Thêm phòng mới', icon: Plus },
    { label: 'Lập hợp đồng', icon: FileText },
    { label: 'Xuất hóa đơn', icon: Wallet },
    { label: 'Quản lý người ở', icon: User },
  ];

  const rooms = roomsData.map(r => ({
    id: r.id,
    title: r.title,
    price: `${Number(r.price).toLocaleString()}đ`,
    type: r.type || 'Phòng trọ',
    area: `${r.area} m²`,
    tenant: contractsData.find(c => c.room_id === r.id && c.status === 'active')?.tenants?.full_name || null,
    status: r.status,
    statusLabel: r.status === 'occupied' ? 'Đang thuê' : r.status === 'repairing' ? 'Đang sửa' : 'Trống',
    statusColor: r.status === 'occupied' ? 'bg-green-100 text-green-700 border-l-green-500' : r.status === 'repairing' ? 'bg-amber-100 text-amber-700 border-l-amber-500' : 'bg-orange-100 text-orange-700 border-l-orange-500',
    image: r.image_url || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=400',
    note: r.note
  }));

  const filteredRooms = roomFilter === 'all' ? rooms : rooms.filter(r => r.status === roomFilter);

  const contracts = contractsData.map(c => ({
    id: c.id,
    tenant: c.tenants?.full_name || 'N/A',
    initials: (c.tenants?.full_name || 'NA').split(' ').map((n: any) => n[0]).join('').toUpperCase().slice(0, 2),
    room: c.rooms?.title || 'N/A',
    period: `${new Date(c.start_date).toLocaleDateString('vi-VN')} - ${new Date(c.end_date).toLocaleDateString('vi-VN')}`,
    deposit: `${Number(c.deposit).toLocaleString()}đ`,
    status: c.status,
    statusLabel: c.status === 'active' ? 'Đang hiệu lực' : c.status === 'expired' ? 'Đã hết hạn' : 'Đã chấm dứt',
    statusColor: c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
  }));

  const tenants = tenantsData.map(t => ({
    id: t.id,
    name: t.full_name,
    email: t.email,
    phone: t.phone,
    avatar: t.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(t.full_name)}&background=random`,
    room: contractsData.find(c => c.tenant_id === t.id && c.status === 'active')?.rooms?.title || 'Chưa thuê'
  }));

  const invoices = invoicesData.map(inv => ({
    id: inv.id,
    tenant: inv.tenants?.full_name || 'N/A',
    room: inv.rooms?.title || 'N/A',
    amount: `${Number(inv.amount).toLocaleString()}đ`,
    dueDate: new Date(inv.due_date).toLocaleDateString('vi-VN'),
    status: inv.status,
    statusLabel: inv.status === 'paid' ? 'Đã thanh toán' : inv.status === 'unpaid' ? 'Chưa thanh toán' : 'Quá hạn',
    statusColor: inv.status === 'paid' ? 'bg-green-100 text-green-700' : inv.status === 'unpaid' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
  }));

  const filteredContracts = contractFilter === 'all' ? contracts : contracts.filter(c => c.status === contractFilter);



  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold animate-pulse">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <Header user={user} onLogout={onLogout} onNavigate={onNavigate} activePath="manage" />

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 flex-col sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-3 text-primary mb-8">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-display">Landlord CMS</h2>
            </div>
            
            <nav className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                    activeTab === item.id 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              ))}
            </nav>
          </div>

        </aside>

        {/* Main Content */}
        <main className={`flex-1 flex flex-col ${activeTab === 'messages' ? '' : 'p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full'}`}>
          {activeTab === 'overview' && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">
                  Chào buổi sáng, {user?.user_metadata?.full_name?.split(' ').pop() || 'Thành'}!
                </h2>
                <p className="text-slate-500 font-medium">Dưới đây là thống kê tình hình kinh doanh của bạn hôm nay.</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-3 rounded-xl ${stat.color}`}>
                        <stat.icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.badge}`}>
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">{stat.label}</p>
                    <h3 className="text-3xl font-black mt-1 text-slate-900 font-display">{stat.value}</h3>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Chart Mockup */}
                <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-10">
                    <h3 className="text-xl font-bold text-slate-900 font-display">Doanh thu 6 tháng gần nhất ({selectedYear})</h3>
                    <select 
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="text-sm font-bold bg-slate-50 border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="2024">Năm 2024</option>
                      <option value="2023">Năm 2023</option>
                      <option value="2022">Năm 2022</option>
                    </select>
                  </div>
                  
                  <div className="relative h-[300px] w-full flex items-end justify-between px-4">
                    {chartData.map((data, i) => (
                      <div key={i} className="flex flex-col items-center gap-4 w-12 md:w-16">
                        <div className="w-full bg-slate-50 rounded-t-2xl h-full relative overflow-hidden group">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${data.height}%` }}
                            transition={{ duration: 1, delay: i * 0.1 }}
                            className="absolute bottom-0 left-0 right-0 bg-primary/20 rounded-t-2xl"
                          />
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${data.height * 0.7}%` }}
                            transition={{ duration: 1.2, delay: i * 0.1 }}
                            className="absolute bottom-0 left-0 right-0 bg-primary rounded-t-2xl shadow-[0_-4px_10px_rgba(255,152,0,0.3)]"
                          />
                          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 flex items-center justify-center">
                            <span className="bg-white text-primary text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                              {data.displayValue}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-slate-400">{data.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Listings */}
                <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-slate-900 font-display">Tin đăng gần đây</h3>
                    <button className="text-primary text-sm font-bold hover:underline">Xem tất cả</button>
                  </div>
                  
                  <div className="space-y-6 flex-1">
                    {recentListings.map((listing) => (
                      <div key={listing.id} className="flex gap-4 group cursor-pointer">
                        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100">
                          <img 
                            src={listing.image} 
                            alt={listing.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate group-hover:text-primary transition-colors">{listing.title}</p>
                          <p className="text-xs font-bold text-primary mt-0.5">{listing.price}</p>
                          <span className={`inline-flex mt-2 items-center px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${listing.statusColor}`}>
                            {listing.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button className="mt-8 w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-sm hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 group">
                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                    Tạo tin mới
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-10 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-8 font-display">Thao tác nhanh</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {quickActions.map((action, i) => (
                    <button 
                      key={i}
                      className="flex flex-col items-center gap-4 p-6 rounded-2xl bg-slate-50 hover:bg-primary/10 hover:text-primary transition-all group border border-transparent hover:border-primary/20"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <action.icon className="w-7 h-7" />
                      </div>
                      <span className="text-sm font-bold text-slate-700 group-hover:text-primary">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'rooms' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Danh sách phòng</h2>
                  <p className="text-slate-500 font-medium">Quản lý và theo dõi trạng thái các phòng trọ của bạn.</p>
                </div>
                <button onClick={openAddRoomModal} className="bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary-hover transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-100">
                  <Plus className="w-5 h-5" />
                  Thêm phòng mới
                </button>
              </div>

              {/* Filters & Stats */}
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
                  {[
                    { id: 'all', label: 'Tất cả', count: roomsData.length },
                    { id: 'empty', label: 'Trống', count: roomsData.filter(r => r.status === 'empty').length },
                    { id: 'occupied', label: 'Đang thuê', count: roomsData.filter(r => r.status === 'occupied').length },
                    { id: 'repairing', label: 'Đang sửa', count: roomsData.filter(r => r.status === 'repairing').length },
                  ].map((filter) => (
                    <button 
                      key={filter.id}
                      onClick={() => setRoomFilter(filter.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                        roomFilter === filter.id 
                          ? 'bg-white shadow-sm text-primary' 
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {filter.label} ({filter.count})
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
                    <Filter className="w-4 h-4" />
                    Bộ lọc
                  </button>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
                    <ArrowUpDown className="w-4 h-4" />
                    Sắp xếp
                  </button>
                </div>
              </div>

              {/* Rooms Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredRooms.map((room) => (
                  <motion.div 
                    key={room.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all border-l-4 ${room.statusColor}`}
                  >
                    <div className="aspect-video relative overflow-hidden">
                      <div className="absolute top-3 right-3 z-10">
                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm ${room.statusColor.split(' ').slice(0, 2).join(' ')}`}>
                          {room.statusLabel}
                        </span>
                      </div>
                      <img 
                        alt={room.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                        src={room.image}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-xl font-black text-slate-900 font-display">{room.title}</h3>
                        <p className="text-primary font-black text-lg">{room.price}</p>
                      </div>
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                          <Layers className="w-4 h-4 text-slate-400" />
                          <span>{room.type}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                          <Maximize2 className="w-4 h-4 text-slate-400" />
                          <span>{room.area}</span>
                        </div>
                        {room.tenant ? (
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                            <Users className="w-4 h-4 text-slate-400" />
                            <span>Khách: {room.tenant}</span>
                          </div>
                        ) : room.status === 'repairing' ? (
                          <div className="flex items-center gap-3 text-sm font-bold text-amber-600">
                            <Construction className="w-4 h-4" />
                            <span>{room.note}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-400 italic">
                            <Info className="w-4 h-4" />
                            <span>Sẵn sàng đón khách</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => openEditRoomModal(room.id)}
                          className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                          room.status === 'empty' 
                            ? 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-orange-100' 
                            : 'bg-slate-100 text-slate-600 hover:bg-primary hover:text-white'
                        }`}>
                          {room.status === 'empty' ? 'Đã có khách' : room.status === 'repairing' ? 'Cập nhật tiến độ' : 'Chỉnh sửa'}
                        </button>
                        <button 
                          onClick={() => handleDeleteRoom(room.id, room.title)}
                          className="w-12 h-12 flex items-center justify-center rounded-xl border border-red-200 text-red-400 hover:text-white hover:bg-red-500 hover:border-red-500 transition-all"
                          title="Xoá phòng"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Add New Room Placeholder */}
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  onClick={openAddRoomModal}
                  className="group flex flex-col items-center justify-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer min-h-[400px]"
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all mb-6 shadow-sm">
                    <Plus className="w-8 h-8" />
                  </div>
                  <p className="font-black text-slate-600 group-hover:text-primary transition-all font-display">Thêm phòng mới</p>
                  <p className="text-xs font-bold text-slate-400 mt-2">Nhanh chóng mở rộng hệ thống</p>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === 'tenants' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Quản lý người thuê</h2>
                  <p className="text-slate-500 font-medium">Danh sách tất cả khách hàng đang thuê trọ của bạn.</p>
                </div>
                <button 
                  onClick={() => { setShowAddTenantModal(true); setAddTenantPhone(''); setAddTenantError(''); setAddTenantFound(null); }}
                  className="bg-primary text-white font-black uppercase tracking-widest text-xs py-4 px-8 rounded-2xl hover:bg-primary-hover transition-all shadow-lg shadow-orange-100 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Thêm người thuê
                </button>
              </div>

              {tenants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6">
                    <Users className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Chưa có người thuê</h3>
                  <p className="text-slate-500 max-w-sm mb-6">Thêm người thuê bằng cách nhập số điện thoại của họ.</p>
                  <button 
                    onClick={() => { setShowAddTenantModal(true); setAddTenantPhone(''); setAddTenantError(''); }}
                    className="bg-primary text-white font-black uppercase tracking-widest text-xs py-3 px-6 rounded-xl hover:bg-primary-hover transition-all"
                  >
                    <Plus className="w-4 h-4 inline mr-2" />Thêm người thuê
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tenants.map((tenant) => (
                    <div key={tenant.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-slate-50 shadow-sm">
                          <img src={tenant.avatar} alt={tenant.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-black text-slate-900 font-display truncate">{tenant.name}</h3>
                          <p className="text-xs font-bold text-primary uppercase tracking-widest">{tenant.room}</p>
                        </div>
                      </div>
                      <div className="space-y-3 mb-6">
                        {tenant.email && (
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                            <Mail className="w-4 h-4 text-slate-300" />
                            <span className="truncate">{tenant.email}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
                          <Phone className="w-4 h-4 text-slate-300" />
                          {tenant.phone || 'Chưa có'}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleViewProfile(tenant)}
                          className="flex-1 py-2.5 rounded-xl bg-slate-50 text-slate-600 font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />Hồ sơ
                        </button>
                        <button 
                          onClick={() => handleEditTenant(tenant)}
                          className="flex-1 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-black text-[10px] uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center justify-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />Sửa
                        </button>
                        <button 
                          onClick={() => { setActiveTab('messages'); }}
                          className="flex-1 py-2.5 rounded-xl bg-primary/10 text-primary font-black text-[10px] uppercase tracking-widest hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />Nhắn tin
                        </button>
                        <button 
                          onClick={() => handleDeleteTenant(tenant.id, tenant.name)}
                          className="py-2.5 px-3 rounded-xl bg-red-50 text-red-400 font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Tenant Profile Modal */}
          <AnimatePresence>
          {showTenantProfile && selectedTenant && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setShowTenantProfile(false)}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-8 text-center">
                  <button onClick={() => setShowTenantProfile(false)} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X className="w-5 h-5" /></button>
                  <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-slate-100 shadow-lg mx-auto mb-4">
                    <img src={selectedTenant.avatar} alt={selectedTenant.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 font-display mb-1">{selectedTenant.name}</h3>
                  <p className="text-sm font-bold text-primary uppercase tracking-widest mb-6">{selectedTenant.room}</p>
                  <div className="space-y-4 text-left bg-slate-50 rounded-2xl p-6">
                    {selectedTenant.email && (
                      <div className="flex items-center gap-3 text-sm">
                        <Mail className="w-5 h-5 text-slate-400" />
                        <div><p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Email</p><p className="font-bold text-slate-700">{selectedTenant.email}</p></div>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="w-5 h-5 text-slate-400" />
                      <div><p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Số điện thoại</p><p className="font-bold text-slate-700">{selectedTenant.phone || 'Chưa có'}</p></div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Bed className="w-5 h-5 text-slate-400" />
                      <div><p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Phòng</p><p className="font-bold text-slate-700">{selectedTenant.room}</p></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Edit Tenant Modal */}
          <AnimatePresence>
          {editingTenant && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setEditingTenant(null)}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-black text-slate-900">Chỉnh sửa thông tin</h3>
                    <button onClick={() => setEditingTenant(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ tên</label>
                      <input value={editForm.full_name} onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))} className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 p-4 mt-1 outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                      <input value={editForm.phone} onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 p-4 mt-1 outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                      <input value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 p-4 mt-1 outline-none focus:border-primary" />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-8">
                    <button onClick={() => setEditingTenant(null)} className="flex-1 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100">Huỷ</button>
                    <button onClick={handleSaveEdit} disabled={savingEdit || !editForm.full_name} className="flex-1 py-3 rounded-xl bg-primary text-white font-black text-xs uppercase tracking-widest hover:bg-primary-hover disabled:opacity-50 flex items-center justify-center gap-2">
                      {savingEdit ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Lưu
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Add Tenant Modal */}
          <AnimatePresence>
          {showAddTenantModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setShowAddTenantModal(false)}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-black text-slate-900">Thêm người thuê mới</h3>
                    <button onClick={() => setShowAddTenantModal(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X className="w-5 h-5" /></button>
                  </div>
                  <p className="text-sm text-slate-500 mb-4">Nhập số điện thoại đã đăng ký trên hệ thống.</p>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type="tel" value={addTenantPhone} onChange={e => { setAddTenantPhone(e.target.value); setAddTenantError(''); }} onKeyDown={e => e.key === 'Enter' && handleAddNewTenant()} placeholder="VD: 0901234567" className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 p-4 pl-12 outline-none focus:border-primary" />
                    </div>
                    <button onClick={handleAddNewTenant} disabled={addingNewTenant || !addTenantPhone.trim()} className="px-6 py-4 bg-slate-900 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2">
                      {addingNewTenant ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Search className="w-4 h-4" />}
                      Tìm
                    </button>
                  </div>
                  {addTenantError && (
                    <div className="mt-3 flex items-center gap-2 px-4 py-3 bg-red-50 rounded-xl text-red-600 text-xs font-bold border border-red-100">
                      <AlertCircle className="w-4 h-4" />{addTenantError}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
          </AnimatePresence>

          {activeTab === 'invoices' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Quản lý hóa đơn</h2>
                  <p className="text-slate-500 font-medium">Theo dõi tình trạng thanh toán tiền phòng và dịch vụ.</p>
                </div>
                <button className="bg-primary text-white font-black uppercase tracking-widest text-xs py-4 px-8 rounded-2xl hover:bg-primary-hover transition-all shadow-lg shadow-orange-100 flex items-center justify-center gap-2">
                  <Plus className="w-5 h-5" />
                  Lập hóa đơn mới
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khách thuê</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phòng</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số tiền</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hạn thanh toán</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-8 py-6">
                            <span className="font-black text-slate-900 font-display">{inv.tenant}</span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-xs font-bold text-slate-500">{inv.room}</span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="font-black text-slate-900">{inv.amount}</span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-xs font-bold text-slate-500">{inv.dueDate}</span>
                          </td>
                          <td className="px-8 py-6">
                            <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${inv.statusColor}`}>
                              {inv.statusLabel}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-right">
                            <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                              <MoreHorizontal className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'listings' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Quản lý bài đăng</h2>
                  <p className="text-slate-500 font-medium">Các tin đăng quảng bá phòng trọ của bạn trên hệ thống.</p>
                </div>
                <button className="bg-primary text-white font-black uppercase tracking-widest text-xs py-4 px-8 rounded-2xl hover:bg-primary-hover transition-all shadow-lg shadow-orange-100 flex items-center justify-center gap-2">
                  <Plus className="w-5 h-5" />
                  Tạo bài đăng mới
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {listingsData.map((listing) => (
                  <div key={listing.id} className="bg-white rounded-[32px] overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
                    <div className="relative aspect-video overflow-hidden">
                      <img 
                        src={listing.image_url || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=400'} 
                        alt={listing.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg ${listing.is_active ? 'bg-green-500 text-white' : 'bg-slate-500 text-white'}`}>
                        {listing.is_active ? 'Đang hiển thị' : 'Tạm ẩn'}
                      </div>
                    </div>
                    <div className="p-8">
                      <h3 className="text-lg font-black text-slate-900 font-display mb-2 group-hover:text-primary transition-colors">{listing.title}</h3>
                      <p className="text-slate-500 text-sm font-medium mb-6 line-clamp-2">{listing.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-black text-primary font-display">{Number(listing.price).toLocaleString()}đ</span>
                        <div className="flex gap-2">
                          <button className="p-3 rounded-xl bg-slate-50 text-slate-400 hover:text-primary transition-all">
                            <Edit3 className="w-5 h-5" />
                          </button>
                          <button className="p-3 rounded-xl bg-slate-50 text-slate-400 hover:text-red-500 transition-all">
                            <Ban className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'contracts' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Quản lý Hợp đồng</h2>
                  <p className="text-slate-500 font-medium">Xem và quản lý tất cả các hợp đồng thuê phòng của bạn.</p>
                </div>
                <button className="bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary-hover transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-100">
                  <Plus className="w-5 h-5" />
                  Tạo hợp đồng mới
                </button>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: 'Đang hiệu lực', value: contractsData.filter(c => c.status === 'active').length.toString(), sub: '+0 hợp đồng mới', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
                  { label: 'Chờ ký', value: contractsData.filter(c => c.status === 'pending').length.toString(), sub: 'Cần xử lý trong tuần', icon: FileClock, color: 'text-orange-600', bg: 'bg-orange-100' },
                  { label: 'Sắp hết hạn', value: contractsData.filter(c => {
                    const endDate = new Date(c.end_date);
                    const today = new Date();
                    const diffTime = endDate.getTime() - today.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    return diffDays > 0 && diffDays <= 30;
                  }).length.toString(), sub: 'Dưới 30 ngày', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-slate-500 text-xs font-black uppercase tracking-widest">{stat.label}</span>
                      <div className={`${stat.bg} ${stat.color} p-2 rounded-xl`}>
                        <stat.icon className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-3xl font-black text-slate-900 font-display">{stat.value}</div>
                    <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-tighter">{stat.sub}</p>
                  </div>
                ))}
              </div>

              {/* Filters & Table Section */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex flex-wrap items-center gap-4">
                  <span className="text-sm font-black text-slate-400 uppercase tracking-widest">Bộ lọc:</span>
                  <div className="flex gap-2">
                    {[
                      { id: 'all', label: 'Tất cả' },
                      { id: 'active', label: 'Đang hiệu lực' },
                      { id: 'pending', label: 'Chờ ký' },
                      { id: 'expired', label: 'Đã hết hạn' },
                    ].map((filter) => (
                      <button 
                        key={filter.id}
                        onClick={() => setContractFilter(filter.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                          contractFilter === filter.id 
                            ? 'bg-primary text-white shadow-md shadow-orange-100' 
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <button className="p-2.5 border border-slate-200 rounded-xl text-slate-400 hover:text-primary hover:border-primary transition-all">
                      <Filter className="w-5 h-5" />
                    </button>
                    <button className="p-2.5 border border-slate-200 rounded-xl text-slate-400 hover:text-primary hover:border-primary transition-all">
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50">
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Khách thuê</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Phòng</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Thời gian</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Tiền cọc</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Trạng thái</th>
                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredContracts.map((contract) => (
                        <tr key={contract.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs">
                                {contract.initials}
                              </div>
                              <div className="text-sm font-bold text-slate-900">{contract.tenant}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1.5 bg-slate-100 rounded-lg text-[10px] font-black text-slate-700 tracking-widest uppercase">
                              {contract.room}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-500">
                            {contract.period}
                          </td>
                          <td className="px-6 py-4 text-sm font-black text-slate-900">
                            {contract.deposit}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${contract.statusColor}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                contract.status === 'active' ? 'bg-green-500' : 
                                contract.status === 'pending' ? 'bg-primary' : 'bg-slate-400'
                              }`}></span>
                              {contract.statusLabel}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-slate-300 hover:text-primary transition-colors">
                              <MoreVertical className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="p-6 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Hiển thị 1-{filteredContracts.length} trên tổng số {contractsData.length} hợp đồng
                  </span>
                  <div className="flex items-center gap-2">
                    <button className="p-2 border border-slate-200 rounded-xl text-slate-300 hover:bg-slate-50 disabled:opacity-50 transition-all" disabled>
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button className="w-10 h-10 flex items-center justify-center bg-primary text-white rounded-xl font-black text-sm shadow-md shadow-orange-100">1</button>
                    <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:bg-slate-50 rounded-xl font-black text-sm transition-all">2</button>
                    <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:bg-slate-50 rounded-xl font-black text-sm transition-all">3</button>
                    <button className="p-2 border border-slate-200 rounded-xl text-slate-400 hover:bg-slate-50 transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'support' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 max-w-5xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 font-display">Yêu cầu hỗ trợ</h2>
                  <p className="text-slate-500">Tiếp nhận và xử lý sự cố từ người thuê</p>
                </div>
              </div>

              {supportRequestsData.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center flex flex-col items-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6">
                    <Wrench className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Chưa có yêu cầu nào</h3>
                  <p className="text-slate-500 max-w-sm">Mọi thứ đang hoạt động tốt. Các yêu cầu sửa chữa từ người thuê sẽ hiện tại đây.</p>
                </div>
              ) : (
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6 overflow-hidden flex flex-col gap-4">
                  {supportRequestsData.map(req => {
                    const statusText = req.status === 'pending' ? 'Chờ xử lý' : req.status === 'processing' ? 'Đang sửa' : 'Hoàn thành';
                    const statusColor = req.status === 'pending' ? 'bg-orange-100 text-orange-700' : req.status === 'processing' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700';
                    const Icon = req.status === 'pending' ? Clock : req.status === 'processing' ? Wrench : CheckCircle;
                    const date = new Date(req.created_at).toLocaleDateString('vi-VN');

                    return (
                      <div key={req.id} className="p-6 rounded-3xl border border-slate-100 hover:border-slate-300 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group">
                        <div className="flex items-start gap-4 flex-1">
                          <img 
                            src={req.profiles?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
                            alt={req.profiles?.full_name || 'Người thuê'} 
                            className="w-12 h-12 rounded-full object-cover shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="space-y-1">
                            <h4 className="font-black text-lg text-slate-900 group-hover:text-primary transition-colors">{req.title}</h4>
                            <p className="text-sm text-slate-500">{req.description}</p>
                            <div className="flex items-center gap-3 pt-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {req.profiles?.full_name || 'Người thuê'}</span>
                              <span className="flex items-center gap-1"><HomeIcon className="w-3.5 h-3.5" /> {req.rooms?.title}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {date}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3 shrink-0">
                          <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ${statusColor}`}>
                            <Icon className="w-4 h-4" /> {statusText}
                          </span>
                          
                          {req.status !== 'resolved' && (
                            <div className="flex gap-2">
                              {req.status === 'pending' && (
                                <button
                                  onClick={() => handleUpdateSupportRequest(req.id, 'processing')}
                                  className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs hover:bg-blue-600 hover:text-white transition-all"
                                >
                                  Tiếp nhận
                                </button>
                              )}
                              <button
                                onClick={() => handleUpdateSupportRequest(req.id, 'resolved')}
                                className="px-4 py-2 rounded-xl bg-green-50 text-green-600 font-bold text-xs hover:bg-green-600 hover:text-white transition-all"
                              >
                                Đã giải quyết
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-1 overflow-hidden h-[calc(100vh-64px)] rounded-2xl border border-slate-200 shadow-sm"
            >
              <Messaging user={user} role="landlord" />
            </motion.div>
          )}

          {activeTab === 'account' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto flex flex-col gap-8"
            >
              <div className="mb-2">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 font-display">Cài đặt tài khoản</h2>
                <p className="text-slate-500 font-medium">Quản lý thông tin cá nhân và thiết lập bảo mật của bạn.</p>
              </div>

              {/* Profile Header Card */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-8">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-3xl overflow-hidden ring-4 ring-slate-50 shadow-xl">
                    <img 
                      src={user?.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200'} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary text-white rounded-xl shadow-lg flex items-center justify-center hover:scale-110 transition-transform border-4 border-white">
                    <Camera className="w-5 h-5" />
                  </button>
                </div>
                <div className="text-center md:text-left flex-1">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                    <h3 className="text-2xl font-black text-slate-900 font-display">{user?.user_metadata?.full_name || 'Nguyễn Văn A'}</h3>
                    <span className="bg-orange-100 text-primary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                      <BadgeCheck className="w-3 h-3" />
                      Chủ trọ VIP
                    </span>
                  </div>
                  <p className="text-slate-500 font-bold text-sm mb-4">Chủ hệ thống trọ chuyên nghiệp • Tham gia từ 2023</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-2 rounded-xl">
                      <HomeIcon className="w-4 h-4" />
                      {roomsData.length} Phòng đang quản lý
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-2 rounded-xl">
                      <Users className="w-4 h-4" />
                      {tenantsData.length} Người đang thuê
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Personal Info */}
                <div className="lg:col-span-2 space-y-8">
                  <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <h3 className="font-black text-slate-900 font-display flex items-center gap-3">
                        <User className="w-5 h-5 text-primary" />
                        Thông tin cá nhân
                      </h3>
                      <button className="text-primary text-xs font-black uppercase tracking-widest hover:underline">Chỉnh sửa</button>
                    </div>
                    <div className="p-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ và tên</label>
                          <input 
                            className="w-full rounded-2xl border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none" 
                            type="text" 
                            defaultValue={user?.user_metadata?.full_name || 'Nguyễn Văn A'}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email liên hệ</label>
                          <input 
                            className="w-full rounded-2xl border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none" 
                            type="email" 
                            defaultValue={user?.email || 'vana.nguyen@example.com'}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                          <input 
                            className="w-full rounded-2xl border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none" 
                            type="tel" 
                            defaultValue={user?.user_metadata?.phone || '0901 234 567'}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Địa chỉ thường trú</label>
                          <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                              className="w-full rounded-2xl border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-12 transition-all outline-none" 
                              type="text" 
                              defaultValue="123 Đường ABC, Quận 1, TP. HCM"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mt-8 flex justify-end">
                        <button className="bg-primary text-white font-black uppercase tracking-widest text-xs py-4 px-8 rounded-2xl hover:bg-primary-hover transition-all shadow-lg shadow-orange-100">
                          Lưu thay đổi
                        </button>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right Column: Security & Settings */}
                <div className="space-y-8">
                  <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
                      <h3 className="font-black text-slate-900 font-display flex items-center gap-3">
                        <Shield className="w-5 h-5 text-primary" />
                        Bảo mật
                      </h3>
                    </div>
                    <div className="p-8">
                      <form className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mật khẩu cũ</label>
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                              className="w-full rounded-2xl border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-12 transition-all outline-none" 
                              placeholder="••••••••" 
                              type={showPassword ? 'text' : 'password'}
                            />
                            <button 
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mật khẩu mới</label>
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                              className="w-full rounded-2xl border-slate-100 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-12 transition-all outline-none" 
                              placeholder="Tối thiểu 8 ký tự" 
                              type={showPassword ? 'text' : 'password'}
                            />
                          </div>
                        </div>
                        <button className="w-full bg-slate-900 text-white font-black uppercase tracking-widest text-xs py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
                          Cập nhật mật khẩu
                        </button>
                      </form>
                    </div>
                  </section>

                  {/* Danger Zone */}
                  <section className="bg-red-50 rounded-3xl border border-red-100 p-8">
                    <h4 className="text-red-600 font-black text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4" />
                      Vùng nguy hiểm
                    </h4>
                    <p className="text-xs font-bold text-red-400 mb-6 leading-relaxed">
                      Xóa tài khoản sẽ xóa vĩnh viễn tất cả dữ liệu phòng trọ, hợp đồng và tin nhắn của bạn. Hành động này không thể hoàn tác.
                    </p>
                    <button className="w-full py-3 rounded-xl border-2 border-red-200 text-red-600 font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white hover:border-red-600 transition-all">
                      Xóa tài khoản vĩnh viễn
                    </button>
                  </section>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab !== 'overview' && activeTab !== 'rooms' && activeTab !== 'contracts' && activeTab !== 'messages' && activeTab !== 'account' && activeTab !== 'tenants' && activeTab !== 'invoices' && activeTab !== 'listings' && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6">
                <Construction className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Tính năng đang phát triển</h3>
              <p className="text-slate-500 max-w-xs">Chúng tôi đang nỗ lực hoàn thiện tính năng này. Vui lòng quay lại sau!</p>
            </div>
          )}
        </main>
      </div>

      {/* Add Room Modal */}
      <AnimatePresence>
        {showAddRoomModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAddRoomModal(false)} />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center gap-3">
                  {addRoomStep === 2 && (
                    <button onClick={() => setAddRoomStep(1)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-700">
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                  )}
                  <div>
                    <h3 className="text-xl font-black text-slate-900 font-display">
                      {addRoomStep === 1 ? 'Thêm phòng mới' : 'Thông tin phòng'}
                    </h3>
                    <p className="text-xs font-bold text-slate-400 mt-1">
                      {addRoomStep === 1 ? 'Chọn từ bài đăng hoặc nhập thủ công' : 'Xác nhận và chỉnh sửa thông tin trước khi tạo'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowAddRoomModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Step Indicator */}
              <div className="px-8 py-4 flex items-center gap-3">
                <div className={`flex items-center gap-2 text-xs font-black uppercase tracking-widest ${addRoomStep >= 1 ? 'text-primary' : 'text-slate-300'}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] ${addRoomStep >= 1 ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>1</div>
                  Chọn nguồn
                </div>
                <div className={`flex-1 h-0.5 rounded ${addRoomStep >= 2 ? 'bg-primary' : 'bg-slate-100'}`} />
                <div className={`flex items-center gap-2 text-xs font-black uppercase tracking-widest ${addRoomStep >= 2 ? 'text-primary' : 'text-slate-300'}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] ${addRoomStep >= 2 ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>2</div>
                  Xác nhận
                </div>
              </div>

              {/* Modal Content */}
              <div className="px-8 py-4 overflow-y-auto flex-1">
                {addRoomStep === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col gap-4"
                  >
                    {/* Manual Entry Option */}
                    <button
                      onClick={skipToManualEntry}
                      className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary hover:bg-primary/5 transition-all group text-left"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-primary/10 flex items-center justify-center flex-shrink-0 transition-colors">
                        <Edit3 className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                      <div>
                        <p className="font-black text-slate-700 group-hover:text-primary transition-colors">Nhập thủ công</p>
                        <p className="text-xs font-bold text-slate-400 mt-0.5">Tạo phòng mới với thông tin tùy chỉnh</p>
                      </div>
                    </button>

                    {/* Listings to Import */}
                    {listingsData.length > 0 && (
                      <>
                        <div className="flex items-center gap-3 mt-2">
                          <Sparkles className="w-4 h-4 text-primary" />
                          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Hoặc chọn từ bài đăng của bạn</span>
                        </div>
                        <div className="flex flex-col gap-3">
                          {listingsData.map((listing) => {
                            const alreadyImported = roomsData.some(r => r.title === listing.title);
                            return (
                              <button
                                key={listing.id}
                                onClick={() => !alreadyImported && selectListingForRoom(listing)}
                                disabled={alreadyImported}
                                className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                                  alreadyImported 
                                    ? 'border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed' 
                                    : 'border-slate-200 hover:border-primary hover:shadow-md hover:bg-primary/5 group'
                                }`}
                              >
                                <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100">
                                  <img 
                                    src={listing.image_url || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=200'}
                                    alt={listing.title}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-bold text-slate-900 truncate group-hover:text-primary transition-colors">{listing.title}</p>
                                  <p className="text-sm font-black text-primary mt-0.5">{Number(listing.price).toLocaleString()}đ</p>
                                  <div className="flex items-center gap-3 mt-1">
                                    {listing.area && <span className="text-[10px] font-bold text-slate-400">{listing.area}m²</span>}
                                    {listing.type && <span className="text-[10px] font-bold text-slate-400">• {listing.type}</span>}
                                    {listing.location && <span className="text-[10px] font-bold text-slate-400">• {listing.location}</span>}
                                  </div>
                                </div>
                                <div className="flex-shrink-0">
                                  {alreadyImported ? (
                                    <span className="text-[10px] font-black text-green-600 bg-green-50 px-3 py-1.5 rounded-full uppercase tracking-widest">Đã tạo</span>
                                  ) : (
                                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {listingsData.length === 0 && (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <ImageIcon className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-sm font-bold text-slate-400">Bạn chưa có bài đăng nào</p>
                        <p className="text-xs text-slate-300 mt-1">Hãy nhập thủ công ở trên để tạo phòng</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {addRoomStep === 2 && (
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col gap-5"
                  >
                    {selectedListingId && (
                      <div className="flex items-center gap-2 px-4 py-3 bg-green-50 rounded-xl text-green-700 text-xs font-bold">
                        <Sparkles className="w-4 h-4" />
                        Thông tin đã được điền tự động từ bài đăng
                      </div>
                    )}

                    {/* Image Preview */}
                    {newRoomForm.image_url && (
                      <div className="w-full h-48 rounded-2xl overflow-hidden border border-slate-100">
                        <img src={newRoomForm.image_url} alt="Room" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Title */}
                      <div className="md:col-span-2 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên phòng *</label>
                        <input
                          type="text"
                          value={newRoomForm.title}
                          onChange={e => setNewRoomForm(f => ({ ...f, title: e.target.value }))}
                          placeholder="VD: Phòng 101, Phòng A1..."
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                        />
                      </div>

                      {/* Price */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá thuê (VNĐ) *</label>
                        <input
                          type="number"
                          value={newRoomForm.price}
                          onChange={e => setNewRoomForm(f => ({ ...f, price: e.target.value }))}
                          placeholder="VD: 3000000"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                        />
                      </div>

                      {/* Area */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Diện tích (m²)</label>
                        <input
                          type="number"
                          value={newRoomForm.area}
                          onChange={e => setNewRoomForm(f => ({ ...f, area: e.target.value }))}
                          placeholder="VD: 25"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                        />
                      </div>

                      {/* Type */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loại phòng</label>
                        <select
                          value={newRoomForm.type}
                          onChange={e => setNewRoomForm(f => ({ ...f, type: e.target.value }))}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none appearance-none"
                        >
                          <option value="Phòng trọ">Phòng trọ</option>
                          <option value="Chung cư mini">Chung cư mini</option>
                          <option value="Căn hộ">Căn hộ</option>
                          <option value="Nhà nguyên căn">Nhà nguyên căn</option>
                          <option value="Ký túc xá">Ký túc xá</option>
                        </select>
                      </div>

                      {/* Utilities */}
                      <div className="md:col-span-2 pt-4 border-t border-slate-100 mt-2">
                        <div className="flex items-center gap-2 mb-4">
                          <Zap className="w-5 h-5 text-primary" />
                          <h4 className="font-black text-slate-900">Chi phí phụ & Phân tích rủi ro</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá điện (đ/kwh)</label>
                            <div className="relative">
                              <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-yellow-500" />
                              <input
                                type="number"
                                value={newRoomForm.electricity_price}
                                onChange={e => setNewRoomForm(f => ({ ...f, electricity_price: Number(e.target.value) }))}
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-11 transition-all outline-none"
                              />
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá nước (đ/khối)</label>
                            <div className="relative">
                              <Droplets className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                              <input
                                type="number"
                                value={newRoomForm.water_price}
                                onChange={e => setNewRoomForm(f => ({ ...f, water_price: Number(e.target.value) }))}
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-11 transition-all outline-none"
                              />
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phí dịch vụ (đ/tháng)</label>
                            <div className="relative">
                              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                              <input
                                type="number"
                                value={newRoomForm.service_fee}
                                onChange={e => setNewRoomForm(f => ({ ...f, service_fee: Number(e.target.value) }))}
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-11 transition-all outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      </div>


                      {/* Status */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái</label>
                        <select
                          value={newRoomForm.status}
                          onChange={e => setNewRoomForm(f => ({ ...f, status: e.target.value }))}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none appearance-none"
                        >
                          <option value="empty">Trống</option>
                          <option value="occupied">Đang thuê</option>
                          <option value="repairing">Đang sửa chữa</option>
                        </select>
                      </div>

                      {/* Tenant Search by Phone - Required */}
                      <div className="md:col-span-2 flex flex-col gap-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tìm người thuê bằng số điện thoại *</label>
                        <div className="flex gap-3">
                          <div className="relative flex-1">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="tel"
                              value={searchPhone}
                              onChange={e => { setSearchPhone(e.target.value); setSearchError(''); }}
                              onKeyDown={e => e.key === 'Enter' && searchTenantByPhone()}
                              placeholder="VD: 0901234567"
                              className={`w-full rounded-2xl border bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-12 transition-all outline-none ${
                                searchError ? 'border-red-300' : foundTenant ? 'border-green-300' : 'border-slate-200'
                              }`}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={searchTenantByPhone}
                            disabled={searchingTenant || !searchPhone.trim()}
                            className="px-6 py-4 bg-slate-900 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {searchingTenant ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Search className="w-4 h-4" />
                            )}
                            Tìm
                          </button>
                        </div>

                        {/* Search Error */}
                        {searchError && (
                          <div className="flex items-center gap-2 px-4 py-3 bg-red-50 rounded-xl text-red-600 text-xs font-bold border border-red-100">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            {searchError}
                          </div>
                        )}

                        {/* Found Tenant */}
                        {foundTenant && (
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center gap-4 p-4 bg-green-50 rounded-2xl border border-green-200"
                          >
                            <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-green-200 flex-shrink-0">
                              <img
                                src={foundTenant.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(foundTenant.full_name || 'U')}&background=random`}
                                alt={foundTenant.full_name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-slate-900 truncate">{foundTenant.full_name || 'Người dùng'}</p>
                              <p className="text-xs font-bold text-slate-500">{foundTenant.phone}</p>
                              {foundTenant.role && (
                                <span className="text-[10px] font-black text-green-700 bg-green-100 px-2 py-0.5 rounded-full uppercase tracking-widest mt-1 inline-block">
                                  {foundTenant.role === 'tenant' ? 'Người thuê' : foundTenant.role === 'landlord' ? 'Chủ trọ' : foundTenant.role}
                                </span>
                              )}
                            </div>
                            <div className="flex-shrink-0">
                              <CheckCircle className="w-6 h-6 text-green-500" />
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Image URL */}
                      <div className="md:col-span-2 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">URL Hình ảnh</label>
                        <input
                          type="url"
                          value={newRoomForm.image_url}
                          onChange={e => setNewRoomForm(f => ({ ...f, image_url: e.target.value }))}
                          placeholder="https://..."
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                        />
                      </div>

                      {/* Note */}
                      <div className="md:col-span-2 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ghi chú</label>
                        <textarea
                          value={newRoomForm.note}
                          onChange={e => setNewRoomForm(f => ({ ...f, note: e.target.value }))}
                          placeholder="Ghi chú thêm về phòng (tùy chọn)"
                          rows={3}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none resize-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Modal Footer */}
              {addRoomStep === 2 && (
                <div className="px-8 py-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <button
                    onClick={() => setShowAddRoomModal(false)}
                    className="px-6 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 transition-all"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleAddRoom}
                    disabled={addingRoom || !newRoomForm.title || !newRoomForm.price || !newRoomForm.tenant_id}
                    className="bg-primary text-white font-black uppercase tracking-widest text-xs py-4 px-8 rounded-2xl hover:bg-primary-hover transition-all shadow-lg shadow-orange-100 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {addingRoom ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Tạo phòng
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Room Modal */}
      <AnimatePresence>
        {showEditRoomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pb-20 sm:pb-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditRoomModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-black text-slate-900 font-display">
                    Chỉnh sửa phòng
                  </h3>
                  <p className="text-xs font-bold text-slate-400 mt-1">
                    Cập nhật thông tin, giá thuê và chi phí phụ
                  </p>
                </div>
                <button onClick={() => setShowEditRoomModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <div className="px-8 py-6 overflow-y-auto flex-1">
                <div className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Title */}
                    <div className="md:col-span-2 flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên phòng *</label>
                      <input
                        type="text"
                        value={editRoomForm.title}
                        onChange={e => setEditRoomForm(f => ({ ...f, title: e.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                      />
                    </div>

                    {/* Price */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá thuê (VNĐ) *</label>
                      <input
                        type="number"
                        value={editRoomForm.price}
                        onChange={e => setEditRoomForm(f => ({ ...f, price: e.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                      />
                    </div>

                    {/* Area */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Diện tích (m²)</label>
                      <input
                        type="number"
                        value={editRoomForm.area}
                        onChange={e => setEditRoomForm(f => ({ ...f, area: e.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                      />
                    </div>

                    {/* Type */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loại phòng</label>
                      <select
                        value={editRoomForm.type}
                        onChange={e => setEditRoomForm(f => ({ ...f, type: e.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none appearance-none"
                      >
                        <option value="Phòng trọ">Phòng trọ</option>
                        <option value="Chung cư mini">Chung cư mini</option>
                        <option value="Căn hộ">Căn hộ</option>
                        <option value="Nhà nguyên căn">Nhà nguyên căn</option>
                        <option value="Ký túc xá">Ký túc xá</option>
                      </select>
                    </div>

                    {/* Status */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái</label>
                      <select
                        value={editRoomForm.status}
                        onChange={e => setEditRoomForm(f => ({ ...f, status: e.target.value }))}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none appearance-none"
                      >
                        <option value="empty">Trống</option>
                        <option value="occupied">Đang thuê</option>
                        <option value="repairing">Đang sửa chữa</option>
                      </select>
                    </div>

                    {/* Utilities */}
                    <div className="md:col-span-2 pt-4 border-t border-slate-100 mt-2">
                      <div className="flex items-center gap-2 mb-4">
                        <Zap className="w-5 h-5 text-primary" />
                        <h4 className="font-black text-slate-900">Chi phí phụ & Phân tích rủi ro</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá điện (đ/kwh)</label>
                          <div className="relative">
                            <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-yellow-500" />
                            <input
                              type="number"
                              value={editRoomForm.electricity_price}
                              onChange={e => setEditRoomForm(f => ({ ...f, electricity_price: Number(e.target.value) }))}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-11 transition-all outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Giá nước (đ/khối)</label>
                          <div className="relative">
                            <Droplets className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                            <input
                              type="number"
                              value={editRoomForm.water_price}
                              onChange={e => setEditRoomForm(f => ({ ...f, water_price: Number(e.target.value) }))}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-11 transition-all outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phí dịch vụ (đ/tháng)</label>
                          <div className="relative">
                            <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                            <input
                              type="number"
                              value={editRoomForm.service_fee}
                              onChange={e => setEditRoomForm(f => ({ ...f, service_fee: Number(e.target.value) }))}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 pl-11 transition-all outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Image URL */}
                    <div className="md:col-span-2 flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">URL Hình ảnh</label>
                      <input
                        type="url"
                        value={editRoomForm.image_url}
                        onChange={e => setEditRoomForm(f => ({ ...f, image_url: e.target.value }))}
                        placeholder="https://..."
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none"
                      />
                    </div>

                    {/* Note */}
                    <div className="md:col-span-2 flex flex-col gap-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ghi chú thêm</label>
                      <textarea
                        value={editRoomForm.note}
                        onChange={e => setEditRoomForm(f => ({ ...f, note: e.target.value }))}
                        placeholder="VD: Phòng mới sửa chữa 2024..."
                        rows={2}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/10 p-4 transition-all outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-4">
                <button
                  onClick={() => setShowEditRoomModal(false)}
                  className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all bg-slate-200 text-slate-500 hover:bg-slate-300"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveRoomEdit}
                  disabled={savingRoomEdit || !editRoomForm.title || !editRoomForm.price}
                  className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-white hover:bg-primary-hover shadow-lg shadow-orange-100 flex justify-center items-center gap-2"
                >
                  {savingRoomEdit ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Lưu thay đổi'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
