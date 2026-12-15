<script lang="ts">
import { login } from '../api/hotel'

export default {
  data() {
    return {
      loginValue: '',
      password: '',
      loading: false,
      error: '',
    }
  },
  methods: {
    async submitLogin() {
      this.error = ''
      this.loading = true
      try {
        await login(this.loginValue, this.password)
        this.$router.push('/manage')
      } catch (e: any) {
        this.error = e?.message || 'Ошибка входа'
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<template>
  <div class="d-flex justify-content-center mt-5">
    <section class="p-5 border bg-light col-3">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Вход</h2>
      </div>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form class="rounded-3" @submit.prevent="submitLogin">
        <div class="mb-3">
          <label>Логин</label>
          <input v-model="loginValue" type="text" class="form-control" placeholder="Логин" required>
        </div>
        <div class="mb-3">
          <label>Пароль</label>
          <input v-model="password" type="password" class="form-control" placeholder="Пароль" required>
        </div>
        <button type="submit" class="btn btn-success" :disabled="loading">
          {{ loading ? 'Вход...' : 'Войти' }}
        </button>
      </form>
    </section>
  </div>
</template>
