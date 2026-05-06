import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import AppHeader from '@/components/AppHeader.vue';
import AppButton from '@/components/AppButton.vue';

describe('AppHeader contract', () => {
  it('renders a <header> with the "Horse Racing" h1 title', () => {
    const wrapper = mount(AppHeader);
    expect(wrapper.element.tagName).toBe('HEADER');
    const h1 = wrapper.find('h1');
    expect(h1.exists()).toBe(true);
    expect(h1.text()).toBe('Horse Racing');
  });

  it('renders exactly two AppButton[variant=primary] children: Generate Program then Start', () => {
    const wrapper = mount(AppHeader);
    const buttons = wrapper.findAllComponents(AppButton);
    expect(buttons.length).toBe(2);
    expect(buttons[0].props('variant')).toBe('primary');
    expect(buttons[1].props('variant')).toBe('primary');
    expect(buttons[0].text()).toBe('Generate Program');
    expect(buttons[1].text()).toBe('Start');
  });

  it('emits "generate" when the first (Generate Program) button is clicked', async () => {
    const wrapper = mount(AppHeader);
    const buttons = wrapper.findAllComponents(AppButton);
    await buttons[0].trigger('click');
    expect(wrapper.emitted('generate')).toBeTruthy();
    expect(wrapper.emitted('generate')!.length).toBe(1);
    expect(wrapper.emitted('toggle-race')).toBeFalsy();
  });

  it('emits "toggle-race" when the second (Start) button is clicked', async () => {
    const wrapper = mount(AppHeader);
    const buttons = wrapper.findAllComponents(AppButton);
    await buttons[1].trigger('click');
    expect(wrapper.emitted('toggle-race')).toBeTruthy();
    expect(wrapper.emitted('toggle-race')!.length).toBe(1);
    expect(wrapper.emitted('generate')).toBeFalsy();
  });

  it('renders both buttons enabled (Phase 2 inert-but-enabled per UI-SPEC)', () => {
    const wrapper = mount(AppHeader);
    const buttons = wrapper.findAllComponents(AppButton);
    expect(buttons[0].attributes('disabled')).toBeUndefined();
    expect(buttons[1].attributes('disabled')).toBeUndefined();
    expect(buttons[0].attributes('aria-disabled')).toBe('false');
    expect(buttons[1].attributes('aria-disabled')).toBe('false');
  });
});

describe('AppHeader — Phase 4 FSM-driven props (raceLabel, raceDisabled, generateDisabled)', () => {
  it('default props preserve Phase 2/3 behaviour (label "Start", both buttons enabled)', () => {
    // Mount with NO props passed — exercises the withDefaults path.
    const wrapper = mount(AppHeader);
    const buttons = wrapper.findAllComponents(AppButton);
    expect(buttons).toHaveLength(2);
    expect(buttons[0].text()).toBe('Generate Program');
    expect(buttons[1].text()).toBe('Start');
    expect(buttons[0].props('disabled')).toBe(false);
    expect(buttons[1].props('disabled')).toBe(false);
  });

  it('raceLabel="Pause" sets the second button slot text to "Pause"', () => {
    const wrapper = mount(AppHeader, { props: { raceLabel: 'Pause' } });
    expect(wrapper.findAllComponents(AppButton)[1].text()).toBe('Pause');
  });

  it('raceLabel="Resume" sets the second button slot text to "Resume"', () => {
    const wrapper = mount(AppHeader, { props: { raceLabel: 'Resume' } });
    expect(wrapper.findAllComponents(AppButton)[1].text()).toBe('Resume');
  });

  it('raceDisabled=true mirrors to the second button :disabled and aria-disabled', () => {
    const wrapper = mount(AppHeader, { props: { raceDisabled: true } });
    const second = wrapper.findAllComponents(AppButton)[1];
    expect(second.props('disabled')).toBe(true);
    expect(second.find('button').attributes('aria-disabled')).toBe('true');
  });

  it('generateDisabled=true mirrors to the first (Generate Program) button :disabled and aria-disabled', () => {
    const wrapper = mount(AppHeader, { props: { generateDisabled: true } });
    const first = wrapper.findAllComponents(AppButton)[0];
    expect(first.props('disabled')).toBe(true);
    expect(first.find('button').attributes('aria-disabled')).toBe('true');
  });

  it('all 3 props can be combined: generateDisabled + raceDisabled + raceLabel="Pause"', () => {
    const wrapper = mount(AppHeader, {
      props: { generateDisabled: true, raceDisabled: false, raceLabel: 'Pause' },
    });
    const buttons = wrapper.findAllComponents(AppButton);
    expect(buttons[0].props('disabled')).toBe(true);
    expect(buttons[1].props('disabled')).toBe(false);
    expect(buttons[1].text()).toBe('Pause');
  });
});
