
import { GoogleGenAI, Type } from "@google/genai";
import { Customer, Product, Channel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Model configuration
const MODEL_NAME = "gemini-2.5-flash";

export const generateFollowUpEmail = async (
  customer: Customer,
  products: Product[],
  tone: string = "professional"
): Promise<string> => {
  const interestedProducts = products.filter((p) =>
    customer.productsInterested.includes(p.id)
  );
  
  const productNames = interestedProducts.map((p) => p.name).join(", ");
  
  const prompt = `
    请为客户 "${customer.name}" 的负责人起草一封跟进邮件。
    他们感兴趣的产品: ${productNames}。
    上次互动时间: ${customer.lastContactDate}。
    背景备注: ${customer.notes}。
    语气: ${tone === 'professional' ? '专业严谨' : '亲切热情'}。
    目标: 预约产品演示会议。
    要求: 请用中文撰写，内容精炼且具有说服力，符合中国教育行业的商务礼仪。邮件不需要标题，直接写正文。
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "生成邮件失败。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "连接 AI 服务出错。";
  }
};

export const analyzeChannelPerformance = async (
  channels: Channel[],
  customers: Customer[]
): Promise<string> => {
  // Prepare data summary for AI
  const dataContext = channels.map(c => {
    const channelCustomers = customers.filter(cust => cust.channelId === c.id);
    const signedCount = channelCustomers.filter(cust => cust.status === 'SIGNED').length;
    const protectedCount = channelCustomers.filter(cust => cust.status === 'PROTECTED').length;
    return `渠道: ${c.name} (${c.level}), 区域: ${c.region}, 总业绩: ${c.performance}, 已成交客户数: ${signedCount}, 跟进中客户数: ${protectedCount}`;
  }).join('\n');

  const prompt = `
    请分析以下一家AI教育科技公司的渠道合作伙伴业绩数据。
    1. 找出表现最好的渠道。
    2. 针对表现不佳的渠道，结合教育信息化行业的特点，提出一条具体的改进策略。
    
    数据:
    ${dataContext}

    要求：请用中文直接给出分析结果和建议，条理清晰。
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "无法进行分析。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "分析服务暂时不可用。";
  }
};

export const suggestProtectionStrategy = async (customer: Customer): Promise<string> => {
    const prompt = `
        客户名称: "${customer.name}"
        当前状态: "${customer.status}"
        保护期截止日期: ${customer.protectionExpiryDate}
        销售备注: "${customer.notes}"
        
        请根据B2B教育行业销售逻辑，提出策略建议：
        我们应该 "延长保护期"、"加急促单" 还是 "让其释放至公海"？
        
        要求：请用中文回答，并给出两句简短的理由，解释为什么这是当前最佳的行动方案。
    `;

    try {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
        });
        return response.text || "暂无建议。";
      } catch (error) {
        console.error("Gemini API Error:", error);
        return "获取建议失败。";
      }
}
