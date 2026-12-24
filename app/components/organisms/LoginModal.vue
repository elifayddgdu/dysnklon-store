<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { storeToRefs } from 'pinia'

const ui = useUiStore()
const { loginModal } = storeToRefs(ui)
</script>

<template>
  <AppModal :open="loginModal.open" title="Giriş yap" size="sm" @close="ui.closeLogin()">
    <p v-if="loginModal.reason" class="login-modal__reason">{{ loginModal.reason }}</p>
    <LoginForm @success="ui.closeLogin()" />
  </AppModal>
</template>

<style scoped>
.login-modal__reason { margin-bottom: 20px; padding: 12px 14px; background: var(--c-blue-soft); color: var(--c-blue); font-size: var(--fs-small); }
</style>
