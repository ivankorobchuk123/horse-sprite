import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import AppButton from '@/components/AppButton.vue';

describe('AppButton contract', () => {
  it('renders default slot content inside a <button>', () => {
    const wrapper = mount(AppButton, { slots: { default: 'Generate Program' } });
    expect(wrapper.element.tagName).toBe('BUTTON');
    expect(wrapper.text()).toBe('Generate Program');
  });

  it('defaults to variant="primary" → app-button--primary class', () => {
    const wrapper = mount(AppButton, { slots: { default: 'X' } });
    expect(wrapper.classes()).toContain('app-button');
    expect(wrapper.classes()).toContain('app-button--primary');
  });

  it('renders variant="secondary" → app-button--secondary class', () => {
    const wrapper = mount(AppButton, {
      props: { variant: 'secondary' },
      slots: { default: 'X' },
    });
    expect(wrapper.classes()).toContain('app-button--secondary');
  });

  it('mirrors disabled prop onto both DOM disabled attribute and aria-disabled="true"', () => {
    const wrapper = mount(AppButton, {
      props: { disabled: true },
      slots: { default: 'X' },
    });
    expect(wrapper.attributes('disabled')).toBeDefined();
    expect(wrapper.attributes('aria-disabled')).toBe('true');
  });

  it('emits aria-disabled="false" when not disabled (string literal, not omitted)', () => {
    const wrapper = mount(AppButton, { slots: { default: 'X' } });
    expect(wrapper.attributes('disabled')).toBeUndefined();
    expect(wrapper.attributes('aria-disabled')).toBe('false');
  });

  it('defaults type to "button" (prevents accidental form submission)', () => {
    const wrapper = mount(AppButton, { slots: { default: 'X' } });
    expect(wrapper.attributes('type')).toBe('button');
  });

  it('emits "click" with the MouseEvent payload when clicked', async () => {
    const wrapper = mount(AppButton, { slots: { default: 'X' } });
    await wrapper.trigger('click');
    const events = wrapper.emitted('click');
    expect(events).toBeTruthy();
    expect(events!.length).toBe(1);
    expect(events![0][0]).toBeInstanceOf(MouseEvent);
  });
});
