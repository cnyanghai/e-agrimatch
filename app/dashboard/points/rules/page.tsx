import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function PointsRulesPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-xl p-8">
      <div className="text-center mb-10 border-b pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Agrimatch B2B商务互动积分管理办法（试行）</h1>
        <p className="text-sm text-gray-500 mt-2">版本号：V1.1</p>
      </div>

      <div className="space-y-10 text-gray-800">
        
        {/* Chapter 1 */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">第一章 总则</h2>
          <div className="space-y-4 pl-2">
            <div>
              <h3 className="font-semibold text-gray-900">第一条 【制定目的】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                为提升饲料行业供需双方的协作效率，鼓励认证用户在平台内积极开展商务互动、提供有效反馈和参与市场调研，特制定本积分管理办法。旨在通过数字化激励机制，促进供应链的透明化与高效运转。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第二条 【积分定义与名称】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                本管理办法所述积分命名为“采赢分”（Caiying Points）。积分是平台向活跃用户提供的一种数字化权益凭证，仅限于在平台内进行流转、积累与兑换。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第三条 【适用范围】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                本办法适用于所有在 Agrimatch 完成企业认证、并开通“供应商营销账户”或“采购经理个人账户”的平台用户。
              </p>
            </div>
          </div>
        </section>

        {/* Chapter 2 */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">第二章 积分体系与获取</h2>
          <div className="space-y-4 pl-2">
            <div>
              <h3 className="font-semibold text-gray-900">第四条 【积分性质】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                对于供应商而言，采赢分是平台提供的“数字化营销与用户触达服务”的计量单位。供应商通过充值购买积分，以实现对目标采购商的精准激励与有效沟通。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第五条 【充值与汇率】</h3>
              <div className="text-sm mt-1 text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                <p>用户需通过平台进行充值购买积分：</p>
                <ul className="list-decimal list-inside mt-2 space-y-1 font-medium text-gray-700">
                  <li>基础汇率： 用户每充值 100元人民币，即可获得 80 采赢分。</li>
                  <li>起充金额： 单次充值最低为 100元人民币 起。</li>
                  <li>资金性质： 充值款项在平台内部记为“预存数字化营销推广服务费”。</li>
                </ul>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第六条 【发票与税务处理】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                平台不为积分充值服务提供任何形式的增值税或普通发票。 用户在充值前，应自行确认该项支出符合其公司的财务管理规定，并按其公司内部流程进行处理与备案。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第七条 【积分有效期】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                用户充值的采赢分永久有效，不设置任何时间限制。
              </p>
            </div>
          </div>
        </section>

        {/* Chapter 3 */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">第三章 积分流通与发放</h2>
          <div className="space-y-4 pl-2">
            <div>
              <h3 className="font-semibold text-gray-900">第八条 【发放原则】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                采赢分必须基于真实的、可追踪的业务互动场景进行发放，不得无故或以非商务名义进行转账。发放目的须符合平台对“商务互动奖励”的定义。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第九条 【主要发放场景】</h3>
              <p className="text-sm mt-1 text-gray-600 mb-2">积分可通过以下场景向用户发放，系统将自动匹配对应的名义：</p>
              <div className="overflow-hidden border rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-gray-500 w-1/3">发放场景</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-500">说明</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    <tr>
                      <td className="px-4 py-3 font-medium">市场调研津贴</td>
                      <td className="px-4 py-3 text-gray-600">感谢查阅报价、填写需求反馈或参与平台问卷。</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">样品测评补助</td>
                      <td className="px-4 py-3 text-gray-600">补偿采购经理对供应商产品进行试用、检测并提供结果反馈的工时与努力。</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">业务协作奖励</td>
                      <td className="px-4 py-3 text-gray-600">针对双方达成交易、顺利完成合同或长期友好合作进行的奖励。</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第十条 【发放额度与限制】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                为保障业务沟通的灵活性，本平台不对用户发放积分的额度设置任何单日或单笔上限限制。 用户可根据具体业务互动价值自主决定发放额度。
              </p>
            </div>
          </div>
        </section>

        {/* Chapter 4 */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">第四章 积分兑换与权益</h2>
          <div className="space-y-4 pl-2">
            <div>
              <h3 className="font-semibold text-gray-900">第十一条 【积分价值】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                积分在兑换环节遵循刚性兑付原则：1 采赢分 = 1元人民币等值权益。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第十二条 【兑换标的】</h3>
              <ul className="list-disc list-inside mt-1 space-y-1 text-sm text-gray-600">
                <li><span className="font-medium text-gray-800">主流电商电子卡券：</span> 包含京东E卡、大型商超卡等，以电子码形式实时发放。</li>
                <li><span className="font-medium text-gray-800">行业报告与数据：</span> 用于查阅平台独家提供的付费级行业深度分析报告。</li>
                <li><span className="font-medium text-gray-800">其他：</span> 平台不定期上架的实物礼品、办公用品等。</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第十三条 【兑换规则与限制】</h3>
              <div className="text-sm mt-1 text-gray-600 leading-relaxed bg-blue-50 p-4 rounded-lg border border-blue-100">
                <ul className="list-decimal list-inside space-y-2 font-medium text-blue-900">
                  <li>起兑门槛： 账户余额满 50 采赢分 方可发起兑换。</li>
                  <li>兑换上限： 单个账号自然月累计兑换上限为 50,000 采赢分（此为平台风险控制措施，不予调整）。</li>
                  <li>到账时效：
                    <ul className="list-disc list-inside pl-6 mt-1 font-normal text-blue-800">
                      <li>500积分以下（含）：系统自动审核，实时到账。</li>
                      <li>500积分以上：人工合规审核，T+1 工作日到账。</li>
                    </ul>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter 5 */}
        <section className="bg-red-50 p-6 rounded-lg border border-red-100">
          <h2 className="text-xl font-bold text-red-800 mb-4 pb-2 border-b border-red-200">第五章 风控与合规声明（平台安全条款）</h2>
          <div className="space-y-4 pl-2 text-red-900/80">
            <div>
              <h3 className="font-bold text-red-900">第十四条 【非商业贿赂声明】</h3>
              <p className="text-sm mt-1 leading-relaxed">
                本积分体系为平台提供的市场调研激励及业务活跃度奖励，不构成任何形式的商业贿赂、佣金、回扣或非法收益。 平台严禁利用积分进行洗钱或其他非法活动。一经发现，平台有权立即冻结账户并追究法律责任。
              </p>
            </div>
            <div>
              <h3 className="font-bold text-red-900">第十五条 【用户合规义务】</h3>
              <p className="text-sm mt-1 leading-relaxed">
                用户在领取及兑换积分前，应自行确认该行为符合其任职公司的《员工手册》、《商业行为准则》及所有相关的利益冲突申报规定。如因用户违反其公司规定导致的任何劳务纠纷或法律责任，平台不承担任何责任。
              </p>
            </div>
            <div>
              <h3 className="font-bold text-red-900">第十六条 【个人税务申报】</h3>
              <p className="text-sm mt-1 leading-relaxed">
                积分兑换产生的个人所得税（如属于偶然所得或劳务报酬），应由兑换人根据国家税法规定自行申报及承担。平台对于大额兑换（依据国家规定或平台风控标准）将保留代扣代缴个人所得税的权利。
              </p>
            </div>
          </div>
        </section>

        {/* Chapter 6 */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">第六章 附则</h2>
          <div className="space-y-4 pl-2">
            <div>
              <h3 className="font-semibold text-gray-900">第十七条 【规则修订】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                平台有权根据国家法律法规和市场运营情况，修订本管理办法。修订后的版本将在平台公示 7 个自然日后生效。
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">第十八条 【解释权】</h3>
              <p className="text-sm mt-1 text-gray-600 leading-relaxed">
                本管理办法的最终解释权归 Agrimatch 运营方所有。
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}
