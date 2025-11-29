import { z } from "zod"

export const UserRoleEnum = z.enum(["BUYER", "SUPPLIER"])

export const RegisterSchema = z.object({
  phone: z.string().min(11, "请输入有效的手机号"),
  email: z.union([z.string().email("请输入有效的邮箱"), z.literal(""), z.null(), z.undefined()]).optional(),
  password: z.string().min(6, "密码至少需要6位"),
  role: UserRoleEnum,
  companyName: z.string().min(2, "请输入公司名称"),
  contactName: z.string().min(2, "请输入联系人姓名"),
  jobTitle: z.string().optional(),
  address: z.string().optional(), // Added address field
})

export const LoginSchema = z.object({
  identifier: z.string().min(1, "请输入手机号或邮箱"),
  password: z.string().min(1, "请输入密码"),
})

export type RegisterInput = z.infer<typeof RegisterSchema>
export type LoginInput = z.infer<typeof LoginSchema>

// Product Types
export const ProductTypeEnum = z.enum([
  "CORN",
  "SOYBEAN_MEAL",
  "FLOUR",
  "DDGS",
  "CHICKEN_OIL",
  "SOYBEAN_OIL",
  "SUNFLOWER_OIL",
  "LARD",
  "DUCK_OIL",
  "OTHER",
])

export const PriceModeEnum = z.enum(["FIXED", "BASIS"])

// Base Schema for Supply/Demand
const BaseProductSchema = z.object({
  productType: ProductTypeEnum,
  productName: z.string().optional(), // Required if OTHER
  quantity: z.coerce.number().positive("数量必须大于0"),
  priceMode: PriceModeEnum,
  price: z.coerce.number().optional(), // Fixed price or Estimated
  basis: z.coerce.number().optional(), // Basis
  
  // Location
  location: z.string().min(2, "请输入详细地址"),
  
  // Validity
  validUntil: z.string(), // ISO Date string

  // General Options
  invoiceType: z.string().optional(),
  deliveryMethod: z.string().optional(),
})

// Corn Specs
export const CornSpecsSchema = z.object({
  moisture: z.string().optional(), // Updated to string for selection
  vomitoxin: z.string().optional(), // Updated to string for selection
  bulkDensity: z.string().optional(), // Updated to string for selection
  mildew: z.coerce.number().max(100, "霉变不能超过100%").optional(), // Keep as optional number if needed, or could be removed if not requested
})

// Soybean Meal Specs
export const SoybeanMealSpecsSchema = z.object({
  protein: z.enum(["43%", "45%"]),
  brand: z.string(),
  packaging: z.enum(["BULK", "BAG"]),
})

// Combined Create Schema
export const CreateSupplySchema = BaseProductSchema.extend({
  specs: z.record(z.any()), // Validated manually based on productType
  deliveryDateStart: z.string().optional(),
  deliveryDateEnd: z.string().optional(),
})

export const CreateDemandSchema = BaseProductSchema.extend({
  specs: z.record(z.any()),
  deliveryDateStart: z.string().optional(),
  deliveryDateEnd: z.string().optional(),
})

export type CreateSupplyInput = z.infer<typeof CreateSupplySchema>
export type CreateDemandInput = z.infer<typeof CreateDemandSchema>
