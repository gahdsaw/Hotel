<script lang="ts">
import {
  calculateStay,
  createBooking,
  getCategories,
  type GuestPayload,
  type RoomCategory,
} from '../api/hotel'

function createEmptyGuest(): GuestPayload {
  return {
    surname: '',
    name: '',
    patronymic: '',
    birthday: '',
    gender: 'м',
    document_type_id: '1',
    document_number: '',
  }
}

export default {
  data() {
    return {
      arrDate: '',
      depDate: '',
      selectedCategoryId: null as number | null,
      email: '',
      phone: '',
      city: '',
      categories: [] as RoomCategory[],
      calculations: {} as Record<number, { total: number; available: number }>,
      loadingCategories: false,
      submitting: false,
      errorMessage: '',
      guests: [createEmptyGuest()] as GuestPayload[],
    }
  },
  watch: {
    arrDate() {
      if (this.categories.length) {
        this.updateCalculations()
      }
    },
    depDate() {
      if (this.categories.length) {
        this.updateCalculations()
      }
    },
  },
  mounted() {
    this.initFromQuery()
    this.loadCategories()
  },
  methods: {
    initFromQuery() {
      if (typeof this.$route.query.arr_date === 'string') {
        this.arrDate = this.$route.query.arr_date
      }
      if (typeof this.$route.query.dep_date === 'string') {
        this.depDate = this.$route.query.dep_date
      }
      if (typeof this.$route.query.guests === 'string') {
        const count = Number(this.$route.query.guests)
        if (count > 0 && count <= 10) {
          this.guests = Array.from({ length: count }, () => createEmptyGuest())
        }
      }
    },
    async loadCategories() {
      this.loadingCategories = true
      this.errorMessage = ''
      try {
        this.categories = await getCategories()
        if (this.categories.length > 0 && this.selectedCategoryId === null) {
          this.selectedCategoryId = this.categories[0]!.id
        }
        await this.updateCalculations()
      } catch (e: any) {
        this.errorMessage = e?.message || 'Не удалось загрузить категории номеров'
      } finally {
        this.loadingCategories = false
      }
    },
    async updateCalculations() {
      if (!this.arrDate || !this.depDate || this.arrDate >= this.depDate) {
        this.calculations = {}
        return
      }

      const entries = await Promise.all(
        this.categories.map(async (cat) => {
          try {
            const days = await calculateStay({
              arr_date: this.arrDate,
              dep_date: this.depDate,
              room_category_id: cat.id,
            })
            const total = days.reduce((sum, day) => sum + Number(day.value || 0), 0)
            const available = days.length
              ? Math.min(...days.map((day) => Number(day.available_rooms ?? 0)))
              : cat.number_of_apartments
            return [cat.id, { total, available }] as const
          } catch {
            return null
          }
        }),
      )

      const next: Record<number, { total: number; available: number }> = {}
      for (const item of entries) {
        if (item) {
          next[item[0]] = item[1]
        }
      }
      this.calculations = next
    },
    addGuest() {
      this.guests.push(createEmptyGuest())
    },
    removeGuest(index: number) {
      if (this.guests.length > 1) {
        this.guests.splice(index, 1)
      }
    },
    async submitBooking() {
      this.errorMessage = ''

      if (!this.arrDate || !this.depDate) {
        this.errorMessage = 'Укажите дату заезда и дату отъезда'
        return
      }
      if (this.arrDate >= this.depDate) {
        this.errorMessage = 'Дата отъезда должна быть позже даты заезда'
        return
      }
      if (!this.selectedCategoryId) {
        this.errorMessage = 'Выберите категорию номера'
        return
      }

      this.submitting = true
      try {
        const result = await createBooking({
          arr_date: this.arrDate,
          dep_date: this.depDate,
          room_category_id: this.selectedCategoryId,
          email: this.email,
          phone: this.phone,
          city: this.city,
          guests: this.guests,
        })

        const code = result?.code || ''
        this.$router.push({ path: '/booking', query: code ? { code } : {} })
      } catch (e: any) {
        this.errorMessage = e?.message || 'Ошибка при создании заявки на бронирование'
      } finally {
        this.submitting = false
      }
    },
  },
}
</script>

<template>
  <div class="container w-75 border bg-light mt-5">
    <section class="p-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Заявка на бронирование номера</h2>
      </div>

      <div v-if="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

      <form @submit.prevent="submitBooking">
        <div class="row">
          <div class="col-6 mb-3">
            <div class="form-outline mb-2">
              <label class="form-label">Дата заезда*</label>
              <input v-model="arrDate" type="date" class="form-control" required>
            </div>
          </div>
          <div class="col-6 mb-3">
            <div class="form-outline mb-2">
              <label class="form-label">Дата отъезда*</label>
              <input v-model="depDate" type="date" class="form-control" required>
            </div>
          </div>
        </div>

        <div class="form-outline mb-4">
          <div v-if="loadingCategories" class="alert alert-info">Загрузка категорий номеров...</div>
          <div v-else class="row">
            <div v-for="category in categories" :key="category.id" class="col-12 col-md-6 col-lg-3">
              <div
                class="card mb-3"
                :class="{ 'border-warning border-2': selectedCategoryId === category.id }"
                style="cursor: pointer;"
                @click="selectedCategoryId = category.id"
              >
                <div class="position-relative">
                  <img
                    class="card-img-top"
                    :src="category.photo || '/assets/images/placeholder-blue.png'"
                    :alt="category.name"
                  >
                  <div class="card-img-overlay p-2">
                    <div class="d-flex justify-content-between align-items-start gap-1">
                      <span class="badge bg-info">
                        {{ calculations[category.id] ? `${calculations[category.id]!.total} руб` : 'Укажите даты' }}
                      </span>
                      <input
                        :id="`category-${category.id}`"
                        v-model="selectedCategoryId"
                        type="radio"
                        class="btn-check"
                        name="category"
                        :value="category.id"
                        autocomplete="off"
                      >
                      <label
                        class="btn btn-sm"
                        :class="selectedCategoryId === category.id ? 'btn-warning text-dark' : 'btn-outline-warning'"
                        :for="`category-${category.id}`"
                        @click.stop
                      >
                        {{ selectedCategoryId === category.id ? 'Выбрано' : 'Выбрать' }}
                      </label>
                    </div>
                  </div>
                </div>
                <div class="card-body">
                  <p class="card-text">
                    <small class="text-muted">{{ category.code }}</small>
                  </p>
                  <h5 class="card-title">{{ category.name }}</h5>
                  <div class="d-flex flex-row mb-2">
                    <div class="m-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="15"
                        height="15"
                        fill="currentColor"
                        class="bi bi-arrows-angle-expand text-primary"
                        viewBox="0 0 16 16"
                      >
                        <path
                          fill-rule="evenodd"
                          d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707z"
                        />
                      </svg>
                      <small> {{ category.square }} кв.м </small>
                    </div>
                    <div class="m-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="15"
                        height="15"
                        fill="currentColor"
                        class="bi bi-layout-split text-primary"
                        viewBox="0 0 16 16"
                      >
                        <path d="M0 3a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3zm8.5-1v12H14a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H8.5zm-1 0H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h5.5V2z" />
                      </svg>
                      <small> {{ category.number_of_rooms }} комн. </small>
                    </div>
                    <div class="m-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="15"
                        height="15"
                        fill="currentColor"
                        class="bi bi-people text-primary"
                        viewBox="0 0 16 16"
                      >
                        <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1h8zm-7.978-1A.261.261 0 0 1 7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002a.274.274 0 0 1-.014.002H7.022zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6.936 9.28a5.88 5.88 0 0 0-1.23-.247A7.35 7.35 0 0 0 5 9c-4 0-5 3-5 4 0 .667.333 1 1 1h4.216A2.238 2.238 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816zM4.92 10A5.493 5.493 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275zM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0zm3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                      </svg>
                      <small> до {{ category.guests }} мест. </small>
                    </div>
                  </div>
                  <div>
                    Свободных номеров:
                    {{ calculations[category.id] ? calculations[category.id]!.available : category.number_of_apartments }}
                  </div>
                  <router-link
                    :to="`/category/${category.id}`"
                    class="btn btn-link mt-3"
                    style="position: relative;"
                    @click.stop
                  >
                    Подробнее
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-for="(guest, index) in guests" :key="index" class="row mb-4">
          <div class="col-12">
            <div class="card">
              <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                <h5 class="card-title mb-0">
                  Данные гостя №{{ index + 1 }}
                </h5>
                <button
                  type="button"
                  class="btn-close btn-close-white"
                  aria-label="Close"
                  :disabled="guests.length === 1"
                  @click="removeGuest(index)"
                />
              </div>
              <div class="card-body">
                <div class="row">
                  <div class="form-outline mb-4 col-4">
                    <label class="form-label">Фамилия</label>
                    <input v-model="guest.surname" type="text" class="form-control">
                  </div>
                  <div class="form-outline mb-4 col-4">
                    <label class="form-label">Имя*</label>
                    <input v-model="guest.name" type="text" class="form-control" required>
                  </div>
                  <div class="form-outline mb-4 col-4">
                    <label class="form-label">Отчество</label>
                    <input v-model="guest.patronymic" type="text" class="form-control">
                  </div>
                </div>
                <div class="row">
                  <div class="col-6 mb-3">
                    <div class="form-outline mb-2">
                      <label class="form-label">Дата рождения*</label>
                      <input v-model="guest.birthday" type="date" class="form-control" required>
                    </div>
                  </div>
                  <div class="col-6 mb-3">
                    <label class="form-label">Пол*</label>
                    <div class="d-flex flex-row border p-1">
                      <div class="form-check mx-2">
                        <input
                          :id="`gender-m-${index}`"
                          v-model="guest.gender"
                          class="form-check-input"
                          type="radio"
                          :name="`gender-${index}`"
                          value="м"
                        >
                        <label class="form-check-label" :for="`gender-m-${index}`">
                          мужской
                        </label>
                      </div>
                      <div class="form-check mx-2">
                        <input
                          :id="`gender-f-${index}`"
                          v-model="guest.gender"
                          class="form-check-input"
                          type="radio"
                          :name="`gender-${index}`"
                          value="ж"
                        >
                        <label class="form-check-label" :for="`gender-f-${index}`">
                          женский
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row">
                  <label class="form-label">Документ, удостоверяющий личность*</label>
                  <div class="input-group mb-3">
                    <select v-model="guest.document_type_id" class="form-select" required>
                      <option disabled value="">Выбор типа документа</option>
                      <option value="1">Паспорт гражданина РФ</option>
                      <option value="2">Загранпаспорт</option>
                      <option value="3">Свидетельство о рождении</option>
                    </select>
                    <input
                      v-model="guest.document_number"
                      type="text"
                      class="form-control"
                      placeholder="Номер документа"
                      required
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="d-grid gap-2">
          <button type="button" class="btn btn-outline-primary small" @click="addGuest">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="currentColor"
              class="bi bi-person-plus-fill"
              viewBox="0 0 16 16"
            >
              <path d="M1 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
              <path
                fill-rule="evenodd"
                d="M13.5 5a.5.5 0 0 1 .5.5V7h1.5a.5.5 0 0 1 0 1H14v1.5a.5.5 0 0 1-1 0V8h-1.5a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5z"
              />
            </svg>
            Добавить гостя
          </button>
        </div>

        <div class="row mt-5">
          <div class="col-6 mb-3">
            <div class="form-outline mb-2">
              <label class="form-label">Email</label>
              <input v-model="email" type="email" class="form-control" required>
            </div>
          </div>
          <div class="col-6 mb-3">
            <div class="form-outline mb-2">
              <label class="form-label">Телефон</label>
              <input v-model="phone" type="text" class="form-control" required>
            </div>
          </div>
        </div>
        <div class="form-outline mb-4">
          <label class="form-label">Город</label>
          <input v-model="city" type="text" class="form-control" required>
        </div>
        <button type="submit" class="btn btn-success mt-4" :disabled="submitting">
          {{ submitting ? 'Отправка...' : 'Бронировать' }}
        </button>
      </form>
    </section>
  </div>
</template>
