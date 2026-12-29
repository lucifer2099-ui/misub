import { describe, it, expect } from 'vitest';
import yaml from 'js-yaml';
import { getBuiltinTemplate } from '../../functions/modules/subscription/builtin-template-registry.js';
import { renderClashFromIniTemplate } from '../../functions/modules/subscription/template-pipeline.js';
import { DNS_PROXY_GROUP } from '../../functions/modules/subscription/safe-dns.js';

const NODE = 'ss://YWVzLTEyOC1nY206cGFzcw@hk.example.com:8388#香港01';

function render(nodeList) {
    const template = getBuiltinTemplate('clash_misub_minimal');
    return yaml.load(
        renderClashFromIniTemplate(template.content, { nodeList, ruleLevel: 'std' })
    );
}

describe('Clash 模板渲染空组兜底', () => {
    it('没有任何可用节点时，DNS 出口组保留为拒绝，所有组 proxies 非空', () => {
        const cfg = render('');

        // mihomo 校验：每个组必须有 use 或非空 proxies，空组会让整份配置导入失败
        for (const group of cfg['proxy-groups']) {
            expect(
                group.proxies?.length > 0 || group.use?.length > 0,
                `${group.name} proxies 应非空`
            ).toBe(true);
        }
        expect(cfg['proxy-groups'].find((g) => g.name === DNS_PROXY_GROUP)).toMatchObject({
            type: 'url-test',
            proxies: ['REJECT'],
        });
        // DNS nameserver 的 #组名后缀仍指向存在的组，不悬空
        expect(cfg.dns.nameserver).toContain(`https://8.8.8.8/dns-query#${DNS_PROXY_GROUP}`);
    });

    it('有节点时 DNS 出口组填充真实节点，不走兜底', () => {
        const cfg = render(NODE);

        const dnsGroup = cfg['proxy-groups'].find((g) => g.name === DNS_PROXY_GROUP);
        expect(dnsGroup.proxies.length).toBeGreaterThan(0);
        expect(dnsGroup.proxies).not.toContain('REJECT');
        for (const group of cfg['proxy-groups']) {
            expect(group.proxies?.length > 0, `${group.name} proxies 应非空`).toBe(true);
        }
    });
});
