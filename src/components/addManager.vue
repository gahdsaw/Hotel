<script lang="ts">
import { createUser, isAuthenticated } from '../api/hotel'

export default {
  data() {
    return {
      surname: '',
      name: '',
      patronymic: '',
      login: '',
      password: '',
      photoFile: null as File | null,
      loading: false,
      error: '',
    }
  },
  mounted() {
    if (!isAuthenticated()) {
      this.$router.push('/login')
    }
  },
  methods: {
    onFileChange(event: Event) {
      const target = event.target as HTMLInputElement
      this.photoFile = target.files && target.files[0] ? target.files[0] : null
    },
    async submitManager() {
      this.error = ''
      this.loading = true
      try {
        const formData = new FormData()
        formData.append('name', this.name)
        formData.append('surname', this.surname)
        formData.append('patronymic', this.patronymic)
        formData.append('login', this.login)
        formData.append('password', this.password)
        if (this.photoFile) {
          formData.append('photo_file', this.photoFile)
        }

        await createUser(formData)
        this.$router.push('/manage')
      } catch (e: any) {
        this.error = e?.message || 'Не удалось добавить менеджера'
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<template>
  <section class="container p-5 border bg-light col-4 mt-4">
    <div class="mb-4 d-flex justify-content-between align-items-center">
      <h2>Добавление менеджера</h2>
    </div>

    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <form class="rounded-3" @submit.prevent="submitManager">
      <div class="mb-3">
        <label>Фамилия</label>
        <input v-model="surname" type="text" class="form-control" placeholder="Фамилия">
      </div>
      <div class="mb-3">
        <label>Имя*</label>
        <input v-model="name" type="text" class="form-control" placeholder="Имя" required>
      </div>
      <div class="mb-3">
        <label>Отчество</label>
        <input v-model="patronymic" type="text" class="form-control" placeholder="Отчество">
      </div>
      <div class="mb-3">
        <label>Логин*</label>
        <input v-model="login" type="text" class="form-control" placeholder="Логин" required>
      </div>
      <div class="mb-3">
        <label>Пароль*</label>
        <input v-model="password" type="password" class="form-control" placeholder="Пароль" required>
      </div>
      <div class="mb-3">
        <label>Фото*</label>
        <input type="file" class="form-control" accept="image/*" required @change="onFileChange">
      </div>
      <button type="submit" class="btn btn-success mt-3" :disabled="loading">
        {{ loading ? 'Добавление...' : 'Добавить' }}
      </button>
    </form>
  </section>
</template>
