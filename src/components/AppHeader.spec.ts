import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AppHeader from '@/components/AppHeader.vue'
import AppButton from '@/components/AppButton.vue'

describe('AppHeader contract', () => {
  it('renders a <header> with the "Horse Racing" h1 title', () => {
    const wrapper = mount(AppHeader)
    expect(wrapper.element.tagName).toBe('HEADER')
    const h1 = wrapper.find('h1')
    expect(h1.exists()).toBe(true)
    expect(h1.text()).toBe('Horse Racing')
  })

  it('renders exactly two AppButton[variant=primary] children: Generate Program then Start', () => {
    const wrapper = mount(AppHeader)
    const buttons = wrapper.findAllComponents(AppButton)
    expect(buttons.length).toBe(2)
    expect(buttons[0].props('variant')).toBe('primary')
    expect(buttons[1].props('variant')).toBe('primary')
    expect(buttons[0].text()).toBe('Generate Program')
    expect(buttons[1].text()).toBe('Start')
  })

  it('emits "generate" when the first (Generate Program) button is clicked', async () => {
    const wrapper = mount(AppHeader)
    const buttons = wrapper.findAllComponents(AppButton)
    await buttons[0].trigger('click')
    expect(wrapper.emitted('generate')).toBeTruthy()
    expect(wrapper.emitted('generate')!.length).toBe(1)
    expect(wrapper.emitted('toggle-race')).toBeFalsy()
  })

  it('emits "toggle-race" when the second (Start) button is clicked', async () => {
    const wrapper = mount(AppHeader)
    const buttons = wrapper.findAllComponents(AppButton)
    await buttons[1].trigger('click')
    expect(wrapper.emitted('toggle-race')).toBeTruthy()
    expect(wrapper.emitted('toggle-race')!.length).toBe(1)
    expect(wrapper.emitted('generate')).toBeFalsy()
  })

  it('renders both buttons enabled (Phase 2 inert-but-enabled per UI-SPEC)', () => {
    const wrapper = mount(AppHeader)
    const buttons = wrapper.findAllComponents(AppButton)
    expect(buttons[0].attributes('disabled')).toBeUndefined()
    expect(buttons[1].attributes('disabled')).toBeUndefined()
    expect(buttons[0].attributes('aria-disabled')).toBe('false')
    expect(buttons[1].attributes('aria-disabled')).toBe('false')
  })
})
