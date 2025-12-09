
import { Product, Channel, Customer, CustomerStatus, ChannelLevel, User, Role, OperationLog, SystemConfig, Broker } from './types';

export const MOCK_PRODUCTS: Product[] = [
  { id: 'p1', name: 'AI 实验室专业版套装', category: '硬件设备', price: 50000, description: '包含完整的 AI 机器人实验室硬件解决方案，适用于高中及职业院校。' },
  { id: 'p2', name: 'Python 人工智能课程体系', category: '课程教材', price: 12000, description: '为期一学期的 Python 课程，包含 AI 基础模块、计算机视觉入门等。' },
  { id: 'p3', name: '智慧校园 OCR 阅卷系统', category: '软件系统', price: 25000, description: '基于 AI 的自动阅卷与数据分析管理后台，提升教务效率。' },
];

export const MOCK_CHANNELS: Channel[] = [
  { id: 'c1', name: '北方科教集团', level: ChannelLevel.LEVEL_1, contactPerson: '张三', phone: '13800138000', region: '华北区', performance: 1200000 },
  { id: 'c2', name: '未来教育科技', level: ChannelLevel.LEVEL_1, contactPerson: '李四', phone: '13900139000', region: '华南区', performance: 850000 },
  { id: 'c3', name: '城市编程学院', level: ChannelLevel.LEVEL_2, parentId: 'c1', contactPerson: '王五', phone: '13700137000', region: '北京市', performance: 300000 },
];

const today = new Date();
const nextMonth = new Date(today);
nextMonth.setMonth(today.getMonth() + 1);
const pastMonth = new Date(today);
pastMonth.setMonth(today.getMonth() - 1);
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

export const MOCK_CUSTOMERS: Customer[] = [
  { 
    id: 'cust1', name: '北京第四中学', type: 'K12普教', status: CustomerStatus.PROTECTED, 
    channelId: 'c3', productsInterested: ['p1', 'p2'], 
    protectionStartDate: pastMonth.toISOString().split('T')[0], 
    protectionExpiryDate: nextMonth.toISOString().split('T')[0], 
    lastContactDate: '2023-10-15', notes: '校长对机器人实验室非常感兴趣，预算已获批。',
    timeline: [
      { id: 't1', date: '2023-09-01', title: '客户报备', type: 'SYSTEM', details: '由 城市编程学院 报备' },
      { id: 't2', date: '2023-09-15', title: '初步沟通', type: 'USER', details: '电话沟通，确认有预算' },
      { id: 't3', date: '2023-10-15', title: '产品演示', type: 'USER', details: '现场演示AI机械臂，反馈良好' }
    ],
    reminders: [
      { id: 'r1', date: tomorrow.toISOString().split('T')[0], content: '发送详细报价单', isCompleted: false },
      { id: 'r2', date: nextMonth.toISOString().split('T')[0], content: '跟进合同审批进度', isCompleted: false }
    ]
  },
  { 
    id: 'cust2', name: '上海职业技术学院', type: '职业院校', status: CustomerStatus.PUBLIC_POOL, 
    productsInterested: ['p3'], 
    lastContactDate: '2023-08-01', notes: '原联系人离职，目前处于失联状态，需重新建立关系。',
    timeline: [
        { id: 't4', date: '2023-01-10', title: '客户报备', type: 'SYSTEM', details: '由 直销团队 报备' },
        { id: 't5', date: '2023-08-01', title: '放弃跟进', type: 'USER', details: '多次联系未果，释放至公海' },
        { id: 't6', date: '2023-08-02', title: '进入公海', type: 'SYSTEM', details: '保护期结束自动释放' }
    ],
    reminders: []
  },
  { 
    id: 'cust3', name: '深圳科技大学', type: '高等院校', status: CustomerStatus.SIGNED, 
    channelId: 'c2', productsInterested: ['p1', 'p3'], 
    lastContactDate: '2023-10-20', notes: '合同已签署，等待首批设备进场安装。',
    timeline: [
        { id: 't7', date: '2023-06-01', title: '客户报备', type: 'SYSTEM', details: '由 未来教育科技 报备' },
        { id: 't8', date: '2023-10-20', title: '签约成功', type: 'SYSTEM', details: '合同金额 50万' }
    ],
    reminders: [
        { id: 'r3', date: tomorrow.toISOString().split('T')[0], content: '安排设备进场安装', isCompleted: false }
    ]
  }
];

export const MOCK_BROKERS: Broker[] = [
    {
        id: 'b1', name: '赵六', phone: '13600136000', company: '独立顾问', region: '华东区',
        notes: '在该地区有丰富的高校资源',
        referrals: [
            { id: 'ref1', type: 'CUSTOMER', targetId: 'cust2', targetName: '上海职业技术学院', date: '2023-01-05'}
        ]
    }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', username: 'admin', password: '123', name: '系统管理员', roleId: 'r1' },
  { id: 'u2', username: 'partner', password: '123', name: '北方科教-张三', roleId: 'r2', channelId: 'c1' },
  { id: 'u3', username: 'sales', password: '123', name: '直销经理-王强', roleId: 'r3' },
];

export const MOCK_ROLES: Role[] = [
  { 
    id: 'r1', name: '超级管理员', description: '拥有系统所有权限', isSystem: true,
    permissions: ['VIEW_DASHBOARD', 'MANAGE_CUSTOMERS', 'VIEW_POOL', 'MANAGE_CHANNELS', 'MANAGE_BROKERS', 'MANAGE_PRODUCTS', 'MANAGE_USERS', 'MANAGE_ROLES', 'MANAGE_SYSTEM', 'VIEW_LOGS']
  },
  { 
    id: 'r2', name: '渠道合作伙伴', description: '仅能查看自己的客户和产品信息', isSystem: true,
    permissions: ['VIEW_DASHBOARD', 'MANAGE_CUSTOMERS', 'VIEW_POOL', 'MANAGE_PRODUCTS']
  },
  { 
    id: 'r3', name: '直销经理', description: '负责客户开发与跟进', isSystem: true,
    permissions: ['VIEW_DASHBOARD', 'MANAGE_CUSTOMERS', 'VIEW_POOL', 'MANAGE_PRODUCTS', 'MANAGE_CHANNELS', 'MANAGE_BROKERS']
  }
];

export const MOCK_LOGS: OperationLog[] = [
  { id: 'l1', userId: 'u1', userName: '系统管理员', action: '登录', target: '系统', timestamp: new Date().toLocaleString() }
];

export const MOCK_CONFIG: SystemConfig = {
    protectionPeriodDays: 90,
    customerTypes: ['K12普教', '职业院校', '高等院校', '校外培训机构'],
    productCategories: ['硬件设备', '课程教材', '软件系统', '师资培训'],
    regions: ['全国', '华东区', '华北区', '华南区', '华中区', '西部大区'],
    systemLogo: '' // Default to empty, will fallback to icon
};
