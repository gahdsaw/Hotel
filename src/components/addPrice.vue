<script lang="ts">
import { createPrice, getCategories, isAuthenticated, type RoomCategory } from '../api/hotel'

export default {
  data() {
    return {
      categories: [] as RoomCategory[],
      roomCategoryId: '',
      value: '',
      startDate: '',
      loading: false,
      error: '',
    }
  },
  mounted() {
    if (!isAuthenticated()) {
      this.$router.push('/login')
      return
    }
    this.loadCategories()
  },
  methods: {
    async loadCategories() {
      try {
        this.categories = await getCategories()
      } catch (e: any) {
        this.error = e?.message || 'Не удалось загрузить категории номеров'
      }
    },
    async submitPrice() {
      this.error = ''
      this.loading = true
      try {
        await createPrice({
          room_category_id: this.roomCategoryId,
          value: this.value,
          start_date: this.startDate,
        })
        this.$router.push('/manage')
      } catch (e: any) {
        this.error = e?.message || 'Не удалось добавить прайс'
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
      <h2>Добавление прайса</h2>
    </div>

    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <form class="rounded-3" @submit.prevent="submitPrice">
      <div class="mb-3">
        <label>Категория номера</label>
        <select v-model="roomCategoryId" class="form-select" required>
          <option disabled value="">Выбор категории номера</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>
      </div>
      <div class="mb-3">
        <label>Сумма</label>
        <input v-model="value" type="text" class="form-control" placeholder="Введите сумму" required>
      </div>
      <div class="mb-3">
        <label>Дата начала действия</label>
        <input v-model="startDate" type="date" class="form-control" required>
      </div>
      <button type="submit" class="btn btn-success mt-3" :disabled="loading">
        {{ loading ? 'Добавление...' : 'Добавить' }}
      </button>
    </form>
  </section>
</template>
