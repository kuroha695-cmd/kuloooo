# FU DIYU TEXTILE · 富蒂宇纺织

中英文针织面料目录、实拍图、采购询盘和客户跟进。产品参数维护在 public/index.html 的 products 数组中，修改时同步更新头部的 JSON-LD。实拍图仅对应 9958、9960、9961。其余面料待补图，轻奢棉麻单面布的第二种纤维待核实。

## 本地体验
使用 Node.js 24，在仓库目录运行 node server.js。打开 http://127.0.0.1:4173/ 。管理页为 /admin.html，首次启动自动生成 .local/admin.txt 管理密钥。数据保存在 .local/data.sqlite，仅本机可用。请单独备份数据库，不要提交 .local 目录。直接打开 HTML 仅供浏览。

## 正式部署
1. 在独立 Supabase 项目中运行 schema.sql。表启用 RLS，浏览器不直接接触服务端密钥。
2. 在 Cloudflare Pages 连接本仓库 main 分支，根目录使用仓库根，构建命令留空，输出目录 public。functions/api/leads.js 负责处理询盘。
3. 在生产环境设置 SUPABASE_URL（不带末尾斜杠）、SUPABASE_SERVICE_ROLE_KEY 和 ADMIN_TOKEN（独立随机长密钥），后两项使用加密 Secret。预览环境不要连接生产数据库。重新部署。
4. 给 /api/leads 的 POST 请求配置限流，保护 /admin.html，设置域名和 HTTPS。用测试询盘验证提交及后台跟进。记录按时间倒序显示，云端结果受项目单次查询上限约束。
5. 在 Google Search Console 和 Bing Webmaster Tools 验证域名并提交首页。收录由搜索引擎决定。

静态托管无法单独运行询盘接口。上线前请核实产品及对外联系信息，补充适用的隐私说明和数据保留期限。当前需登录后台查看新询盘，无自动邮件或 AI 报价。
