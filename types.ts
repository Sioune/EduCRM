
export enum CustomerStatus {
  PROTECTED = 'PROTECTED', // 保护期
  PUBLIC_POOL = 'PUBLIC_POOL', // 公海
  SIGNED = 'SIGNED', // 已成交
  LOST = 'LOST' // 已流失
}

export enum ChannelLevel {
  LEVEL_1 = '一级代理',
  LEVEL_2 = '二级代理'
}

// 细粒度的权限点
export type Permission = 
  | 'VIEW_DASHBOARD' // 查看工作台
  | 'MANAGE_CUSTOMERS' // 客户报备/管理
  | 'VIEW_POOL' // 查看/捞取公海
  | 'MANAGE_CHANNELS' // 渠道管理
  | 'MANAGE_BROKERS' // 中介管理 (NEW)
  | 'MANAGE_PRODUCTS' // 产品管理
  | 'MANAGE_USERS' // 用户管理
  | 'MANAGE_ROLES' // 角色权限管理
  | 'MANAGE_SYSTEM' // 系统参数配置
  | 'VIEW_LOGS'; // 查看日志

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  isSystem?: boolean; // 系统默认角色不可删除
}

export interface User {
  id: string;
  username: string;
  name: string;
  roleId: string; // 关联到 Role ID
  channelId?: string; // 如果是渠道用户，绑定具体渠道
  password?: string;
  avatar?: string;
  email?: string;
  phone?: string;
}

export interface OperationLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  timestamp: string;
  details?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
}

export interface Channel {
  id: string;
  name: string;
  level: ChannelLevel;
  parentId?: string; // 二级关联一级
  contactPerson: string;
  phone: string;
  region: string;
  performance: number; // 业绩
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  details?: string;
  type: 'SYSTEM' | 'USER' | 'AI'; // 系统自动, 用户手动, AI生成
  imageUrl?: string; // 图片证明
}

export interface Reminder {
  id: string;
  date: string; // YYYY-MM-DD
  content: string;
  isCompleted: boolean;
}

export interface Customer {
  id: string;
  name: string;
  type: string;
  status: CustomerStatus;
  channelId?: string; // 归属渠道, undefined 为直销
  productsInterested: string[];
  protectionStartDate?: string;
  protectionExpiryDate?: string;
  lastContactDate: string;
  notes: string;
  // Deepening business logic
  timeline: TimelineEvent[];
  reminders: Reminder[];
}

export interface ReferralLink {
    id: string;
    type: 'CUSTOMER' | 'CHANNEL'; // 推荐了客户还是渠道
    targetId: string; // 对应的ID
    targetName: string; // 快照名称
    date: string;
}

export interface Broker {
    id: string;
    name: string;
    phone: string;
    company?: string; // 所属公司/机构 (选填)
    region?: string;
    notes?: string;
    referrals: ReferralLink[]; // 推荐记录
}

export interface SystemConfig {
  protectionPeriodDays: number; // 客户保护期天数
  customerTypes: string[];      // 客户类型列表
  productCategories: string[];  // 产品类别列表
  regions: string[];            // 区域列表
  systemLogo?: string;          // 系统图标 (Base64 URL)
}