<script setup lang="ts">
type SpinnerSize = 'sm' | 'md' | 'lg'

interface Props {
  size?: SpinnerSize
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md'
})

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3'
}
</script>

<template>
  <div
    :class="[
      'animate-spin rounded-full border-blue-500 border-t-transparent',
      sizeClasses[props.size]
    ]"
    role="status"
    aria-label="Loading"
  />
</template>
