import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import ProfileCard from '../../src/components/profiles/ProfileCard.vue';
import { createI18n } from '../../src/i18n/index.js';

const mountCard = (profile) =>
    mount(ProfileCard, {
        props: { profile },
        global: { plugins: [createI18n({ initialLocale: 'zh-CN' })], stubs: { Switch: true } },
    });

describe('ProfileCard node count', () => {
    it('shows processed preview node count, not manual node count', () => {
        const wrapper = mountCard({
            id: 'p1',
            name: '网际快车 1 倍',
            enabled: true,
            subscriptions: ['sub-1'],
            manualNodes: [],
            nodeCount: 23,
        });
        expect(wrapper.text()).toContain('1 个订阅，23 个节点');
    });

    it('shows — when count unknown instead of fake 0', () => {
        const wrapper = mountCard({
            id: 'p2',
            name: 'henet',
            enabled: true,
            subscriptions: ['a', 'b'],
            manualNodes: [],
            nodeCount: null,
        });
        expect(wrapper.text()).toContain('2 个订阅，— 个节点');
        expect(wrapper.text()).not.toContain('0 个节点');
    });
});
