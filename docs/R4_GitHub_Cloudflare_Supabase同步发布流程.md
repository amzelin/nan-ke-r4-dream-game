# R4 GitHub / Cloudflare / Supabase 同步发布流程

## 1. 目标

确保本地测试、GitHub、Cloudflare preview/production、Supabase 数据记录使用同一套可追溯版本，避免以后出现“线上生成质量和本地测试不一致却无法定位”的问题。

## 2. 唯一源码真相

R4 线上生成必须以 Git commit 为唯一源码真相：

```text
本地测试通过
-> git commit
-> push 到 GitHub
-> Cloudflare 从 GitHub commit 构建
-> Supabase 记录该 commit 生成的 dream/job
```

不允许：

- 手动复制一份 R4 generator 到 Cloudflare。
- 在 Cloudflare 维护另一份 prompt。
- 在 runner 中维护另一份 validation。
- 运行时让 Cloudflare 自己 `git pull`。
- 用口头约定判断线上是否最新。

## 3. 发布顺序

### 3.1 本地验证

在本地 worktree 完成代码调整后，至少验证：

```text
npm exec --yes pnpm@10.33.2 -- --filter @dream/r4-web build
node experiments\pixel-dream-runtime-r4\tests\smoke.mjs
node experiments\pixel-dream-runtime-r4\tests\system-contract.mjs
```

涉及 R4 生成器时，还要跑一条真实或隔离样本，确认质量没有明显退化。

### 3.2 GitHub 同步

验证通过后：

```text
git commit
git push origin <branch>
```

这个 commit 之后就是 Cloudflare 和本地 runner 的共同版本基线。

### 3.3 Cloudflare 同步

Cloudflare Pages / Worker 应绑定 GitHub 分支或指定 commit 部署。

部署后必须确认：

- `/api/health` 显示的 commit 与 GitHub 最新目标 commit 一致。
- Cloudflare preview 页面来自该 commit。
- server-only secrets 只在 Cloudflare 控制台配置，不写入代码。

### 3.4 Supabase 同步

Supabase 只保存数据和 schema，不保存源码。

如果本次有 migration：

- 先在 Supabase 执行 migration。
- 再部署依赖该 schema 的 Cloudflare 代码。
- 失败时不要让旧前台写入新字段。

如果本次没有 migration：

- 不需要动 Supabase schema。
- 只通过 dream/job 记录里的版本元数据追踪生成来源。

## 4. 必须记录的版本元数据

每次 DreamBrief 和 R4 game job 至少记录：

```text
app_commit
cloudflare_commit
generator_commit
generator_file_hash
provider_path
model
api_mode
normalized_dream_hash
prompt_hash
```

说明：

- `app_commit`：当前应用部署 commit。
- `cloudflare_commit`：Cloudflare Pages 提供的 commit，如果有。
- `generator_commit`：R4 generator 所在 Git commit。
- `generator_file_hash`：关键 generator 文件内容 hash。
- `provider_path`：如 `https://right.codes/codex/v1`。
- `model`：如 `gpt-5.5`。
- `api_mode`：如 `responses`。
- `normalized_dream_hash`：进入 R4 的文本 hash。
- `prompt_hash`：实际发给 R4 LLM 的 prompt hash。当前 CLI 可从生成目录的 `prompt.txt` 读取后记录。

不要记录：

- API key。
- service role key。
- 用户 token。
- 完整 Authorization header。

## 5. Health 检查

`/api/health` 应返回：

```json
{
  "ok": true,
  "checks": {
    "supabaseUrl": true,
    "supabasePublishableKey": true
  },
  "version": {
    "commit": "...",
    "branch": "...",
    "source": "cloudflare|env|unknown"
  }
}
```

用途：

- 用户或部署窗口可以直接确认线上是否拿到最新 commit。
- 主窗口可以避免继续在旧 preview 上测试。
- 后续排查质量时，可以先确认代码版本。

## 6. Runner 一致性

本地 runner 和未来 Cloudflare-native runner 必须来自同一个 Git commit。

当前阶段：

```text
Cloudflare Pages preview 提交 dream
本地 runner 使用同一分支/commit 处理 queued dream
Supabase job 记录 generator_commit / generator_file_hash
```

未来阶段：

```text
Cloudflare Queue runner 从同一个 GitHub commit 构建
Queue runner 调用同一个 R4 generation core
Supabase job 继续记录 generator_commit / generator_file_hash
```

## 7. 验收标准

一次同步发布只有在下面都满足时才算完成：

- 本地目标分支干净。
- GitHub 远端包含目标 commit。
- Cloudflare preview 的 `/api/health.version.commit` 等于目标 commit。
- `POST /api/dreams` 写入的 `input_json.appVersion.commit` 等于目标 commit。
- R4 runner 写入的 `dream_jobs.output_json.version.generatorCommit` 等于目标 commit。
- ready dream 可在 Cloudflare preview 播放。

如果任意一项不一致，先停止质量判断，优先修正版本同步。

## 8. 当前建议

在继续 Cloudflare-native runner 之前，先完成版本元数据护栏：

```text
/api/health 返回部署 commit
POST /api/dreams 写入 appVersion
R4 runner 写入 generatorCommit / generatorFileHash / promptHash
```

这样即使 runner 仍在本地执行，也能确认它和 Cloudflare preview 是否来自同一 GitHub 版本。
