import React from 'react';
import { motion } from 'motion/react';
import { 
  Home, 
  LayoutDashboard, 
  FileText, 
  Users, 
  BarChart, 
  LogOut, 
  User, 
  Clock,
  CheckCircle,
  XCircle,
  Eye
} from 'lucide-react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { Header, Page } from '../components/Header';

interface AdminPageProps {
  user: SupabaseUser | null;
  onLogout: () => void;
  onNavigate: (page: Page) => void;
}

export const AdminPage = ({ user, onLogout, onNavigate }: AdminPageProps) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <Header user={user} onLogout={onLogout} onNavigate={onNavigate} activePath="admin" />

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 flex-col sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-3 text-primary mb-8 cursor-pointer" onClick={() => onNavigate('home')}>
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-display">Admin Portal</h2>
            </div>
            
            <nav className="space-y-1">
              <button
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Bảng điều khiển</span>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm bg-primary/10 text-primary"
              >
                <FileText className="w-5 h-5" />
                <span>Quản lý tin đăng</span>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              >
                <Users className="w-5 h-5" />
                <span>Người dùng</span>
              </button>
              <button
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              >
                <BarChart className="w-5 h-5" />
                <span>Báo cáo</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Danh sách Tin đăng</h2>
              <p className="text-slate-500">Quản lý và kiểm duyệt các nội dung đăng tải trên hệ thống.</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
                <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">Chờ duyệt</p>
                  <p className="text-2xl font-bold">24</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">Đã đăng</p>
                  <p className="text-2xl font-bold">1,248</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
                <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">Đã từ chối</p>
                  <p className="text-2xl font-bold">86</p>
                </div>
              </div>
            </div>

            {/* Filters & Tabs */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 overflow-x-auto">
                <button className="py-4 px-4 border-b-2 border-primary text-primary font-bold text-sm whitespace-nowrap">Chờ duyệt (24)</button>
                <button className="py-4 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-700 font-medium text-sm whitespace-nowrap">Đã đăng</button>
                <button className="py-4 px-4 border-b-2 border-transparent text-slate-500 hover:text-slate-700 font-medium text-sm whitespace-nowrap">Đã từ chối</button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Hình ảnh</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tiêu đề</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Người đăng</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ngày đăng</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {/* Row 1 */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="w-16 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden relative">
                          <img className="w-full h-full object-cover" alt="Hình ảnh căn hộ" src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800"/>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">Căn hộ Studio cao cấp Landmark 81</p>
                          <p className="text-xs text-slate-500">Bất động sản • Quận 1, TP.HCM</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-600">TV</div>
                          <span className="text-sm font-medium">Trần Văn A</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">24/05/2026 14:30</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5"></span>
                          Chờ duyệt
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded transition-all" title="Xem chi tiết">
                            <Eye className="w-5 h-5" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-100 rounded transition-all" title="Phê duyệt">
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded transition-all" title="Từ chối">
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Row 2 */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="w-16 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden relative">
                          <img className="w-full h-full object-cover" alt="Phòng trọ" src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800"/>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">Phòng trọ khép kín full nội thất</p>
                          <p className="text-xs text-slate-500">Phòng trọ • Thủ Đức, TP.HCM</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-600">LB</div>
                          <span className="text-sm font-medium">Lê Bình</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">24/05/2026 13:15</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5"></span>
                          Chờ duyệt
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded transition-all" title="Xem chi tiết">
                            <Eye className="w-5 h-5" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-100 rounded transition-all" title="Phê duyệt">
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded transition-all" title="Từ chối">
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Row 3 */}
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="w-16 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden relative">
                          <img className="w-full h-full object-cover" alt="Nhà nguyên căn" src="https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800"/>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">Nhà nguyên căn hẻm xe hơi</p>
                          <p className="text-xs text-slate-500">Nhà nguyên căn • Bình Thạnh, TP.HCM</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-600">NM</div>
                          <span className="text-sm font-medium">Nguyễn Minh</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">24/05/2026 11:45</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5"></span>
                          Chờ duyệt
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded transition-all" title="Xem chi tiết">
                            <Eye className="w-5 h-5" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-100 rounded transition-all" title="Phê duyệt">
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-100 rounded transition-all" title="Từ chối">
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-4 sm:justify-between">
                <p className="text-sm text-slate-500">Hiển thị 1-3 trong số 24 tin đăng</p>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-slate-400 cursor-not-allowed text-sm">Trước</button>
                  <button className="px-3 py-1 bg-primary text-white rounded-md font-medium shadow-sm text-sm">1</button>
                  <button className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-slate-600 hover:bg-slate-50 transition-colors text-sm">2</button>
                  <button className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-slate-600 hover:bg-slate-50 transition-colors text-sm">3</button>
                  <button className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-slate-600 hover:bg-slate-50 transition-colors text-sm">Tiếp</button>
                </div>
              </div>
            </div>
        </main>
      </div>
    </div>
  );
};
