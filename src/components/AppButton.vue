<script setup lang="ts">
// src/components/AppButton.vue
// Shared button primitive. Used by AppHeader in Phase 2; reused by any confirm
// dialog / CTA introduced in Phases 3–5. Styling tokens come from _tokens.scss
// via Vite additionalData — do NOT @use tokens here (Pitfall 9).

interface Props {
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  type?: 'button' | 'submit';
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  disabled: false,
  type: 'button',
});

defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();
</script>

<template>
  <button
    :type="props.type"
    :disabled="props.disabled"
    :aria-disabled="props.disabled ? 'true' : 'false'"
    :class="['app-button', `app-button--${props.variant}`]"
    @click="(event) => $emit('click', event)"
  >
    <slot />
  </button>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via vite additionalData (_tokens.scss).
// Anti-Patterns enforced: no raw hex/px (#1), no specificity overrides (#2),
// no focus-removal without replacement (#4) — see UI-SPEC §Anti-Patterns.

.app-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: $button-height-md;
  padding: 0 $space-4;
  border: none;
  border-radius: $radius-md;
  font-family: inherit;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  letter-spacing: 0;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color $transition-fast,
    border-color $transition-fast,
    box-shadow $transition-fast;

  @include respect-reduced-motion;

  &:focus-visible {
    outline: 3px solid $color-accent-ring;
    outline-offset: 2px;
  }

  &:disabled,
  &[aria-disabled='true'] {
    cursor: not-allowed;
    background: $color-disabled-bg;
    color: $color-disabled-text;
    border: 1px solid $color-border-strong;
  }
}

.app-button--primary {
  background: $color-accent;
  color: $color-text-inverse;

  &:hover:not(:disabled) {
    background: $color-accent-hover;
  }

  &:active:not(:disabled) {
    background: $color-accent-active;
  }
}

.app-button--secondary {
  background: transparent;
  color: $color-text;
  border: 1px solid $color-border;

  &:hover:not(:disabled) {
    background: $color-hover-overlay;
  }

  &:active:not(:disabled) {
    background: $color-hover-overlay;
  }
}
</style>
