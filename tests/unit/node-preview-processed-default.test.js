import { describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import NodePreviewModal from '../../src/components/modals/NodePreview/NodePreviewModal.vue';
import { createI18n } from '../../src/i18n/index.js';
import { api } from '../../src/lib/http.js';

vi.mock('../../src/lib/http.js', () => ({
    APIError: class APIError extends Error {},
    api: {
        post: vi.fn(async () => ({
            success: true,
            nodes: [],
            stats: { protocols: {}, regions: {} },
        })),
    },
}));

vi.mock('../../src/stores/toast.js', () => ({
    useToastStore: () => ({ showToast: vi.fn() }),
}));

describe('NodePreviewModal processed view default', () => {
    it('defaults to processed nodes on first open and after reopen', async () => {
        const pinia = createPinia();
        setActivePinia(pinia);
        api.post.mockClear();

        const wrapper = mount(NodePreviewModal, {
            props: { show: true, profileId: 'profile-1', profileName: 'FlySb' },
            global: {
                plugins: [pinia, createI18n({ initialLocale: 'zh-CN' })],
                stubs: {
                    Teleport: true,
                    NodeFilters: true,
                    NodeList: true,
                    NodeCard: true,
                    NodePagination: true,
                },
            },
        });
        await flushPromises();
        expect(api.post.mock.calls.at(-1)[1]).toMatchObject({ applyTransform: true });

        await wrapper.setProps({ show: false });
        await flushPromises();
        await wrapper.setProps({ show: true });
        await flushPromises();

        // 回归：resetState 曾把 showProcessed 置 false，重开预览默认看原始全量，
        // 用户误判过滤未生效。重开后必须仍请求处理后节点。
        expect(api.post.mock.calls.at(-1)[1]).toMatchObject({ applyTransform: true });
    });
});
