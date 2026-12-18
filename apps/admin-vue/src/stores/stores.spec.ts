import { beforeEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { i18n, LOCALE_STORAGE_KEY } from '@/i18n';
import { getMockConfig, resetMockRuntime } from '@/mocks/runtime';
import { MOCK_STORAGE_KEY, useMockStore } from './mock';
import { RECENT_LIMIT, RECENT_STORAGE_KEY, useRecentStore } from './recent';
import { ROLE_STORAGE_KEY, useSessionStore } from './session';
import { SIDEBAR_STORAGE_KEY, THEME_STORAGE_KEY, useUiStore } from './ui';

function freshPinia(): void {
  setActivePinia(createPinia());
}

beforeEach(() => {
  localStorage.clear();
  resetMockRuntime();
  freshPinia();
  i18n.global.locale.value = 'zh-CN';
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.lang = 'zh-CN';
});

describe('ui store', () => {
  it('defaults to dark theme and toggles data-theme with persistence', () => {
    const ui = useUiStore();
    expect(ui.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    ui.toggleTheme();
    expect(ui.theme).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    ui.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('syncs locale with vue-i18n, the document lang attribute, and storage', () => {
    const ui = useUiStore();
    ui.setLocale('en-US');
    expect(i18n.global.locale.value).toBe('en-US');
    expect(document.documentElement.lang).toBe('en-US');
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en-US');

    ui.toggleLocale();
    expect(ui.locale).toBe('zh-CN');
    expect(i18n.global.locale.value).toBe('zh-CN');
  });

  it('persists sidebar collapse and controls overlays', () => {
    const ui = useUiStore();
    expect(ui.sidebarCollapsed).toBe(false);
    ui.toggleSidebar();
    expect(ui.sidebarCollapsed).toBe(true);
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed');
    ui.toggleSidebar();
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('expanded');

    ui.openCommandPalette();
    expect(ui.commandPaletteOpen).toBe(true);
    ui.closeCommandPalette();
    expect(ui.commandPaletteOpen).toBe(false);
    ui.toggleCommandPalette();
    expect(ui.commandPaletteOpen).toBe(true);

    ui.openMockDrawer();
    expect(ui.mockDrawerOpen).toBe(true);
    ui.closeMockDrawer();
    expect(ui.mockDrawerOpen).toBe(false);
  });
});

describe('session store', () => {
  it('defaults to admin and derives permissions from the shared matrix', () => {
    const session = useSessionStore();
    expect(session.role).toBe('admin');
    expect(session.user.name).toBe('Yuhang Zhu');
    expect(session.can('approvals.override')).toBe(true);
    expect(session.canAll(['settings.manage', 'approvals.reject'])).toBe(true);
  });

  it('switches roles, persists the choice, and ignores invalid roles', () => {
    const session = useSessionStore();
    session.setRole('auditor');
    expect(session.role).toBe('auditor');
    expect(session.user.initials).toBe('NL');
    expect(session.can('orders.refund')).toBe(false);
    expect(session.canAll(['orders.view', 'orders.refund'])).toBe(false);
    expect(localStorage.getItem(ROLE_STORAGE_KEY)).toBe('auditor');

    session.setRole('superuser' as never);
    expect(session.role).toBe('auditor');

    freshPinia();
    expect(useSessionStore().role).toBe('auditor');
  });
});

describe('recent store', () => {
  it('remembers items newest-first, deduplicates, and caps the list', () => {
    const recent = useRecentStore();
    for (let index = 1; index <= RECENT_LIMIT + 2; index += 1) {
      recent.remember('route', `page-${index}`, `/page-${index}`, index);
    }
    expect(recent.items).toHaveLength(RECENT_LIMIT);
    expect(recent.items[0]?.refId).toBe(`page-${RECENT_LIMIT + 2}`);

    recent.remember('order', 'ORD-2400001', '/orders?order=ORD-2400001', 100);
    recent.remember('route', `page-${RECENT_LIMIT + 2}`, `/page-${RECENT_LIMIT + 2}`, 101);
    expect(recent.items).toHaveLength(RECENT_LIMIT);
    expect(recent.items[0]?.id).toBe(`route:page-${RECENT_LIMIT + 2}`);
    expect(recent.items.filter((item) => item.id === recent.items[0]?.id)).toHaveLength(1);
  });

  it('persists items and restores them in a new store instance', () => {
    const recent = useRecentStore();
    recent.remember('approval', 'APR-2026-0113', '/approvals/APR-2026-0113', 10);
    expect(localStorage.getItem(RECENT_STORAGE_KEY)).toContain('APR-2026-0113');

    freshPinia();
    const restored = useRecentStore();
    expect(restored.items).toHaveLength(1);
    expect(restored.items[0]?.kind).toBe('approval');

    restored.clear();
    expect(restored.items).toEqual([]);
    expect(localStorage.getItem(RECENT_STORAGE_KEY)).toBe('[]');
  });
});

describe('mock store', () => {
  it('pushes config changes to the runtime and persists them', async () => {
    const mock = useMockStore();
    await nextTick();
    expect(getMockConfig()).toMatchObject({ latencyMs: 350, failureMode: 'off', empty: false });

    mock.setLatency(400);
    mock.setFailureMode('always');
    mock.setEmpty(true);
    await nextTick();

    expect(getMockConfig()).toMatchObject({ latencyMs: 400, failureMode: 'always', empty: true });
    const stored = JSON.parse(localStorage.getItem(MOCK_STORAGE_KEY) ?? '{}') as Record<string, unknown>;
    expect(stored).toMatchObject({ latencyMs: 400, failureMode: 'always', empty: true });
  });

  it('rejects unsupported latency values and restores defaults on reset', async () => {
    const mock = useMockStore();
    mock.setLatency(999);
    expect(mock.latencyMs).toBe(350);

    mock.setLatency(1200);
    mock.setFailureMode('periodic');
    mock.reset();
    await nextTick();
    expect(mock.config).toEqual({ latencyMs: 350, failureMode: 'off', empty: false });
    expect(getMockConfig()).toMatchObject({ latencyMs: 350, failureMode: 'off', empty: false });
  });

  it('hydrates from storage and applies the stored config immediately', async () => {
    localStorage.setItem(
      MOCK_STORAGE_KEY,
      JSON.stringify({ latencyMs: 150, failureMode: 'periodic', empty: true }),
    );
    const mock = useMockStore();
    await nextTick();
    expect(mock.config).toEqual({ latencyMs: 150, failureMode: 'periodic', empty: true });
    expect(getMockConfig()).toMatchObject({ latencyMs: 150, failureMode: 'periodic', empty: true });
  });
});
