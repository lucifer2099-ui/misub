/**
 * 回归测试（fork 定制）：上游同步只能手动合并，不能自动覆盖。
 *
 * 本 fork 有自定义提交（mieru 解析、组合订阅嵌套、包含/剔除规则等），
 * 因此：
 * - 上游的 fork-sync.yml（每日定时同步）不引入，避免自动合并在无人值守时
 *   把冲突或上游行为变化直接推上 main 并触发 Cloudflare Pages 部署；
 * - 只保留 sync-upstream.yml：仅 workflow_dispatch 手动触发，
 *   以 git merge 合并上游，冲突时任务失败、不会覆盖自定义提交。
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const workflow = readFileSync(resolve(rootDir, '.github/workflows/sync-upstream.yml'), 'utf8');

describe('fork sync workflow (custom)', () => {
    it('不引入上游每日定时同步工作流 fork-sync.yml', () => {
        expect(existsSync(resolve(rootDir, '.github/workflows/fork-sync.yml'))).toBe(false);
    });

    it('sync-upstream 只能手动触发，没有定时调度', () => {
        expect(workflow).toContain('workflow_dispatch');
        expect(workflow).not.toContain('schedule:');
        expect(workflow).not.toContain('cron:');
    });

    it('以合并上游的方式同步，而不是重置分支', () => {
        expect(workflow).toContain('git merge upstream/main --no-edit');
        expect(workflow).not.toContain('git reset --hard');
    });

    it('绝不强制推送', () => {
        expect(workflow).not.toMatch(/push[^\n]*--force/);
        expect(workflow).not.toContain('force-with-lease');
    });
});
