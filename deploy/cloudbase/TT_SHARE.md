# 小程序分享快照

小程序当前默认连接 ECS 自托管 PostgREST。迁移文件放在仓库现有的 SQL 目录，应用目标以小程序的实际 REST 档位为准。

## 接入与验证

1. 在测试数据库核对已有的 `public.auth_ok()`、`public.auth_sid()` 和 PostgREST 的 `anon` 角色。
2. 用迁移身份在一个事务内执行 [2026-11-29_tt_share.sql](2026-11-29_tt_share.sql)。脚本建立私有快照表和四个 RPC，并通知 PostgREST 刷新 schema。
3. 使用两个测试班级身份验证 `tt_share_create(p_snapshot)`、`tt_share_get(p_id)`、`result_share_create(p_snapshot)` 和 `result_share_get(p_id)`。在创建者变更个人课表后，接收者仍须读取原始快照。验证无 token、无效 token、随机 ID 和过期 ID 的响应。
4. 真机验证群聊和好友入口、朋友圈缩略图与打开路径、系统相册取消和权限拒绝。生产迁移、体验包上传与正式发布按各自发布流程执行。

Node 本地验证使用临时安装的 `@electric-sql/pglite`。执行 `node deploy/tests/tt_share_sql_test.cjs`。可通过 `PGLITE_MODULE` 指定本机模块路径。测试使用虚构课程和 9999 段身份，并在本地运行真实 SQL。

## 访问规则

- 课表与工具结果通过独立 RPC 读写。客户端只在用户打开分享面板或从系统菜单发起分享时提交快照。
- 快照创建须有有效班级 token。接收者需要有效班级 token 和随机 128 位短标识，不要求与发送者同账号。URL 仅携带标识。个人课表快照仅含选中视图中的课程和显示所需字段。
- 快照创建后不可由客户端更新。直接表访问仅由数据库维护者执行。每份最多 90 KB，每个身份每天最多创建 100 份，完全相同的重试复用原记录。
- 记录的读取期限为 30 天。可在维护窗口用 `DELETE FROM public.tt_share_snapshots WHERE expires_at < now() - interval '7 days'` 清理超过过期提示保留期的记录。清理后的旧入口报告内容不存在。
- 历史 `wk`、`tt` 和通知 `gid` 路径继续走原有兼容路径。通知沿用已有班级权限和可见性规则。抽签结果页保留原抽签存证入口。
- 如需回滚客户端，可保留快照表和 RPC 让旧分享继续读取。删除表会永久使已发送快照失效。

