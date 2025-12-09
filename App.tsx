
import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, Users, Network, Package, Bot, Search, BellRing, LogOut, Plus, RefreshCw, Clock, Unlock, Building2, Sparkles, Mail, Send, X, CheckCircle2, AlertCircle, Edit, Shield, FileText, UserCog, Settings, Trash2, KeyRound, ChevronRight, Save, Lock, Phone, AtSign, Sliders, MapPin, CalendarClock, CheckSquare, History, ArrowRight, AlertTriangle, XCircle, GraduationCap, Upload, Image as ImageIcon, Briefcase, Link as LinkIcon, RotateCcw, Wallet, TrendingUp, Filter
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import { Product, Channel, Customer, CustomerStatus, ChannelLevel, User, Role, Permission, OperationLog, SystemConfig, TimelineEvent, Reminder, Broker } from './types';
import { MOCK_CONFIG } from './constants';
import * as GeminiService from './services/geminiService';
import { db } from './services/storage';

// --- Shared Components ---

// 1. Toast Notification
const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error' | 'info', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-green-600" />,
    error: <AlertCircle className="w-5 h-5 text-red-600" />,
    info: <BellRing className="w-5 h-5 text-blue-600" />
  };

  return (
    <div className={`fixed bottom-4 right-4 ${bgColors[type]} px-4 py-3 rounded-lg shadow-lg border flex items-center gap-3 animate-slide-in z-[200] min-w-[300px]`}>
      {icons[type]}
      <span className="font-medium text-sm flex-1">{message}</span>
      <button onClick={onClose} className="opacity-50 hover:opacity-100"><X className="w-4 h-4" /></button>
    </div>
  );
};

// 2. Generic Modal
// Increased z-index to 100 to ensure it covers the sidebar (z-20) and header (z-10)
const Modal = ({ title, children, onClose, onSubmit, submitLabel = "确认提交", width = "max-w-lg", submitDisabled = false }: { 
  title: string, children?: React.ReactNode, onClose: () => void, onSubmit?: () => void, submitLabel?: string, width?: string, submitDisabled?: boolean 
}) => (
  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100] animate-fade-in p-4">
    <div className={`bg-white rounded-xl shadow-2xl w-full ${width} flex flex-col max-h-[90vh]`}>
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
        <h3 className="text-lg font-bold text-slate-800">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto flex-1 space-y-4">
        {children}
      </div>
      {onSubmit && (
        <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-xl">
            <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition-colors">取消</button>
            <button 
              onClick={onSubmit} 
              disabled={submitDisabled}
              className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2 ${
                submitDisabled ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {submitLabel}
            </button>
        </div>
      )}
    </div>
  </div>
);

// --- Auth Components ---

const AuthView = ({ onLogin, onRegister, systemLogo }: { onLogin: (u: string, p: string) => void, onRegister: (u: string, p: string, n: string) => void, systemLogo?: string }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      onRegister(username, password, name);
    } else {
      onLogin(username, password);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl border border-slate-100 animate-fade-in">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200 overflow-hidden">
              {systemLogo ? (
                  <img src={systemLogo} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                  <GraduationCap className="w-9 h-9 text-white" />
              )}
           </div>
           <h1 className="text-2xl font-bold text-slate-800">EduCRM AI</h1>
           <p className="text-slate-500 mt-2">{isRegister ? '注册新账户' : '登录系统'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">姓名 / 企业名称</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">用户名</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} required className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">密码</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          
          <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-md mt-6">
            {isRegister ? '立即注册' : '登 录'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
           {isRegister ? '已有账号? ' : '没有账号? '}
           <button onClick={() => setIsRegister(!isRegister)} className="text-blue-600 font-bold hover:underline">
             {isRegister ? '去登录' : '去注册'}
           </button>
        </div>
      </div>
    </div>
  )
}

// --- Helper Functions ---

const calculateCustomerPotentialValue = (customer: Customer, products: Product[]): number => {
  if (!customer.productsInterested || customer.productsInterested.length === 0) return 0;
  return customer.productsInterested.reduce((total, productId) => {
    const product = products.find(p => p.id === productId);
    return total + (product ? product.price : 0);
  }, 0);
};

// --- Sub-components ---

// Sidebar
const Sidebar = ({ activeTab, setActiveTab, onLogout, currentUser, roles, systemLogo }: { activeTab: string, setActiveTab: (t: string) => void, onLogout: () => void, currentUser: User, roles: Role[], systemLogo?: string }) => {
  
  const userRole = roles.find(r => r.id === currentUser.roleId);
  const permissions = userRole?.permissions || [];

  const hasPermission = (p: Permission) => permissions.includes(p);

  const menuItems = [
    { id: 'dashboard', label: '工作台', icon: LayoutDashboard, show: hasPermission('VIEW_DASHBOARD') },
    { id: 'customers', label: '客户报备', icon: Users, show: hasPermission('MANAGE_CUSTOMERS') },
    { id: 'pool', label: '公海池', icon: Unlock, show: hasPermission('VIEW_POOL') },
    { id: 'channels', label: '渠道管理', icon: Network, show: hasPermission('MANAGE_CHANNELS') }, 
    { id: 'brokers', label: '中介管理', icon: Briefcase, show: hasPermission('MANAGE_BROKERS') },
    { id: 'products', label: '产品中心', icon: Package, show: hasPermission('MANAGE_PRODUCTS') },
    { id: 'users', label: '用户管理', icon: UserCog, show: hasPermission('MANAGE_USERS') }, 
    { id: 'roles', label: '角色权限', icon: Shield, show: hasPermission('MANAGE_ROLES') },
    { id: 'settings', label: '系统设置', icon: Sliders, show: hasPermission('MANAGE_SYSTEM') },
    { id: 'logs', label: '系统日志', icon: FileText, show: hasPermission('VIEW_LOGS') }, 
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-100 h-screen flex flex-col fixed left-0 top-0 shadow-xl z-20">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800 bg-slate-950">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
          {systemLogo ? (
              <img src={systemLogo} alt="Logo" className="w-full h-full object-cover" />
          ) : (
              <GraduationCap className="w-5 h-5 text-white" />
          )}
        </div>
        <span className="text-xl font-bold tracking-tight">AI EduCRM</span>
      </div>
      
      {/* Clickable Profile Area */}
      <div className="p-4 border-b border-slate-800">
          <button 
             onClick={() => setActiveTab('profile')}
             className={`w-full flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg hover:bg-slate-800 transition-colors text-left group border border-transparent ${activeTab === 'profile' ? 'border-blue-500 bg-slate-800' : ''}`}
          >
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden flex-1">
                <p className="font-bold text-sm truncate group-hover:text-blue-300 transition-colors">{currentUser.name}</p>
                <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                    <Shield className="w-3 h-3"/>
                    {userRole?.name || '未知角色'}
                </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
          </button>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.filter(i => i.show).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
              activeTab === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <button onClick={onLogout} className="w-full flex items-center gap-3 text-slate-400 hover:text-red-400 cursor-pointer px-4 py-2 rounded-lg hover:bg-slate-900 transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="font-medium">退出登录</span>
        </button>
      </div>
    </div>
  );
};

// ... ProfileView, SystemSettingsView remain same ...
const ProfileView = ({ user, roles, onUpdateUser }: { user: User, roles: Role[], onUpdateUser: (u: User) => void }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email || '',
        phone: user.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const userRole = roles.find(r => r.id === user.roleId);

    const handleSubmit = () => {
        const updates: Partial<User> = {
            name: formData.name,
            email: formData.email,
            phone: formData.phone
        };
        
        if (formData.newPassword) {
            if (formData.newPassword !== formData.confirmPassword) {
                alert("新密码与确认密码不一致");
                return;
            }
            if (formData.currentPassword !== user.password) {
                alert("当前密码错误");
                return;
            }
            updates.password = formData.newPassword;
        }

        onUpdateUser({ ...user, ...updates });
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl">
            <h2 className="text-2xl font-bold text-slate-800">个人中心</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 border-4 border-white shadow-lg">
                            {user.name.charAt(0)}
                        </div>
                        <h3 className="font-bold text-xl text-slate-800">{user.name}</h3>
                        <p className="text-slate-500 text-sm mb-4">@{user.username}</p>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-100">
                            <Shield className="w-3 h-3"/>
                            {userRole?.name || '未知角色'}
                        </div>
                    </div>
                </div>

                <div className="md:col-span-2 bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 mb-1">基本资料</h3>
                            <p className="text-slate-500 text-sm">更新您的公开个人信息</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
                                <input 
                                    type="text" 
                                    value={formData.name} 
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">用户名</label>
                                <input 
                                    type="text" 
                                    value={user.username} 
                                    disabled
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">手机号码</label>
                                <input 
                                    type="text" 
                                    value={formData.phone} 
                                    onChange={e => setFormData({...formData, phone: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="未设置"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">电子邮箱</label>
                                <input 
                                    type="email" 
                                    value={formData.email} 
                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="未设置"
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800 mb-1">账号安全</h3>
                            <p className="text-slate-500 text-sm mb-4">修改登录密码（留空则不修改）</p>
                            
                            <div className="space-y-4 max-w-md">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">当前密码</label>
                                    <input 
                                        type="password" 
                                        value={formData.currentPassword}
                                        onChange={e => setFormData({...formData, currentPassword: e.target.value})}
                                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">新密码</label>
                                        <input 
                                            type="password" 
                                            value={formData.newPassword}
                                            onChange={e => setFormData({...formData, newPassword: e.target.value})}
                                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">确认新密码</label>
                                        <input 
                                            type="password" 
                                            value={formData.confirmPassword}
                                            onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 flex justify-end">
                            <button 
                                onClick={handleSubmit}
                                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
                            >
                                <Save className="w-4 h-4" />
                                保存更改
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

const SystemSettingsView = ({ 
    config, 
    onUpdateConfig,
    onFactoryReset
}: { 
    config: SystemConfig, 
    onUpdateConfig: (c: SystemConfig) => void,
    onFactoryReset: () => void
}) => {
  const [formData, setFormData] = useState<SystemConfig>(config);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setFormData(config);
    setHasChanges(false);
  }, [config]);

  const handleChange = (field: keyof SystemConfig, value: any) => {
    setFormData(prev => {
        const next = { ...prev, [field]: value };
        setHasChanges(true);
        return next;
    });
  };

  const handleArrayChange = (field: 'customerTypes' | 'productCategories' | 'regions', text: string) => {
      const arr = text.split('\n').map(s => s.trim()).filter(Boolean);
      handleChange(field, arr);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              handleChange('systemLogo', reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800">系统参数配置</h2>
            <button 
                onClick={() => onUpdateConfig(formData)}
                disabled={!hasChanges}
                className={`px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm ${
                    hasChanges 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
            >
                <Save className="w-4 h-4" />
                保存配置
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit md:col-span-2">
                 <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-purple-600"/> 系统外观设置
                 </h3>
                 <div className="flex items-start gap-6">
                     <div className="w-24 h-24 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden">
                         {formData.systemLogo ? (
                             <img src={formData.systemLogo} alt="Preview" className="w-full h-full object-cover" />
                         ) : (
                             <GraduationCap className="w-10 h-10 text-slate-300" />
                         )}
                     </div>
                     <div className="flex-1">
                         <label className="block text-sm font-medium text-slate-700 mb-2">替换系统图标 (Logo)</label>
                         <div className="flex items-center gap-3">
                             <label className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 cursor-pointer transition-colors flex items-center gap-2">
                                 <Upload className="w-4 h-4"/>
                                 上传图片
                                 <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                             </label>
                             {formData.systemLogo && (
                                 <button 
                                     onClick={() => handleChange('systemLogo', '')}
                                     className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
                                 >
                                     恢复默认
                                 </button>
                             )}
                         </div>
                         <p className="text-xs text-slate-400 mt-2">
                             建议上传 1:1 比例的 PNG 或 JPG 图片。该图标将替换登录页和侧边栏的系统 Logo。
                         </p>
                     </div>
                 </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
                <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-blue-600"/> 核心业务规则
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">客户保护期 (天)</label>
                        <p className="text-xs text-slate-500 mb-2">客户报备后拥有的独占时间，过期自动释放至公海。</p>
                        <div className="flex items-center gap-2">
                            <input 
                                type="number" 
                                value={formData.protectionPeriodDays}
                                onChange={e => handleChange('protectionPeriodDays', parseInt(e.target.value) || 0)}
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                            <span className="text-slate-600 font-medium">天</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
                <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600"/> 业务字典配置
                </h3>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">区域划分</label>
                    <p className="text-xs text-slate-500 mb-2">销售大区或省份配置 (每行一个)</p>
                    <textarea 
                        value={formData.regions ? formData.regions.join('\n') : ''}
                        onChange={e => handleArrayChange('regions', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">客户类型选项</label>
                    <p className="text-xs text-slate-500 mb-2">下拉菜单选项 (每行一个)</p>
                    <textarea 
                        value={formData.customerTypes.join('\n')}
                        onChange={e => handleArrayChange('customerTypes', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">产品类别选项</label>
                    <p className="text-xs text-slate-500 mb-2">下拉菜单选项 (每行一个)</p>
                    <textarea 
                        value={formData.productCategories.join('\n')}
                        onChange={e => handleArrayChange('productCategories', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                    />
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200 md:col-span-2">
                <h3 className="font-bold text-lg text-red-600 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5"/> 数据管理
                </h3>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-slate-800">恢复出厂设置</p>
                        <p className="text-sm text-slate-500">将清空所有本地数据，并重新加载默认演示数据。此操作不可撤销。</p>
                    </div>
                    <button 
                        onClick={onFactoryReset}
                        className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors flex items-center gap-2"
                    >
                        <RotateCcw className="w-4 h-4"/>
                        重置所有数据
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

// Dashboard View
const DashboardView = ({ 
    customers, 
    channels, 
    products, 
    onNavigateToCustomers 
}: { 
    customers: Customer[], 
    channels: Channel[], 
    products: Product[],
    onNavigateToCustomers: (status: CustomerStatus | 'ALL') => void
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  const statusData = [
    { name: '保护期/已报备', value: customers.filter(c => c.status === CustomerStatus.PROTECTED).length },
    { name: '已成交', value: customers.filter(c => c.status === CustomerStatus.SIGNED).length },
    { name: '公海池', value: customers.filter(c => c.status === CustomerStatus.PUBLIC_POOL).length },
  ];
  
  const COLORS = ['#3b82f6', '#10b981', '#94a3b8'];

  // Calculate Financial Metrics
  const pipelineValue = customers
    .filter(c => c.status === CustomerStatus.PROTECTED)
    .reduce((sum, c) => sum + calculateCustomerPotentialValue(c, products), 0);

  const signedValue = customers
    .filter(c => c.status === CustomerStatus.SIGNED)
    .reduce((sum, c) => sum + calculateCustomerPotentialValue(c, products), 0);

  const channelPerfData = channels.map(c => ({
    name: c.name,
    sales: c.performance / 10000 
  })).sort((a,b) => b.sales - a.sales).slice(0, 5); // Top 5

  const handleAiAnalysis = async () => {
    setLoadingAi(true);
    const result = await GeminiService.analyzeChannelPerformance(channels, customers);
    setAiAnalysis(result);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: Pipeline Value (Intended Contract Total) */}
        <div 
          onClick={() => onNavigateToCustomers(CustomerStatus.PROTECTED)}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div>
               <p className="text-sm text-slate-500 mb-1 group-hover:text-blue-600 transition-colors">意向合同总额 (Pipeline)</p>
               <p className="text-3xl font-bold text-slate-800 group-hover:text-blue-700">¥{(pipelineValue / 10000).toFixed(1)}w</p>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><TrendingUp className="w-5 h-5"/></div>
          </div>
          <div className="mt-2 flex items-center text-xs text-slate-400">
             <span className="flex items-center gap-1">点击查看跟进中客户 <ArrowRight className="w-3 h-3"/></span>
          </div>
        </div>

        {/* Card 2: Signed Value (Real Revenue) */}
        <div 
          onClick={() => onNavigateToCustomers(CustomerStatus.SIGNED)}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-green-200 transition-all cursor-pointer group"
        >
           <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 mb-1 group-hover:text-green-600 transition-colors">已成交总额 (Signed)</p>
                <p className="text-3xl font-bold text-green-600 group-hover:text-green-700">¥{(signedValue / 10000).toFixed(1)}w</p>
              </div>
              <div className="p-2 bg-green-50 rounded-lg text-green-600"><Wallet className="w-5 h-5"/></div>
           </div>
           <div className="mt-2 flex items-center text-xs text-slate-400">
             <span className="flex items-center gap-1">点击查看已成交客户 <ArrowRight className="w-3 h-3"/></span>
          </div>
        </div>

        {/* Card 3: Total Customers */}
        <div 
          onClick={() => onNavigateToCustomers('ALL')}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div>
               <p className="text-sm text-slate-500 mb-1 group-hover:text-indigo-600 transition-colors">客户总数</p>
               <p className="text-3xl font-bold text-slate-800 group-hover:text-indigo-700">{customers.length}</p>
            </div>
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><Users className="w-5 h-5"/></div>
          </div>
          <div className="mt-2 flex items-center text-xs text-slate-400">
             <span className="flex items-center gap-1">点击查看所有客户 <ArrowRight className="w-3 h-3"/></span>
          </div>
        </div>

        {/* Card 4: Expiring Soon */}
        <div 
           onClick={() => onNavigateToCustomers(CustomerStatus.PROTECTED)}
           className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-orange-200 transition-all cursor-pointer group"
        >
           <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-slate-500 mb-1 group-hover:text-orange-600 transition-colors">即将过期保护</p>
                <p className="text-3xl font-bold text-orange-500 group-hover:text-orange-600">
                  {customers.filter(c => {
                    if(!c.protectionExpiryDate) return false;
                    const days = (new Date(c.protectionExpiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24);
                    return days > 0 && days < 7;
                  }).length}
                </p>
              </div>
              <div className="p-2 bg-orange-50 rounded-lg text-orange-600"><Clock className="w-5 h-5"/></div>
           </div>
           <div className="mt-2 flex items-center text-xs text-slate-400">
             <span className="flex items-center gap-1">需尽快跟进或延期 <ArrowRight className="w-3 h-3"/></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">客户状态分布</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">TOP 5 渠道业绩排名 (万元)</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelPerfData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                <Bar dataKey="sales" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
            <Bot className="w-32 h-32" />
        </div>
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-2 text-indigo-900">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-lg">AI 智能经营分析</h3>
          </div>
          <button 
            onClick={handleAiAnalysis}
            disabled={loadingAi}
            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            {loadingAi ? <RefreshCw className="animate-spin w-4 h-4" /> : <Bot className="w-4 h-4"/>}
            {loadingAi ? 'AI 正在思考...' : '生成分析报告'}
          </button>
        </div>
        
        {aiAnalysis ? (
          <div className="bg-white/90 backdrop-blur p-5 rounded-lg text-slate-700 text-sm leading-relaxed whitespace-pre-wrap border border-indigo-100 shadow-sm relative z-10 animate-fade-in">
            {aiAnalysis}
          </div>
        ) : (
          <p className="text-indigo-500 text-sm relative z-10">
            点击按钮，让 AI 基于当前渠道业绩和客户转化数据为您提供精准的经营建议。
          </p>
        )}
      </div>
    </div>
  );
};

// Customers View
const CustomersView = ({ 
  customers, 
  channels, 
  products, 
  onAddCustomer,
  onReleaseToPool,
  onUpdateCustomer,
  searchQuery,
  currentUser,
  roles,
  config,
  filterStatus = 'ALL',
  onFilterChange
}: { 
  customers: Customer[], 
  channels: Channel[], 
  products: Product[],
  onAddCustomer: (c: Customer) => void,
  onReleaseToPool: (id: string) => void,
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void,
  searchQuery: string,
  currentUser: User,
  roles: Role[],
  config: SystemConfig,
  filterStatus?: CustomerStatus | 'ALL',
  onFilterChange?: (s: CustomerStatus | 'ALL') => void
}) => {
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [duplicateStatus, setDuplicateStatus] = useState<'safe' | 'warning' | 'error' | 'idle'>('idle');
  const [similarCustomers, setSimilarCustomers] = useState<Customer[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [newReminder, setNewReminder] = useState('');
  const [newReminderDate, setNewReminderDate] = useState('');
  const [newTimelineTitle, setNewTimelineTitle] = useState('');
  const [newTimelineDate, setNewTimelineDate] = useState('');
  const [newTimelineDetails, setNewTimelineDetails] = useState('');
  const [newTimelineImage, setNewTimelineImage] = useState<string>('');

  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '', type: config.customerTypes[0] || 'K12普教', channelId: '', notes: '', productsInterested: []
  });

  // Apply Status Filter (Dashboard jump link or manual filter)
  const filteredCustomers = customers
    .filter(c => {
        // Base logic: must be active (PROTECTED or SIGNED)
        if (c.status === CustomerStatus.PUBLIC_POOL || c.status === CustomerStatus.LOST) return false;
        
        // Filter logic
        if (filterStatus === 'ALL') return true;
        return c.status === filterStatus;
    })
    .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const openAddModal = () => {
    const defaultChannel = currentUser.channelId || '';
    setFormData({ name: '', type: config.customerTypes[0] || 'K12普教', channelId: defaultChannel, notes: '', productsInterested: [] });
    setEditingCustomer(null);
    setDuplicateStatus('idle');
    setSimilarCustomers([]);
    setShowModal(true);
  }

  const openEditModal = (c: Customer) => {
    setFormData({ ...c });
    setEditingCustomer(c);
    setDuplicateStatus('idle'); 
    setSimilarCustomers([]);
    setShowModal(true);
  }
  
  const openDetailModal = (c: Customer) => {
      setSelectedCustomer(c);
      setShowDetailModal(true);
      setAiAdvice('');
      setNewTimelineTitle('');
      setNewTimelineDate(new Date().toISOString().split('T')[0]);
      setNewTimelineDetails('');
      setNewTimelineImage('');
  }

  const checkDuplicate = (name: string) => {
      if (!name || name.trim().length < 2) {
          setDuplicateStatus('idle');
          setSimilarCustomers([]);
          return;
      }
      const targetName = name.trim().toLowerCase();
      const otherCustomers = customers.filter(c => editingCustomer ? c.id !== editingCustomer.id : true);
      const exactMatch = otherCustomers.find(c => c.name.toLowerCase() === targetName);
      if (exactMatch) {
          setDuplicateStatus('error');
          setSimilarCustomers([exactMatch]);
          return;
      }
      const partialMatches = otherCustomers.filter(c => 
          c.name.toLowerCase().includes(targetName) || targetName.includes(c.name.toLowerCase())
      );
      if (partialMatches.length > 0) {
          setDuplicateStatus('warning');
          setSimilarCustomers(partialMatches);
      } else {
          setDuplicateStatus('safe');
          setSimilarCustomers([]);
      }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const name = e.target.value;
      setFormData({...formData, name});
      checkDuplicate(name);
  }

  const handleSubmit = () => {
    if (!formData.name) return;
    if (duplicateStatus === 'error') return; 

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, formData);
    } else {
      const newCust: Customer = {
        id: `cust_${Date.now()}`,
        name: formData.name!,
        type: formData.type || config.customerTypes[0],
        channelId: formData.channelId || undefined,
        status: CustomerStatus.PROTECTED,
        protectionStartDate: new Date().toISOString().split('T')[0],
        protectionExpiryDate: new Date(Date.now() + config.protectionPeriodDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        lastContactDate: new Date().toISOString().split('T')[0],
        productsInterested: formData.productsInterested || [],
        notes: formData.notes || '新报备客户',
        timeline: [
            { id: `t_${Date.now()}`, date: new Date().toISOString().split('T')[0], title: '客户报备', type: 'SYSTEM', details: `由 ${currentUser.name} 报备`}
        ],
        reminders: []
      };
      onAddCustomer(newCust);
    }
    setShowModal(false);
  };

  const getAiStrategy = async (c: Customer) => {
    setLoadingAi(true);
    const advice = await GeminiService.suggestProtectionStrategy(c);
    setAiAdvice(advice);
    setLoadingAi(false);
  };

  const toggleProductSelection = (productId: string) => {
    const current = formData.productsInterested || [];
    if (current.includes(productId)) {
      setFormData({...formData, productsInterested: current.filter(id => id !== productId)});
    } else {
      setFormData({...formData, productsInterested: [...current, productId]});
    }
  }

  const handleAddReminder = () => {
      if (!selectedCustomer || !newReminder || !newReminderDate) return;
      const reminder: Reminder = {
          id: `r_${Date.now()}`,
          content: newReminder,
          date: newReminderDate,
          isCompleted: false
      };
      const updatedReminders = [...(selectedCustomer.reminders || []), reminder];
      const updatedTimeline = [...selectedCustomer.timeline, {
          id: `t_${Date.now()}`, date: new Date().toISOString().split('T')[0], title: '添加提醒', type: 'USER', details: `添加任务: ${newReminder}`
      } as TimelineEvent];
      onUpdateCustomer(selectedCustomer.id, { reminders: updatedReminders, timeline: updatedTimeline });
      setSelectedCustomer({ ...selectedCustomer, reminders: updatedReminders, timeline: updatedTimeline });
      setNewReminder('');
      setNewReminderDate('');
  };

  const toggleReminder = (rId: string) => {
      if (!selectedCustomer) return;
      const updatedReminders = selectedCustomer.reminders.map(r => 
          r.id === rId ? { ...r, isCompleted: !r.isCompleted } : r
      );
      onUpdateCustomer(selectedCustomer.id, { reminders: updatedReminders });
      setSelectedCustomer({ ...selectedCustomer, reminders: updatedReminders });
  };

  const handleTimelineImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setNewTimelineImage(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleAddTimelineEvent = () => {
      if (!selectedCustomer || !newTimelineTitle || !newTimelineDate) return;
      const newEvent: TimelineEvent = {
          id: `t_${Date.now()}`,
          date: newTimelineDate,
          title: newTimelineTitle,
          details: newTimelineDetails,
          type: 'USER',
          imageUrl: newTimelineImage
      };
      const updatedTimeline = [...selectedCustomer.timeline, newEvent];
      onUpdateCustomer(selectedCustomer.id, { timeline: updatedTimeline });
      setSelectedCustomer({ ...selectedCustomer, timeline: updatedTimeline });
      setNewTimelineTitle('');
      setNewTimelineDate(new Date().toISOString().split('T')[0]);
      setNewTimelineDetails('');
      setNewTimelineImage('');
  };

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-800">客户报备与管理</h2>
              {/* Filter Tabs */}
              {onFilterChange && (
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button 
                          onClick={() => onFilterChange('ALL')}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterStatus === 'ALL' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                          全部
                      </button>
                      <button 
                          onClick={() => onFilterChange(CustomerStatus.PROTECTED)}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterStatus === CustomerStatus.PROTECTED ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                          跟进中
                      </button>
                      <button 
                          onClick={() => onFilterChange(CustomerStatus.SIGNED)}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterStatus === CustomerStatus.SIGNED ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                          已成交
                      </button>
                  </div>
              )}
          </div>
          <button 
            onClick={openAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> 新增报备
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">客户名称</th>
                <th className="px-6 py-4">类型</th>
                <th className="px-6 py-4">报备渠道</th>
                <th className="px-6 py-4">状态</th>
                <th className="px-6 py-4">意向金额</th>
                <th className="px-6 py-4">保护期至</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 && (
                  <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                          未找到相关客户
                      </td>
                  </tr>
              )}
              {filteredCustomers.map((customer) => {
                const channelName = channels.find(c => c.id === customer.channelId)?.name || '直销 / 公司';
                const isExpiring = customer.protectionExpiryDate && 
                  (new Date(customer.protectionExpiryDate).getTime() - Date.now() < 7 * 24 * 3600 * 1000);
                const potentialValue = calculateCustomerPotentialValue(customer, products);
                
                return (
                    <tr key={customer.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                          <button onClick={() => openDetailModal(customer)} className="hover:text-blue-600 hover:underline">
                             {customer.name}
                          </button>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{customer.type}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-100 rounded text-slate-600 text-xs">{channelName}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          customer.status === CustomerStatus.SIGNED 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-blue-100 text-blue-700'
                        }`}>
                          {customer.status === CustomerStatus.SIGNED ? '已成交' : '保护中'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-600">
                          ¥{(potentialValue / 10000).toFixed(1)}w
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={isExpiring ? 'text-orange-500 font-bold' : 'text-slate-600'}>
                            {customer.protectionExpiryDate}
                          </span>
                          {isExpiring && <Clock className="w-4 h-4 text-orange-500" />}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          onClick={() => openDetailModal(customer)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs px-2 py-1 border border-blue-200 rounded hover:bg-blue-50 transition-colors"
                        >
                          360°视图
                        </button>
                        {customer.status !== CustomerStatus.SIGNED && (
                          <button 
                            onClick={() => onReleaseToPool(customer.id)}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1 rounded transition-colors"
                            title="释放到公海"
                          >
                            <LogOut className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal 
            title={editingCustomer ? "编辑客户信息" : "新增客户报备"} 
            onClose={() => setShowModal(false)} 
            onSubmit={handleSubmit}
            submitLabel={duplicateStatus === 'warning' ? "确认无误并提交" : "确认提交"}
            submitDisabled={duplicateStatus === 'error'}
        >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">学校/客户名称</label>
              <div className="relative">
                <input 
                    type="text" 
                    value={formData.name}
                    onChange={handleNameChange}
                    className={`w-full border rounded-lg p-2 pr-10 focus:ring-2 outline-none transition-shadow ${
                        duplicateStatus === 'error' ? 'border-red-300 focus:ring-red-200' :
                        duplicateStatus === 'warning' ? 'border-orange-300 focus:ring-orange-200' :
                        duplicateStatus === 'safe' ? 'border-green-300 focus:ring-green-200' :
                        'border-slate-300 focus:ring-blue-500'
                    }`}
                    placeholder="请输入全称 (自动查重)"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {duplicateStatus === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
                    {duplicateStatus === 'warning' && <AlertTriangle className="w-5 h-5 text-orange-500" />}
                    {duplicateStatus === 'safe' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                </div>
              </div>

              {duplicateStatus !== 'idle' && duplicateStatus !== 'safe' && (
                  <div className={`mt-2 p-3 rounded-lg text-sm border ${
                      duplicateStatus === 'error' ? 'bg-red-50 border-red-100 text-red-800' : 'bg-orange-50 border-orange-100 text-orange-800'
                  }`}>
                      <p className="font-bold flex items-center gap-2 mb-1">
                          {duplicateStatus === 'error' ? '🚫 发现重复客户' : '⚠️ 发现疑似客户'}
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                          {similarCustomers.map(sc => {
                              const ownerChannel = channels.find(ch => ch.id === sc.channelId)?.name || '直销/公司';
                              return (
                                  <li key={sc.id}>
                                      <span className="font-medium">{sc.name}</span> 
                                      <span className="opacity-75"> - 归属: {ownerChannel} ({sc.status === CustomerStatus.SIGNED ? '已成交' : sc.status === CustomerStatus.PROTECTED ? '保护期' : '公海'})</span>
                                  </li>
                              )
                          })}
                      </ul>
                      {duplicateStatus === 'error' && <p className="mt-2 text-xs font-bold">该客户已存在，无法重复报备。</p>}
                      {duplicateStatus === 'warning' && <p className="mt-2 text-xs">请仔细核对。如果是同一客户，请勿重复报备。</p>}
                  </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">客户类型</label>
                  <select 
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {config.customerTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">报备渠道</label>
                  <select 
                    value={formData.channelId}
                    onChange={e => setFormData({...formData, channelId: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    disabled={!!currentUser.channelId}
                  >
                    <option value="">直销 / 公司</option>
                    {channels.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
                    ))}
                  </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">意向产品</label>
                <div className="flex flex-wrap gap-2">
                    {products.map(p => (
                        <button
                            key={p.id}
                            onClick={() => toggleProductSelection(p.id)}
                            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                                formData.productsInterested?.includes(p.id)
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400'
                            }`}
                        >
                            {p.name}
                        </button>
                    ))}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">备注说明</label>
                <textarea 
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="请输入客户当前情况、需求等..."
                />
            </div>
        </Modal>
      )}

      {/* Customer 360 Detail View Modal */}
      {showDetailModal && selectedCustomer && (
          <Modal
             title={`${selectedCustomer.name} - 360° 客户视图`}
             onClose={() => setShowDetailModal(false)}
             width="max-w-5xl"
             submitLabel="关闭"
             onSubmit={() => setShowDetailModal(false)}
          >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 min-h-[500px]">
                  {/* Left: Basic Info */}
                  <div className="space-y-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-blue-600"/> 基本信息
                          </h4>
                          <div className="space-y-3 text-sm">
                              <div className="flex justify-between border-b border-slate-200 pb-2">
                                  <span className="text-slate-500">客户类型</span>
                                  <span className="font-medium text-slate-800">{selectedCustomer.type}</span>
                              </div>
                              <div className="flex justify-between border-b border-slate-200 pb-2">
                                  <span className="text-slate-500">归属渠道</span>
                                  <span className="font-medium text-slate-800">{channels.find(c => c.id === selectedCustomer.channelId)?.name || '直销'}</span>
                              </div>
                              <div className="flex justify-between border-b border-slate-200 pb-2">
                                  <span className="text-slate-500">当前状态</span>
                                  <span className={`font-medium px-2 rounded-full text-xs ${
                                      selectedCustomer.status === CustomerStatus.SIGNED ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                  }`}>
                                      {selectedCustomer.status === CustomerStatus.SIGNED ? '已成交' : '保护期中'}
                                  </span>
                              </div>
                              {/* NEW: Intended Contract Value Calculation */}
                              <div className="flex justify-between border-b border-slate-200 pb-2">
                                  <span className="text-slate-500">意向合同额</span>
                                  <span className="font-bold text-orange-600 text-base">
                                      ¥{calculateCustomerPotentialValue(selectedCustomer, products).toLocaleString()}
                                  </span>
                              </div>
                              <div>
                                  <span className="text-slate-500 block mb-1">意向产品</span>
                                  <div className="flex flex-wrap gap-1">
                                      {products.filter(p => selectedCustomer.productsInterested.includes(p.id)).map(p => (
                                          <span key={p.id} className="text-xs bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                                              {p.name}
                                          </span>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>
                      
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                           <div className="flex justify-between items-center mb-3">
                               <h4 className="font-bold text-indigo-900 flex items-center gap-2 text-sm">
                                   <Sparkles className="w-4 h-4 text-indigo-600"/> AI 策略顾问
                               </h4>
                               <button onClick={() => getAiStrategy(selectedCustomer)} disabled={loadingAi} className="text-xs bg-white px-2 py-1 rounded border border-indigo-200 text-indigo-600 hover:bg-indigo-100">
                                   {loadingAi ? '分析中...' : '生成策略'}
                               </button>
                           </div>
                           <p className="text-xs text-indigo-800 leading-relaxed min-h-[60px]">
                               {aiAdvice || "点击生成按钮，获取针对该客户的下一步推进建议。"}
                           </p>
                      </div>
                  </div>

                  {/* Middle: Timeline */}
                  <div className="border-l border-r border-slate-100 px-4 md:col-span-1 overflow-y-auto max-h-[600px] custom-scrollbar">
                      <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2 sticky top-0 bg-white py-2 z-10">
                          <History className="w-4 h-4 text-blue-600"/> 推进时间轴
                      </h4>
                      
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4">
                          <input 
                              type="text" 
                              placeholder="记录工作重点 (如: 现场拜访)" 
                              className="w-full text-sm bg-white border border-slate-200 rounded px-2 py-1.5 mb-2 outline-none focus:border-blue-400"
                              value={newTimelineTitle}
                              onChange={e => setNewTimelineTitle(e.target.value)}
                          />
                          <textarea 
                              placeholder="详细描述..." 
                              className="w-full text-xs bg-white border border-slate-200 rounded px-2 py-1.5 mb-2 outline-none focus:border-blue-400 h-16 resize-none"
                              value={newTimelineDetails}
                              onChange={e => setNewTimelineDetails(e.target.value)}
                          />
                          <div className="flex gap-2 items-center mb-2">
                             <input 
                                type="date"
                                className="text-xs bg-white border border-slate-200 rounded px-2 py-1 outline-none focus:border-blue-400"
                                value={newTimelineDate}
                                onChange={e => setNewTimelineDate(e.target.value)}
                             />
                             <label className="flex items-center gap-1 text-xs text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded cursor-pointer hover:bg-slate-100">
                                 <ImageIcon className="w-3 h-3"/>
                                 {newTimelineImage ? '图片已选择' : '上传证明'}
                                 <input type="file" className="hidden" accept="image/*" onChange={handleTimelineImageUpload} />
                             </label>
                             {newTimelineImage && (
                                 <button onClick={() => setNewTimelineImage('')} className="text-xs text-red-500 hover:underline">删除</button>
                             )}
                          </div>
                          <button 
                              onClick={handleAddTimelineEvent}
                              disabled={!newTimelineTitle || !newTimelineDate}
                              className="w-full bg-blue-600 text-white text-xs rounded py-1.5 hover:bg-blue-700 disabled:opacity-50"
                          >
                              添加记录
                          </button>
                      </div>

                      <div className="relative pl-4 border-l-2 border-slate-100 space-y-6">
                          {(selectedCustomer.timeline || []).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(event => (
                              <div key={event.id} className="relative">
                                  <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                                      event.type === 'AI' ? 'bg-indigo-500' : event.type === 'SYSTEM' ? 'bg-slate-300' : 'bg-blue-500'
                                  }`}></div>
                                  <div className="text-xs text-slate-400 mb-0.5">{event.date}</div>
                                  <h5 className="text-sm font-bold text-slate-800">{event.title}</h5>
                                  <p className="text-xs text-slate-500 mt-1 bg-slate-50 p-2 rounded">{event.details}</p>
                                  {event.imageUrl && (
                                      <div className="mt-2 rounded-lg overflow-hidden border border-slate-200">
                                          <img src={event.imageUrl} alt="Proof" className="w-full h-auto object-cover max-h-48" />
                                      </div>
                                  )}
                              </div>
                          ))}
                          {(selectedCustomer.timeline || []).length === 0 && <p className="text-xs text-slate-400 italic">暂无记录</p>}
                      </div>
                  </div>

                  {/* Right: Reminders & Actions */}
                  <div className="space-y-4">
                      <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                          <CalendarClock className="w-4 h-4 text-blue-600"/> 待办提醒
                      </h4>
                      
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                          <input 
                              type="text" 
                              placeholder="添加新的待办事项..." 
                              className="w-full text-sm bg-white border border-slate-200 rounded px-2 py-1.5 mb-2 outline-none focus:border-blue-400"
                              value={newReminder}
                              onChange={e => setNewReminder(e.target.value)}
                          />
                          <div className="flex gap-2">
                              <input 
                                  type="date" 
                                  className="text-xs bg-white border border-slate-200 rounded px-2 py-1 outline-none focus:border-blue-400"
                                  value={newReminderDate}
                                  onChange={e => setNewReminderDate(e.target.value)}
                              />
                              <button 
                                  onClick={handleAddReminder}
                                  disabled={!newReminder || !newReminderDate}
                                  className="flex-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
                              >
                                  添加提醒
                              </button>
                          </div>
                      </div>

                      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                          {(selectedCustomer.reminders || []).map(reminder => {
                               const isOverdue = !reminder.isCompleted && new Date(reminder.date) < new Date(new Date().setHours(0,0,0,0));
                               return (
                                  <div key={reminder.id} className={`p-3 rounded-lg border flex gap-3 items-start transition-colors ${
                                      reminder.isCompleted ? 'bg-slate-50 border-slate-100 opacity-60' : 
                                      isOverdue ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200'
                                  }`}>
                                      <button 
                                          onClick={() => toggleReminder(reminder.id)}
                                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                              reminder.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-blue-500'
                                          }`}
                                      >
                                          {reminder.isCompleted && <CheckSquare className="w-3 h-3"/>}
                                      </button>
                                      <div className="flex-1">
                                          <p className={`text-sm ${reminder.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>{reminder.content}</p>
                                          <p className={`text-xs mt-1 ${isOverdue ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
                                              {isOverdue && <AlertCircle className="w-3 h-3 inline mr-1"/>}
                                              {reminder.date}
                                          </p>
                                      </div>
                                  </div>
                              )
                          })}
                          {(selectedCustomer.reminders || []).length === 0 && <p className="text-xs text-slate-400 text-center py-4">暂无待办事项</p>}
                      </div>
                  </div>
              </div>
          </Modal>
      )}
    </>
  );
};

// ... (PublicPoolView, BrokersView, ChannelsView, ProductsView, UserManagementView, RoleManagementView, LogsView unchanged) ...
const PublicPoolView = ({ customers, onPickup, searchQuery }: { customers: Customer[], onPickup: (id: string) => void, searchQuery: string }) => {
  const poolCustomers = customers
    .filter(c => c.status === CustomerStatus.PUBLIC_POOL)
    .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">公海池</h2>
        <div className="bg-orange-50 text-orange-700 px-4 py-2 rounded-lg text-sm border border-orange-100 flex items-center gap-2">
          <AlertCircle className="w-4 h-4"/>
          <span>公海规则: 保护期结束后自动释放，所有渠道均可重新抢单。</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {poolCustomers.length === 0 && (
          <div className="col-span-3 text-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
            <Building2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="font-medium">当前公海池空空如也</p>
            <p className="text-sm">所有客户都在保护期内，请继续保持！</p>
          </div>
        )}
        {poolCustomers.map(customer => (
          <div key={customer.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:shadow-lg transition-all group">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-slate-800 truncate pr-2 text-lg">{customer.name}</h3>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded">{customer.type}</span>
            </div>
            <p className="text-sm text-slate-500 mb-4 line-clamp-2 min-h-[40px]">{customer.notes}</p>
            <div className="flex justify-between items-center text-xs text-slate-400 mb-4 pt-4 border-t border-slate-50">
              <span>上次联系: {customer.lastContactDate}</span>
            </div>
            <button 
              onClick={() => onPickup(customer.id)}
              className="w-full py-2 bg-blue-50 text-blue-600 font-medium rounded-lg hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" /> 立即捞取
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const BrokersView = ({ 
    brokers, 
    searchQuery, 
    onAddBroker, 
    onUpdateBroker,
    customers,
    channels
}: { 
    brokers: Broker[], 
    searchQuery: string, 
    onAddBroker: (b: Broker) => void,
    onUpdateBroker: (id: string, updates: Partial<Broker>) => void,
    customers: Customer[],
    channels: Channel[]
}) => {
    const [showModal, setShowModal] = useState(false);
    const [editingBroker, setEditingBroker] = useState<Broker | null>(null);
    const [formData, setFormData] = useState<Partial<Broker>>({
        name: '', phone: '', company: '', region: '', notes: ''
    });

    const [newReferralType, setNewReferralType] = useState<'CUSTOMER' | 'CHANNEL'>('CUSTOMER');
    const [newReferralTargetId, setNewReferralTargetId] = useState('');

    const filteredBrokers = brokers.filter(b => 
        b.name.includes(searchQuery) || b.company?.includes(searchQuery) || b.phone.includes(searchQuery)
    );

    const openAdd = () => {
        setEditingBroker(null);
        setFormData({ name: '', phone: '', company: '', region: '', notes: '' });
        setShowModal(true);
    };

    const openEdit = (b: Broker) => {
        setEditingBroker(b);
        setFormData({...b});
        setShowModal(true);
    };

    const handleSubmit = () => {
        if (!formData.name || !formData.phone) return;
        let updatedReferrals = editingBroker ? (editingBroker.referrals || []) : [];
        if (newReferralTargetId) {
            let targetName = '';
            if (newReferralType === 'CUSTOMER') {
                targetName = customers.find(c => c.id === newReferralTargetId)?.name || '未知客户';
            } else {
                targetName = channels.find(c => c.id === newReferralTargetId)?.name || '未知渠道';
            }
            const newRef = {
                id: `ref_${Date.now()}`,
                type: newReferralType,
                targetId: newReferralTargetId,
                targetName: targetName,
                date: new Date().toISOString().split('T')[0]
            };
            updatedReferrals = [...updatedReferrals, newRef];
        }

        if (editingBroker) {
            onUpdateBroker(editingBroker.id, { ...formData, referrals: updatedReferrals });
        } else {
            const newBroker: Broker = {
                id: `br_${Date.now()}`,
                name: formData.name,
                phone: formData.phone,
                company: formData.company,
                region: formData.region,
                notes: formData.notes,
                referrals: updatedReferrals
            };
            onAddBroker(newBroker);
        }
        setShowModal(false);
        setNewReferralTargetId(''); 
    };

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-800">中介人资源管理</h2>
                    <button 
                        onClick={openAdd}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> 新增中介
                    </button>
                </div>
                {/* ... table ... */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">姓名</th>
                                <th className="px-6 py-4">联系电话</th>
                                <th className="px-6 py-4">所属公司/机构</th>
                                <th className="px-6 py-4">区域</th>
                                <th className="px-6 py-4">累计推荐数</th>
                                <th className="px-6 py-4">备注</th>
                                <th className="px-6 py-4 text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredBrokers.map(broker => (
                                <tr key={broker.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900">{broker.name}</td>
                                    <td className="px-6 py-4 text-slate-600">{broker.phone}</td>
                                    <td className="px-6 py-4 text-slate-600">{broker.company || '-'}</td>
                                    <td className="px-6 py-4 text-slate-600">{broker.region || '-'}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold text-xs">
                                            {(broker.referrals || []).length}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-400 truncate max-w-xs">{broker.notes || '-'}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => openEdit(broker)}
                                            className="text-blue-600 hover:text-blue-800 flex items-center justify-end gap-1 w-full"
                                        >
                                            <Edit className="w-4 h-4"/> 编辑
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <Modal
                    title={editingBroker ? "编辑中介信息" : "新增中介"}
                    onClose={() => setShowModal(false)}
                    onSubmit={handleSubmit}
                >
                   {/* ... form inputs ... */}
                   <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">中介姓名</label>
                            <input 
                                type="text" 
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="必填"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">联系电话</label>
                            <input 
                                type="text" 
                                value={formData.phone}
                                onChange={e => setFormData({...formData, phone: e.target.value})}
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="必填"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">所属公司/机构 (选填)</label>
                            <input 
                                type="text" 
                                value={formData.company}
                                onChange={e => setFormData({...formData, company: e.target.value})}
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">所在区域</label>
                            <input 
                                type="text" 
                                value={formData.region}
                                onChange={e => setFormData({...formData, region: e.target.value})}
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">备注信息</label>
                        <textarea 
                            value={formData.notes}
                            onChange={e => setFormData({...formData, notes: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg p-2 h-20 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4">
                        <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm">
                            <LinkIcon className="w-4 h-4 text-blue-600"/> 关联推荐记录 (选填)
                        </h4>
                        
                        {editingBroker && editingBroker.referrals && editingBroker.referrals.length > 0 && (
                            <div className="mb-4 bg-slate-50 p-2 rounded text-xs text-slate-600 space-y-1 max-h-24 overflow-y-auto">
                                <p className="font-medium mb-1">已关联历史:</p>
                                {editingBroker.referrals.map(ref => (
                                    <div key={ref.id} className="flex justify-between">
                                        <span>[{ref.type === 'CUSTOMER' ? '客户' : '渠道'}] {ref.targetName}</span>
                                        <span className="text-slate-400">{ref.date}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex gap-2 items-center">
                            <select 
                                value={newReferralType}
                                onChange={e => {
                                    setNewReferralType(e.target.value as 'CUSTOMER' | 'CHANNEL');
                                    setNewReferralTargetId(''); 
                                }}
                                className="border border-slate-300 rounded-lg p-2 text-sm w-24"
                            >
                                <option value="CUSTOMER">客户</option>
                                <option value="CHANNEL">渠道</option>
                            </select>
                            
                            <select
                                value={newReferralTargetId}
                                onChange={e => setNewReferralTargetId(e.target.value)}
                                className="flex-1 border border-slate-300 rounded-lg p-2 text-sm"
                            >
                                <option value="">-- 选择推荐对象 (本次新增) --</option>
                                {newReferralType === 'CUSTOMER' 
                                    ? customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                                    : channels.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                                }
                            </select>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">若本次该中介有新的介绍成果，请在此关联。</p>
                    </div>
                </Modal>
            )}
        </>
    );
};

const ChannelsView = ({ 
    channels, 
    searchQuery, 
    onAddChannel,
    onUpdateChannel 
}: { 
    channels: Channel[], 
    searchQuery: string, 
    onAddChannel: (c: Channel) => void,
    onUpdateChannel: (id: string, c: Partial<Channel>) => void
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [formData, setFormData] = useState<Partial<Channel>>({
    name: '', level: ChannelLevel.LEVEL_1, region: '', contactPerson: '', phone: '', parentId: ''
  });

  const level1 = channels.filter(c => c.level === ChannelLevel.LEVEL_1);
  const getLevel2 = (parentId: string) => channels.filter(c => c.parentId === parentId);

  const filteredLevel1 = level1.filter(l1 => {
      const matchSelf = l1.name.toLowerCase().includes(searchQuery.toLowerCase());
      const children = getLevel2(l1.id);
      const matchChild = children.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchSelf || matchChild;
  });

  const openAdd = () => {
    setEditingChannel(null);
    setFormData({ name: '', level: ChannelLevel.LEVEL_1, region: '', contactPerson: '', phone: '', parentId: '' });
    setShowModal(true);
  }

  const openEdit = (c: Channel) => {
    setEditingChannel(c);
    setFormData({...c});
    setShowModal(true);
  }

  const handleSubmit = () => {
    if(!formData.name) return;
    if (editingChannel) {
        onUpdateChannel(editingChannel.id, formData);
    } else {
        const channel: Channel = {
            id: `ch_${Date.now()}`,
            name: formData.name!,
            level: formData.level || ChannelLevel.LEVEL_1,
            parentId: formData.level === ChannelLevel.LEVEL_2 ? formData.parentId : undefined,
            contactPerson: formData.contactPerson || '待定',
            phone: formData.phone || '',
            region: formData.region || '全国',
            performance: 0
        };
        onAddChannel(channel);
    }
    setShowModal(false);
  };

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-800">渠道管理体系</h2>
          <button 
              onClick={openAdd}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-sm"
          >
            <Plus className="w-4 h-4" /> 新增渠道
          </button>
        </div>

        <div className="space-y-4">
          {filteredLevel1.map(l1 => (
            <div key={l1.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:border-blue-200 transition-colors">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shadow-sm">
                      L1
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                          {l1.name}
                          <button onClick={() => openEdit(l1)} className="text-slate-400 hover:text-blue-600"><Edit className="w-3.5 h-3.5"/></button>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 flex gap-3">
                          <span>区域: {l1.region}</span>
                          <span>负责人: {l1.contactPerson}</span>
                          <span>电话: {l1.phone}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">总业绩</p>
                    <p className="font-bold text-slate-800 text-lg">¥{(l1.performance / 10000).toFixed(1)}w</p>
                  </div>
              </div>
              <div className="p-4 bg-white">
                {getLevel2(l1.id).length > 0 ? (
                  <div className="space-y-3 pl-8 border-l-2 border-slate-100 ml-5">
                    {getLevel2(l1.id)
                      .filter(l2 => searchQuery ? l2.name.toLowerCase().includes(searchQuery.toLowerCase()) || l1.name.toLowerCase().includes(searchQuery.toLowerCase()) : true)
                      .map(l2 => (
                      <div key={l2.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="text-slate-300">
                              <CornerDownRightIcon /> 
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-700 flex items-center gap-2">
                                  {l2.name}
                                  <button onClick={() => openEdit(l2)} className="text-slate-400 hover:text-blue-600"><Edit className="w-3 h-3"/></button>
                              </h4>
                              <p className="text-xs text-slate-500">二级代理 | {l2.contactPerson} | {l2.phone}</p>
                            </div>
                          </div>
                          <div className="text-sm font-medium text-slate-600">
                            ¥{(l2.performance / 10000).toFixed(1)}w
                          </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic pl-14 py-2">暂无下级分销商</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {showModal && (
          <Modal 
            title={editingChannel ? "编辑渠道信息" : "新增渠道代理"} 
            onClose={() => setShowModal(false)} 
            onSubmit={handleSubmit}
          >
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">渠道名称</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="请输入公司名称"
                />
             </div>
             <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">代理级别</label>
                    <select 
                        value={formData.level} 
                        onChange={e => setFormData({...formData, level: e.target.value as ChannelLevel})}
                        className="w-full border border-slate-300 rounded-lg p-2"
                        disabled={!!editingChannel} 
                    >
                        <option value={ChannelLevel.LEVEL_1}>{ChannelLevel.LEVEL_1}</option>
                        <option value={ChannelLevel.LEVEL_2}>{ChannelLevel.LEVEL_2}</option>
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">所在区域</label>
                    <input 
                        type="text" 
                        value={formData.region}
                        onChange={e => setFormData({...formData, region: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="例: 华东区"
                    />
                 </div>
             </div>
             {formData.level === ChannelLevel.LEVEL_2 && (
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">上级一级代理</label>
                    <select 
                        value={formData.parentId} 
                        onChange={e => setFormData({...formData, parentId: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2"
                        disabled={!!editingChannel}
                    >
                        <option value="">请选择...</option>
                        {channels.filter(c => c.level === ChannelLevel.LEVEL_1).map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                 </div>
             )}
             <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">负责人</label>
                    <input 
                        type="text" 
                        value={formData.contactPerson}
                        onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">联系电话</label>
                    <input 
                        type="text" 
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                 </div>
             </div>
          </Modal>
      )}
    </>
  );
};

const ProductsView = ({ 
    products, 
    searchQuery, 
    onAddProduct, 
    onUpdateProduct,
    config
}: { 
    products: Product[], 
    searchQuery: string,
    onAddProduct: (p: Product) => void,
    onUpdateProduct: (id: string, p: Partial<Product>) => void,
    config: SystemConfig
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Partial<Product>>({
      name: '', category: config.productCategories[0] || '硬件设备', price: 0, description: ''
  });

  const filteredProducts = products.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAdd = () => {
      setEditingProduct(null);
      setFormData({ name: '', category: config.productCategories[0] || '硬件设备', price: 0, description: '' });
      setShowModal(true);
  }

  const openEdit = (p: Product) => {
      setEditingProduct(p);
      setFormData({...p});
      setShowModal(true);
  }

  const handleSubmit = () => {
      if(!formData.name) return;
      if(editingProduct) {
          onUpdateProduct(editingProduct.id, formData);
      } else {
          onAddProduct({
              id: `prod_${Date.now()}`,
              name: formData.name!,
              category: formData.category || config.productCategories[0],
              price: Number(formData.price) || 0,
              description: formData.description || ''
          });
      }
      setShowModal(false);
  }

  return (
     <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-800">核心产品库</h2>
          <button 
              onClick={openAdd}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-sm"
          >
            <Plus className="w-4 h-4" /> 上架产品
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
              <div className="h-32 bg-slate-100 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-200 to-slate-50 opacity-50"></div>
                  <Package className="w-12 h-12 text-slate-300 relative z-10" />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-slate-800 line-clamp-1">{p.name}</h3>
                  <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded shrink-0">{p.category}</span>
                </div>
                <p className="text-slate-500 text-sm mb-4 flex-1 line-clamp-3">{p.description}</p>
                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="text-lg font-bold text-blue-600">¥{p.price.toLocaleString()}</span>
                  <button 
                      onClick={() => openEdit(p)}
                      className="text-slate-400 hover:text-blue-600 text-sm font-medium flex items-center gap-1"
                  >
                      <Edit className="w-3 h-3"/> 编辑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
          <Modal 
            title={editingProduct ? "编辑产品信息" : "上架新产品"} 
            onClose={() => setShowModal(false)} 
            onSubmit={handleSubmit}
          >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">产品名称</label>
                <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="请输入产品名称"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">类别</label>
                    <select 
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2"
                    >
                        {config.productCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">售价 (¥)</label>
                    <input 
                        type="number" 
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">产品描述</label>
                <textarea 
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="请输入产品功能亮点..."
                />
              </div>
          </Modal>
      )}
     </>
  )
}

const UserManagementView = ({ 
    users, 
    channels, 
    roles,
    onAddUser,
    onUpdateUser, 
    searchQuery 
}: { 
    users: User[], 
    channels: Channel[], 
    roles: Role[],
    onAddUser: (u: User) => void,
    onUpdateUser: (u: User) => void,
    searchQuery: string 
}) => {
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState<Partial<User>>({
        username: '', name: '', roleId: '', channelId: '', password: ''
    });

    const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.username.includes(searchQuery));

    const openAdd = () => {
        setEditingUser(null);
        setFormData({ username: '', name: '', roleId: roles[0]?.id || '', channelId: '', password: '' });
        setShowModal(true);
    }

    const openEdit = (u: User) => {
        setEditingUser(u);
        setFormData({...u});
        setShowModal(true);
    }

    const handleSubmit = () => {
        if (!formData.username || !formData.roleId) return;

        if (editingUser) {
            onUpdateUser({ ...editingUser, ...formData } as User);
        } else {
            const newUser: User = {
                id: `u_${Date.now()}`,
                username: formData.username!,
                name: formData.name || formData.username!,
                roleId: formData.roleId!,
                channelId: formData.channelId,
                password: formData.password || '123'
            };
            onAddUser(newUser);
        }
        setShowModal(false);
    }

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-800">用户与组织管理</h2>
                    <button 
                        onClick={openAdd}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> 新增用户
                    </button>
                </div>
                
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">用户名</th>
                                <th className="px-6 py-4">姓名</th>
                                <th className="px-6 py-4">系统角色</th>
                                <th className="px-6 py-4">关联渠道</th>
                                <th className="px-6 py-4 text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.map(u => {
                                const roleName = roles.find(r => r.id === u.roleId)?.name || '未知角色';
                                return (
                                    <tr key={u.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-slate-900 font-medium">{u.username}</td>
                                        <td className="px-6 py-4 text-slate-600">{u.name}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-medium border border-indigo-100">
                                                {roleName}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-slate-500 text-xs">
                                                {u.channelId ? (channels.find(c => c.id === u.channelId)?.name || '未知渠道') : '-'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => openEdit(u)} className="text-blue-600 hover:text-blue-800 flex items-center justify-end gap-1 w-full">
                                                <Edit className="w-4 h-4" /> 编辑
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <Modal
                title={editingUser ? "编辑用户" : "新增用户"}
                onClose={() => setShowModal(false)}
                onSubmit={handleSubmit}
                >
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">用户名 (登录账号)</label>
                    <input 
                        type="text" 
                        value={formData.username}
                        onChange={e => setFormData({...formData, username: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                        disabled={!!editingUser}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">真实姓名</label>
                    <input 
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">分配角色</label>
                        <select 
                            value={formData.roleId} 
                            onChange={e => setFormData({...formData, roleId: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg p-2"
                        >
                            {roles.map(r => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">绑定渠道 (可选)</label>
                            <select 
                            value={formData.channelId || ''} 
                            onChange={e => setFormData({...formData, channelId: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg p-2"
                            >
                            <option value="">无 (公司内部)</option>
                            {channels.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                            </select>
                    </div>
                </div>
                {!editingUser && (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">初始密码</label>
                        <input 
                            type="text" 
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})}
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                )}
                </Modal>
            )}
        </>
    )
}

const RoleManagementView = ({ 
    roles, 
    onAddRole, 
    onUpdateRole, 
    onDeleteRole 
}: { 
    roles: Role[], 
    onAddRole: (r: Role) => void, 
    onUpdateRole: (r: Role) => void,
    onDeleteRole: (id: string) => void
}) => {
    const [showModal, setShowModal] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [formData, setFormData] = useState<Partial<Role>>({
        name: '', description: '', permissions: []
    });

    const ALL_PERMISSIONS: { key: Permission, label: string }[] = [
        { key: 'VIEW_DASHBOARD', label: '查看工作台' },
        { key: 'MANAGE_CUSTOMERS', label: '客户报备/管理' },
        { key: 'VIEW_POOL', label: '查看/捞取公海' },
        { key: 'MANAGE_CHANNELS', label: '渠道管理' },
        { key: 'MANAGE_BROKERS', label: '中介管理' },
        { key: 'MANAGE_PRODUCTS', label: '产品中心管理' },
        { key: 'MANAGE_USERS', label: '用户管理' },
        { key: 'MANAGE_ROLES', label: '角色权限配置' },
        { key: 'MANAGE_SYSTEM', label: '系统参数配置' },
        { key: 'VIEW_LOGS', label: '查看系统日志' },
    ];

    const openAdd = () => {
        setEditingRole(null);
        setFormData({ name: '', description: '', permissions: ['VIEW_DASHBOARD'] });
        setShowModal(true);
    };

    const openEdit = (r: Role) => {
        setEditingRole(r);
        setFormData({...r});
        setShowModal(true);
    };

    const togglePermission = (key: Permission) => {
        const current = formData.permissions || [];
        if (current.includes(key)) {
            setFormData({...formData, permissions: current.filter(p => p !== key)});
        } else {
            setFormData({...formData, permissions: [...current, key]});
        }
    };

    const handleSubmit = () => {
        if (!formData.name) return;
        if (editingRole) {
            onUpdateRole({ ...editingRole, ...formData } as Role);
        } else {
            const newRole: Role = {
                id: `role_${Date.now()}`,
                name: formData.name!,
                description: formData.description || '',
                permissions: formData.permissions || [],
                isSystem: false
            };
            onAddRole(newRole);
        }
        setShowModal(false);
    };

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-slate-800">角色与权限配置</h2>
                    <button 
                        onClick={openAdd}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> 新建角色
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {roles.map(role => (
                        <div key={role.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col hover:border-blue-300 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-lg text-slate-800">{role.name}</h3>
                                {role.isSystem ? (
                                    <span className="bg-slate-100 text-slate-500 text-xs px-2 py-1 rounded">系统内置</span>
                                ) : (
                                    <button onClick={() => onDeleteRole(role.id)} className="text-red-400 hover:text-red-600" title="删除角色">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <p className="text-sm text-slate-500 mb-4 h-10">{role.description}</p>
                            
                            <div className="flex-1">
                                <p className="text-xs font-bold text-slate-400 mb-2 uppercase">已分配权限</p>
                                <div className="flex flex-wrap gap-2">
                                    {role.permissions.slice(0, 5).map(p => (
                                        <span key={p} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded border border-blue-100">
                                            {ALL_PERMISSIONS.find(ap => ap.key === p)?.label}
                                        </span>
                                    ))}
                                    {role.permissions.length > 5 && (
                                        <span className="px-2 py-1 bg-slate-50 text-slate-500 text-xs rounded border border-slate-100">
                                            +{role.permissions.length - 5} 更多
                                        </span>
                                    )}
                                </div>
                            </div>

                            <button 
                                onClick={() => openEdit(role)}
                                className="w-full mt-6 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
                            >
                                <Settings className="w-4 h-4" /> 配置权限
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && (
                <Modal
                    title={editingRole ? "编辑角色权限" : "新建角色"}
                    onClose={() => setShowModal(false)}
                    onSubmit={handleSubmit}
                    width="max-w-2xl"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">角色名称</label>
                                <input 
                                    type="text" 
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="例如: 财务专员"
                                    disabled={editingRole?.isSystem}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">角色描述</label>
                                <textarea 
                                    value={formData.description}
                                    onChange={e => setFormData({...formData, description: e.target.value})}
                                    className="w-full border border-slate-300 rounded-lg p-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="描述该角色的职责范围..."
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                <KeyRound className="w-4 h-4"/> 权限配置
                            </label>
                            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                                {ALL_PERMISSIONS.map(p => (
                                    <label key={p.key} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                                        <input 
                                            type="checkbox" 
                                            checked={formData.permissions?.includes(p.key)}
                                            onChange={() => togglePermission(p.key)}
                                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            disabled={editingRole?.isSystem && p.key === 'VIEW_DASHBOARD'} // Base permission usually required
                                        />
                                        <span className="text-sm text-slate-700 font-medium">{p.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    )
}

const LogsView = ({ logs }: { logs: OperationLog[] }) => {
    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-slate-800">系统操作日志</h2>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4">时间</th>
                            <th className="px-6 py-4">操作人</th>
                            <th className="px-6 py-4">行为</th>
                            <th className="px-6 py-4">目标对象</th>
                            <th className="px-6 py-4">详细信息</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(log => (
                            <tr key={log.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                                <td className="px-6 py-4 font-medium text-slate-800">{log.userName}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                        log.action === '登录' ? 'bg-green-50 text-green-600' :
                                        log.action === '删除' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                                    }`}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-600">{log.target}</td>
                                <td className="px-6 py-4 text-slate-400 truncate max-w-xs" title={log.details}>{log.details || '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const CornerDownRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="14 9 9 14 4 9" transform="rotate(-90 9 14) translate(0 -5)" />
    <path d="M20 4v7a4 4 0 0 1-4 4H4" transform="scale(1 -1) translate(0 -24)" /> 
    <path d="M4 4v16" strokeDasharray="4 4" className="opacity-20" />
    <path d="M4 12h10" />
  </svg>
);


// --- Main App Component ---

const App = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Data State - Init from Storage
  const [activeTab, setActiveTab] = useState('dashboard');
  const [customers, setCustomers] = useState<Customer[]>(db.getCustomers());
  const [channels, setChannels] = useState<Channel[]>(db.getChannels());
  const [brokers, setBrokers] = useState<Broker[]>(db.getBrokers());
  const [products, setProducts] = useState<Product[]>(db.getProducts());
  const [users, setUsers] = useState<User[]>(db.getUsers());
  const [roles, setRoles] = useState<Role[]>(db.getRoles());
  const [logs, setLogs] = useState<OperationLog[]>(db.getLogs());
  const [config, setConfig] = useState<SystemConfig>(db.getConfig());
  
  // View State
  const [searchQuery, setSearchQuery] = useState('');
  const [viewStatusFilter, setViewStatusFilter] = useState<CustomerStatus | 'ALL'>('ALL'); // Controls CustomerView filter
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);

  // Bell Dropdown State
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [pendingReminders, setPendingReminders] = useState<{reminder: Reminder, customer: Customer}[]>([]);

  // --- Persistence Effects: The Key to Robustness ---
  // These ensure that ANY state change is automatically synced to the storage
  useEffect(() => db.saveCustomers(customers), [customers]);
  useEffect(() => db.saveChannels(channels), [channels]);
  useEffect(() => db.saveBrokers(brokers), [brokers]);
  useEffect(() => db.saveProducts(products), [products]);
  useEffect(() => db.saveUsers(users), [users]);
  useEffect(() => db.saveRoles(roles), [roles]);
  useEffect(() => db.saveLogs(logs), [logs]);
  useEffect(() => db.saveConfig(config), [config]);

  // Compute pending reminders for Bell
  useEffect(() => {
      if (!currentUser || !customers.length) return;
      let myCustomers = customers;
      if (currentUser.channelId) {
          myCustomers = customers.filter(c => c.channelId === currentUser.channelId);
      }
      const allReminders: {reminder: Reminder, customer: Customer}[] = [];
      const today = new Date().setHours(23, 59, 59, 999);
      
      myCustomers.forEach(c => {
          if (c.status === CustomerStatus.PROTECTED || c.status === CustomerStatus.SIGNED) {
              (c.reminders || []).forEach(r => {
                  if (!r.isCompleted && new Date(r.date).getTime() <= today) {
                      allReminders.push({ reminder: r, customer: c });
                  }
              });
          }
      });
      setPendingReminders(allReminders.sort((a,b) => new Date(a.reminder.date).getTime() - new Date(b.reminder.date).getTime()));
  }, [customers, currentUser]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, type });
  };

  const addLog = (action: string, target: string, details?: string) => {
      if (!currentUser) return;
      const newLog: OperationLog = {
          id: `log_${Date.now()}`,
          userId: currentUser.id,
          userName: currentUser.name,
          timestamp: new Date().toLocaleString(),
          action,
          target,
          details
      };
      // No need to db.save here, useEffect handles it
      setLogs(prev => [newLog, ...prev]);
  };

  // Auth Handlers
  const handleLogin = (u: string, p: string) => {
      const user = users.find(user => user.username === u && user.password === p);
      if (user) {
          setCurrentUser(user);
          showToast(`欢迎回来, ${user.name}`);
      } else {
          showToast('用户名或密码错误', 'error');
      }
  };

  const handleRegister = (u: string, p: string, name: string) => {
      if (users.some(user => user.username === u)) {
          showToast('该用户名已被注册', 'error');
          return;
      }
      const defaultRole = roles.find(r => r.name === '渠道合作伙伴') || roles[0];
      const newUser: User = { 
          id: `u_${Date.now()}`, 
          username: u, 
          password: p, 
          name, 
          roleId: defaultRole.id
      };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      showToast('注册成功，已自动登录');
  };

  const handleLogout = () => {
      addLog('退出', '系统');
      setCurrentUser(null);
      setActiveTab('dashboard');
      showToast("已安全退出系统", "info");
  }

  // Navigation Handlers
  const handleDashboardNavigation = (status: CustomerStatus | 'ALL') => {
    setViewStatusFilter(status);
    setActiveTab('customers');
  };

  // Business Logic Handlers
  const updateSystemConfig = (newConfig: SystemConfig) => {
      setConfig(newConfig);
      addLog('配置', '系统参数', '修改业务规则配置');
      showToast("系统配置已保存");
  };

  const handleFactoryReset = () => {
    if(confirm("⚠️ 危险操作：确定要清空所有本地数据并恢复出厂设置吗？此操作无法撤销。")) {
        db.clear();
        window.location.reload();
    }
  };

  const addCustomer = (newCustomer: Customer) => {
    setCustomers(prev => [newCustomer, ...prev]);
    addLog('新增', `客户: ${newCustomer.name}`, `归属渠道: ${newCustomer.channelId}`);
    showToast(`成功报备客户: ${newCustomer.name}`);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
      setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
      const target = customers.find(c => c.id === id)?.name || id;
      addLog('更新', `客户: ${target}`, `字段: ${Object.keys(updates).join(', ')}`);
      showToast("客户信息更新成功");
  }

  const releaseCustomerToPool = (id: string) => {
    const cust = customers.find(c => c.id === id);
    setCustomers(prev => prev.map(c => 
      c.id === id ? { 
          ...c, 
          status: CustomerStatus.PUBLIC_POOL, 
          protectionExpiryDate: undefined,
          timeline: [...(c.timeline || []), {
              id: `t_${Date.now()}`, date: new Date().toISOString().split('T')[0], 
              title: '释放到公海', type: 'SYSTEM', details: `由 ${currentUser?.name} 释放`
          }]
      } : c
    ));
    const target = cust?.name || id;
    addLog('更新', `客户: ${target}`, '释放至公海');
    showToast("客户已释放至公海池", "info");
  };

  const pickupCustomer = (id: string) => {
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + config.protectionPeriodDays); 
    const newChannelId = currentUser?.channelId || undefined;
    const channelName = channels.find(c => c.id === newChannelId)?.name || '直销/公司';

    setCustomers(prev => prev.map(c => 
      c.id === id ? { 
        ...c, 
        status: CustomerStatus.PROTECTED, 
        channelId: newChannelId,
        protectionStartDate: new Date().toISOString().split('T')[0],
        protectionExpiryDate: nextMonth.toISOString().split('T')[0],
        timeline: [...(c.timeline || []), {
            id: `t_${Date.now()}`, date: new Date().toISOString().split('T')[0], 
            title: '公海捞取', type: 'SYSTEM', details: `由 ${currentUser?.name} (${channelName}) 捞取`
        }]
      } : c
    ));
    addLog('更新', '客户', '从公海捞取');
    showToast(`捞取成功，已划归至: ${channelName}`);
  };

  const addChannel = (newChannel: Channel) => {
      setChannels(prev => [...prev, newChannel]);
      addLog('新增', `渠道: ${newChannel.name}`);
      showToast(`新增渠道: ${newChannel.name}`);
  }

  const updateChannel = (id: string, updates: Partial<Channel>) => {
      setChannels(prev => prev.map(c => c.id === id ? {...c, ...updates} : c));
      addLog('更新', `渠道: ${updates.name || id}`);
      showToast("渠道信息已更新");
  };

  const addBroker = (newBroker: Broker) => {
      setBrokers(prev => [...prev, newBroker]);
      addLog('新增', `中介: ${newBroker.name}`);
      showToast("中介人员添加成功");
  };

  const updateBroker = (id: string, updates: Partial<Broker>) => {
      setBrokers(prev => prev.map(b => b.id === id ? {...b, ...updates} : b));
      addLog('更新', `中介: ${updates.name || id}`);
      showToast("中介信息已更新");
  };

  const addProduct = (newProduct: Product) => {
      setProducts(prev => [...prev, newProduct]);
      addLog('新增', `产品: ${newProduct.name}`);
      showToast("产品上架成功");
  }

  const updateProduct = (id: string, updates: Partial<Product>) => {
      setProducts(prev => prev.map(p => p.id === id ? {...p, ...updates} : p));
      addLog('更新', `产品: ${updates.name || id}`);
      showToast("产品信息已更新");
  }

  const addUser = (u: User) => {
      setUsers(prev => [...prev, u]);
      addLog('新增', `用户: ${u.username}`, `角色: ${roles.find(r => r.id === u.roleId)?.name}`);
      showToast("用户创建成功");
  }

  const updateUser = (u: User) => {
      setUsers(prev => prev.map(user => user.id === u.id ? u : user));
      addLog('更新', `用户: ${u.username}`);
      if (currentUser && currentUser.id === u.id) {
          setCurrentUser(u);
      }
      showToast("用户信息已更新");
  }

  const addRole = (r: Role) => {
      setRoles(prev => [...prev, r]);
      addLog('新增', `角色: ${r.name}`);
      showToast("新角色创建成功");
  }

  const updateRole = (r: Role) => {
      setRoles(prev => prev.map(role => role.id === r.id ? r : role));
      addLog('更新', `角色: ${r.name}`);
      showToast("角色权限已更新");
  }

  const deleteRole = (id: string) => {
      if (users.some(u => u.roleId === id)) {
          showToast("无法删除: 仍有用户属于该角色", "error");
          return;
      }
      setRoles(prev => prev.filter(r => r.id !== id));
      addLog('删除', `角色ID: ${id}`);
      showToast("角色已删除");
  }

  const getVisibleCustomers = () => {
      if (!currentUser) return [];
      // Simplified permissions for brevity
      if (!currentUser.channelId) return customers;
      return customers.filter(c => c.channelId === currentUser.channelId || c.status === CustomerStatus.PUBLIC_POOL);
  };

  const renderContent = () => {
    if (!currentUser) return <AuthView onLogin={handleLogin} onRegister={handleRegister} systemLogo={config.systemLogo} />;

    const userRole = roles.find(r => r.id === currentUser.roleId);
    if (!userRole) return <div>角色配置错误</div>;
    const permissions = userRole.permissions;

    switch (activeTab) {
      case 'dashboard':
        return <DashboardView 
                  customers={getVisibleCustomers()} 
                  channels={channels} 
                  products={products}
                  onNavigateToCustomers={handleDashboardNavigation}
               />;
      case 'profile':
        return <ProfileView user={currentUser} roles={roles} onUpdateUser={updateUser} />;
      case 'customers':
        return permissions.includes('MANAGE_CUSTOMERS') ? 
            <CustomersView 
                 customers={getVisibleCustomers()} 
                 channels={channels} 
                 products={products}
                 onAddCustomer={addCustomer}
                 onReleaseToPool={releaseCustomerToPool}
                 onUpdateCustomer={updateCustomer}
                 searchQuery={searchQuery}
                 currentUser={currentUser}
                 roles={roles}
                 config={config}
                 filterStatus={viewStatusFilter}
                 onFilterChange={setViewStatusFilter}
            /> : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'pool':
        return permissions.includes('VIEW_POOL') ? 
            <PublicPoolView customers={customers} onPickup={pickupCustomer} searchQuery={searchQuery} /> : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'channels':
        return permissions.includes('MANAGE_CHANNELS') ? 
            <ChannelsView channels={channels} searchQuery={searchQuery} onAddChannel={addChannel} onUpdateChannel={updateChannel} /> 
            : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'brokers':
          return permissions.includes('MANAGE_BROKERS') ?
              <BrokersView brokers={brokers} searchQuery={searchQuery} onAddBroker={addBroker} onUpdateBroker={updateBroker} customers={customers} channels={channels} />
              : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'products':
        return permissions.includes('MANAGE_PRODUCTS') ? 
            <ProductsView products={products} searchQuery={searchQuery} onAddProduct={addProduct} onUpdateProduct={updateProduct} config={config} /> : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'users':
        return permissions.includes('MANAGE_USERS') ? 
            <UserManagementView users={users} channels={channels} roles={roles} onAddUser={addUser} onUpdateUser={updateUser} searchQuery={searchQuery} />
            : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'roles':
        return permissions.includes('MANAGE_ROLES') ?
            <RoleManagementView roles={roles} onAddRole={addRole} onUpdateRole={updateRole} onDeleteRole={deleteRole} />
            : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'settings':
        return permissions.includes('MANAGE_SYSTEM') ?
            <SystemSettingsView config={config} onUpdateConfig={updateSystemConfig} onFactoryReset={handleFactoryReset} />
            : <div className="p-8 text-center text-slate-500">无权访问</div>;
      case 'logs':
        return permissions.includes('VIEW_LOGS') ? <LogsView logs={logs} /> : <div className="p-8 text-center text-slate-500">无权访问</div>;
      default:
        return <DashboardView customers={getVisibleCustomers()} channels={channels} products={products} onNavigateToCustomers={handleDashboardNavigation} />;
    }
  };

  if (!currentUser) {
      return (
        <>
            <AuthView onLogin={handleLogin} onRegister={handleRegister} systemLogo={config.systemLogo} />
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </>
      )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} currentUser={currentUser} roles={roles} systemLogo={config.systemLogo} />
      
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-white/50 sticky top-4 z-10 shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-slate-800">欢迎回来, {currentUser.name}</h1>
            <p className="text-slate-500 text-xs mt-1">
                {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="全局搜索..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-full border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none w-64 text-sm transition-all"
              />
            </div>
            
            <div className="relative">
                <button 
                    onClick={() => setShowBellDropdown(!showBellDropdown)}
                    className="p-2 relative bg-white rounded-full border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 transition-all active:scale-95"
                >
                <BellRing className="w-5 h-5" />
                {pendingReminders.length > 0 && (
                     <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-white text-[10px] text-white flex items-center justify-center font-bold">
                         {pendingReminders.length > 9 ? '9+' : pendingReminders.length}
                     </span>
                )}
                </button>
                {showBellDropdown && (
                    <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 animate-fade-in overflow-hidden">
                        <div className="p-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-700">今日待办 & 超期任务</span>
                            <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">{pendingReminders.length}</span>
                        </div>
                        <div className="max-h-[300px] overflow-y-auto">
                            {pendingReminders.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-sm">
                                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-20"/>
                                    所有任务都已完成
                                </div>
                            ) : (
                                pendingReminders.map((item, idx) => (
                                    <div key={`${item.customer.id}_${item.reminder.id}`} className="p-3 border-b border-slate-50 hover:bg-blue-50 transition-colors cursor-pointer" onClick={() => { setActiveTab('customers'); setShowBellDropdown(false); }}>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-bold text-slate-800 text-sm line-clamp-1">{item.customer.name}</span>
                                            <span className="text-xs text-red-500 font-medium whitespace-nowrap">{item.reminder.date}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 line-clamp-2">{item.reminder.content}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
          </div>
        </header>

        {renderContent()}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <style>{`
        @keyframes slide-in {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in { animation: slide-in 0.3s ease-out forwards; }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
      `}</style>
    </div>
  );
};

export default App;
